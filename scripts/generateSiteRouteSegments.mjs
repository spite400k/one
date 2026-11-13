/**
 * SITE_ID に応じて page.tsx の dynamic/revalidate リテラルを書き換える。
 * Next.js は segment config の静的解析を要求するため、ビルド直前にリテラル化する。
 *
 * Usage:
 *   node scripts/generateSiteRouteSegments.mjs
 *   node scripts/generateSiteRouteSegments.mjs --reset   # コミット用 force-static に戻す
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { SITE_ROUTE_SEGMENT_TARGETS } from "./siteRouteSegmentTargets.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const BEGIN = "/* SITE_ROUTE_SEGMENT_BEGIN */";
const END = "/* SITE_ROUTE_SEGMENT_END */";
const BLOCK_RE = new RegExp(
  `${escapeRegExp(BEGIN)}[\\s\\S]*?${escapeRegExp(END)}`,
);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function resolveSiteId() {
  return (
    process.env.NEXT_PUBLIC_SITE_ID?.trim() ||
    process.env.SITE_ID?.trim() ||
    "kyonyu-av"
  );
}

function loadSiteConfig(siteId) {
  const sitePath = path.join(root, "sites", `${siteId}.json`);
  if (!fs.existsSync(sitePath)) {
    throw new Error(`Site config not found: ${sitePath}`);
  }
  return JSON.parse(fs.readFileSync(sitePath, "utf8"));
}

function isFloorAllowed(floorKey, site) {
  return (site.features?.floors ?? []).includes(floorKey);
}

function floorRouteSegment(floorKey, site, revalidateSeconds = 3600) {
  if (isFloorAllowed(floorKey, site)) {
    return { dynamic: "force-static", revalidate: revalidateSeconds };
  }
  return { dynamic: "force-dynamic", revalidate: false };
}

function actressHubRouteSegment(site, revalidateSeconds = 3600) {
  if (site.features?.showActressHub) {
    return { dynamic: "force-static", revalidate: revalidateSeconds };
  }
  return { dynamic: "force-dynamic", revalidate: false };
}

function defaultCommittedRouteSegment(revalidateSeconds = 3600) {
  return { dynamic: "force-static", revalidate: revalidateSeconds };
}

function formatRouteSegmentExports(segment) {
  const revalidateLiteral =
    segment.revalidate === false ? "false" : String(segment.revalidate);
  return [
    `export const dynamic = "${segment.dynamic}";`,
    `export const revalidate = ${revalidateLiteral};`,
  ].join("\n");
}

function applySiteRouteSegmentBlock(source, segment) {
  if (!BLOCK_RE.test(source)) {
    throw new Error("SITE_ROUTE_SEGMENT_BEGIN/END markers not found");
  }
  const block = [BEGIN, formatRouteSegmentExports(segment), END].join("\n");
  return source.replace(BLOCK_RE, block);
}

function segmentForTarget(target, site, reset) {
  if (reset) return defaultCommittedRouteSegment();
  if (target.kind === "actressHub") return actressHubRouteSegment(site);
  if (target.kind === "floor") return floorRouteSegment(target.floorKey, site);
  throw new Error(`Unknown target kind: ${target.kind}`);
}

function main() {
  const reset = process.argv.includes("--reset");
  const siteId = resolveSiteId();
  const site = reset ? null : loadSiteConfig(siteId);

  if (reset) {
    console.log("[generate:site-routes] reset → force-static (commit defaults)");
  } else {
    console.log(
      `[generate:site-routes] site=${siteId} floors=[${(site.features?.floors ?? []).join(",")}] showActressHub=${Boolean(site.features?.showActressHub)}`,
    );
  }

  let updated = 0;
  for (const target of SITE_ROUTE_SEGMENT_TARGETS) {
    const abs = path.join(root, target.file);
    const before = fs.readFileSync(abs, "utf8");
    const segment = segmentForTarget(target, site, reset);
    const after = applySiteRouteSegmentBlock(before, segment);
    if (after !== before) {
      fs.writeFileSync(abs, after, "utf8");
      updated += 1;
      console.log(
        `  ${target.file}: dynamic=${segment.dynamic} revalidate=${segment.revalidate}`,
      );
    }
  }
  console.log(`[generate:site-routes] done (changed ${updated} files)`);
}

main();
