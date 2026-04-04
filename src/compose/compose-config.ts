import { z } from "zod";
import { readFile } from "node:fs/promises";
import { parse } from "yaml";

export const composeFeatureSelectionSchema = z.object({
  feature: z.string(),
  variant: z.string().optional(),
  skin: z.string().optional(),
  parameters: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
    .optional(),
});

export const composeConfigSchema = z.object({
  app: z.object({
    name: z.string(),
    slug: z.string(),
    description: z.string().optional().default(""),
  }),
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    tertiary: z.string(),
  }),
  features: z.array(composeFeatureSelectionSchema).min(1),
});

export type ComposeConfig = z.infer<typeof composeConfigSchema>;
export type ComposeFeatureSelection = z.infer<typeof composeFeatureSelectionSchema>;

export async function loadComposeConfig(configPath: string): Promise<ComposeConfig> {
  const raw = await readFile(configPath, "utf-8");
  const parsed = parse(raw) as unknown;
  return composeConfigSchema.parse(parsed);
}
