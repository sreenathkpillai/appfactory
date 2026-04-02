import { readFile } from "node:fs/promises";
import { parse } from "yaml";
import { configSchema, type AppConfig, type ModelConfig } from "./schema.js";
import { slugify, toCamelCase, toPascalCase, pluralize } from "../utils/naming.js";

export interface DerivedModel extends ModelConfig {
  /** PascalCase singular: "Project" */
  pascal: string;
  /** camelCase singular: "project" */
  camel: string;
  /** PascalCase plural: "Projects" */
  pascalPlural: string;
  /** camelCase plural: "projects" */
  camelPlural: string;
  /** URL slug plural: "projects" */
  slug: string;
}

export interface LoadedConfig extends AppConfig {
  app: AppConfig["app"] & { slug: string };
  derivedModels: DerivedModel[];
}

export async function loadConfig(configPath: string): Promise<LoadedConfig> {
  const raw = await readFile(configPath, "utf-8");
  const parsed = parse(raw);
  const validated = configSchema.parse(parsed);

  // Derive app slug if not provided
  const appSlug = validated.app.slug ?? slugify(validated.app.name);

  // Detect duplicate model names
  const modelNames = validated.models.map((m) => m.name.toLowerCase());
  const seen = new Set<string>();
  for (const name of modelNames) {
    if (seen.has(name)) {
      throw new Error(`Duplicate model name: "${name}". Each model must have a unique name.`);
    }
    seen.add(name);
  }

  // Detect collision with built-in "User" model
  if (modelNames.includes("user")) {
    throw new Error(`Model name "User" is reserved for the built-in auth model.`);
  }

  // Validate belongsTo references point to valid models
  const validModels = new Set(["User", ...validated.models.map((m) => m.name)]);
  for (const model of validated.models) {
    for (const rel of model.belongsTo) {
      if (!validModels.has(rel.model)) {
        throw new Error(
          `Model "${model.name}" has belongsTo relation to "${rel.model}", which does not exist. ` +
          `Valid targets: ${[...validModels].join(", ")}`
        );
      }
    }
  }

  // Derive model naming variants
  const derivedModels: DerivedModel[] = validated.models.map((model) => ({
    ...model,
    pascal: toPascalCase(model.name),
    camel: toCamelCase(model.name),
    pascalPlural: pluralize(toPascalCase(model.name)),
    camelPlural: toCamelCase(pluralize(model.name)),
    slug: slugify(pluralize(model.name)),
  }));

  return {
    ...validated,
    app: { ...validated.app, slug: appSlug },
    derivedModels,
  };
}
