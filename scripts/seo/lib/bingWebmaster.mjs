/**
 * Bing Webmaster Tools API helpers (JSON/REST).
 * Pure conversion/filter helpers are safe to unit-test without network.
 *
 * Auth: BING_WEBMASTER_API_KEY (API key from Bing Webmaster Tools → Settings → API Access)
 * Site: BING_SITE_URL (verified site URL, e.g. https://www.fanzaportal.com/)
 */

const API_BASE = "https://ssl.bing.com/webmaster/api.svc/json";

/**
 * Parse Bing `/Date(ms±offset)/` or ISO-ish date strings to YYYY-MM-DD (UTC calendar day).
 * @param {unknown} value
 * @returns {string|null}
 */
export function parseBingDate(value) {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value).toISOString().slice(0, 10);
  }
  const s = String(value).trim();
  if (!s) return null;

  const msMatch = s.match(/\/Date\((-?\d+)([+-]\d{4})?\)\//);
  if (msMatch) {
    const ms = Number(msMatch[1]);
    if (!Number.isFinite(ms)) return null;
    return new Date(ms).toISOString().slice(0, 10);
  }

  // YYYY-MM-DD or ISO datetime
  const day = s.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) return day;

  const t = Date.parse(s);
  if (Number.isNaN(t)) return null;
  return new Date(t).toISOString().slice(0, 10);
}

/**
 * @param {Array<object>} stats
 * @param {string} startDate YYYY-MM-DD
 * @param {string} endDate YYYY-MM-DD
 */
export function filterStatsByDateRange(stats, startDate, endDate) {
  const list = Array.isArray(stats) ? stats : [];
  return list.filter((row) => {
    const d = parseBingDate(row?.Date ?? row?.date);
    if (!d) return false;
    return d >= startDate && d <= endDate;
  });
}

/**
 * Weighted-average position helper.
 * @param {number|null} prevPos
 * @param {number} prevImpr
 * @param {number|null} nextPos
 * @param {number} nextImpr
 */
function mergePosition(prevPos, prevImpr, nextPos, nextImpr) {
  if (prevPos == null) return nextPos;
  if (nextPos == null) return prevPos;
  const total = prevImpr + nextImpr;
  if (total <= 0) return prevPos;
  return Math.round(((prevPos * prevImpr + nextPos * nextImpr) / total) * 10) / 10;
}

/**
 * Aggregate QueryStats rows that share the same query (and optional page) across dates.
 * @param {Array<object>} stats Bing QueryStats-like objects
 * @param {{ pageUrl?: string }} [opts]
 * @returns {Array<{ keys: string[], clicks: number, impressions: number, ctr: number, position: number|null }>}
 */
export function aggregateQueryStatsToGscRows(stats, opts = {}) {
  const pageUrl = opts.pageUrl || "";
  /** @type {Map<string, { query: string, clicks: number, impressions: number, position: number|null }>} */
  const byQuery = new Map();

  for (const row of Array.isArray(stats) ? stats : []) {
    const query = String(row?.Query ?? row?.query ?? "").trim();
    if (!query) continue;
    const clicks = Number(row?.Clicks ?? row?.clicks) || 0;
    const impressions = Number(row?.Impressions ?? row?.impressions) || 0;
    const rawPos =
      row?.AvgImpressionPosition ??
      row?.avgImpressionPosition ??
      row?.AvgClickPosition ??
      row?.avgClickPosition ??
      row?.position;
    const position =
      rawPos == null || Number.isNaN(Number(rawPos)) ? null : Number(rawPos);

    const prev = byQuery.get(query);
    if (!prev) {
      byQuery.set(query, { query, clicks, impressions, position });
      continue;
    }
    const nextImpr = prev.impressions + impressions;
    byQuery.set(query, {
      query,
      clicks: prev.clicks + clicks,
      impressions: nextImpr,
      position: mergePosition(
        prev.position,
        prev.impressions,
        position,
        impressions,
      ),
    });
  }

  return [...byQuery.values()].map((r) => {
    const keys = pageUrl ? [r.query, pageUrl] : [r.query];
    return {
      keys,
      clicks: r.clicks,
      impressions: r.impressions,
      ctr: r.impressions > 0 ? r.clicks / r.impressions : 0,
      position: r.position,
    };
  });
}

/**
 * Join site origin + path into an absolute page URL for GetPageQueryStats.
 * @param {string} siteUrl
 * @param {string} targetPath
 */
