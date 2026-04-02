import { exec } from "../utils/exec.js";
import * as log from "../utils/logger.js";
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { realpathSync } from "node:fs";

/** Run create-next-app to scaffold the base project */
export async function scaffoldProject(outputDir: string, appSlug: string): Promise<string> {
  // Ensure the output directory exists
  mkdirSync(outputDir, { recursive: true });

  // Resolve symlinks (macOS /tmp → /private/tmp)
  const realOutputDir = realpathSync(outputDir);
  const projectDir = join(realOutputDir, appSlug);

  // Check if project directory already exists
  if (existsSync(projectDir)) {
    log.warn(`Directory ${projectDir} already exists, skipping create-next-app`);
    return projectDir;
  }

  await exec(
    `npx create-next-app@latest ${appSlug} ` +
      `--typescript --tailwind --eslint --app --src-dir ` +
      `--import-alias "@/*" --no-turbopack --yes`,
    { cwd: realOutputDir }
  );

  return projectDir;
}

/** Install all runtime + dev dependencies */
export async function installDependencies(projectDir: string): Promise<void> {
  const runtimeDeps = [
    "@neondatabase/serverless",
    "@prisma/adapter-neon",
    "@prisma/client",
    "bcryptjs",
    "class-variance-authority",
    "clsx",
    "dotenv",
    "framer-motion",
    "lucide-react",
    "next-auth@beta",
    "next-themes",
    "react-hook-form",
    "tailwind-merge",
    "ws",
    "zod",
    "@hookform/resolvers",
  ];

  const devDeps = [
    "@tailwindcss/postcss",
    "@types/bcryptjs",
    "@types/node",
    "@types/react",
    "@types/react-dom",
    "@types/ws",
    "eslint",
    "eslint-config-next",
    "prisma",
    "tailwindcss",
    "tsx",
    "typescript",
  ];

  await exec(`npm install ${runtimeDeps.join(" ")}`, { cwd: projectDir });
  await exec(`npm install -D ${devDeps.join(" ")}`, { cwd: projectDir });
}
