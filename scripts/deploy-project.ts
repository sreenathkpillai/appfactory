#!/usr/bin/env npx tsx
/**
 * Deploy a composed project to a new GitHub repository.
 *
 * Usage:
 *   npx tsx scripts/deploy-project.ts <project-dir> [--org <github-org>] [--public]
 *
 * Prerequisites:
 *   - gh CLI authenticated (gh auth login)
 *   - git installed
 */

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename, resolve } from "node:path";

function run(cmd: string, opts?: { cwd?: string }): string {
  return execSync(cmd, { encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"], ...opts }).trim();
}

function main() {
  const args = process.argv.slice(2);
  const projectDir = resolve(args[0] ?? "");
  const orgIndex = args.indexOf("--org");
  const org = orgIndex !== -1 ? args[orgIndex + 1] : undefined;
  const isPublic = args.includes("--public");

  if (!projectDir || !existsSync(projectDir)) {
    console.error("Usage: npx tsx scripts/deploy-project.ts <project-dir> [--org <org>] [--public]");
    process.exit(1);
  }

  const repoName = basename(projectDir);
  const visibility = isPublic ? "--public" : "--private";
  const fullName = org ? `${org}/${repoName}` : repoName;

  console.log(`\nDeploying ${repoName}...`);

  // Initialize git if needed
  if (!existsSync(`${projectDir}/.git`)) {
    console.log("  Initializing git repository...");
    run("git init", { cwd: projectDir });
    run("git add -A", { cwd: projectDir });
    run('git commit -m "feat: initial project from App Factory"', { cwd: projectDir });
  }

  // Create GitHub repo
  console.log(`  Creating GitHub repo: ${fullName} (${isPublic ? "public" : "private"})...`);
  try {
    const orgFlag = org ? `--org ${org}` : "";
    run(`gh repo create ${fullName} ${visibility} ${orgFlag} --source . --push`, { cwd: projectDir });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("already exists")) {
      console.log("  Repo already exists, pushing...");
      run(`git remote add origin https://github.com/${fullName}.git`, { cwd: projectDir });
      run("git push -u origin main", { cwd: projectDir });
    } else {
      throw err;
    }
  }

  // Get the URL
  const url = run("gh repo view --json url -q .url", { cwd: projectDir });
  console.log(`\n  Deployed: ${url}`);
  console.log(`\n  Next steps:`);
  console.log(`    1. Set environment variables (DATABASE_URL, NEXTAUTH_SECRET)`);
  console.log(`    2. Connect to Vercel/Netlify for hosting, or deploy to EC2`);
  console.log(`    3. Run: npx prisma db push && npx prisma db seed`);
}

main();
