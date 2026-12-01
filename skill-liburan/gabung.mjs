// node skill-liburan/gabung.mjs → menggabungkan rencana.json + artikel/*.json ke data/artikel.js
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url));
const rencana = JSON.parse(readFileSync(join(root, "rencana.json"), "utf8"));
const dir = join(root, "artikel");
mkdirSync(dir, { recursive: true });
const artikel = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")))
  .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.bahasa.localeCompare(b.bahasa));
for (const a of artikel) for (const k of ["id", "tanggal", "bahasa", "hari_ke", "judul", "dek", "bagian", "broadcast"]) if (a[k] == null) throw new Error(`${a.id || "?"}: field ${k} kosong`);
mkdirSync(join(root, "data"), { recursive: true });
const pub = { seri: rencana.seri, hari: rencana.hari.map(({ ke, tanggal, skill, judul_id, judul_ms }) => ({ ke, tanggal, skill, judul_id, judul_ms })) };
writeFileSync(join(root, "data", "artikel.js"), "window.SKILL = " + JSON.stringify({ rencana: pub, artikel }) + ";\n");
console.log(`artikel.js: ${artikel.length} artikel`);
