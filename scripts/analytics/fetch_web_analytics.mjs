#!/usr/bin/env node
/**
 * Fetch Vercel Web Analytics for FANZA Portal and append to data/analytics/history.json.
 *
 * Collects (for a rolling window ending on --date):
 *   - totals (visits/count)
 *   - daily series (by=day)
 *   - topPaths / topRoutes / topReferrers / topCountries / topDevices
 *
 * Usage:
 *   node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append
 *   node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --window-days 7
 *   node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --fixture path/to/fixture.json
 *
 * Auth / project (env):
 *   VERCEL_TOKEN          — Vercel access token (required unless --fixture)
 *   VERCEL_PROJECT_ID     — project id or name (required unless --fixture)
 *   VERCEL_TEAM_ID        — team id (optional)
 *   VERCEL_TEAM_SLUG      — team slug (optional alternative to team id)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  defaultSnapshotDate,
  hasFlag,
  mapAggregateRows,
  parseArg,
  toNum,
  upsertHistorySnapshot,
  windowStartDate,
} from "./lib/webAnalytics.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = "https://api.vercel.com/v1/query/web-analytics";
const DEFAULT_WINDOW_DAYS = 7;
const TOP_LIMIT = 25;

function usage() {
  console.error(`Usage:
  node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append [--date YYYY-MM-DD]
       [--window-days N] [--project-id ID] [--team-id ID] [--team-slug SLUG]
  node scripts/analytics/fetch_web_analytics.mjs --repo <REPO> --append --fixture <JSON>`);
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
 * @param {string} endpoint path after API_BASE, e.g. "visits/count"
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
 * Fixture may be a full snapshot, { snapshot }, or the same shape without date fields.
 * @param {string} fixturePath
 * @param {{ endDate: string, startDate: string, windowDays: number }} ctx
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

async function main() {
  const argv = process.argv.slice(2);
  if (hasFlag("--help", argv) || hasFlag("-h", argv)) usage();
  if (!hasFlag("--append", argv)) {
    console.error("Missing required flag: --append");
    usage();
  }

  const repo = parseArg("--repo", argv) || path.resolve(__dirname, "../..");
  const fixture = parseArg("--fixture", argv);
  const endDate = parseArg("--date", argv) || defaultSnapshotDate();
  const windowRaw = parseArg("--window-days", argv);
  const windowDays = Math.max(
    1,
    Math.floor(Number(windowRaw == null ? DEFAULT_WINDOW_DAYS : windowRaw) || DEFAULT_WINDOW_DAYS),
  );
  const startDate = windowStartDate(endDate, windowDays);

  const projectId =
    parseArg("--project-id", argv) || process.env.VERCEL_PROJECT_ID || "";
  const teamId = parseArg("--team-id", argv) || process.env.VERCEL_TEAM_ID || "";
  const teamSlug =
    parseArg("--team-slug", argv) || process.env.VERCEL_TEAM_SLUG || "";
  const token = process.env.VERCEL_TOKEN || "";

  let snapshot;
  if (fixture) {
    snapshot = loadFixtureSnapshot(path.resolve(fixture), {
      endDate,
      startDate,
      windowDays,
    });
  } else {
    if (!token) {
      throw new Error("Missing VERCEL_TOKEN (or pass --fixture for offline runs).");
    }
    if (!projectId) {
      throw new Error(
        "Missing VERCEL_PROJECT_ID (or --project-id). Find it in Vercel project settings.",
      );
    }
    snapshot = await fetchLiveSnapshot({
      token,
      projectId,
      teamId,
      teamSlug,
      startDate,
      endDate,
      windowDays,
    });
  }

  const historyPath = path.join(repo, "data/analytics/history.json");
  const history = readJson(historyPath, []);
  const next = upsertHistorySnapshot(history, snapshot);
  writeJson(historyPath, next);

  console.log(
    `[fetch_web_analytics] wrote ${historyPath} date=${snapshot.date} windowDays=${windowDays} pv=${snapshot.totals.pageviews} visitors=${snapshot.totals.visitors} source=${snapshot.source}`,
  );
}

main().catch((err) => {
  console.error("[fetch_web_analytics] failed:", err?.message || err);
  process.exit(1);
});
