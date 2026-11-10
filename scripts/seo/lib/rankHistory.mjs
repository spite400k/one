/**
 * SEO Rank Watch — shared helpers for GSC rank history.
 * Pure functions only (safe to unit-test without network).
 */

/** @param {string} s */
export function normalizeKeyword(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

/**
 * @param {string} pageUrl
 * @param {string} targetPath e.g. "/ebook/photo/ranking"
 */
export function pageMatchesTarget(pageUrl, targetPath) {
  if (!pageUrl || !targetPath) return false;
  let pathname = pageUrl;
  try {
    if (/^https?:\/\//i.test(pageUrl)) {
      pathname = new URL(pageUrl).pathname;
    }
  } catch {
    return false;
  }
  const norm = (p) => String(p).replace(/\/+$/, "") || "/";
  return norm(pathname) === norm(targetPath);
}

/**
 * @param {Array<{ keys?: string[], clicks?: number, impressions?: number, ctr?: number, position?: number }>} gscRows
 * @param {Array<{ keyword: string, targetPath: string }>} watchwords
 */
export function matchWatchwordRows(gscRows, watchwords) {
  /** @type {Map<string, { keyword: string, page: string, position: number|null, impressions: number, clicks: number, ctr: number }>} */
  const byKey = new Map();

  for (const ww of watchwords) {
    const kw = normalizeKeyword(ww.keyword);
    if (!kw) continue;
    const targetPath = ww.targetPath || "";
    for (const row of gscRows) {
      const keys = row.keys || [];
      const query = normalizeKeyword(keys[0] || "");
      const page = keys[1] || "";
      if (query !== kw) continue;
      if (targetPath && !pageMatchesTarget(page, targetPath)) continue;

      const mapKey = `${kw}\t${targetPath || page}`;
      const clicks = Number(row.clicks) || 0;
      const impressions = Number(row.impressions) || 0;
      const ctr = Number(row.ctr) || 0;
      const position =
        row.position == null || Number.isNaN(Number(row.position))
          ? null
          : Number(row.position);

      const prev = byKey.get(mapKey);
      if (!prev) {
        byKey.set(mapKey, {
          keyword: ww.keyword,
          page: targetPath || pagePathname(page),
          position,
          impressions,
          clicks,
          ctr,
        });
        continue;
      }
      // Same keyword may appear on multiple URL variants — aggregate.
      const nextImpr = prev.impressions + impressions;
      const nextClicks = prev.clicks + clicks;
      const nextPos =
        prev.position == null
          ? position
          : position == null
            ? prev.position
            : (prev.position * prev.impressions + position * impressions) /
              Math.max(nextImpr, 1);
      byKey.set(mapKey, {
        keyword: ww.keyword,
        page: prev.page,
        position: nextPos == null ? null : Math.round(nextPos * 10) / 10,
        impressions: nextImpr,
        clicks: nextClicks,
        ctr: nextImpr > 0 ? nextClicks / nextImpr : 0,
      });
    }
  }

  // Ensure every active watchword appears even with zero traffic.
  for (const ww of watchwords) {
    const kw = normalizeKeyword(ww.keyword);
    if (!kw) continue;
    const mapKey = `${kw}\t${ww.targetPath || ""}`;
    if (!byKey.has(mapKey)) {
      byKey.set(mapKey, {
        keyword: ww.keyword,
        page: ww.targetPath || "",
        position: null,
        impressions: 0,
        clicks: 0,
        ctr: 0,
      });
    }
  }

  return [...byKey.values()].sort((a, b) =>
    a.keyword.localeCompare(b.keyword, "ja"),
  );
}

/** @param {string} pageUrl */
function pagePathname(pageUrl) {
  try {
    if (/^https?:\/\//i.test(pageUrl)) return new URL(pageUrl).pathname;
  } catch {
    /* ignore */
  }
  return pageUrl;
}

const STOPPED_SISTER_HOSTS = new Set([
  "bltl.fanzaportal.com",
  "www.bltl.fanzaportal.com",
  "av.fanzaportal.com",
  "www.av.fanzaportal.com",
]);

/**
 * bltl / av は停止済みの別サイト。ドメインプロパティの GSC 行に混ざる。
 * ホストが落ちてパスだけ残った /tl/ /bl/ も同じ。
 * @param {string} pageUrl
 */
export function isStoppedSisterSiteUrl(pageUrl) {
  const raw = String(pageUrl ?? "").trim();
  if (!raw) return false;
  try {
    if (/^https?:\/\//i.test(raw)) {
      const host = new URL(raw).hostname.toLowerCase();
      if (STOPPED_SISTER_HOSTS.has(host)) return true;
    }
  } catch {
    return false;
  }
  const path = pagePathname(raw);
  const norm = path.startsWith("/") ? path : `/${path}`;
  return norm === "/tl" || norm.startsWith("/tl/") || norm === "/bl" || norm.startsWith("/bl/");
}

/**
 * Top queries not in watchwords (for summary / discovery only).
 * @param {Array<{ keys?: string[], clicks?: number, impressions?: number, ctr?: number, position?: number }>} gscRows
 * @param {Set<string>} knownKeywords normalized
 * @param {number} limit
 */
export function findDiscoveredCandidates(gscRows, knownKeywords, limit = 20) {
  /** @type {Map<string, { keyword: string, page: string, position: number|null, impressions: number, clicks: number, ctr: number }>} */
  const byQuery = new Map();

  for (const row of gscRows) {
    const keys = row.keys || [];
    const query = String(keys[0] || "").trim();
    const norm = normalizeKeyword(query);
    if (!norm || knownKeywords.has(norm)) continue;
    if (isStoppedSisterSiteUrl(keys[1] || "")) continue;
    const impressions = Number(row.impressions) || 0;
    if (impressions <= 0) continue;
    const page = pagePathname(keys[1] || "");
    const clicks = Number(row.clicks) || 0;
    const position =
      row.position == null || Number.isNaN(Number(row.position))
        ? null
        : Number(row.position);

    const prev = byQuery.get(norm);
    if (!prev || impressions > prev.impressions) {
      byQuery.set(norm, {
        keyword: query,
        page,
        position,
        impressions,
        clicks,
        ctr: Number(row.ctr) || (impressions > 0 ? clicks / impressions : 0),
      });
    }
  }

  return [...byQuery.values()]
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, limit);
}

/** Normalize window length; legacy snapshots without the field count as 1 (daily). */
export function snapshotWindowDays(snapshot) {
  const n = Number(snapshot?.windowDays);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

/**
 * Upsert a snapshot keyed by (date, windowDays). Older keys are never rewritten.
 * @param {unknown} history
 * @param {object} snapshot
 */
export function upsertHistorySnapshot(history, snapshot) {
  const list = Array.isArray(history) ? [...history] : [];
  const date = snapshot.date;
  const windowDays = snapshotWindowDays(snapshot);
  const normalized = { ...snapshot, windowDays };
  const idx = list.findIndex(
    (e) => e && e.date === date && snapshotWindowDays(e) === windowDays,
  );
  if (idx >= 0) {
    list[idx] = normalized;
  } else {
    list.push(normalized);
  }
  list.sort((a, b) => {
    const byDate = String(a.date).localeCompare(String(b.date));
    if (byDate !== 0) return byDate;
    return snapshotWindowDays(a) - snapshotWindowDays(b);
  });
  return list;
}

/**
 * @param {Array<{ date: string, windowDays?: number, rows?: object[] }>} history
 * @param {{ windowDays?: number }} [opts] If set, only snapshots with that window length.
 */
export function getLastTwoSnapshots(history, opts = {}) {
  let list = Array.isArray(history) ? history.filter((e) => e?.date) : [];
  if (opts.windowDays != null) {
    const want = Math.floor(Number(opts.windowDays));
    list = list.filter((e) => snapshotWindowDays(e) === want);
  }
  if (list.length === 0) return { current: null, previous: null };
  const sorted = [...list].sort((a, b) =>
    String(a.date).localeCompare(String(b.date)),
  );
  const current = sorted[sorted.length - 1];
  const previous = sorted.length >= 2 ? sorted[sorted.length - 2] : null;
  return { current, previous };
}

/**
 * Prefer multi-day window snapshots for Layer2; fall back to daily.
 * @param {Array<object>} history
 * @param {{ preferWindowDays?: number }} [opts]
 */
export function getPreferredSnapshotPair(history, opts = {}) {
  const prefer = opts.preferWindowDays ?? 28;
  const windowPair = getLastTwoSnapshots(history, { windowDays: prefer });
  if (windowPair.current) return { ...windowPair, usedWindowDays: prefer };
  const dailyPair = getLastTwoSnapshots(history, { windowDays: 1 });
  return { ...dailyPair, usedWindowDays: 1 };
}

/**
 * Inclusive start date for an N-day window ending on endDate.
 * @param {string} endDate YYYY-MM-DD
 * @param {number} windowDays
 */
export function windowStartDate(endDate, windowDays) {
  const days = Math.max(1, Math.floor(Number(windowDays) || 1));
  const end = new Date(`${endDate}T00:00:00.000Z`);
  if (Number.isNaN(end.getTime())) {
    throw new Error(`Invalid endDate: ${endDate}`);
  }
  end.setUTCDate(end.getUTCDate() - (days - 1));
  return end.toISOString().slice(0, 10);
}

/**
 * @param {{ keyword: string, page?: string, position?: number|null, impressions?: number, clicks?: number, ctr?: number }} row
 */
function rowKey(row) {
  return `${normalizeKeyword(row.keyword)}\t${row.page || ""}`;
}

/**
 * @param {object|null} current
 * @param {object|null} previous
 * @param {{ minAbsPosition?: number, minImprDelta?: number, minClicksDelta?: number, minCtrDelta?: number, limit?: number }} [opts]
 */
export function computeLargeDeltas(current, previous, opts = {}) {
  const minAbsPosition = opts.minAbsPosition ?? 1.5;
  const minImprDelta = opts.minImprDelta ?? 50;
  const minClicksDelta = opts.minClicksDelta ?? 5;
  const minCtrDelta = opts.minCtrDelta ?? 0.01;
  const limit = opts.limit ?? 15;

  if (!current?.rows) return [];

  /** @type {Map<string, object>} */
  const prevMap = new Map();
  for (const r of previous?.rows || []) {
    prevMap.set(rowKey(r), r);
  }

  const deltas = [];
  for (const cur of current.rows) {
    const prev = prevMap.get(rowKey(cur));
    const posCur = cur.position;
    const posPrev = prev?.position ?? null;
    const posDelta =
      posCur != null && posPrev != null ? posCur - posPrev : null;
    const imprDelta = (cur.impressions || 0) - (prev?.impressions || 0);
    const clicksDelta = (cur.clicks || 0) - (prev?.clicks || 0);
    const ctrDelta = (cur.ctr || 0) - (prev?.ctr || 0);

    const notable =
      (posDelta != null && Math.abs(posDelta) >= minAbsPosition) ||
      Math.abs(imprDelta) >= minImprDelta ||
      Math.abs(clicksDelta) >= minClicksDelta ||
      Math.abs(ctrDelta) >= minCtrDelta;

    if (!notable) continue;

    const score =
      (posDelta != null ? Math.abs(posDelta) * 10 : 0) +
      Math.abs(imprDelta) * 0.05 +
      Math.abs(clicksDelta) * 2 +
      Math.abs(ctrDelta) * 100;

    deltas.push({
      keyword: cur.keyword,
      page: cur.page,
      position: { from: posPrev, to: posCur, delta: posDelta },
      impressions: {
        from: prev?.impressions ?? 0,
        to: cur.impressions || 0,
        delta: imprDelta,
      },
      clicks: {
        from: prev?.clicks ?? 0,
        to: cur.clicks || 0,
        delta: clicksDelta,
      },
      ctr: { from: prev?.ctr ?? 0, to: cur.ctr || 0, delta: ctrDelta },
      score,
    });
  }

  return deltas.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Yesterday UTC as YYYY-MM-DD */
export function defaultSnapshotDate(now = new Date()) {
  const d = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * @param {string} flag
 * @param {string[]} argv
 */
export function parseArg(flag, argv) {
  const i = argv.indexOf(flag);
  if (i < 0) return null;
  return argv[i + 1] ?? null;
}

export function hasFlag(flag, argv) {
  return argv.includes(flag);
}
