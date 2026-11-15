#!/usr/bin/env node
/**
 * Fetch GSC Search Analytics for watchwords and append to data/seo/rank-history.json.
 *
 * Writes:
 *   - daily snapshot (windowDays=1) unless --no-daily
 *   - optional N-day aggregate (--window-days N, default 7; use 0 to skip)
 *
 * Usage:
 *   node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append --site-id <SITE_ID>
 *   node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append [--site-url URL] [--date YYYY-MM-DD]
 *   node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append --window-days 7
 *   node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append --fixture path/to/gsc-rows.json
 *
 * Auth:
 *   GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
 *   or GSC_SERVICE_ACCOUNT_JSON env (inline JSON; written to temp file)
 *
 * Fixture format: { "rows": [ { "keys": ["query","pageUrl"], "clicks", "impressions", "ctr", "position" } ] }
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import {
  defaultSnapshotDate,
  findDiscoveredCandidates,
  hasFlag,
  matchWatchwordRows,
  normalizeKeyword,
  parseArg,
  upsertHistorySnapshot,
  windowStartDate,
} from "./lib/rankHistory.mjs";
import {
  findRankWatchSite,
  resolveSeoDataPaths,
} from "./lib/siteDataPaths.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
dotenv.config({ path: path.join(repoRoot, ".env.local"), quiet: true });
dotenv.config({ path: path.join(repoRoot, ".env"), quiet: true });
const ROW_LIMIT = 25000;
/** Low-traffic sites need a longer aggregation window than 7 days. */
const DEFAULT_WINDOW_DAYS = 28;

function usage() {
  console.error(`Usage:
  node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append --site-id <SITE_ID>
       [--site-url URL] [--date YYYY-MM-DD] [--window-days N] [--no-daily]
  node scripts/seo/fetch_gsc_ranks.mjs --repo <REPO> --append --fixture <JSON>`);
  process.exit(1);
}

function readJson(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

async function ensureCredentials() {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return process.env.GOOGLE_APPLICATION_CREDENTIALS;
  }
  const inline = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (!inline) return null;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gsc-sa-"));
  const file = path.join(dir, "service-account.json");
  fs.writeFileSync(file, inline, "utf8");
  process.env.GOOGLE_APPLICATION_CREDENTIALS = file;
  return file;
}

/**
 * @param {string} siteUrl
 * @param {string} startDate YYYY-MM-DD
 * @param {string} endDate YYYY-MM-DD
 */
async function fetchGscRows(siteUrl, startDate, endDate) {
  await ensureCredentials();
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error(
      "Missing GSC credentials. Set GOOGLE_APPLICATION_CREDENTIALS or GSC_SERVICE_ACCOUNT_JSON.",
    );
  }

  const { google } = await import("googleapis");
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
  });
  const webmasters = google.webmasters({ version: "v3", auth });

  const res = await webmasters.searchanalytics.query({
    siteUrl,
    requestBody: {
      startDate,
      endDate,
      dimensions: ["query", "page"],
      rowLimit: ROW_LIMIT,
    },
  });

  return res.data.rows || [];
}

function loadFixtureRows(fixturePath) {
  const raw = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw.rows)) return raw.rows;
  throw new Error(`Fixture must be an array or { rows: [] }: ${fixturePath}`);
}

/**
 * @param {object} params
 */
function buildSnapshot({
  endDate,
  startDate,
  windowDays,
  siteUrl,
  source,
  gscRows,
  matched,
  discoveredCount,
  fixture,
}) {
  return {
    date: endDate,
    startDate,
    endDate,
    windowDays,
    source,
    siteUrl,
    fetchedAt: new Date().toISOString(),
    rows: matched,
    meta: {
      gscRowCount: gscRows.length,
      matchedCount: matched.length,
      matchedNonZero: matched.filter((r) => (r.impressions || 0) > 0).length,
      discoveredCount,
      fixture: fixture || null,
    },
  };
}

