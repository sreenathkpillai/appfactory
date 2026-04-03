import { z } from "zod";

// --- Nav Item ---
const navItemSchema = z.object({
  href: z.string(),
  label: z.string(),
  icon: z.string(),
  group: z.string().default("Main"),
});

// --- Provides: what a feature contributes to the assembled project ---
const providesSchema = z.object({
  files: z.array(z.string()).default([]),
  npmDependencies: z.record(z.string(), z.string()).default({}),
  npmDevDependencies: z.record(z.string(), z.string()).default({}),
  prismaModels: z.array(z.string()).default([]),
  apiRoutes: z.array(z.string()).default([]),
  pages: z.array(z.string()).default([]),
  components: z.array(z.string()).default([]),
  navItems: z.array(navItemSchema).default([]),
});

// --- Parameter definition ---
const parameterSchema = z.object({
  type: z.enum(["string", "number", "boolean", "color", "enum"]),
  description: z.string(),
  required: z.boolean().default(false),
  default: z.union([z.string(), z.number(), z.boolean()]).optional(),
  enum: z.array(z.string()).optional(),
});

// --- Slots: integration points with the assembler ---
const slotsSchema = z.object({
  prismaModels: z.string().optional(),
  middleware: z.string().optional(),
  envVars: z.record(z.string(), z.string()).default({}),
}).default(() => ({ envVars: {} }));

// --- Feature category ---
const categorySchema = z.enum([
  "core",
  "auth",
  "data",
  "ui",
  "page",
  "integration",
  "deploy",
]);

// --- Feature Manifest (feature.json) ---
export const featureManifestSchema = z.object({
  // Identity
  id: z.string(),
  name: z.string(),
  version: z.string().default("1.0.0"),

  // AI discovery
  description: z.string(),
  useCases: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  category: categorySchema,

  // Dependency graph
  requires: z.array(z.string()).default([]),
  enhances: z.array(z.string()).default([]),
  conflicts: z.array(z.string()).default([]),

  // What this feature provides
  provides: providesSchema.default(() => ({
    files: [],
    npmDependencies: {},
    npmDevDependencies: {},
    prismaModels: [],
    apiRoutes: [],
    pages: [],
    components: [],
    navItems: [],
  })),

  // Parameterization
  parameters: z.record(z.string(), parameterSchema).default({}),

  // Integration points
  slots: slotsSchema,

  // Whether this feature can be instantiated multiple times (e.g., crud-model)
  multi: z.boolean().default(false),

  // Variant & skin architecture
  hasVariants: z.boolean().default(false),
  hasSkins: z.boolean().default(false),

  // Path to server directory within the feature (for server-side code)
  serverDir: z.string().optional(),
});

export type FeatureManifest = z.infer<typeof featureManifestSchema>;
export type FeatureCategory = z.infer<typeof categorySchema>;
export type FeatureParameter = z.infer<typeof parameterSchema>;
export type NavItem = z.infer<typeof navItemSchema>;
