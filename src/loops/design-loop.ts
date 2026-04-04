import { readFile, writeFile, copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { type FeatureCatalog } from "../compose/catalog.js";
import { type SkinEntry } from "../compose/skin-schema.js";
import * as logger from "../utils/logger.js";
import {
  startHarness,
  stopHarness,
  getPreviewUrl,
  type HarnessInstance,
} from "./harness.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DesignLoopOptions {
  featureId: string;
  count: number;
  catalog: FeatureCatalog;
  /** Injected by caller — generates skin TSX from a structured prompt. */
  generateSkin: (prompt: SkinGenerationPrompt) => Promise<string>;
  /** Port for the Vite harness. @default 5173 */
  port?: number;
  /** Directory where the harness serves component previews. */
  harnessSourceDir?: string;
}

export interface SkinGenerationPrompt {
  featureId: string;
  existingSkins: SkinEntry[];
  targetMood: string;
  targetStyle: string;
  variantSource: string;
}

export interface DesignLoopResult {
  generated: number;
  accepted: number;
  rejected: number;
  skins: GeneratedSkin[];
}

export interface GeneratedSkin {
  id: string;
  file: string;
  accepted: boolean;
  qualityChecks: QualityCheckResult[];
}

export interface QualityCheckResult {
  check: string;
  passed: boolean;
  details: string;
}

// ---------------------------------------------------------------------------
// Mood / style pools for diversity across iterations
// ---------------------------------------------------------------------------

const MOODS = [
  "modern",
  "corporate",
  "playful",
  "elegant",
  "bold",
  "minimal",
  "warm",
  "techy",
] as const;

const STYLES = [
  "glassmorphism",
  "flat",
  "neumorphism",
  "gradient",
  "outlined",
  "brutalist",
  "soft-shadow",
  "duotone",
] as const;

// ---------------------------------------------------------------------------
// Quality checks — static source analysis
// ---------------------------------------------------------------------------

/**
 * Check for likely poor contrast combinations in Tailwind class names.
 * Heuristic: flag text-{color}-{shade} paired with bg-{color}-{shade}
 * where both shades are within 200 of each other (e.g., bg-primary-100 + text-primary-200).
 */
function checkContrast(source: string): QualityCheckResult {
  const bgPattern = /bg-(\w+)-(\d{2,3})/g;
  const textPattern = /text-(\w+)-(\d{2,3})/g;

  const bgTokens: Array<{ color: string; shade: number }> = [];
  const textTokens: Array<{ color: string; shade: number }> = [];

  let match: RegExpExecArray | null;
  while ((match = bgPattern.exec(source)) !== null) {
    bgTokens.push({ color: match[1], shade: parseInt(match[2], 10) });
  }
  while ((match = textPattern.exec(source)) !== null) {
    textTokens.push({ color: match[1], shade: parseInt(match[2], 10) });
  }

  const failures: string[] = [];

  for (const bg of bgTokens) {
    for (const txt of textTokens) {
      if (bg.color === txt.color) {
        const distance = Math.abs(bg.shade - txt.shade);
        if (distance <= 200) {
          failures.push(
            `bg-${bg.color}-${bg.shade} + text-${txt.color}-${txt.shade} (shade distance: ${distance})`
          );
        }
      }
    }
  }

  if (failures.length > 0) {
    return {
      check: "color-contrast",
      passed: false,
      details: `Low-contrast pairs detected: ${failures.join("; ")}`,
    };
  }

  return {
    check: "color-contrast",
    passed: true,
    details: "All detected color pairs have adequate shade distance",
  };
}

/**
 * Check that interactive elements (button, a, input, select, textarea)
 * have size utilities suggesting >= 44px touch targets.
 */
function checkTouchTargets(source: string): QualityCheckResult {
  // Match JSX-like interactive elements
  const interactivePattern =
    /<(button|a|input|select|textarea)\b[^>]*className="([^"]*)"/g;

  const sizeClasses = /\b(h-(?:[89]|1\d|2\d)|min-h-(?:[89]|1\d)|p-[2-9]|p-1[0-9]|px-[3-9]|py-[2-9])\b/;
  const flagged: string[] = [];

  let match: RegExpExecArray | null;
  while ((match = interactivePattern.exec(source)) !== null) {
    const tag = match[1];
    const classes = match[2];
    if (!sizeClasses.test(classes)) {
      flagged.push(`<${tag}> missing size utility in: "${classes.slice(0, 60)}..."`);
    }
  }

  if (flagged.length > 0) {
    return {
      check: "touch-targets",
      passed: false,
      details: `Interactive elements without adequate size: ${flagged.join("; ")}`,
    };
  }

  return {
    check: "touch-targets",
    passed: true,
    details: "All interactive elements have size utilities",
  };
}

/**
 * Check that text-xs is only used sparingly (labels/captions) and not as the
 * primary text size. Body text should use text-sm or larger.
 */
function checkFontSizes(source: string): QualityCheckResult {
  const xsCount = (source.match(/\btext-xs\b/g) ?? []).length;
  const smOrLarger = (
    source.match(/\btext-(sm|base|lg|xl|2xl|3xl|4xl|5xl)\b/g) ?? []
  ).length;

  // If text-xs dominates (more than 50% of all text utilities), flag it
  const total = xsCount + smOrLarger;
  if (total > 0 && xsCount > total * 0.5) {
    return {
      check: "font-sizes",
      passed: false,
      details: `text-xs used ${xsCount}/${total} times — likely too small for body text`,
    };
  }

  return {
    check: "font-sizes",
    passed: true,
    details:
      total > 0
        ? `Font size distribution: text-xs ${xsCount}, text-sm+ ${smOrLarger}`
        : "No text size utilities detected",
  };
}

