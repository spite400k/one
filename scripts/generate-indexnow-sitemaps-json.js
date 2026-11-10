/**
 * public/sitemap-*.xml（ルートの sitemap.xml は除外）の <loc> を読み取り、
 * 各ファイルごとに IndexNow バッチ送信用 JSON を indexnow-submit-bat/indexnow-<sitemap名>.json に出力する
 * （例: sitemap-actress.xml → indexnow-sitemap-actress.json）。送信用 bat と同じフォルダ。
 * https://www.indexnow.org/documentation
 *
 * 使い方:
 *   node scripts/generate-indexnow-sitemaps-json.js
 *
 * 環境変数 INDEXNOW_KEY があれば埋め込む。なければプレースホルダのまま。
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const INDEXNOW_DIR = path.join(ROOT, "indexnow-submit-bat");

const key = process.env.INDEXNOW_KEY || "978d277ffa3b41118c9d4f04792fabe8";

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].trim());
}

const sitemapFiles = fs
  .readdirSync(PUBLIC)
  .filter((name) => name.startsWith("sitemap-") && name.endsWith(".xml"))
  .sort();

if (sitemapFiles.length === 0) {
  console.error("No public/sitemap-*.xml files found.");
  process.exit(1);
}

fs.mkdirSync(INDEXNOW_DIR, { recursive: true });

let wrote = 0;
for (const file of sitemapFiles) {
  const sitemapPath = path.join(PUBLIC, file);
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const urlList = extractLocs(xml);

  if (urlList.length === 0) {
    console.warn("Skip (no <loc>):", file);
    continue;
  }

  const base = file.slice(0, -".xml".length);
  const outPath = path.join(INDEXNOW_DIR, `indexnow-${base}.json`);

  const first = new URL(urlList[0]);
  const host = first.host;
  const keyLocation =
    process.env.INDEXNOW_KEY_LOCATION || `https://${host}/${key}.txt`;

  const payload = {
    host,
    key,
    keyLocation,
    urlList,
  };

  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf8");
  console.log("Wrote", path.relative(ROOT, outPath), "urls:", urlList.length);
  wrote += 1;
}

if (wrote === 0) {
  console.error("No JSON files written.");
  process.exit(1);
}

console.log("Done. Files:", wrote);