async function main() {
  const argv = process.argv.slice(2);
  if (hasFlag("--help", argv) || hasFlag("-h", argv)) usage();

  const repo =
    parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const siteId = parseArg("--site-id", argv);
  const cliSiteUrl = parseArg("--site-url", argv);
  let siteUrl = cliSiteUrl || process.env.GSC_SITE_URL || "";
  if (siteId) {
    const entry = findRankWatchSite(repo, siteId);
    siteUrl = cliSiteUrl || entry.gscSiteUrl;
  }
  if (!siteUrl) {
    console.error("Missing --site-id or --site-url / GSC_SITE_URL.");
    usage();
  }
  const endDate = parseArg("--date", argv) || defaultSnapshotDate();
  const fixture = parseArg("--fixture", argv);
  const append = hasFlag("--append", argv);
  const noDaily = hasFlag("--no-daily", argv);
  const writeDaily = !noDaily;

  const windowDaysRaw = parseArg("--window-days", argv);
  const windowDays =
    windowDaysRaw == null
      ? DEFAULT_WINDOW_DAYS
      : Math.max(0, Math.floor(Number(windowDaysRaw) || 0));
  const writeWindow = windowDays >= 2;

  if (!append) {
    console.error("--append is required (rank-history is append/upsert only).");
    usage();
  }
  if (!writeDaily && !writeWindow) {
    console.error("Nothing to write: enable daily and/or --window-days >= 2.");
    usage();
  }

  const paths = resolveSeoDataPaths(repo, { siteId });
  const watchwordsPath = paths.watchwordsPath;
  const historyPath = paths.historyPath;
  const candidatesPath = paths.candidatesPath;

  const watchwords = readJson(watchwordsPath, []);
  if (!Array.isArray(watchwords)) {
    throw new Error(`watchwords.json must be an array: ${watchwordsPath}`);
  }

  console.log(`[fetch_gsc_ranks] repo=${repo}`);
  if (siteId) console.log(`[fetch_gsc_ranks] siteId=${siteId}`);
  console.log(`[fetch_gsc_ranks] site=${siteUrl} endDate=${endDate}`);
  console.log(
    `[fetch_gsc_ranks] watchwords=${watchwords.length} daily=${writeDaily} windowDays=${writeWindow ? windowDays : 0}`,
  );

  const known = new Set(
    watchwords.map((w) => normalizeKeyword(w.keyword)).filter(Boolean),
  );
  const source = fixture ? "fixture" : "gsc";
  let history = readJson(historyPath, []);
  /** @type {object[]|null} */
  let discoveryRows = null;
  let discoveryDate = endDate;

  async function loadRows(startDate, rangeEnd) {
    if (fixture) return loadFixtureRows(path.resolve(fixture));
    return fetchGscRows(siteUrl, startDate, rangeEnd);
  }

  if (writeDaily) {
    const startDate = endDate;
    const gscRows = await loadRows(startDate, endDate);
    console.log(`[fetch_gsc_ranks] daily gsc rows=${gscRows.length}`);
    const matched = matchWatchwordRows(gscRows, watchwords);
    const discovered = findDiscoveredCandidates(gscRows, known, 20);
    if (!writeWindow) {
      discoveryRows = gscRows;
      discoveryDate = endDate;
    }
    const snapshot = buildSnapshot({
      endDate,
      startDate,
      windowDays: 1,
      siteUrl,
      source,
      gscRows,
      matched,
      discoveredCount: discovered.length,
      fixture,
    });
    history = upsertHistorySnapshot(history, snapshot);
    console.log(
      `[fetch_gsc_ranks] daily matchedNonZero=${snapshot.meta.matchedNonZero}/${matched.length}`,
    );
  }

  if (writeWindow) {
    const startDate = windowStartDate(endDate, windowDays);
    const gscRows = await loadRows(startDate, endDate);
    console.log(
      `[fetch_gsc_ranks] window ${startDate}..${endDate} gsc rows=${gscRows.length}`,
    );
    const matched = matchWatchwordRows(gscRows, watchwords);
    const discovered = findDiscoveredCandidates(gscRows, known, 20);
    discoveryRows = gscRows;
    discoveryDate = endDate;
    const snapshot = buildSnapshot({
      endDate,
      startDate,
      windowDays,
      siteUrl,
      source,
      gscRows,
      matched,
      discoveredCount: discovered.length,
      fixture,
    });
    history = upsertHistorySnapshot(history, snapshot);
    console.log(
      `[fetch_gsc_ranks] window matchedNonZero=${snapshot.meta.matchedNonZero}/${matched.length}`,
    );
  }

  const discovered = findDiscoveredCandidates(discoveryRows || [], known, 20);
  writeJson(historyPath, history);
  writeJson(candidatesPath, {
    date: discoveryDate,
    windowDays: writeWindow ? windowDays : 1,
    generatedAt: new Date().toISOString(),
    note: "Not auto-registered. Review before adding to watchwords.json.",
    candidates: discovered,
  });

  console.log(
    `[fetch_gsc_ranks] wrote ${historyPath} (snapshots=${history.length})`,
  );
  console.log(
    `[fetch_gsc_ranks] wrote ${candidatesPath} (candidates=${discovered.length})`,
  );
}

main().catch((err) => {
  console.error("[fetch_gsc_ranks] failed:", err?.message || err);
  process.exit(1);
});
