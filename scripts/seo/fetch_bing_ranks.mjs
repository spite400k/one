#!/usr/bin/env node
/**
 * Fetch Bing Webmaster search performance for watchwords and append to
 * data/seo/bing-rank-history.json (separate from GSC rank-history.json).
 *
 * Bing returns QueryStats via GetQueryStats / GetPageQueryStats (no server-side
 * date filter — we filter client-side). Shape is normalized to the same row
 * format as GSC so matchWatchwordRows / summarize_rank_delta helpers apply.
 *
 * Writes:
 *   - daily snapshot (windowDays=1) unless --no-daily
 *   - optional N-day aggregate (--window-days N, default 28; use 0 to skip)
 *
 * Usage:
 *   node scripts/seo/fetch_bing_ranks.mjs --repo <REPO> --append [--site-url URL] [--date YYYY-MM-DD]
 *   node scripts/seo/fetch_bing_ranks.mjs --repo <REPO> --append --window-days 28
 *   node scripts/seo/fetch_bing_ranks.mjs --repo <REPO> --append --fixture path/to/bing-stats.json
 *
 * Auth / site (env — do not pass the API key on argv):
 *   BING_WEBMASTER_API_KEY  — required unless --fixture
 *   BING_SITE_URL           — verified site URL (default https://www.fanzaportal.com/)
 *
 * Fixture format:
 *   {
 *     "queryStats": [ { "Query", "Date", "Clicks", "Impressions", "AvgImpressionPosition" } ],
 *     "pageQueryStats": {
 *       "https://www.fanzaportal.com/path": [ /* same QueryStats shape *\/ ]
 *     },
 *     "rankAndTrafficStats": [ { "Date", "Clicks", "Impressions" } ]
 *   }
 *   Or legacy GSC-shaped { "rows": [ { "keys", "clicks", ... } ] } for dry-runs.
 */

import fs from "node:fs";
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
  aggregateQueryStatsToGscRows,
  filterStatsByDateRange,
  fetchBingGscShapedRows,
  joinSitePath,
  sumTrafficInRange,
  uniqueWatchwordPages,
} from "./lib/bingWebmaster.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
dotenv.config({ path: path.join(repoRoot, ".env.local"), quiet: true });
dotenv.config({ path: path.join(repoRoot, ".env"), quiet: true });

const DEFAULT_SITE = "https://www.fanzaportal.com/";
/** Bing query/page stats refresh weekly; keep the same default window as GSC. */
const DEFAULT_WINDOW_DAYS = 28;

function usage() {
  console.error(`Usage:
  node scripts/seo/fetch_bing_ranks.mjs --repo <REPO> --append [--site-url URL] [--date YYYY-MM-DD]
       [--window-days N] [--no-daily]
  node scripts/seo/fetch_bing_ranks.mjs --repo <REPO> --append --fixture <JSON>

Env:
  BING_WEBMASTER_API_KEY  (required unless --fixture)
  BING_SITE_URL           (optional, default ${DEFAULT_SITE})`);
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

/**
 * @param {string} fixturePath
 * @param {object} ctx
 */
function loadFixtureBundle(fixturePath, ctx) {
  const { startDate, endDate, siteUrl, watchwords } = ctx;
  const raw = JSON.parse(fs.readFileSync(fixturePath, "utf8"));

  // GSC-shaped fixture passthrough (same as fetch_gsc_ranks --fixture).
  if (Array.isArray(raw) || Array.isArray(raw?.rows)) {
    const rows = Array.isArray(raw) ? raw : raw.rows;
    return {
      rows,
      pageQueryRowCount: rows.length,
      queryRowCount: 0,
      pagesFetched: 0,
      siteTraffic: null,
    };
  }

  const queryInRange = filterStatsByDateRange(
    raw.queryStats || [],
    startDate,
    endDate,
  );
  const discoveryRows = aggregateQueryStatsToGscRows(queryInRange);

  const pageMap = raw.pageQueryStats || {};
  const pages = uniqueWatchwordPages(watchwords, siteUrl);
  /** @type {typeof discoveryRows} */
  const pageQueryRows = [];

  function statsForPage(page) {
    if (pageMap[page]) return pageMap[page];
    let pathname = page;
    try {
      pathname = new URL(page).pathname;
    } catch {
      /* keep */
    }
    if (pageMap[pathname]) return pageMap[pathname];
    const noSlash = pathname.replace(/\/+$/, "") || "/";
    if (pageMap[noSlash]) return pageMap[noSlash];
    return [];
  }

  for (const page of pages) {
    const inRange = filterStatsByDateRange(
      statsForPage(page),
      startDate,
      endDate,
    );
    pageQueryRows.push(
      ...aggregateQueryStatsToGscRows(inRange, { pageUrl: page }),
    );
  }

  const siteTraffic = Array.isArray(raw.rankAndTrafficStats)
    ? sumTrafficInRange(raw.rankAndTrafficStats, startDate, endDate)
    : null;

  return {
    rows: [...pageQueryRows, ...discoveryRows],
    pageQueryRowCount: pageQueryRows.length,
    queryRowCount: discoveryRows.length,
    pagesFetched: pages.length,
    siteTraffic,
  };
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
  matched,
  fetchMeta,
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
      bingRowCount: fetchMeta.rows.length,
      pageQueryRowCount: fetchMeta.pageQueryRowCount,
      queryRowCount: fetchMeta.queryRowCount,
      pagesFetched: fetchMeta.pagesFetched,
      matchedCount: matched.length,
      matchedNonZero: matched.filter((r) => (r.impressions || 0) > 0).length,
      discoveredCount: fetchMeta.discoveredCount ?? 0,
      siteTraffic: fetchMeta.siteTraffic,
      fixture: fixture || null,
    },
  };
}

