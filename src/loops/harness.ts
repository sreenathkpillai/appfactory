import { type ChildProcess, spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const HARNESS_DIR = join(__dirname, "../../harness");

const STARTUP_TIMEOUT_MS = 15_000;

export interface HarnessInstance {
  url: string;
  port: number;
  process: ChildProcess;
}

/** Start the Vite dev server in the harness directory. */
export async function startHarness(port = 5173): Promise<HarnessInstance> {
  const child = spawn("pnpm", ["run", "dev", "--port", String(port)], {
    cwd: HARNESS_DIR,
    stdio: "pipe",
    env: { ...process.env, FORCE_COLOR: "0" },
  });

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Harness startup timeout")),
      STARTUP_TIMEOUT_MS
    );

    child.stdout?.on("data", (data: Buffer) => {
      const output = data.toString();
      if (output.includes("Local:") || output.includes("ready in")) {
        clearTimeout(timeout);
        resolve({ url: `http://localhost:${port}`, port, process: child });
      }
    });

    child.stderr?.on("data", (data: Buffer) => {
      const output = data.toString();
      // Vite sometimes logs to stderr; only reject on actual errors
      if (output.includes("Error") || output.includes("EADDRINUSE")) {
        clearTimeout(timeout);
        child.kill("SIGTERM");
        reject(new Error(`Harness failed to start: ${output.trim()}`));
      }
    });

    child.on("error", (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    child.on("close", (code) => {
      clearTimeout(timeout);
      if (code !== null && code !== 0) {
        reject(new Error(`Harness exited with code ${code}`));
      }
    });
  });
}

/** Stop the harness. */
export function stopHarness(instance: HarnessInstance): void {
  instance.process.kill("SIGTERM");
}

/** Build a preview URL for a component in the harness. */
export function getPreviewUrl(
  instance: HarnessInstance,
  componentPath: string,
  options?: { theme?: "light" | "dark"; wrapper?: string }
): string {
  const params = new URLSearchParams({ component: componentPath });
  if (options?.theme) params.set("theme", options.theme);
  if (options?.wrapper) params.set("wrapper", options.wrapper);
  return `${instance.url}?${params.toString()}`;
}
