import { z } from "zod";

// --- Single skin entry within skin.json ---
export const skinEntrySchema = z.object({
  /** Unique identifier for this skin (e.g., "glassmorphism", "minimal-centered") */
  id: z.string(),

  /** Relative path to the .tsx layout/wrapper file */
  file: z.string(),

  /** Human-readable description of this visual treatment */
  description: z.string(),

  /** The visual mood this skin conveys (e.g., "modern", "playful", "corporate") */
  mood: z.string(),

  /** Design style category (e.g., "glassmorphism", "flat", "neumorphism") */
  style: z.string(),

  /** What types of apps or contexts this skin works best for */
  bestFor: z.array(z.string()).default([]),

  /** CSS custom property tokens this skin relies on (e.g., ["--color-primary-500"]) */
  colorTokensUsed: z.array(z.string()).default([]),

  /**
   * Variant IDs or structure types this skin is compatible with.
   * Not all skins work with all variants — this field is required
   * to prevent invalid skin+variant combinations.
   */
  compatibleWith: z.array(z.string()).min(1, "Skins must declare at least one compatible variant or structure type"),
});

// --- skin.json: array of skin entries, capped at 15 per feature ---
export const skinFileSchema = z
  .array(skinEntrySchema)
  .min(1, "skin.json must contain at least one skin")
  .max(15, "Skin count capped at 15 per feature to maintain quality and coherence");

export type SkinEntry = z.infer<typeof skinEntrySchema>;
export type SkinFile = z.infer<typeof skinFileSchema>;
