#!/usr/bin/env npx tsx
import { Command } from "commander";
import { resolve } from "node:path";
import { generate } from "../src/index.js";
import { loadComposeConfig } from "../src/compose/compose-config.js";
import { loadCatalog } from "../src/compose/catalog.js";
import { resolve as resolveFeatures, type FeatureSelection } from "../src/compose/resolver.js";
import { assemble } from "../src/compose/assembler.js";
import { exec } from "../src/utils/exec.js";
import {
  setTotalSteps,
  step,
  success,
  info,
  warn,
  error as logError,
} from "../src/utils/logger.js";

const program = new Command();

program
  .name("appfactory")
  .description("Generate Next.js apps — from YAML config (generate) or component library (compose)")
  .version("1.0.0");

program
  .command("generate")
  .description("Generate a new project from config")
  .requiredOption("-c, --config <path>", "Path to YAML config file")
  .option("-o, --output <dir>", "Output directory", ".")
  .action(async (opts: { config: string; output: string }) => {
    try {
      await generate({
        configPath: resolve(opts.config),
        outputDir: resolve(opts.output),
      });
    } catch (err) {
      console.error("\n  Error:", err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command("compose")
  .description("Compose a project from the component library")
  .requiredOption("-c, --config <path>", "Path to compose YAML config")
  .option("-o, --output <dir>", "Output directory", ".")
  .action(async (opts: { config: string; output: string }) => {
    try {
      setTotalSteps(8);

      // 1. Load compose config
      step("Loading compose config");
      const config = await loadComposeConfig(resolve(opts.config));
      success(`App: ${config.app.name} (${config.app.slug})`);
      info(`Features requested: ${config.features.length}`);

      // 2. Load feature catalog
      step("Loading feature catalog");
      const catalog = await loadCatalog();
      success(`Catalog loaded: ${catalog.features.length} features available`);

      // 3. Convert config features to FeatureSelection[]
      step("Mapping feature selections");
      const selections: FeatureSelection[] = config.features.map((f) => ({
        featureId: f.feature,
        variantId: f.variant,
        skinId: f.skin,
        parameters: f.parameters,
      }));
      success(`${selections.length} feature selections mapped`);

      // 4. Resolve dependencies
      step("Resolving dependencies");
      const plan = await resolveFeatures(selections, catalog);
      success(`Resolved: ${plan.orderedFeatures.length} features (dependency order)`);

      const autoAdded = plan.orderedFeatures.filter((f) => f.autoAdded);
      if (autoAdded.length > 0) {
        info(`Auto-added dependencies: ${autoAdded.map((f) => f.feature.manifest.id).join(", ")}`);
      }

      for (const w of plan.warnings) {
        warn(w);
      }

      // 5. Assemble project
      step("Assembling project");
      const outputDir = resolve(opts.output);
      const result = await assemble({
        plan,
        outputDir,
        appName: config.app.name,
        appSlug: config.app.slug,
        appDescription: config.app.description,
        colors: config.colors,
      });
      success(`Project assembled at ${result.projectDir}`);
      info(`${result.filesWritten} files written`);

      // 6. Install dependencies
      step("Installing dependencies");
      await exec("pnpm install", { cwd: result.projectDir });
      success("Dependencies installed");

      // 7. Generate Prisma client
      step("Generating Prisma client");
      await exec("pnpm exec prisma generate", { cwd: result.projectDir });
      success("Prisma client generated");

      // 8. Print summary
      step("Done");
      const aiComponents = result.manifest.components.filter((c) => !c.contextReady);
      const readyComponents = result.manifest.components.filter((c) => c.contextReady);

      console.log(`
\x1b[32m\x1b[1m═══════════════════════════════════════
  Composition complete!
═══════════════════════════════════════\x1b[0m

  \x1b[1mProject:\x1b[0m ${result.projectDir}
  \x1b[1mFiles written:\x1b[0m ${result.filesWritten}
  \x1b[1mFeatures:\x1b[0m ${plan.orderedFeatures.length}
  \x1b[1mComponents ready:\x1b[0m ${readyComponents.length}
  \x1b[1mComponents needing AI generation:\x1b[0m ${aiComponents.length}`);

      if (aiComponents.length > 0) {
        console.log(`
  \x1b[33m\x1b[1mComponents requiring generation:\x1b[0m`);
        for (const comp of aiComponents) {
          const skin = comp.skinId ? ` (skin: ${comp.skinId})` : "";
          console.log(`    - ${comp.featureId}/${comp.variantId}${skin} → ${comp.targetPath}`);
        }
      }

      console.log(`
  \x1b[1mNext steps:\x1b[0m

  1. \x1b[2mcd\x1b[0m ${result.projectDir}
  2. Edit \x1b[1m.env\x1b[0m with your Neon DB URL and NextAuth secret
  3. \x1b[2mpnpm exec prisma db push\x1b[0m
  4. \x1b[2mpnpm exec prisma db seed\x1b[0m
  5. \x1b[2mpnpm run dev\x1b[0m
`);
    } catch (err) {
      logError(err instanceof Error ? err.message : String(err));
      process.exit(1);
    }
  });

program.parse();
