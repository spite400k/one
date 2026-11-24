/**
 * Vercel Web Analytics — shared helpers for history + analysis.
 * Pure functions only (safe to unit-test without network).
 */

/** @param {string} name @param {string[]} argv */
export function parseArg(name, argv) {
  // Last occurrence wins so CLI overrides (e.g. npm script defaults) work.
  let value = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === name) {
      value = argv[i + 1] ?? null;
    }
  }
  return value;
}

/** @param {string} name @param {string[]} argv */
export function hasFlag(name, argv) {
  return argv.includes(name);
}

/**
 * @param {Date} [now]
 * @returns {string} YYYY-MM-DD (UTC)
 */
export function defaultSnapshotDate(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/**
 * Inclusive window start for an N-day window ending on endDate.
 * windowDays=1 → start === end; windowDays=7 → 6 days before end.
 *
 * @param {string} endDate YYYY-MM-DD
 * @param {number} windowDays
 */
export function windowStartDate(endDate, windowDays) {
  const days = Math.max(1, Math.floor(Number(windowDays) || 1));
  const end = new Date(`${endDate}T00:00:00.000Z`);
  if (Number.isNaN(end.getTime())) {
    throw new Error(`Invalid endDate: ${endDate}`);
  }
  const start = new Date(end.getTime());
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start.toISOString().slice(0, 10);
}

/**
 * @param {unknown} n
 * @returns {number}
 */
export function toNum(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : 0;
}

/**
 * Normalize a dimension row from the Vercel aggregate API.
 * Time series use `timestamp`; dimension groups expose the key as a field.
 *
 * @param {Record<string, unknown>} row
 * @param {string} dimension e.g. "requestPath" | "day" | "country"
 */
export function normalizeAggregateRow(row, dimension) {
  if (!row || typeof row !== "object") {
    return { key: "", pageviews: 0, visitors: 0 };
  }
  let key = "";
  if (dimension === "day" || dimension === "hour" || dimension === "week" || dimension === "month") {
    key = String(row.timestamp ?? row[dimension] ?? "").slice(0, 10);
  } else if (dimension.startsWith("flags/") || dimension.startsWith("eventData/")) {
    key = String(row.eventData ?? row.flags ?? row[dimension] ?? "");
  } else {
    key = String(row[dimension] ?? "");
  }
  return {
    key,
    pageviews: toNum(row.pageviews ?? row.count),
    visitors: toNum(row.visitors),
  };
}

/**
 * @param {Array<Record<string, unknown>>} rows
 * @param {string} dimension
 * @param {number} [limit]
 */
export function mapAggregateRows(rows, dimension, limit = 50) {
  const mapped = (Array.isArray(rows) ? rows : [])
    .map((r) => normalizeAggregateRow(r, dimension))
    .filter((r) => r.key && r.key !== "Others");
  mapped.sort((a, b) => b.pageviews - a.pageviews || b.visitors - a.visitors);
  return mapped.slice(0, Math.max(1, limit));
}

/**
 * Normalize siteId for history keys (empty → "").
 * @param {unknown} siteId
 */
export function normalizeSiteId(siteId) {
  return siteId == null || siteId === "" ? "" : String(siteId);
}

/**
 * Upsert a snapshot into history by (date, windowDays, source, siteId).
 *
 * @param {object[]} history
 * @param {object} snapshot
 */
export function upsertHistorySnapshot(history, snapshot) {
  const list = Array.isArray(history) ? [...history] : [];
  const date = snapshot.date;
  const windowDays = snapshot.windowDays ?? 1;
  const source = snapshot.source || "vercel-web-analytics";
  const siteId = normalizeSiteId(snapshot.siteId);
  const idx = list.findIndex(
    (h) =>
      h?.date === date &&
      (h?.windowDays ?? 1) === windowDays &&
      (h?.source || "vercel-web-analytics") === source &&
      normalizeSiteId(h?.siteId) === siteId,
  );
  if (idx >= 0) {
    list[idx] = snapshot;
  } else {
    list.push(snapshot);
  }
  list.sort((a, b) => {
    const d = String(a.date).localeCompare(String(b.date));
    if (d !== 0) return d;
    const w = (a.windowDays ?? 1) - (b.windowDays ?? 1);
    if (w !== 0) return w;
    return normalizeSiteId(a.siteId).localeCompare(normalizeSiteId(b.siteId));
  });
  return list;
}

/**
 * Prefer the latest two snapshots with the same windowDays (and optional siteId).
 *
 * @param {object[]} history
 * @param {{ preferWindowDays?: number, siteId?: string }} [opts]
 */
export function getPreferredSnapshotPair(history, opts = {}) {
  const preferWindowDays = opts.preferWindowDays ?? 7;
  const filterSiteId =
    opts.siteId === undefined ? null : normalizeSiteId(opts.siteId);
  const list = (Array.isArray(history) ? history : []).filter((h) => {
    if (filterSiteId == null) return true;
    return normalizeSiteId(h?.siteId) === filterSiteId;
  });
  const matching = list.filter((h) => (h?.windowDays ?? 1) === preferWindowDays);
  if (matching.length >= 2) {
    return {
      current: matching[matching.length - 1],
      previous: matching[matching.length - 2],
      usedWindowDays: preferWindowDays,
    };
  }
  if (matching.length === 1) {
    return {
      current: matching[0],
      previous: null,
      usedWindowDays: preferWindowDays,
    };
  }
  // Fallback: any latest pair with shared windowDays
  const byWindow = new Map();
  for (const h of list) {
    const w = h?.windowDays ?? 1;
    if (!byWindow.has(w)) byWindow.set(w, []);
    byWindow.get(w).push(h);
  }
  let best = null;
  for (const [w, arr] of byWindow) {
    if (arr.length >= 2 && (!best || w === preferWindowDays)) {
      best = {
        current: arr[arr.length - 1],
        previous: arr[arr.length - 2],
        usedWindowDays: w,
      };
      if (w === preferWindowDays) break;
    }
  }
  if (best) return best;
  const last = list[list.length - 1] || null;
  return {
    current: last,
    previous: null,
    usedWindowDays: last?.windowDays ?? preferWindowDays,
  };
}

/**
 * @param {number} from
 * @param {number} to
 */
export function pctChange(from, to) {
  const a = toNum(from);
  const b = toNum(to);
  if (a === 0) return b === 0 ? 0 : null;
  return ((b - a) / a) * 100;
}

/**
 * Compare totals between two snapshots.
 *
 * @param {object|null} current
 * @param {object|null} previous
 */
export function computeTotalsDelta(current, previous) {
  const cur = current?.totals || {};
  const prev = previous?.totals || {};
  const pageviewsFrom = toNum(prev.pageviews);
  const pageviewsTo = toNum(cur.pageviews);
  const visitorsFrom = toNum(prev.visitors);
  const visitorsTo = toNum(cur.visitors);
  return {
    pageviews: {
      from: pageviewsFrom,
      to: pageviewsTo,
      delta: pageviewsTo - pageviewsFrom,
      pct: pctChange(pageviewsFrom, pageviewsTo),
    },
    visitors: {
      from: visitorsFrom,
      to: visitorsTo,
      delta: visitorsTo - visitorsFrom,
      pct: pctChange(visitorsFrom, visitorsTo),
    },
  };
}

/**
 * Top movers for a named breakdown (e.g. topPaths).
 *
 * @param {object|null} current
 * @param {object|null} previous
 * @param {string} field
 * @param {{ minDelta?: number, limit?: number }} [opts]
 */
export function computeBreakdownDeltas(current, previous, field, opts = {}) {
  const minDelta = opts.minDelta ?? 5;
  const limit = opts.limit ?? 10;
  /** @type {Map<string, { pageviews: number, visitors: number }>} */
  const prevMap = new Map();
  for (const row of previous?.[field] || []) {
    if (!row?.key) continue;
    prevMap.set(String(row.key), {
      pageviews: toNum(row.pageviews),
      visitors: toNum(row.visitors),
    });
  }
  /** @type {Array<{ key: string, pageviews: { from: number, to: number, delta: number }, visitors: { from: number, to: number, delta: number } }>} */
  const deltas = [];
  const seen = new Set();
  for (const row of current?.[field] || []) {
    if (!row?.key) continue;
    const key = String(row.key);
    seen.add(key);
    const from = prevMap.get(key) || { pageviews: 0, visitors: 0 };
    const toPv = toNum(row.pageviews);
    const toVis = toNum(row.visitors);
    const pvDelta = toPv - from.pageviews;
    if (Math.abs(pvDelta) < minDelta && Math.abs(toVis - from.visitors) < minDelta) {
      continue;
    }
    deltas.push({
      key,
      pageviews: { from: from.pageviews, to: toPv, delta: pvDelta },
      visitors: {
        from: from.visitors,
        to: toVis,
        delta: toVis - from.visitors,
      },
    });
  }
  // Paths that dropped out of the top list entirely
  for (const [key, from] of prevMap) {
    if (seen.has(key)) continue;
    if (from.pageviews < minDelta && from.visitors < minDelta) continue;
    deltas.push({
      key,
      pageviews: { from: from.pageviews, to: 0, delta: -from.pageviews },
      visitors: { from: from.visitors, to: 0, delta: -from.visitors },
    });
  }
  deltas.sort(
    (a, b) =>
      Math.abs(b.pageviews.delta) - Math.abs(a.pageviews.delta) ||
      Math.abs(b.visitors.delta) - Math.abs(a.visitors.delta),
  );
  return deltas.slice(0, limit);
}

/**
 * Simple health signals from totals + country mix.
 *
 * @param {object|null} current
 * @param {object|null} previous
 */
export function detectSignals(current, previous) {
  /** @type {string[]} */
  const signals = [];
  if (!current?.totals) return signals;

  const totals = computeTotalsDelta(current, previous);
  if (previous && totals.pageviews.pct != null && totals.pageviews.pct <= -30) {
    signals.push(
      `PV が大きく減少 (${fmtSignedPct(totals.pageviews.pct)}; ${totals.pageviews.from}→${totals.pageviews.to})`,
    );
  }
  if (previous && totals.pageviews.pct != null && totals.pageviews.pct >= 50) {
    signals.push(
      `PV が大きく増加 (${fmtSignedPct(totals.pageviews.pct)}; ${totals.pageviews.from}→${totals.pageviews.to})`,
    );
  }
  if (previous && totals.visitors.pct != null && totals.visitors.pct <= -30) {
    signals.push(
      `訪問者が大きく減少 (${fmtSignedPct(totals.visitors.pct)}; ${totals.visitors.from}→${totals.visitors.to})`,
    );
  }

  const countries = Array.isArray(current.topCountries) ? current.topCountries : [];
  const totalPv = toNum(current.totals.pageviews);
  if (totalPv > 0 && countries.length > 0) {
    const jp = countries.find((c) => String(c.key).toUpperCase() === "JP");
    const jpShare = jp ? toNum(jp.pageviews) / totalPv : 0;
    if (jpShare < 0.1 && totalPv >= 50) {
      signals.push(
        `JP 比率が低い (${(jpShare * 100).toFixed(1)}%) — Bot / 海外ノイズの可能性`,
      );
    }
  }

  if (toNum(current.totals.pageviews) === 0 && toNum(current.totals.visitors) === 0) {
    signals.push("期間内の PV / 訪問者が 0 — Web Analytics 未有効またはトークン権限を確認");
  }

  return signals;
}

/** @param {number|null} pct */
function fmtSignedPct(pct) {
  if (pct == null || Number.isNaN(Number(pct))) return "-";
  const v = Number(pct);
  const sign = v > 0 ? "+" : "";
  return `${sign}${v.toFixed(1)}%`;
}

/**
 * Build a markdown analysis report.
 *
 * @param {object} opts
 */
/**
 * Pure parse of watch-sites JSON body.
 * @param {any} raw
 */
export function parseWatchSites(raw) {
  const sites = Array.isArray(raw?.sites) ? raw.sites : [];
  return {
    sites: sites
      .filter((s) => s && typeof s.id === "string" && s.id.trim())
      .map((s) => ({
        id: String(s.id).trim(),
        origin: s.origin ? String(s.origin) : "",
        vercelProjectId: s.vercelProjectId ? String(s.vercelProjectId).trim() : "",
        teamId: s.teamId ? String(s.teamId).trim() : "",
        teamSlug: s.teamSlug ? String(s.teamSlug).trim() : "",
        enabled: s.enabled !== false,
        priority: Number.isFinite(Number(s.priority)) ? Number(s.priority) : 999,
      }))
      .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id)),
  };
}

