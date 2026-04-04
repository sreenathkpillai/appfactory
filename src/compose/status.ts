import type { FeatureCatalog, LoadedFeature } from "./catalog.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LibraryStatus {
  totalFeatures: number;
  featuresWithVariants: number;
  featuresWithSkins: number;
  totalVariants: number;
  totalSkins: number;
  featureDetails: FeatureStatus[];
  attentionNeeded: AttentionItem[];
}

export interface FeatureStatus {
  id: string;
  name: string;
  category: string;
  variantCount: number;
  skinCount: number;
  hasServer: boolean;
  health: "good" | "needs-attention" | "stub";
}

export interface AttentionItem {
  featureId: string;
  issue: string;
  severity: "low" | "medium" | "high";
}

// ---------------------------------------------------------------------------
// getLibraryStatus
// ---------------------------------------------------------------------------

export function getLibraryStatus(catalog: FeatureCatalog): LibraryStatus {
  const featureDetails: FeatureStatus[] = [];
  const attentionNeeded: AttentionItem[] = [];

  let totalVariants = 0;
  let totalSkins = 0;
  let featuresWithVariants = 0;
  let featuresWithSkins = 0;

  for (const feature of catalog.features) {
    const variantCount = feature.variants?.length ?? 0;
    const skinCount = feature.skins?.length ?? 0;

    totalVariants += variantCount;
    totalSkins += skinCount;

    if (variantCount > 0) featuresWithVariants++;
    if (skinCount > 0) featuresWithSkins++;

    const health = assessHealth(feature, variantCount, skinCount);
    const hasServer = feature.manifest.serverDir !== undefined;

    featureDetails.push({
      id: feature.manifest.id,
      name: feature.manifest.name,
      category: feature.manifest.category,
      variantCount,
      skinCount,
      hasServer,
      health,
    });

    // Collect attention items
    collectAttentionItems(feature, variantCount, skinCount, attentionNeeded);
  }

  // Sort: good first, then needs-attention, then stub
  const healthOrder: Record<string, number> = { good: 0, "needs-attention": 1, stub: 2 };
  featureDetails.sort(
    (a, b) => (healthOrder[a.health] ?? 3) - (healthOrder[b.health] ?? 3),
  );

  // Sort attention items by severity (high first)
  const severityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  attentionNeeded.sort(
    (a, b) => (severityOrder[a.severity] ?? 3) - (severityOrder[b.severity] ?? 3),
  );

  return {
    totalFeatures: catalog.features.length,
    featuresWithVariants,
    featuresWithSkins,
    totalVariants,
    totalSkins,
    featureDetails,
    attentionNeeded,
  };
}

// ---------------------------------------------------------------------------
// Health Assessment
// ---------------------------------------------------------------------------

function assessHealth(
  feature: LoadedFeature,
  variantCount: number,
  skinCount: number,
): "good" | "needs-attention" | "stub" {
  // No variants at all — it's a stub
  if (variantCount === 0) return "stub";

  // Has variants but something is off
  const hasIssues =
    (feature.manifest.hasVariants && variantCount < 2) ||
    (feature.manifest.hasSkins && skinCount < 2) ||
    hasVariantsMissingTestIds(feature);

  if (hasIssues) return "needs-attention";

  return "good";
}

function hasVariantsMissingTestIds(feature: LoadedFeature): boolean {
  if (!feature.variants) return false;
  return feature.variants.some((v) => v.testIds.length === 0);
}

// ---------------------------------------------------------------------------
// Attention Items
// ---------------------------------------------------------------------------

function collectAttentionItems(
  feature: LoadedFeature,
  variantCount: number,
  skinCount: number,
  items: AttentionItem[],
): void {
  const id = feature.manifest.id;

  // No variants
  if (variantCount === 0) {
    items.push({
      featureId: id,
      issue: "no variants (stub feature)",
      severity: feature.manifest.hasVariants ? "high" : "low",
    });
    return;
  }

  // hasVariants declared but fewer than 2
  if (feature.manifest.hasVariants && variantCount < 2) {
    items.push({
      featureId: id,
      issue: `only ${variantCount} variant — consider adding more for variety`,
      severity: "medium",
    });
  }

  // hasSkins declared but fewer than 2
  if (feature.manifest.hasSkins && skinCount < 2) {
    items.push({
      featureId: id,
      issue: skinCount === 0
        ? "declares hasSkins but has no skins"
        : `only ${skinCount} skin — consider adding more`,
      severity: skinCount === 0 ? "high" : "medium",
    });
  }

  // Variants missing testIds
  if (feature.variants) {
    for (const v of feature.variants) {
      if (v.testIds.length === 0) {
        items.push({
          featureId: id,
          issue: `variant "${v.id}" has no testIds`,
          severity: "medium",
        });
      }
    }
  }
}

// ---------------------------------------------------------------------------
// formatStatus — human-readable output
// ---------------------------------------------------------------------------

export function formatStatus(status: LibraryStatus): string {
  const lines: string[] = [];

  lines.push("App Factory Component Library");
  lines.push("\u2550".repeat(35));
  lines.push("");

  // Summary
  const variantSummary = [
    `${status.featuresWithVariants} with variants`,
    status.featuresWithSkins > 0
      ? `${status.featuresWithSkins} with skins`
      : null,
  ]
    .filter(Boolean)
    .join(", ");

  lines.push(`Features: ${status.totalFeatures} total (${variantSummary})`);
  lines.push(`Variants: ${status.totalVariants} total`);
  lines.push(`Skins:    ${status.totalSkins} total`);
  lines.push("");

  // Feature Health
  lines.push("Feature Health:");

  for (const f of status.featureDetails) {
    const icon = f.health === "good" ? "\u2713" : "\u25CB";
    const parts: string[] = [];

    if (f.variantCount > 0) {
      parts.push(`${f.variantCount} variant${f.variantCount !== 1 ? "s" : ""}`);
    }
    if (f.skinCount > 0) {
      parts.push(`${f.skinCount} skin${f.skinCount !== 1 ? "s" : ""}`);
    }

    const detail = parts.length > 0 ? parts.join(", ") : "stub";
    lines.push(`  ${icon} ${f.id} (${f.category}) \u2014 ${detail}`);
  }

  lines.push("");

  // Attention items
  if (status.attentionNeeded.length > 0) {
    lines.push("Attention Needed:");
    for (const item of status.attentionNeeded) {
      const icon =
        item.severity === "high" ? "\u2757" : "\u26A0";
      lines.push(`  ${icon} ${item.featureId}: ${item.issue}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
