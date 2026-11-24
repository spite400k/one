#!/usr/bin/env node
/**
 * Fetch Vercel Web Analytics for configured genre sites and append history.
 *
 * Sites + project IDs: data/analytics/watch-sites.json
 * History: data/analytics/sites/<siteId>/history.json
 *
 * Usage:
 *   node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append
 *   node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --site-id kyonyu-av
 *   node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --fixture path/to/fixture.json --site-id kyonyu-av
 *
 * Auth (env):
 *   VERCEL_TOKEN          — required unless --fixture
 *   VERCEL_TEAM_ID        — optional default team (overridden by site.teamId)
 *   VERCEL_TEAM_SLUG      — optional default team slug
 *   VERCEL_PROJECT_ID     — legacy single-project override (writes legacy history.json)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import {
  defaultSnapshotDate,
  hasFlag,
  historyPathForSite,
  listFetchableWatchSites,
  listWatchSitesMissingProjectId,
  mapAggregateRows,
  parseArg,
  parseWatchSites,
  toNum,
  upsertHistorySnapshot,
  windowStartDate,
} from "./lib/webAnalytics.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRootDefault = path.resolve(__dirname, "../..");
dotenv.config({ path: path.join(repoRootDefault, ".env.local"), quiet: true });
dotenv.config({ path: path.join(repoRootDefault, ".env"), quiet: true });
const API_BASE = "https://api.vercel.com/v1/query/web-analytics";
const DEFAULT_WINDOW_DAYS = 7;
const TOP_LIMIT = 25;
const WATCH_SITES_REL = "data/analytics/watch-sites.json";

function usage() {
  console.error(`Usage:
  node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append [--date YYYY-MM-DD]
       [--window-days N] [--site-id ID]
  node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --fixture <JSON> [--site-id ID]
  Legacy single project:
  node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --project-id prj_...`);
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
 * @param {string} endpoint
 * @param {Record<string, string|number|undefined|null>} params
 * @param {string} token
 */
async function vercelGet(endpoint, params, token) {
  const url = new URL(`${API_BASE}/${endpoint}`);
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === "") continue;
    url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });
  const text = await res.text();
  let body;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { raw: text };
  }
  if (!res.ok) {
    const msg =
      body?.error?.message ||
      body?.message ||
      text.slice(0, 300) ||
      res.statusText;
    throw new Error(`Vercel API ${endpoint} failed (${res.status}): ${msg}`);
  }
  return body;
}

/**
 * @param {object} opts
 */
async function fetchLiveSnapshot(opts) {
  const {
    token,
    projectId,
    teamId,
    teamSlug,
    startDate,
    endDate,
    windowDays,
    siteId,
  } = opts;

  const base = {
    projectId,
    teamId: teamId || undefined,
    slug: teamSlug || undefined,
    since: startDate,
    until: endDate,
  };

  const countBody = await vercelGet(
    "visits/count",
    {
      projectId,
      teamId: teamId || undefined,
      slug: teamSlug || undefined,
      since: startDate,
      until: endDate,
    },
    token,
  );

  const [byDay, byPath, byRoute, byReferrer, byCountry, byDevice] =
    await Promise.all([
      vercelGet("visits/aggregate", { ...base, by: "day", limit: 100 }, token),
      vercelGet(
        "visits/aggregate",
        { ...base, by: "requestPath", limit: TOP_LIMIT },
        token,
      ),
      vercelGet(
        "visits/aggregate",
        { ...base, by: "route", limit: TOP_LIMIT },
        token,
      ),
      vercelGet(
        "visits/aggregate",
        { ...base, by: "referrerHostname", limit: TOP_LIMIT },
        token,
      ),
      vercelGet(
        "visits/aggregate",
        { ...base, by: "country", limit: TOP_LIMIT },
        token,
      ),
      vercelGet(
        "visits/aggregate",
        { ...base, by: "deviceType", limit: 10 },
        token,
      ),
    ]);

  const data = countBody?.data || {};
  return {
    date: endDate,
    startDate,
    endDate,
    windowDays,
    source: "vercel-web-analytics",
    siteId: siteId || "",
    projectId,
    teamId: teamId || null,
    teamSlug: teamSlug || null,
    fetchedAt: new Date().toISOString(),
    totals: {
      pageviews: toNum(data.pageviews),
      visitors: toNum(data.visitors),
    },
    daily: mapAggregateRows(byDay?.data, "day", 100),
    topPaths: mapAggregateRows(byPath?.data, "requestPath", TOP_LIMIT),
    topRoutes: mapAggregateRows(byRoute?.data, "route", TOP_LIMIT),
    topReferrers: mapAggregateRows(byReferrer?.data, "referrerHostname", TOP_LIMIT),
    topCountries: mapAggregateRows(byCountry?.data, "country", TOP_LIMIT),
    topDevices: mapAggregateRows(byDevice?.data, "deviceType", 10),
    meta: {
      apiVersion: countBody?.version ?? 1,
      endpoint: "visits",
    },
  };
}