/**
 * Enabled sites that have a vercelProjectId (ready to fetch).
 * @param {{ sites: Array<{ id: string, vercelProjectId?: string, enabled?: boolean }> }} config
 */
export function listFetchableWatchSites(config) {
  return (config?.sites || []).filter(
    (s) => s.enabled !== false && s.vercelProjectId,
  );
}

/**
 * Enabled sites missing vercelProjectId (need config fill-in).
 * @param {{ sites: Array<{ id: string, vercelProjectId?: string, enabled?: boolean }> }} config
 */
export function listWatchSitesMissingProjectId(config) {
  return (config?.sites || []).filter(
    (s) => s.enabled !== false && !s.vercelProjectId,
  );
}

/**
 * History path for a site (per-site file) or legacy root history.
 * @param {string} repoRoot
 * @param {string} [siteId]
 */
export function historyPathForSite(repoRoot, siteId) {
  const id = normalizeSiteId(siteId);
  if (!id) {
    return `${repoRoot.replace(/\\/g, "/")}/data/analytics/history.json`;
  }
  return `${repoRoot.replace(/\\/g, "/")}/data/analytics/sites/${id}/history.json`;
}

export function buildAnalyticsSummaryMarkdown({
  current,
  previous,
  totalsDelta,
  pathDeltas,
  referrerDeltas,
  signals,
  today,
  usedWindowDays,
  siteId,
}) {
  const lines = [];
  const siteLabel = normalizeSiteId(siteId) || normalizeSiteId(current?.siteId);
  lines.push(
    siteLabel
      ? `### Web Analytics — ${siteLabel} (${today})`
      : `### Web Analytics (${today})`,
  );
  lines.push("");

  if (!current) {
    lines.push("- スナップショットがまだありません。");
    lines.push("");
    return `${lines.join("\n")}`;
  }

  const rangeLabel =
    current.startDate && current.endDate
      ? `${current.startDate}..${current.endDate}`
      : current.date;
  lines.push(
    `- current: **${current.date}** (windowDays=${usedWindowDays ?? current.windowDays ?? 7}, range=${rangeLabel}, source=${current.source || "-"}${current.projectId ? `, projectId=${current.projectId}` : ""})`,
  );
  lines.push(
    previous
      ? `- previous: **${previous.date}** (windowDays=${previous.windowDays ?? 7})`
      : `- previous: _(なし — 初回スナップショット)_`,
  );
  lines.push("");

  lines.push(`### Totals`);
  lines.push("");
  const t = totalsDelta || computeTotalsDelta(current, previous);
  lines.push(
    `- pageviews: **${t.pageviews.to}** (${fmtDelta(t.pageviews.delta)} / ${fmtSignedPct(t.pageviews.pct)})`,
  );
  lines.push(
    `- visitors: **${t.visitors.to}** (${fmtDelta(t.visitors.delta)} / ${fmtSignedPct(t.visitors.pct)})`,
  );
  lines.push("");

  const signalList = signals || detectSignals(current, previous);
  lines.push(`### Signals`);
  lines.push("");
  if (signalList.length === 0) {
    lines.push("_特記事項なし_");
  } else {
    for (const s of signalList) lines.push(`- ${s}`);
  }
  lines.push("");

  lines.push(`### Top paths`);
  lines.push("");
  const paths = Array.isArray(current.topPaths) ? current.topPaths.slice(0, 10) : [];
  if (paths.length === 0) {
    lines.push("_データなし_");
  } else {
    for (const p of paths) {
      lines.push(`- \`${p.key}\` — PV ${p.pageviews} / visitors ${p.visitors}`);
    }
  }
  lines.push("");

  lines.push(`### Path movers`);
  lines.push("");
  if (!previous) {
    lines.push("_前回スナップショットがないため差分なし_");
  } else if (!pathDeltas?.length) {
    lines.push("_大きな変動なし_");
  } else {
    for (const d of pathDeltas) {
      lines.push(
        `- \`${d.key}\` PV ${d.pageviews.from}→${d.pageviews.to} (${fmtDelta(d.pageviews.delta)}) · visitors ${d.visitors.from}→${d.visitors.to} (${fmtDelta(d.visitors.delta)})`,
      );
    }
  }
  lines.push("");

  lines.push(`### Top referrers`);
  lines.push("");
  const refs = Array.isArray(current.topReferrers)
    ? current.topReferrers.slice(0, 8)
    : [];
  if (refs.length === 0) {
    lines.push("_データなし_");
  } else {
    for (const r of refs) {
      lines.push(`- \`${r.key || "(direct)"}\` — PV ${r.pageviews} / visitors ${r.visitors}`);
    }
  }
  lines.push("");

  if (previous && referrerDeltas?.length) {
    lines.push(`### Referrer movers`);
    lines.push("");
    for (const d of referrerDeltas.slice(0, 5)) {
      lines.push(
        `- \`${d.key || "(direct)"}\` PV ${d.pageviews.from}→${d.pageviews.to} (${fmtDelta(d.pageviews.delta)})`,
      );
    }
    lines.push("");
  }

  lines.push(`### Top countries`);
  lines.push("");
  const countries = Array.isArray(current.topCountries)
    ? current.topCountries.slice(0, 8)
    : [];
  if (countries.length === 0) {
    lines.push("_データなし_");
  } else {
    for (const c of countries) {
      lines.push(`- **${c.key}** — PV ${c.pageviews} / visitors ${c.visitors}`);
    }
  }
  lines.push("");

  lines.push(`### Devices`);
  lines.push("");
  const devices = Array.isArray(current.topDevices) ? current.topDevices : [];
  if (devices.length === 0) {
    lines.push("_データなし_");
  } else {
    for (const d of devices) {
      lines.push(`- ${d.key}: PV ${d.pageviews} / visitors ${d.visitors}`);
    }
  }
  lines.push("");

  return `${lines.join("\n")}`;
}

/** @param {number|null|undefined} n */
function fmtDelta(n) {
  if (n == null || Number.isNaN(Number(n))) return "-";
  const v = Number(n);
  const sign = v > 0 ? "+" : "";
  return `${sign}${v}`;
}
