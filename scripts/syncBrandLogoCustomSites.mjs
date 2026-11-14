/**
 * public/img/<siteId>/logo-240.webp が存在するサイトを列挙し、
 * src/lib/brandLogoCustomSites.json を更新する。
 * shared / sample は除外。
 */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const imgRoot = path.join(process.cwd(), "public", "img");
const outPath = path.join(process.cwd(), "src", "lib", "brandLogoCustomSites.json");
const skip = new Set(["shared", "sample"]);

const siteIds = readdirSync(imgRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !skip.has(d.name))
  .map((d) => d.name)
  .filter((id) =>
    existsSync(path.join(imgRoot, id, "logo-240.webp")),
  )
  .sort();

writeFileSync(outPath, `${JSON.stringify(siteIds, null, 2)}\n`, "utf8");
console.log(`wrote ${outPath} (${siteIds.length} sites)`);
console.log(siteIds.join(", "));
