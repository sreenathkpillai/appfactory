import {
  cpSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { join, dirname } from "node:path";
import type { ComposePlan, ResolvedFeature } from "./resolver.js";
import type { GenerationManifest, ComponentToGenerate } from "./assembler.js";

export { generateLayouts } from "./assembler-layouts.js";

// ---------------------------------------------------------------------------
// Shared utility
// ---------------------------------------------------------------------------

export function writeFileSafe(filePath: string, content: string): void {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf-8");
}

export function countFiles(dir: string): number {
  let count = 0;
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === "node_modules") continue;
    if (entry.isDirectory()) {
      count += countFiles(join(dir, entry.name));
    } else {
      count++;
    }
  }
  return count;
}

// ---------------------------------------------------------------------------
// Step 3: Copy server files
// ---------------------------------------------------------------------------

export function copyServerFiles(
  features: ResolvedFeature[],
  projectDir: string,
): number {
  let count = 0;

  for (const { feature } of features) {
    const serverDirName = feature.manifest.serverDir;
    if (!serverDirName) continue;

    const serverPath = join(feature.dir, serverDirName);
    if (!existsSync(serverPath)) continue;

    const providedFiles = feature.manifest.provides.files;
    const entries = readdirSync(serverPath);

    for (const entry of entries) {
      // Skip fragments and prisma files — handled in steps 4 and 5
      if (entry.endsWith(".fragment.ts") || entry.endsWith(".prisma")) continue;

      const targetPath = resolveServerFileTarget(entry, providedFiles);
      if (!targetPath) {
        console.warn(
          `[assembler] Skipping server file "${entry}" from "${feature.manifest.id}" — no target in provides.files`,
        );
        continue;
      }

      const source = join(serverPath, entry);
      const dest = join(projectDir, targetPath);
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(source, dest);
      count++;
    }
  }

  return count;
}

