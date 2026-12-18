import { access, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../../", import.meta.url));

export const resolveFromRoot = (...parts) => path.join(ROOT, ...parts);

export async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

export async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

// Writes to a temporary file first, so an interrupted run never leaves half a JSON file behind.
export async function writeJson(file, data) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(temporary, file);
}

export const hasFlag = (flag) => process.argv.includes(flag);

export const today = () => new Date().toISOString().slice(0, 10);

// Runs `worker` over `items` with at most `concurrency` calls in flight.
// Results keep the order of `items`.
export async function mapPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const index = next++;
      results[index] = await worker(items[index], index);
    }
  }
  const lanes = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: lanes }, run));
  return results;
}
