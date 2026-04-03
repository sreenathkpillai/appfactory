import { join } from "node:path";
import { readFile, writeFile as nodeWriteFile, rm } from "node:fs/promises";
import { loadConfig } from "./config/loader.js";
import { generatePalettes } from "./colors/palette.js";
import { scaffoldProject, installDependencies } from "./scaffold/bootstrap.js";
import { generateConfigFiles } from "./generators/config-files.js";
import { generateLib } from "./generators/lib.js";
import { generateAuth } from "./generators/auth.js";
import { generateDeploy } from "./generators/deploy.js";
import { generateDatabase } from "./generators/database.js";
import { generateStyles } from "./generators/styles.js";
import { generateComponents } from "./generators/components.js";
import { generatePages } from "./generators/pages.js";
import { generateApiRoutes } from "./generators/api-routes.js";
import { generateModelPages } from "./generators/model-pages.js";
import { generateMeta, getPackageJsonPatches } from "./generators/meta.js";
import { writeFile } from "./utils/fs.js";
import { exec } from "./utils/exec.js";
import * as log from "./utils/logger.js";
import type { GeneratedFile } from "./generators/types.js";

export interface GenerateOptions {
  configPath: string;
  outputDir: string;
}

export async function generate(opts: GenerateOptions): Promise<void> {
  const { configPath, outputDir } = opts;

  // Step 1: Load + validate config
  log.step("Loading and validating config...");
  const config = await loadConfig(configPath);
  log.success(`Config loaded: ${config.app.name}`);
  log.info(`Models: ${config.derivedModels.map((m) => m.pascal).join(", ") || "none"}`);
  log.banner(config.app.name);

  // Step 2: Generate color palettes
  log.step("Generating color palettes...");
  const palettes = generatePalettes(config.colors);
  log.success(`Palettes generated for primary (${config.colors.primary}), secondary, accent`);

  // Step 3: Copy bundled template
  log.step("Scaffolding Next.js project...");
  const projectDir = await scaffoldProject(outputDir, config.app.slug);
  log.success(`Project scaffolded at ${projectDir}`);

  // Step 4: Install dependencies
  log.step("Installing dependencies...");
  await installDependencies(projectDir);
  log.success("All dependencies installed");

  // Step 5: Collect all generated files
  log.step("Generating files...");
  const allFiles: GeneratedFile[] = [
    ...generateConfigFiles(config),
    ...generateLib(),
    ...generateAuth(config),
    ...generateDeploy(config),
    ...generateDatabase(config),
    ...generateStyles(config, palettes),
    ...generateComponents(config),
    ...generatePages(config),
    ...generateApiRoutes(config),
    ...generateModelPages(config),
    ...generateMeta(config),
  ];
  log.success(`${allFiles.length} files generated`);

  // Step 6: Write files to disk
  log.step("Writing files to disk...");
  // Remove the template's placeholder layout (generators provide the real one)
  const defaultPage = join(projectDir, "src/app/layout.tsx");
  try { await rm(defaultPage); } catch { /* doesn't exist */ }
  for (const file of allFiles) {
    const fullPath = join(projectDir, file.path);
    await writeFile(fullPath, file.content);
  }
  log.success(`${allFiles.length} files written`);

  // Step 7: Patch package.json
  log.step("Patching package.json...");
  const pkgPath = join(projectDir, "package.json");
  const pkgRaw = await readFile(pkgPath, "utf-8");
  const pkg = JSON.parse(pkgRaw);
  const patches = getPackageJsonPatches(config);
  Object.assign(pkg, { ...pkg, ...patches, scripts: { ...pkg.scripts, ...patches.scripts as Record<string, string> } });
  await nodeWriteFile(pkgPath, JSON.stringify(pkg, null, 2) + "\n", "utf-8");
  log.success("package.json patched with scripts and prisma seed config");

  // Step 8: Run prisma generate
  log.step("Running prisma generate...");
  try {
    // Prisma generate and Next.js build need DATABASE_URL in the env.
    // Write a placeholder .env so the prisma client can be generated
    // and the app can build. User must replace with real values before running.
    const envFile = join(projectDir, ".env");
    const hasEnv = await readFile(envFile, "utf-8").catch(() => null);
    if (!hasEnv) {
      await nodeWriteFile(
        envFile,
        'DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder"\nNEXTAUTH_SECRET="placeholder-secret-change-me"\nNEXTAUTH_URL="http://localhost:3000"\n',
        "utf-8"
      );
    }
    await exec("pnpm exec prisma generate", { cwd: projectDir });
    log.success("Prisma client generated");
  } catch {
    log.warn("Prisma generate failed — run manually after setting DATABASE_URL");
  }

  // Step 9: Summary
  log.step("Done!");
  log.done(projectDir, config.app.slug);
}