function resolveServerFileTarget(
  serverFileName: string,
  providedFiles: string[],
): string | null {
  for (const filePath of providedFiles) {
    const basename = filePath.split("/").pop();
    if (basename === serverFileName) return filePath;
  }

  if (serverFileName === "route.ts") {
    const routeTarget = providedFiles.find((f) => f.endsWith("/route.ts"));
    if (routeTarget) return routeTarget;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Step 3b: Copy variant files directly (fast path — no AI generation needed)
// ---------------------------------------------------------------------------

export function copyVariantFiles(
  features: ResolvedFeature[],
  projectDir: string,
): { copied: number; remaining: ComponentToGenerate[] } {
  let copied = 0;
  const remaining: ComponentToGenerate[] = [];

  for (const { feature, selection } of features) {
    if (!feature.manifest.hasVariants || !feature.variants) continue;

    const variantId = selection.variantId;
    if (!variantId) {
      // No variant selected — all components need AI generation
      continue;
    }

    const variant = feature.variants.find((v) => v.id === variantId);
    if (!variant) continue;

    const variantSource = join(feature.dir, "variants", variant.file);
    if (!existsSync(variantSource)) continue;

    // Map variant to target path(s) from provides.files
    const targetFiles = feature.manifest.provides.files.filter(
      (f) => f.endsWith(".tsx") && !f.includes("/api/"),
    );
    const targetPages = feature.manifest.provides.pages;

    // For page-level features (auth-login, dashboard), copy to the first page path
    if (targetPages.length > 0) {
      const pagePath = targetPages[0].startsWith("/")
        ? `src/app/(public)${targetPages[0]}/page.tsx`
        : `src/app/(portal)/${targetPages[0]}/page.tsx`;
      const dest = join(projectDir, pagePath);
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(variantSource, dest);
      copied++;
    } else if (targetFiles.length === 1) {
      // Single file mapping (e.g., sidebar component)
      const dest = join(projectDir, targetFiles[0]);
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(variantSource, dest);
      copied++;
    }
    // For design-system with multiple components, we can't map a single variant
    // to multiple files — these still need the generation manifest
  }

  return { copied, remaining };
}

// ---------------------------------------------------------------------------
// Step 4: Merge Prisma schema
// ---------------------------------------------------------------------------

export function mergePrismaSchema(features: ResolvedFeature[]): string {
  const prismaFragments: string[] = [];

  for (const { feature } of features) {
    const serverDirName = feature.manifest.serverDir;
    if (!serverDirName) continue;

    const serverPath = join(feature.dir, serverDirName);
    if (!existsSync(serverPath)) continue;

    const entries = readdirSync(serverPath);
    for (const entry of entries) {
      if (!entry.endsWith(".prisma")) continue;
      const content = readFileSync(join(serverPath, entry), "utf-8");
      const cleaned = content
        .split("\n")
        .filter((line) => !line.startsWith("//") || line.trim() === "")
        .join("\n")
        .trim();
      if (cleaned) prismaFragments.push(cleaned);
    }
  }

  return `generator client {
  provider = "prisma-client-js"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// --- Models from features ---
${prismaFragments.join("\n\n")}
`;
}

// ---------------------------------------------------------------------------
// Step 5: Merge middleware
// ---------------------------------------------------------------------------

export function buildMiddleware(plan: ComposePlan): string {
  const matchers: string[] = [];

  for (const route of plan.middlewareRoutes) {
    if (!route.startsWith("/")) continue;
    const pattern = route.includes(":path*") ? route : `${route}/:path*`;
    matchers.push(`"${pattern}"`);
  }

  const portalDefaults = ["/dashboard/:path*", "/settings/:path*", "/admin/:path*"];
  for (const pattern of portalDefaults) {
    const formatted = `"${pattern}"`;
    if (!matchers.includes(formatted)) {
      matchers.push(formatted);
    }
  }

  const uniqueMatchers = [...new Set(matchers)];

  return `import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
${uniqueMatchers.map((m) => `    ${m},`).join("\n")}
  ],
};
`;
}

// ---------------------------------------------------------------------------
// Step 6: Nav items config
// ---------------------------------------------------------------------------

export function buildNavItemsConfig(plan: ComposePlan): string {
  const items = plan.navItems.map(
    (item) =>
      `  { href: "${item.href}", label: "${item.label}", icon: "${item.icon}", group: "${item.group}" },`,
  );

  return `export const navItems = [
${items.join("\n")}
];
`;
}

// ---------------------------------------------------------------------------
// Step 8: Merge package.json
// ---------------------------------------------------------------------------

export function mergePackageJson(
  projectDir: string,
  plan: ComposePlan,
  appName: string,
  appSlug: string,
  appDescription?: string,
): void {
  const pkgPath = join(projectDir, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf-8")) as Record<string, unknown>;

  pkg.name = appSlug;
  pkg.description = appDescription ?? appName;

  const deps = (pkg.dependencies ?? {}) as Record<string, string>;
  const devDeps = (pkg.devDependencies ?? {}) as Record<string, string>;

  Object.assign(deps, plan.npmDependencies);
  Object.assign(devDeps, plan.npmDevDependencies);

  pkg.dependencies = deps;
  pkg.devDependencies = devDeps;

  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
}

// ---------------------------------------------------------------------------
// Step 9: Generation manifest
// ---------------------------------------------------------------------------

export function buildGenerationManifest(plan: ComposePlan): GenerationManifest {
  const components: ComponentToGenerate[] = [];

  for (const { feature, selection } of plan.orderedFeatures) {
    if (!feature.manifest.hasVariants) continue;

    const variantId = selection.variantId ?? "default";
    const skinId = selection.skinId;

    const pages = feature.manifest.provides.pages;
    const componentFiles = feature.manifest.provides.files.filter(
      (f) => f.endsWith(".tsx") && !f.includes("/api/"),
    );

    const hasVariant = feature.variants?.some((v) => v.id === variantId) ?? false;
    const hasSkin = skinId
      ? (feature.skins?.some((s) => s.id === skinId) ?? false)
      : true;

    for (const targetPath of componentFiles) {
      components.push({
        featureId: feature.manifest.id,
        variantId,
        skinId,
        targetPath,
        contextReady: hasVariant && hasSkin,
      });
    }

    if (componentFiles.length === 0 && pages.length > 0) {
      for (const page of pages) {
        const pagePath = `src/app/(portal)${page}/page.tsx`;
        components.push({
          featureId: feature.manifest.id,
          variantId,
          skinId,
          targetPath: pagePath,
          contextReady: hasVariant && hasSkin,
        });
      }
    }
  }

  return { components };
}
