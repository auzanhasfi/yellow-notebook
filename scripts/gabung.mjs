// Gabungkan semua data/runs/*.json menjadi data/runs.js (dibaca index.html, juga dari file://)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "data", "runs");
const runs = readdirSync(dir)
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")))
  .sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
writeFileSync(join(root, "data", "runs.js"), "window.RUNS = " + JSON.stringify(runs, null, 1) + ";\n");
console.log(`runs.js: ${runs.length} run`);
