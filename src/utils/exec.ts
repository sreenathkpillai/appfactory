import { spawn } from "node:child_process";

export interface ExecOptions {
  cwd: string;
  silent?: boolean;
}

/** Run a shell command with streaming output. Returns the exit code. */
export function exec(command: string, opts: ExecOptions): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd: opts.cwd,
      shell: true,
      stdio: opts.silent ? "pipe" : "inherit",
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(0);
      } else {
        reject(new Error(`Command failed with exit code ${code}: ${command}`));
      }
    });
  });
}

/** Run a shell command and capture stdout. */
export function execCapture(command: string, opts: ExecOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, {
      cwd: opts.cwd,
      shell: true,
      stdio: ["inherit", "pipe", "pipe"],
    });

    let stdout = "";
    child.stdout?.on("data", (data) => { stdout += data.toString(); });
    child.stderr?.on("data", (data) => {
      if (!opts.silent) process.stderr.write(data);
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(stdout.trim());
      } else {
        reject(new Error(`Command failed with exit code ${code}: ${command}`));
      }
    });
  });
}
