import { exec } from "../utils/exec.js";
import * as log from "../utils/logger.js";
import { existsSync, mkdirSync, cpSync } from "node:fs";
import { join, dirname } from "node:path";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = join(__dirname, "../../template");

/** Copy the bundled Next.js template to create the project scaffold */
export async function scaffoldProject(outputDir: string, appSlug: string): Promise<string> {
  mkdirSync(outputDir, { recursive: true });
  const realOutputDir = realpathSync(outputDir);
  const projectDir = join(realOutputDir, appSlug);

  if (existsSync(projectDir)) {
    log.warn(`Directory ${projectDir} already exists, skipping scaffold`);
    return projectDir;
  }

  cpSync(TEMPLATE_DIR, projectDir, { recursive: true });

  return projectDir;
}

/** Install all runtime + dev dependencies in the generated project */
export async function installDependencies(projectDir: string): Promise<void> {
  // The template's package.json already has all standard deps declared.
  // Features may have added additional deps via the assembler.
  // Just run pnpm install to resolve everything.
  await exec("pnpm install", { cwd: projectDir });
}
