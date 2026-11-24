#!/usr/bin/env node
/**
 * Summarize delta between the last two Web Analytics snapshots (per site).
 *
 * Usage:
 *   node scripts/analytics/summarize_web_analytics.mjs --repo <REPO> [--out path.md] [--window-days 7]
 *   node scripts/analytics/summarize_web_analytics.mjs --repo <REPO> --site-id kyonyu-av
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildAnalyticsSummaryMarkdown,
  computeBreakdownDeltas,
  computeTotalsDelta,
  detectSignals,
  getPreferredSnapshotPair,
  historyPathForSite,
  parseArg,
  parseWatchSites,
} from "./lib/webAnalytics.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WATCH_SITES_REL = "data/analytics/watch-sites.json";

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

/**
 * @param {string} repo
 * @param {string} siteId
 * @param {number} preferWindowDays
 * @param {string} today
 */
function summarizeSite(repo, siteId, preferWindowDays, today) {
  const historyPath = historyPathForSite(repo, siteId);
  const history = readJson(historyPath, []);
  const { current, previous, usedWindowDays } = getPreferredSnapshotPair(
    history,
    { preferWindowDays, siteId },
  );

  const totalsDelta = computeTotalsDelta(current, previous);
  const pathDeltas = previous
    ? computeBreakdownDeltas(current, previous, "topPaths", {
        minDelta: 5,
        limit: 10,
      })
    : [];
  const referrerDeltas = previous
    ? computeBreakdownDeltas(current, previous, "topReferrers", {
        minDelta: 3,
        limit: 8,
      })
    : [];
  const signals = detectSignals(current, previous);

  return buildAnalyticsSummaryMarkdown({
    current,
    previous,
    totalsDelta,
    pathDeltas,
    referrerDeltas,
    signals,
    today,
    usedWindowDays,
    siteId,
  });
}

async function main() {
  const argv = process.argv.slice(2);
  const repo = parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const out = parseArg("--out", argv);
  const siteIdArg = parseArg("--site-id", argv) || "";
  const preferRaw = parseArg("--window-days", argv);
  const preferWindowDays =
    preferRaw == null ? 7 : Math.max(1, Math.floor(Number(preferRaw) || 7));
  const today = new Date().toISOString().slice(0, 10);

  /** @type {string[]} */
  let siteIds = [];
  if (siteIdArg) {
    siteIds = [siteIdArg];
  } else {
    const watchPath = path.join(repo, WATCH_SITES_REL);
    if (fs.existsSync(watchPath)) {
      const config = parseWatchSites(readJson(watchPath, { sites: [] }));
      siteIds = config.sites.filter((s) => s.enabled !== false).map((s) => s.id);
    }
    // Always include legacy root history if present and no sites configured
    if (siteIds.length === 0) {
      siteIds = [""];
    }
  }

  const parts = [];
  for (const siteId of siteIds) {
    parts.push(summarizeSite(repo, siteId, preferWindowDays, today));
  }
  const md = parts.join("\n");

  if (out) {
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, md, "utf8");
    console.log(`[summarize_web_analytics] wrote ${out}`);
  } else {
    process.stdout.write(md);
  }
}

main().catch((err) => {
  console.error("[summarize_web_analytics] failed:", err?.message || err);
  process.exit(1);
});