export function joinSitePath(siteUrl, targetPath) {
  const origin = String(siteUrl || "").replace(/\/+$/, "");
  const path = String(targetPath || "").trim();
  if (!path) return `${origin}/`;
  if (/^https?:\/\//i.test(path)) return path;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Unique absolute page URLs from watchwords.targetPath.
 * @param {Array<{ targetPath?: string }>} watchwords
 * @param {string} siteUrl
 */
export function uniqueWatchwordPages(watchwords, siteUrl) {
  const seen = new Set();
  const out = [];
  for (const ww of Array.isArray(watchwords) ? watchwords : []) {
    const path = ww?.targetPath;
    if (!path) continue;
    const url = joinSitePath(siteUrl, path);
    if (seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

/**
 * Sum RankAndTrafficStats (or similar) clicks/impressions in a date window.
 * @param {Array<object>} stats
 * @param {string} startDate
 * @param {string} endDate
 */
export function sumTrafficInRange(stats, startDate, endDate) {
  const filtered = filterStatsByDateRange(stats, startDate, endDate);
  let clicks = 0;
  let impressions = 0;
  for (const row of filtered) {
    clicks += Number(row?.Clicks ?? row?.clicks) || 0;
    impressions += Number(row?.Impressions ?? row?.impressions) || 0;
  }
  return { clicks, impressions, dayCount: filtered.length };
}

/**
 * @param {string} method e.g. GetQueryStats
 * @param {Record<string, string>} params query params excluding apikey
 * @param {string} apiKey
 */
export async function bingApiGet(method, params, apiKey) {
  if (!apiKey) {
    throw new Error(
      "Missing Bing credentials. Set BING_WEBMASTER_API_KEY (Bing Webmaster Tools → Settings → API Access).",
    );
  }
  const url = new URL(`${API_BASE}/${method}`);
  url.searchParams.set("apikey", apiKey);
  for (const [k, v] of Object.entries(params || {})) {
    if (v == null || v === "") continue;
    url.searchParams.set(k, String(v));
  }

  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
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
      body?.Message ||
      body?.message ||
      body?.ErrorCode ||
      text.slice(0, 300) ||
      res.statusText;
    throw new Error(`Bing API ${method} failed (${res.status}): ${msg}`);
  }

  // JSON protocol wraps payloads in `{ d: ... }`; some gateways return the array directly.
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.d)) return body.d;
  if (body?.d == null) return [];
  return body.d;
}

/**
 * Load live Bing rows in GSC Search Analytics shape for a date window.
 * Uses GetPageQueryStats per watchword page + GetQueryStats for discovery.
 *
 * @param {object} opts
 * @param {string} opts.apiKey
 * @param {string} opts.siteUrl
 * @param {string} opts.startDate
 * @param {string} opts.endDate
 * @param {Array<{ targetPath?: string }>} opts.watchwords
 */
export async function fetchBingGscShapedRows(opts) {
  const { apiKey, siteUrl, startDate, endDate, watchwords } = opts;

  const queryStats = await bingApiGet(
    "GetQueryStats",
    { siteUrl },
    apiKey,
  );
  const queryInRange = filterStatsByDateRange(queryStats, startDate, endDate);
  const discoveryRows = aggregateQueryStatsToGscRows(queryInRange);

  const pages = uniqueWatchwordPages(watchwords, siteUrl);
  /** @type {Array<{ keys: string[], clicks: number, impressions: number, ctr: number, position: number|null }>} */
  const pageQueryRows = [];

  for (const page of pages) {
    const pageStats = await bingApiGet(
      "GetPageQueryStats",
      { siteUrl, page },
      apiKey,
    );
    const inRange = filterStatsByDateRange(pageStats, startDate, endDate);
    pageQueryRows.push(
      ...aggregateQueryStatsToGscRows(inRange, { pageUrl: page }),
    );
  }

  let siteTraffic = null;
  try {
    const traffic = await bingApiGet(
      "GetRankAndTrafficStats",
      { siteUrl },
      apiKey,
    );
    siteTraffic = sumTrafficInRange(traffic, startDate, endDate);
  } catch {
    // Optional endpoint — do not fail the whole fetch.
    siteTraffic = null;
  }

  // Prefer page+query rows for matching; append query-only for discovery.
  const rows = [...pageQueryRows, ...discoveryRows];

  return {
    rows,
    pageQueryRowCount: pageQueryRows.length,
    queryRowCount: discoveryRows.length,
    pagesFetched: pages.length,
    siteTraffic,
  };
}