/** Run all quality checks on a skin's source code. */
function runQualityChecks(source: string): QualityCheckResult[] {
  return [
    checkContrast(source),
    checkTouchTargets(source),
    checkFontSizes(source),
  ];
}

// ---------------------------------------------------------------------------
// Design loop orchestrator
// ---------------------------------------------------------------------------

export async function runDesignLoop(
  options: DesignLoopOptions
): Promise<DesignLoopResult> {
  const { featureId, count, catalog, generateSkin, port = 5173 } = options;

  const feature = catalog.byId.get(featureId);
  if (!feature) {
    throw new Error(`Feature "${featureId}" not found in catalog`);
  }

  const existingSkins: SkinEntry[] = feature.skins ?? [];
  const skinsDir = join(feature.dir, "skins");
  await mkdir(skinsDir, { recursive: true });

  const result: DesignLoopResult = {
    generated: 0,
    accepted: 0,
    rejected: 0,
    skins: [],
  };

  // Start harness once for the entire loop
  let harness: HarnessInstance | undefined;
  try {
    logger.info(`Starting preview harness on port ${port}...`);
    harness = await startHarness(port);
    logger.success(`Harness ready at ${harness.url}`);
  } catch (err) {
    logger.warn(
      `Could not start harness: ${err instanceof Error ? err.message : String(err)}. Proceeding without preview.`
    );
  }

  try {
    for (let i = 0; i < count; i++) {
      const skinId = `skin-${randomUUID().slice(0, 8)}`;
      const targetMood = MOODS[i % MOODS.length];
      const targetStyle = STYLES[i % STYLES.length];

      // Pick a variant to wrap (first available, or "default")
      const variantSource =
        feature.variants && feature.variants.length > 0
          ? feature.variants[0].id
          : "default";

      logger.info(
        `[${i + 1}/${count}] Generating skin "${skinId}" — mood: ${targetMood}, style: ${targetStyle}`
      );

      const prompt: SkinGenerationPrompt = {
        featureId,
        existingSkins,
        targetMood,
        targetStyle,
        variantSource,
      };

      // Step 1: Generate the skin TSX via the injected callback
      let skinSource: string;
      try {
        skinSource = await generateSkin(prompt);
        result.generated++;
      } catch (err) {
        logger.error(
          `Failed to generate skin "${skinId}": ${err instanceof Error ? err.message : String(err)}`
        );
        result.rejected++;
        result.skins.push({
          id: skinId,
          file: "",
          accepted: false,
          qualityChecks: [],
        });
        continue;
      }

      // Step 2: Write to harness temp directory for HMR preview
      const tempFileName = `${skinId}.tsx`;
      if (harness && options.harnessSourceDir) {
        try {
          const tempPath = join(options.harnessSourceDir, tempFileName);
          await writeFile(tempPath, skinSource, "utf-8");
          const previewUrl = getPreviewUrl(harness, tempFileName, {
            theme: "light",
          });
          logger.info(`Preview available at ${previewUrl}`);
        } catch (err) {
          logger.warn(
            `Could not write to harness: ${err instanceof Error ? err.message : String(err)}`
          );
        }
      }

      // Step 3: Run quality checks (static source analysis)
      const checks = runQualityChecks(skinSource);
      const allPassed = checks.every((c) => c.passed);

      if (!allPassed) {
        const failures = checks
          .filter((c) => !c.passed)
          .map((c) => `${c.check}: ${c.details}`);
        logger.warn(`Skin "${skinId}" failed checks: ${failures.join("; ")}`);
        result.rejected++;
        result.skins.push({
          id: skinId,
          file: "",
          accepted: false,
          qualityChecks: checks,
        });
        continue;
      }

      // Step 4: Accept — copy to feature's skins directory and update skin.json
      const finalFileName = `${skinId}.tsx`;
      const finalPath = join(skinsDir, finalFileName);
      await writeFile(finalPath, skinSource, "utf-8");

      // Update skin.json
      const newEntry: SkinEntry = {
        id: skinId,
        file: finalFileName,
        description: `Auto-generated ${targetStyle} skin with ${targetMood} mood`,
        mood: targetMood,
        style: targetStyle,
        bestFor: [],
        colorTokensUsed: extractColorTokens(skinSource),
        compatibleWith: [variantSource],
      };

      existingSkins.push(newEntry);

      const skinJsonPath = join(skinsDir, "skin.json");
      await writeFile(
        skinJsonPath,
        JSON.stringify(existingSkins, null, 2),
        "utf-8"
      );

      logger.success(`Skin "${skinId}" accepted and saved to ${finalPath}`);
      result.accepted++;
      result.skins.push({
        id: skinId,
        file: finalFileName,
        accepted: true,
        qualityChecks: checks,
      });
    }
  } finally {
    // Always stop harness when done
    if (harness) {
      stopHarness(harness);
      logger.info("Harness stopped");
    }
  }

  logger.info(
    `Design loop complete: ${result.generated} generated, ${result.accepted} accepted, ${result.rejected} rejected`
  );

  return result;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Extract CSS custom property token references from source code. */
function extractColorTokens(source: string): string[] {
  const tokenPattern = /--color-[\w-]+/g;
  const matches = source.match(tokenPattern);
  return matches ? [...new Set(matches)] : [];
}
