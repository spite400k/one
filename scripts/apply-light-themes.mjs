/**
 * videoc / comic サイトの theme をライト（案A）に更新する。
 * 実行: node scripts/apply-light-themes.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();

/** @type {Record<string, { background: string; surface: string; accent: string }>} */
const LIGHT_THEMES = {
  "gyaru-videoc": {
    background: "#e6f7fa",
    surface: "#ffffff",
    accent: "#0891b2",
  },
  "menseste-videoc": {
    background: "#e8f7f1",
    surface: "#ffffff",
    accent: "#059669",
  },
  "hametori-videoc": {
    background: "#faf0e8",
    surface: "#ffffff",
    accent: "#c2410c",
  },
  "nanpa-videoc": {
    background: "#e8f0fa",
    surface: "#ffffff",
    accent: "#2563eb",
  },
  "massage-videoc": {
    background: "#e5f4fb",
    surface: "#ffffff",
    accent: "#0284c7",
  },
  "pocchari-videoc": {
    background: "#f2f7e8",
    surface: "#ffffff",
    accent: "#65a30d",
  },
  "futanari-comic": {
    background: "#faf0f2",
    surface: "#ffffff",
    accent: "#e11d48",
  },
  "ntr-comic": {
    background: "#f3effa",
    surface: "#ffffff",
    accent: "#6d28d9",
  },
  "gyaru-comic": {
    background: "#faf0f5",
    surface: "#ffffff",
    accent: "#be185d",
  },
  "nyotaika-comic": {
    background: "#eef0fa",
    surface: "#ffffff",
    accent: "#4f46e5",
  },
  "shyuchi-comic": {
    background: "#eaf7f5",
    surface: "#ffffff",
    accent: "#0f766e",
  },
  "kosoku-comic": {
    background: "#faf3ea",
    surface: "#ffffff",
    accent: "#92400e",
  },
  "shokushu-comic": {
    background: "#eaf7ef",
    surface: "#ffffff",
    accent: "#15803d",
  },
};

for (const [id, patch] of Object.entries(LIGHT_THEMES)) {
  const path = join(ROOT, "sites", `${id}.json`);
  const json = JSON.parse(readFileSync(path, "utf8"));
  json.theme = {
    ...json.theme,
    ...patch,
    appearance: "light",
  };
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`, "utf8");
  console.log(`updated ${id}`);
}

console.log(`done: ${Object.keys(LIGHT_THEMES).length} sites`);
