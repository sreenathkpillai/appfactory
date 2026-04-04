import { cpSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { ComposePlan } from "./resolver.js";
import { generateColorCSS, type ColorInput } from "./color-config.js";
import {
  writeFileSafe,
  countFiles,
  copyServerFiles,
  copyVariantFiles,
  mergePrismaSchema,
  buildMiddleware,
  buildNavItemsConfig,
  generateLayouts,
  mergePackageJson,
  buildGenerationManifest,
} from "./assembler-helpers.js";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AssembleOptions {
  plan: ComposePlan;
  outputDir: string;
  appName: string;
  appSlug: string;
  appDescription?: string;
  colors: { primary: string; secondary: string; tertiary: string };
}

export interface GenerationManifest {
  components: ComponentToGenerate[];
}

export interface ComponentToGenerate {
  featureId: string;
  variantId: string;
  skinId?: string;
  targetPath: string;
  contextReady: boolean;
}

export interface AssembleResult {
  projectDir: string;
  manifest: GenerationManifest;
  filesWritten: number;
}

// ---------------------------------------------------------------------------
// Path resolution
// ---------------------------------------------------------------------------

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const TEMPLATE_DIR = join(__dirname, "../../template");

// ---------------------------------------------------------------------------
// assemble()
// ---------------------------------------------------------------------------

export async function assemble(options: AssembleOptions): Promise<AssembleResult> {
  const { plan, outputDir, appName, appSlug, appDescription, colors } = options;
  const projectDir = join(outputDir, appSlug);
  let filesWritten = 0;

  // Step 1: Scaffold project from template
  mkdirSync(projectDir, { recursive: true });
  cpSync(TEMPLATE_DIR, projectDir, { recursive: true });
  filesWritten += countFiles(projectDir);

  // Step 2: Generate globals.css
  const colorCSS = generateColorCSS(colors as ColorInput);
  const globalsCSSContent = `@import "tailwindcss";\n\n${colorCSS}`;
  writeFileSafe(join(projectDir, "src/app/globals.css"), globalsCSSContent);
  filesWritten++;

  // Step 3: Copy server files
  filesWritten += copyServerFiles(plan.orderedFeatures, projectDir);

  // Step 3b: Copy variant files directly (fast path)
  const { copied: variantsCopied } = copyVariantFiles(plan.orderedFeatures, projectDir);
  filesWritten += variantsCopied;

  // Step 4: Merge Prisma schema
  const prismaContent = mergePrismaSchema(plan.orderedFeatures);
  writeFileSafe(join(projectDir, "prisma/schema.prisma"), prismaContent);
  filesWritten++;

  // Step 5: Merge middleware
  const middlewareContent = buildMiddleware(plan);
  writeFileSafe(join(projectDir, "middleware.ts"), middlewareContent);
  filesWritten++;

  // Step 6: Generate nav items config
  const navItemsContent = buildNavItemsConfig(plan);
  writeFileSafe(join(projectDir, "src/config/nav-items.ts"), navItemsContent);
  filesWritten++;

  // Step 7: Generate layouts
  filesWritten += generateLayouts(projectDir, appName, appSlug, appDescription);

  // Step 8: Merge package.json
  mergePackageJson(projectDir, plan, appName, appSlug, appDescription);
  filesWritten++;

  // Step 8b: Write .env with placeholders (enables next build without real DB)
  const envContent = [
    `DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/${appSlug}"`,
    `NEXTAUTH_SECRET="placeholder-secret-replace-before-production"`,
    `NEXTAUTH_URL="http://localhost:3000"`,
  ].join("\n") + "\n";
  writeFileSafe(join(projectDir, ".env"), envContent);
  filesWritten++;

  // Step 9: Write generation manifest
  const manifest = buildGenerationManifest(plan);
  writeFileSafe(
    join(projectDir, "generation-manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
  filesWritten++;

  return { projectDir, manifest, filesWritten };
}
