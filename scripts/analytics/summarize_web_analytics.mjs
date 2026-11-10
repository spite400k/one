#!/usr/bin/env node
/**
 * Summarize delta between the last two Web Analytics snapshots.
 *
 * Usage:
 *   node scripts/analytics/summarize_web_analytics.mjs --repo <REPO> [--out path.md] [--window-days 7]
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
  parseArg,
} from "./lib/webAnalytics.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

async function main() {
  const argv = process.argv.slice(2);
  const repo = parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const out = parseArg("--out", argv);
  const preferRaw = parseArg("--window-days", argv);
  const preferWindowDays =
    preferRaw == null ? 7 : Math.max(1, Math.floor(Number(preferRaw) || 7));

  const historyPath = path.join(repo, "data/analytics/history.json");
  const history = readJson(historyPath, []);
  const { current, previous, usedWindowDays } = getPreferredSnapshotPair(
    history,
    { preferWindowDays },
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
  const today = new Date().toISOString().slice(0, 10);

  const md = buildAnalyticsSummaryMarkdown({
    current,
    previous,
    totalsDelta,
    pathDeltas,
    referrerDeltas,
    signals,
    today,
    usedWindowDays,
  });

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