async function main() {
  const argv = process.argv.slice(2);
  if (hasFlag("--help", argv) || hasFlag("-h", argv)) usage();

  const repo =
    parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const siteUrl = (
    parseArg("--site-url", argv) ||
    process.env.BING_SITE_URL ||
    DEFAULT_SITE
  ).replace(/\/*$/, "/");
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
    console.error("--append is required (bing-rank-history is append/upsert only).");
    usage();
  }
  if (!writeDaily && !writeWindow) {
    console.error("Nothing to write: enable daily and/or --window-days >= 2.");
    usage();
  }

  const apiKey = process.env.BING_WEBMASTER_API_KEY || "";
  if (!fixture && !apiKey) {
    throw new Error(
      "Missing Bing credentials. Set BING_WEBMASTER_API_KEY (do not pass the key on argv).",
    );
  }

  const watchwordsPath = path.join(repo, "data/seo/watchwords.json");
  const historyPath = path.join(repo, "data/seo/bing-rank-history.json");
  const candidatesPath = path.join(
    repo,
    "data/seo/bing-discovered-candidates.json",
  );

  const watchwords = readJson(watchwordsPath, []);
  if (!Array.isArray(watchwords)) {
    throw new Error(`watchwords.json must be an array: ${watchwordsPath}`);
  }

  console.log(`[fetch_bing_ranks] repo=${repo}`);
  console.log(`[fetch_bing_ranks] site=${siteUrl} endDate=${endDate}`);
  console.log(
    `[fetch_bing_ranks] watchwords=${watchwords.length} daily=${writeDaily} windowDays=${writeWindow ? windowDays : 0}`,
  );

  const known = new Set(
    watchwords.map((w) => normalizeKeyword(w.keyword)).filter(Boolean),
  );
  const source = fixture ? "fixture" : "bing";
  let history = readJson(historyPath, []);
  /** @type {object[]|null} */
  let discoveryRows = null;
  let discoveryDate = endDate;

  async function loadBundle(startDate, rangeEnd) {
    if (fixture) {
      return loadFixtureBundle(path.resolve(fixture), {
        startDate,
        endDate: rangeEnd,
        siteUrl,
        watchwords,
      });
    }
    return fetchBingGscShapedRows({
      apiKey,
      siteUrl,
      startDate,
      endDate: rangeEnd,
      watchwords,
    });
  }

  if (writeDaily) {
    const startDate = endDate;
    const bundle = await loadBundle(startDate, endDate);
    console.log(
      `[fetch_bing_ranks] daily rows=${bundle.rows.length} (pageQuery=${bundle.pageQueryRowCount} query=${bundle.queryRowCount})`,
    );
    const matched = matchWatchwordRows(bundle.rows, watchwords);
    const discovered = findDiscoveredCandidates(bundle.rows, known, 20);
    if (!writeWindow) {
      discoveryRows = bundle.rows;
      discoveryDate = endDate;
    }
    const snapshot = buildSnapshot({
      endDate,
      startDate,
      windowDays: 1,
      siteUrl,
      source,
      matched,
      fetchMeta: { ...bundle, discoveredCount: discovered.length },
      fixture,
    });
    history = upsertHistorySnapshot(history, snapshot);
    console.log(
      `[fetch_bing_ranks] daily matchedNonZero=${snapshot.meta.matchedNonZero}/${matched.length}`,
    );
  }

  if (writeWindow) {
    const startDate = windowStartDate(endDate, windowDays);
    const bundle = await loadBundle(startDate, endDate);
    console.log(
      `[fetch_bing_ranks] window ${startDate}..${endDate} rows=${bundle.rows.length} (pageQuery=${bundle.pageQueryRowCount} query=${bundle.queryRowCount})`,
    );
    const matched = matchWatchwordRows(bundle.rows, watchwords);
    const discovered = findDiscoveredCandidates(bundle.rows, known, 20);
    discoveryRows = bundle.rows;
    discoveryDate = endDate;
    const snapshot = buildSnapshot({
      endDate,
      startDate,
      windowDays,
      siteUrl,
      source,
      matched,
      fetchMeta: { ...bundle, discoveredCount: discovered.length },
      fixture,
    });
    history = upsertHistorySnapshot(history, snapshot);
    console.log(
      `[fetch_bing_ranks] window matchedNonZero=${snapshot.meta.matchedNonZero}/${matched.length}`,
    );
  }

  const discovered = findDiscoveredCandidates(discoveryRows || [], known, 20);
  writeJson(historyPath, history);
  writeJson(candidatesPath, {
    date: discoveryDate,
    windowDays: writeWindow ? windowDays : 1,
    source,
    generatedAt: new Date().toISOString(),
    note: "Not auto-registered. Review before adding to watchwords.json.",
    candidates: discovered,
  });

  console.log(
    `[fetch_bing_ranks] wrote ${historyPath} (snapshots=${history.length})`,
  );
  console.log(
    `[fetch_bing_ranks] wrote ${candidatesPath} (candidates=${discovered.length})`,
  );
}

main().catch((err) => {
  console.error("[fetch_bing_ranks] failed:", err?.message || err);
  process.exit(1);
});
