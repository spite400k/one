#!/usr/bin/env node
/**
 * Classify GSC URL exports (e.g. "Crawled - currently not indexed") by page type.
 *
 * Accepts:
 *   - CSV with a URL column (header containing url / URL / ページ / Page)
 *   - Plain text / JSON array of URLs or paths
 *
 * Usage:
 *   node scripts/seo/classify_gsc_urls.mjs --input path/to/export.csv
 *   node scripts/seo/classify_gsc_urls.mjs --input path/to/urls.txt --out out.json
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");

function parseArg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : null;
}

/**
 * @param {string} raw
 * @returns {{ type: string, floor: string | null, path: string }}
 */
export function classifyPath(raw) {
  let p = String(raw || "").trim();
  if (!p) return { type: "empty", floor: null, path: "" };

  try {
    if (/^https?:\/\//i.test(p)) {
      const u = new URL(p);
      p = u.pathname || "/";
    }
  } catch {
    // keep as-is
  }

  p = p.split("?")[0].split("#")[0];
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);

  const floorMatch = p.match(
    /^\/(videoa|videoc|comic|digital_doujin|photo|ebook|anime)(?:\/|$)/,
  );
  const floor = floorMatch ? floorMatch[1] : null;

  if (p === "/") return { type: "home", floor: null, path: p };
  if (p === "/actress") return { type: "actress_hub", floor: null, path: p };
  if (/^\/actress\/\d+$/.test(p)) return { type: "actress_detail", floor: null, path: p };
  if (/^\/actress\//.test(p)) return { type: "actress_other", floor: null, path: p };

  if (/^\/ranking(\/|$)/.test(p)) return { type: "ranking", floor, path: p };
  if (/^\/(new|about|campaigns|dmm-premium)(\/|$)/.test(p)) {
    return { type: "static", floor: null, path: p };
  }

  if (floor && new RegExp(`^/${floor}/?$`).test(p)) {
    return { type: "floor", floor, path: p };
  }
  if (floor && new RegExp(`^/${floor}/genre/?$`).test(p)) {
    return { type: "genre_hub", floor, path: p };
  }
  if (floor && new RegExp(`^/${floor}/genre/[^/]+$`).test(p)) {
    return { type: "genre_detail", floor, path: p };
  }
  if (floor && new RegExp(`^/${floor}/[^/]+$`).test(p)) {
    return { type: `${floor}_detail`, floor, path: p };
  }

  if (/bltl\.|\/videos\//i.test(raw)) return { type: "legacy_or_subdomain", floor, path: p };
  return { type: "other", floor, path: p };
}

function extractUrls(text) {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const json = JSON.parse(trimmed);
      if (Array.isArray(json)) {
        return json.map((x) => (typeof x === "string" ? x : x.url || x.page || x.URL || "")).filter(Boolean);
      }
      if (Array.isArray(json.urls)) return json.urls;
      if (Array.isArray(json.rows)) {
        return json.rows.map((r) => r.url || r.page || r.keys?.[0] || "").filter(Boolean);
      }
    } catch {
      // fall through to line/csv parse
    }
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 0) return [];

  const header = lines[0];
  const cols = splitCsvLine(header);
  const urlCol = cols.findIndex((c) =>
    /^(url|page|ページ|アドレス|address)$/i.test(c.trim().replace(/^"|"$/g, "")),
  );

  if (urlCol >= 0 && lines.length > 1) {
    return lines.slice(1).map((line) => {
      const parts = splitCsvLine(line);
      return (parts[urlCol] || "").replace(/^"|"$/g, "").trim();
    }).filter(Boolean);
  }

  // plain list or CSV without recognized header: take first column / whole line if URL-like
  return lines
    .map((line) => {
      const first = splitCsvLine(line)[0]?.replace(/^"|"$/g, "").trim() || "";
      if (/^https?:\/\//i.test(first) || first.startsWith("/")) return first;
      const m = line.match(/https?:\/\/[^\s,"]+/i);
      return m ? m[0] : "";
    })
    .filter(Boolean);
}

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      cur += ch;
      continue;
    }
    if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function main() {
  const input = parseArg("--input");
  const out = parseArg("--out");
  if (!input) {
    console.error(`Usage:
  node scripts/seo/classify_gsc_urls.mjs --input <csv|txt|json> [--out <json>]`);
    process.exit(1);
  }

  const abs = path.isAbsolute(input) ? input : path.join(repoRoot, input);
  const text = fs.readFileSync(abs, "utf8");
  const urls = extractUrls(text);
  const classified = urls.map((url) => {
    const c = classifyPath(url);
    return { url, ...c };
  });

  /** @type {Record<string, number>} */
  const byType = {};
  /** @type {Record<string, number>} */
  const byFloor = {};
  for (const row of classified) {
    byType[row.type] = (byType[row.type] || 0) + 1;
    if (row.floor) byFloor[row.floor] = (byFloor[row.floor] || 0) + 1;
  }

  const sortedTypes = Object.entries(byType).sort((a, b) => b[1] - a[1]);
  const samplesByType = {};
  for (const [type] of sortedTypes) {
    samplesByType[type] = classified.filter((r) => r.type === type).slice(0, 8).map((r) => r.path);
  }

  const report = {
    source: path.relative(repoRoot, abs),
    total: classified.length,
    byType: Object.fromEntries(sortedTypes),
    byFloor,
    samplesByType,
    generatedAt: new Date().toISOString(),
  };

  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (out) {
    const outAbs = path.isAbsolute(out) ? out : path.join(repoRoot, out);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(outAbs, json, "utf8");
    console.log(`Wrote ${outAbs}`);
  }

  console.log(`Total URLs: ${report.total}`);
  console.log("By type:");
  for (const [type, n] of sortedTypes) {
    const pct = report.total ? ((n / report.total) * 100).toFixed(1) : "0";
    console.log(`  ${type}: ${n} (${pct}%)`);
  }
  if (Object.keys(byFloor).length) {
    console.log("By floor:");
    for (const [floor, n] of Object.entries(byFloor).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${floor}: ${n}`);
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("classify_gsc_urls.mjs")) {
  main();
}
