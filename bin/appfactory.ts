#!/usr/bin/env npx tsx
import { Command } from "commander";
import { resolve } from "node:path";
import { generate } from "../src/index.js";

const program = new Command();

program
  .name("appfactory")
  .description("Generate a full Next.js CRUD app from a YAML config")
  .version("1.0.0");

program
  .command("generate")
  .description("Generate a new project from config")
  .requiredOption("-c, --config <path>", "Path to YAML config file")
  .option("-o, --output <dir>", "Output directory", ".")
  .action(async (opts: { config: string; output: string }) => {
    try {
      await generate({
        configPath: resolve(opts.config),
        outputDir: resolve(opts.output),
      });
    } catch (err) {
      console.error("\n  Error:", err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program.parse();
