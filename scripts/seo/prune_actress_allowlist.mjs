#!/usr/bin/env node
/**
 * GSC シグナルで女優 allowlist / sitemap を絞り込む。
 *
 * 残す条件（いずれか）:
 * - Coverage-Valid に含まれる
 * - 日本パフォーマンスでクリック > 0
 * - クロール済み未登録サンプルに含まれない（拒否未確認）
 *
 * Usage:
 *   node scripts/seo/prune_actress_allowlist.mjs
 *   node scripts/seo/prune_actress_allowlist.mjs --dry-run
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const dryRun = process.argv.includes("--dry-run");

const EXPORT_DIR = path.join(root, "data/seo/exports/2026-10-31");
const ACTRESS_RE = /^\/actress\/\d+$/;

function normalizePathname(pathname) {
  const trimmed = (pathname ?? "").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

function pathFromUrl(url) {
  try {
    return normalizePathname(new URL(url).pathname);
  } catch {
    return normalizePathname(url);
  }
}

/** Minimal RFC4180-ish CSV reader (header row required). */
function readCsv(filePath) {
  const text = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  const lines = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      continue;
    }
    if (ch === "\n" || (ch === "\r" && next === "\n")) {
      row.push(field);
      lines.push(row);
      row = [];
      field = "";
      if (ch === "\r") i += 1;
      continue;
    }
    if (ch === "\r") {
      row.push(field);
      lines.push(row);
      row = [];
      field = "";
      continue;
    }
    field += ch;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    lines.push(row);
  }

  const [header, ...body] = lines.filter((r) => r.some((c) => c.trim() !== ""));
  return body.map((cols) =>
    Object.fromEntries(header.map((key, idx) => [key, cols[idx] ?? ""])),
  );
}

function loadPathList(filePath) {
  const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return {
    file: json,
    paths: (json.paths ?? []).map(normalizePathname),
  };
}

function actressSet(paths) {
  return new Set(paths.filter((p) => ACTRESS_RE.test(p)));
}

const cniRows = readCsv(
  path.join(EXPORT_DIR, "クロール済み - インデックス未登録/表.csv"),
);
const cniActress = new Set(
  cniRows.map((r) => pathFromUrl(r.URL)).filter((p) => ACTRESS_RE.test(p)),
);

const validRows = readCsv(path.join(EXPORT_DIR, "Coverage-Valid/表.csv"));
const validActress = new Set(
  validRows.map((r) => pathFromUrl(r.URL)).filter((p) => ACTRESS_RE.test(p)),
);

const perfRows = readCsv(
  path.join(EXPORT_DIR, "Performance-on-Search_日本のみ/ページ.csv"),
);
const clicksByPath = new Map();
for (const row of perfRows) {
  const p = pathFromUrl(row["上位のページ"]);
  if (!ACTRESS_RE.test(p)) continue;
  const clicks = Number(row["クリック数"] ?? 0) || 0;
  clicksByPath.set(p, (clicksByPath.get(p) ?? 0) + clicks);
}

const indexablePath = path.join(root, "src/data/indexable-paths.json");
const gscPath = path.join(root, "src/data/gsc-indexed-paths.json");
const sitemapPath = path.join(root, "public/sitemap-actress.xml");

const indexable = loadPathList(indexablePath);
const gsc = loadPathList(gscPath);
const beforeActress = actressSet(indexable.paths);

function shouldKeepActress(actressPath) {
  if (validActress.has(actressPath)) return true;
  if ((clicksByPath.get(actressPath) ?? 0) > 0) return true;
  if (!cniActress.has(actressPath)) return true;
  return false;
}

const keepActress = new Set(
  [...beforeActress].filter((p) => shouldKeepActress(p)),
);
const dropped = [...beforeActress].filter((p) => !keepActress.has(p)).sort();

function filterPaths(paths) {
  return paths.filter((p) => !ACTRESS_RE.test(p) || keepActress.has(p));
}

console.log(
  JSON.stringify(
    {
      beforeActress: beforeActress.size,
      keepActress: keepActress.size,
      dropped: dropped.length,
      keepReasons: {
        coverageValid: [...keepActress].filter((p) => validActress.has(p))
          .length,
        withClicks: [...keepActress].filter(
          (p) => (clicksByPath.get(p) ?? 0) > 0,
        ).length,
        notInCniSample: [...keepActress].filter((p) => !cniActress.has(p))
          .length,
      },
      dryRun,
    },
    null,
    2,
  ),
);

if (dryRun) {
  console.log("Dropped sample:", dropped.slice(0, 10));
  process.exit(0);
}

const nextIndexable = {
  ...indexable.file,
  paths: filterPaths(indexable.paths),
};
const nextGsc = {
  ...gsc.file,
  source: `${gsc.file.source ?? "GSC indexed paths"} | actress pruned ${new Date()
    .toISOString()
    .slice(0, 10)} (drop CNI-rejected unless Valid/clicks)`,
  paths: filterPaths(gsc.paths),
};

fs.writeFileSync(indexablePath, `${JSON.stringify(nextIndexable, null, 2)}\n`);
fs.writeFileSync(gscPath, `${JSON.stringify(nextGsc, null, 2)}\n`);

let sitemap = fs.readFileSync(sitemapPath, "utf8");
const urlBlockRe =
  /<url>\s*<loc>https:\/\/www\.fanzaportal\.com(\/actress\/\d+)<\/loc>[\s\S]*?<\/url>\s*/g;
sitemap = sitemap.replace(urlBlockRe, (block, actressPath) =>
  keepActress.has(actressPath) ? block : "",
);
fs.writeFileSync(sitemapPath, sitemap);

const remaining = (sitemap.match(/<url>/g) || []).length;
console.log(
  `Wrote indexable actress=${filterPaths(indexable.paths).filter((p) => ACTRESS_RE.test(p)).length}, gsc actress=${filterPaths(gsc.paths).filter((p) => ACTRESS_RE.test(p)).length}, sitemap-actress urls=${remaining}`,
);
