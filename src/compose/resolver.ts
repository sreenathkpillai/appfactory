import { type FeatureCatalog, type LoadedFeature } from "./catalog.js";
import { type NavItem } from "./schema.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface FeatureSelection {
  featureId: string;
  variantId?: string;
  skinId?: string;
  parameters?: Record<string, string | number | boolean>;
}

export interface ResolvedFeature {
  feature: LoadedFeature;
  selection: FeatureSelection;
  /** True if this feature was auto-added as a dependency */
  autoAdded: boolean;
}

export interface ComposePlan {
  /** Features in dependency order (deps first) */
  orderedFeatures: ResolvedFeature[];
  /** Merged npm dependencies across all features */
  npmDependencies: Record<string, string>;
  /** Merged npm devDependencies */
  npmDevDependencies: Record<string, string>;
  /** All Prisma model names */
  prismaModels: string[];
  /** All middleware route patterns */
  middlewareRoutes: string[];
  /** All nav items for sidebar */
  navItems: NavItem[];
  /** Any warnings (non-blocking issues) */
  warnings: string[];
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class ResolverError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ResolverError";
  }
}

// ---------------------------------------------------------------------------
// resolve()
// ---------------------------------------------------------------------------

export async function resolve(
  selections: FeatureSelection[],
  catalog: FeatureCatalog,
): Promise<ComposePlan> {
  const warnings: string[] = [];

  // 1. Validate all selected features exist
  const selectedMap = new Map<string, FeatureSelection>();
  for (const sel of selections) {
    const feature = catalog.byId.get(sel.featureId);
    if (!feature) {
      throw new ResolverError(
        `Feature "${sel.featureId}" not found in catalog. ` +
          `Available: ${Array.from(catalog.byId.keys()).join(", ")}`,
      );
    }
    selectedMap.set(sel.featureId, sel);
  }

  // 2. Expand: recursively add required dependencies
  const autoAdded = new Set<string>();
  const expandQueue = Array.from(selectedMap.keys());

  while (expandQueue.length > 0) {
    const currentId = expandQueue.shift()!;
    const feature = catalog.byId.get(currentId)!;

    for (const depId of feature.manifest.requires) {
      // Self-reference guard: skip if a feature requires itself
      if (depId === currentId) {
        warnings.push(
          `Feature "${currentId}" lists itself in "requires" — skipping self-reference.`,
        );
        continue;
      }

      if (selectedMap.has(depId)) continue;

      // Check if the dep conflicts with something already selected.
      // If so, check whether an alternative (the conflicting selected feature)
      // can substitute — same category and provides similar capabilities.
      const dep = catalog.byId.get(depId);
      if (!dep) {
        throw new ResolverError(
          `Feature "${currentId}" requires "${depId}", which is not in the catalog`,
        );
      }

      const conflictingSelected = findConflictingSelected(
        depId,
        dep,
        selectedMap,
        catalog,
      );

      if (conflictingSelected) {
        warnings.push(
          `"${currentId}" requires "${depId}", but "${conflictingSelected}" ` +
            `(already selected) conflicts with it. Using "${conflictingSelected}" as substitute.`,
        );
        continue;
      }

      // Auto-add the dependency
      autoAdded.add(depId);
      selectedMap.set(depId, { featureId: depId });
      expandQueue.push(depId);
    }
  }

  // 3. Detect conflicts between all selected features
  const allIds = Array.from(selectedMap.keys());
  for (const id of allIds) {
    const feature = catalog.byId.get(id)!;
    for (const conflictId of feature.manifest.conflicts) {
      if (selectedMap.has(conflictId)) {
        throw new ResolverError(
          `Conflict: "${id}" conflicts with "${conflictId}". ` +
            `Both cannot be included in the same project.`,
        );
      }
    }
  }

  // 4. Topological sort (Kahn's algorithm)
  const ordered = topologicalSort(allIds, catalog, selectedMap);

  // 5. Build ResolvedFeature list
  const orderedFeatures: ResolvedFeature[] = ordered.map((id) => ({
    feature: catalog.byId.get(id)!,
    selection: selectedMap.get(id)!,
    autoAdded: autoAdded.has(id),
  }));

  // 6. Merge provides
  const npmDependencies: Record<string, string> = {};
  const npmDevDependencies: Record<string, string> = {};
  const prismaModels: string[] = [];
  const middlewareRoutes: string[] = [];
  const navItems: NavItem[] = [];

  for (const { feature } of orderedFeatures) {
    const p = feature.manifest.provides;
    Object.assign(npmDependencies, p.npmDependencies);
    Object.assign(npmDevDependencies, p.npmDevDependencies);
    prismaModels.push(...p.prismaModels);
    navItems.push(...p.navItems);

    // Collect middleware routes from slots
    if (feature.manifest.slots.middleware) {
      middlewareRoutes.push(feature.manifest.slots.middleware);
    }

    // Collect page routes as middleware patterns
    for (const page of p.pages) {
      middlewareRoutes.push(page);
    }
  }

  return {
    orderedFeatures,
    npmDependencies,
    npmDevDependencies,
    prismaModels: Array.from(new Set(prismaModels)),
    middlewareRoutes: Array.from(new Set(middlewareRoutes)),
    navItems,
    warnings,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Check if a dependency that needs to be added conflicts with an
 * already-selected feature. If a selected feature declares it conflicts
 * with the dep (or vice versa) AND is in the same category, we treat
 * the selected feature as a substitute.
 */
function findConflictingSelected(
  depId: string,
  dep: LoadedFeature,
  selectedMap: Map<string, FeatureSelection>,
  catalog: FeatureCatalog,
): string | null {
  for (const selectedId of Array.from(selectedMap.keys())) {
    const selected = catalog.byId.get(selectedId)!;

    const selectedConflictsWithDep =
      selected.manifest.conflicts.includes(depId);
    const depConflictsWithSelected =
      dep.manifest.conflicts.includes(selectedId);

    if (selectedConflictsWithDep || depConflictsWithSelected) {
      // Same category: treat the selected feature as a substitute
      if (selected.manifest.category === dep.manifest.category) {
        return selectedId;
      }

      // Different categories: can't substitute, throw a clear error
      throw new ResolverError(
        `"${depId}" is required as a dependency, but conflicts with "${selectedId}" (already selected). ` +
          `Cannot substitute because they are in different categories ` +
          `(${dep.manifest.category} vs ${selected.manifest.category}).`,
      );
    }
  }
  return null;
}

/**
 * Kahn's algorithm for topological sort.
 * Only considers edges within the selected set (ignores deps outside).
 */
function topologicalSort(
  ids: string[],
  catalog: FeatureCatalog,
  selectedMap: Map<string, FeatureSelection>,
): string[] {
  const idSet = new Set(ids);

  // Build in-degree map and adjacency list
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>(); // dep -> features that depend on it

  for (const id of ids) {
    inDegree.set(id, 0);
    dependents.set(id, []);
  }

  for (const id of ids) {
    const feature = catalog.byId.get(id)!;
    for (const depId of feature.manifest.requires) {
      if (!idSet.has(depId)) continue;
      inDegree.set(id, (inDegree.get(id) ?? 0) + 1);
      dependents.get(depId)!.push(id);
    }
  }

  // BFS from nodes with in-degree 0
  const queue: string[] = [];
  for (const [id, deg] of Array.from(inDegree.entries())) {
    if (deg === 0) queue.push(id);
  }

  const sorted: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    sorted.push(current);

    for (const dependent of dependents.get(current) ?? []) {
      const newDeg = (inDegree.get(dependent) ?? 1) - 1;
      inDegree.set(dependent, newDeg);
      if (newDeg === 0) queue.push(dependent);
    }
  }

  if (sorted.length !== ids.length) {
    // Find cycle participants for a descriptive error
    const remaining = ids.filter((id) => !sorted.includes(id));
    throw new ResolverError(
      `Circular dependency detected among: ${remaining.join(", ")}`,
    );
  }

  return sorted;
}