/**
 * @param {string} fixturePath
 * @param {{ endDate: string, startDate: string, windowDays: number, siteId?: string }} ctx
 */
function loadFixtureSnapshot(fixturePath, ctx) {
  const raw = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  const base = raw.snapshot && typeof raw.snapshot === "object" ? raw.snapshot : raw;
  return {
    date: ctx.endDate,
    startDate: ctx.startDate,
    endDate: ctx.endDate,
    windowDays: ctx.windowDays,
    source: "fixture",
    siteId: ctx.siteId || base.siteId || "",
    projectId: base.projectId || "fixture",
    teamId: base.teamId ?? null,
    teamSlug: base.teamSlug ?? null,
    fetchedAt: new Date().toISOString(),
    totals: {
      pageviews: toNum(base.totals?.pageviews),
      visitors: toNum(base.totals?.visitors),
    },
    daily: Array.isArray(base.daily) ? base.daily : [],
    topPaths: Array.isArray(base.topPaths) ? base.topPaths : [],
    topRoutes: Array.isArray(base.topRoutes) ? base.topRoutes : [],
    topReferrers: Array.isArray(base.topReferrers) ? base.topReferrers : [],
    topCountries: Array.isArray(base.topCountries) ? base.topCountries : [],
    topDevices: Array.isArray(base.topDevices) ? base.topDevices : [],
    meta: {
      ...(base.meta || {}),
      fixture: fixturePath,
    },
  };
}

/**
 * @param {string} repo
 * @param {object} snapshot
 */
function appendSnapshot(repo, snapshot) {
  const historyPath = historyPathForSite(repo, snapshot.siteId);
  const history = readJson(historyPath, []);
  const next = upsertHistorySnapshot(history, snapshot);
  writeJson(historyPath, next);
  console.log(
    `[fetch_web_analytics] wrote ${historyPath} site=${snapshot.siteId || "(legacy)"} date=${snapshot.date} windowDays=${snapshot.windowDays} pv=${snapshot.totals.pageviews} visitors=${snapshot.totals.visitors} source=${snapshot.source}`,
  );
}

function loadWatchConfig(repo) {
  const watchPath = path.join(repo, WATCH_SITES_REL);
  if (!fs.existsSync(watchPath)) {
    throw new Error(`Missing ${WATCH_SITES_REL}`);
  }
  return parseWatchSites(readJson(watchPath, { sites: [] }));
}

