import { z } from "zod";

const fieldSchema = z.object({
  name: z.string(),
  type: z.enum(["String", "Int", "Float", "Boolean", "DateTime"]),
  required: z.boolean().default(true),
  unique: z.boolean().default(false),
  default: z.union([z.string(), z.number(), z.boolean()]).optional(),
  enumValues: z.array(z.string()).optional(),
});

const relationSchema = z.object({
  model: z.string(),
  field: z.string(),
  onDelete: z.enum(["Cascade", "SetNull", "Restrict"]).default("Cascade"),
});

const modelSchema = z.object({
  name: z.string(),
  fields: z.array(fieldSchema),
  belongsTo: z.array(relationSchema).default([]),
  navGroup: z.string().default("Main"),
  navIcon: z.string().default("FileText"),
  adminCrud: z.boolean().default(true),
});

const colorsSchema = z.object({
  primary: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color"),
  secondary: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color"),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex color"),
  success: z.string().default("#10b981"),
  warning: z.string().default("#f59e0b"),
  error: z.string().default("#ef4444"),
  info: z.string().default("#3b82f6"),
  neutral: z.string().default("#6b7280"),
});

const fontsSchema = z.object({
  body: z.string().default("Plus_Jakarta_Sans"),
  bodyVariable: z.string().default("--font-jakarta"),
  serif: z.string().default("Lora"),
  serifVariable: z.string().default("--font-lora"),
}).default({});

const loginSchema = z.object({
  heading: z.string().default("Welcome back"),
  subheading: z.string().default("Sign in to your account"),
}).default({});

export const configSchema = z.object({
  app: z.object({
    name: z.string(),
    slug: z.string().optional(),
    description: z.string().default(""),
    domain: z.string().default("localhost"),
  }),
  colors: colorsSchema,
  fonts: fontsSchema,
  models: z.array(modelSchema).default([]),
  login: loginSchema,
});

export type AppConfig = z.infer<typeof configSchema>;
export type ModelConfig = z.infer<typeof modelSchema>;
export type FieldConfig = z.infer<typeof fieldSchema>;
export type RelationConfig = z.infer<typeof relationSchema>;
