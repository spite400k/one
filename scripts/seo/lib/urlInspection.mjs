/**
 * URL Inspection API の結果を日次スナップショットに正規化する。
 * カバレッジ理由の件数一覧は API にないため、指定 URL の状態だけを残す。
 */

/** @deprecated Legacy fanzaportal default; prefer registry origin via --site-id. */
export const CANONICAL_ORIGIN = "https://www.fanzaportal.com";

export const DEFAULT_INSPECTION_PATHS = [
  "/",
  "/new",
  "/actress",
];

/**
 * 検査日はインデックスの現在状態なので、Search Analytics の前日ずらしは使わない。
 * @param {Date} [now]
 */
export function inspectionSnapshotDate(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/**
 * @param {string} pathOrUrl
 * @param {string} [origin]
 */
export function toInspectionUrl(pathOrUrl, origin = CANONICAL_ORIGIN) {
  const raw = String(pathOrUrl || "").trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return `${origin.replace(/\/$/, "")}${path}`;
}

/**
 * @param {unknown} list
 * @param {string} [origin]
 * @returns {string[]}
 */
export function resolveInspectionUrls(list, origin = CANONICAL_ORIGIN) {
  const source = Array.isArray(list) && list.length > 0 ? list : DEFAULT_INSPECTION_PATHS;
  const urls = [];
  const seen = new Set();
  for (const item of source) {
    const url = toInspectionUrl(
      typeof item === "string" ? item : item?.url || item?.path,
      origin,
    );
    if (!url || seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  return urls;
}

/**
 * @param {string} inspectionUrl
 * @param {object|null|undefined} apiBody
 * @param {string|null} [error]
 */
export function mapInspectionResult(inspectionUrl, apiBody, error = null) {
  const status = apiBody?.inspectionResult?.indexStatusResult ?? {};
  return {
    url: inspectionUrl,
    verdict: status.verdict ?? null,
    coverageState: status.coverageState ?? null,
    indexingState: status.indexingState ?? null,
    robotsTxtState: status.robotsTxtState ?? null,
    pageFetchState: status.pageFetchState ?? null,
    lastCrawlTime: status.lastCrawlTime ?? null,
    googleCanonical: status.googleCanonical ?? null,
    userCanonical: status.userCanonical ?? null,
    error,
  };
}

/**
 * @param {Array<{ date?: string }>} history
 * @param {{ date: string }} snapshot
 */
export function upsertInspectionSnapshot(history, snapshot) {
  const list = Array.isArray(history) ? [...history] : [];
  const idx = list.findIndex((entry) => entry && entry.date === snapshot.date);
  if (idx >= 0) list[idx] = snapshot;
  else list.push(snapshot);
  list.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return list;
}

/**
 * @param {{ date?: string, rows?: object[] }|null|undefined} snapshot
 */
export function buildInspectionSummaryMarkdown(snapshot) {
  const lines = ["### URL inspection", ""];
  if (!snapshot || !Array.isArray(snapshot.rows) || snapshot.rows.length === 0) {
    lines.push("_No URL inspection snapshot._", "");
    return lines.join("\n");
  }
  lines.push(
    `- date: **${snapshot.date || "-"}** (source=${snapshot.source || "-"}, urls=${snapshot.rows.length})`,
    "",
  );
  for (const row of snapshot.rows) {
    const path = String(row.url || "").replace(CANONICAL_ORIGIN, "") || row.url;
    if (row.error) {
      lines.push(`- \`${path}\` error: ${row.error}`);
      continue;
    }
    lines.push(
      `- \`${path}\` verdict=${row.verdict || "-"} · coverage=${row.coverageState || "-"} · indexing=${row.indexingState || "-"} · lastCrawl=${row.lastCrawlTime || "-"}`,
    );
  }
  lines.push("");
  return lines.join("\n");
}