async function main() {
  const argv = process.argv.slice(2);
  if (hasFlag("--help", argv) || hasFlag("-h", argv)) usage();
  if (!hasFlag("--append", argv)) {
    console.error("Missing required flag: --append");
    usage();
  }

  const repo = parseArg("--repo", argv) || repoRootDefault;
  const fixture = parseArg("--fixture", argv);
  const endDate = parseArg("--date", argv) || defaultSnapshotDate();
  const windowRaw = parseArg("--window-days", argv);
  const windowDays = Math.max(
    1,
    Math.floor(Number(windowRaw == null ? DEFAULT_WINDOW_DAYS : windowRaw) || DEFAULT_WINDOW_DAYS),
  );
  const startDate = windowStartDate(endDate, windowDays);
  const siteIdArg = parseArg("--site-id", argv) || "";
  const projectIdOverride =
    parseArg("--project-id", argv) || process.env.VERCEL_PROJECT_ID || "";
  const defaultTeamId = parseArg("--team-id", argv) || process.env.VERCEL_TEAM_ID || "";
  const defaultTeamSlug =
    parseArg("--team-slug", argv) || process.env.VERCEL_TEAM_SLUG || "";
  const token = process.env.VERCEL_TOKEN || "";

  if (fixture) {
    const snapshot = loadFixtureSnapshot(path.resolve(fixture), {
      endDate,
      startDate,
      windowDays,
      siteId: siteIdArg,
    });
    appendSnapshot(repo, snapshot);
    return;
  }

  // Legacy: explicit project id without watch-sites loop → root history.json
  if (projectIdOverride && !siteIdArg && hasFlag("--legacy", argv)) {
    if (!token) {
      throw new Error("Missing VERCEL_TOKEN (or pass --fixture for offline runs).");
    }
    const snapshot = await fetchLiveSnapshot({
      token,
      projectId: projectIdOverride,
      teamId: defaultTeamId,
      teamSlug: defaultTeamSlug,
      startDate,
      endDate,
      windowDays,
      siteId: "",
    });
    appendSnapshot(repo, snapshot);
    return;
  }

  if (!token) {
    throw new Error("Missing VERCEL_TOKEN (or pass --fixture for offline runs).");
  }

  const config = loadWatchConfig(repo);
  /** @type {typeof config.sites} */
  let targets = [];

  if (siteIdArg) {
    const site = config.sites.find((s) => s.id === siteIdArg);
    if (!site) {
      throw new Error(`Unknown site-id "${siteIdArg}" in ${WATCH_SITES_REL}`);
    }
    const projectId = projectIdOverride || site.vercelProjectId;
    if (!projectId) {
      throw new Error(
        `Site "${siteIdArg}" has empty vercelProjectId. Set it in ${WATCH_SITES_REL} (or pass --project-id).`,
      );
    }
    targets = [{ ...site, vercelProjectId: projectId }];
  } else {
    targets = listFetchableWatchSites(config);
    const missing = listWatchSitesMissingProjectId(config);
    for (const s of missing) {
      console.warn(
        `[fetch_web_analytics] SKIP ${s.id}: enabled but vercelProjectId is empty (${WATCH_SITES_REL})`,
      );
    }
    if (targets.length === 0) {
      throw new Error(
        `No fetchable sites. Fill vercelProjectId for enabled entries in ${WATCH_SITES_REL}.`,
      );
    }
  }

  let ok = 0;
  let fail = 0;
  for (const site of targets) {
    try {
      const snapshot = await fetchLiveSnapshot({
        token,
        projectId: site.vercelProjectId,
        teamId: site.teamId || defaultTeamId,
        teamSlug: site.teamSlug || defaultTeamSlug,
        startDate,
        endDate,
        windowDays,
        siteId: site.id,
      });
      appendSnapshot(repo, snapshot);
      ok += 1;
    } catch (err) {
      fail += 1;
      console.error(
        `[fetch_web_analytics] FAIL ${site.id}:`,
        err?.message || err,
      );
    }
  }

  console.log(`[fetch_web_analytics] done OK=${ok} FAIL=${fail}`);
  if (ok === 0) {
    throw new Error("All sites failed");
  }
}

main().catch((err) => {
  console.error("[fetch_web_analytics] failed:", err?.message || err);
  process.exit(1);
});
