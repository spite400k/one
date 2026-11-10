#!/usr/bin/env node
/**
 * Summarize delta between the last two rank-history snapshots.
 * Prefers windowDays=28 (or --window-days) for Layer2-ready deltas.
 *
 * Usage:
 *   node scripts/seo/summarize_rank_delta.mjs --repo <REPO> [--out path.md] [--window-days 28]
 *   node scripts/seo/summarize_rank_delta.mjs --repo <REPO> --history data/seo/bing-rank-history.json \
 *        --candidates data/seo/bing-discovered-candidates.json --skip-inspection
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  computeLargeDeltas,
  getPreferredSnapshotPair,
  hasFlag,
  parseArg,
} from "./lib/rankHistory.mjs";
import { buildSummaryMarkdown } from "./lib/summaryMarkdown.mjs";
import { buildInspectionSummaryMarkdown } from "./lib/urlInspection.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

async function main() {
  const argv = process.argv.slice(2);
  const repo =
    parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const out = parseArg("--out", argv);
  const preferRaw = parseArg("--window-days", argv);
  const preferWindowDays =
    preferRaw == null ? 28 : Math.max(1, Math.floor(Number(preferRaw) || 28));
  const skipInspection = hasFlag("--skip-inspection", argv);

  const historyPath = path.resolve(
    repo,
    parseArg("--history", argv) || "data/seo/rank-history.json",
  );
  const watchwordsPath = path.join(repo, "data/seo/watchwords.json");
  const candidatesPath = path.resolve(
    repo,
    parseArg("--candidates", argv) || "data/seo/discovered-candidates.json",
  );
  const inspectionPath = path.join(repo, "data/seo/index-inspection.json");

  const history = readJson(historyPath, []);
  const watchwords = readJson(watchwordsPath, []);
  const candidates = readJson(candidatesPath, { candidates: [] });
  const { current, previous, usedWindowDays } = getPreferredSnapshotPair(
    history,
    { preferWindowDays },
  );
  const deltas = computeLargeDeltas(current, previous);
  const today = new Date().toISOString().slice(0, 10);

  const parts = [
    buildSummaryMarkdown({
      current,
      previous,
      deltas,
      watchwords,
      candidates,
      today,
      usedWindowDays,
    }),
  ];

  if (!skipInspection) {
    const inspectionHistory = readJson(inspectionPath, []);
    const latestInspection = Array.isArray(inspectionHistory)
      ? inspectionHistory[inspectionHistory.length - 1]
      : null;
    parts.push(buildInspectionSummaryMarkdown(latestInspection));
  }

  const md = parts.join("\n");

  if (out) {
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, md, "utf8");
    console.log(`[summarize_rank_delta] wrote ${out}`);
  } else {
    process.stdout.write(md);
  }
}

main().catch((err) => {
  console.error("[summarize_rank_delta] failed:", err?.message || err);
  process.exit(1);
});
