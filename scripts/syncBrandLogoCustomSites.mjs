/**
 * public/img/<siteId>/ の専用アセット有無を列挙し、
 * brandLogoCustomSites.json / brandOgCustomSites.json /
 * brandPlaceholderCustomSites.json を更新する。
 * shared / sample は除外。
 *
 * プレースホルダは 240 と 120 の両方が揃っているサイトのみ専用扱い。
 */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const imgRoot = path.join(process.cwd(), "public", "img");
const skip = new Set(["shared", "sample"]);

const siteDirs = readdirSync(imgRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !skip.has(d.name))
  .map((d) => d.name)
  .sort();

function writeList(fileName, predicate) {
  const siteIds = siteDirs.filter(predicate);
  const outPath = path.join(process.cwd(), "src", "lib", fileName);
  writeFileSync(outPath, `${JSON.stringify(siteIds, null, 2)}\n`, "utf8");
  console.log(`wrote ${outPath} (${siteIds.length} sites)`);
  console.log(siteIds.join(", ") || "(none)");
}

writeList("brandLogoCustomSites.json", (id) =>
  existsSync(path.join(imgRoot, id, "logo-240.webp")),
);
writeList("brandOgCustomSites.json", (id) =>
  existsSync(path.join(imgRoot, id, "og-1200x630.webp")),
);
writeList(
  "brandPlaceholderCustomSites.json",
  (id) =>
    existsSync(path.join(imgRoot, id, "placeholder-240.webp")) &&
    existsSync(path.join(imgRoot, id, "placeholder-120.webp")),
);
