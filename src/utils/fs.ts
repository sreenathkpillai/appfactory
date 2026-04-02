import { mkdir, writeFile as nodeWriteFile } from "node:fs/promises";
import { dirname } from "node:path";

/** Write a file, creating parent directories as needed. */
export async function writeFile(filePath: string, content: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true });
  await nodeWriteFile(filePath, content, "utf-8");
}
