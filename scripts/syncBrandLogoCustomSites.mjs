/**
 * public/img/<siteId>/logo-240.webp / og-1200x630.webp の有無を列挙し、
 * brandLogoCustomSites.json / brandOgCustomSites.json を更新する。
 * shared / sample は除外。
 */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const imgRoot = path.join(process.cwd(), "public", "img");
const skip = new Set(["shared", "sample"]);

const siteDirs = readdirSync(imgRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !skip.has(d.name))
  .map((d) => d.name)
  .sort();

function writeList(fileName, assetFile) {
  const siteIds = siteDirs.filter((id) =>
    existsSync(path.join(imgRoot, id, assetFile)),
  );
  const outPath = path.join(process.cwd(), "src", "lib", fileName);
  writeFileSync(outPath, `${JSON.stringify(siteIds, null, 2)}\n`, "utf8");
  console.log(`wrote ${outPath} (${siteIds.length} sites)`);
  console.log(siteIds.join(", ") || "(none)");
}

writeList("brandLogoCustomSites.json", "logo-240.webp");
writeList("brandOgCustomSites.json", "og-1200x630.webp");
