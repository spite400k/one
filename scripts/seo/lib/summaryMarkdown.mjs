/**
 * Markdown summary builder for daily SEO rank delta reports.
 */

function fmtNum(n, digits = 0) {
  if (n == null || Number.isNaN(Number(n))) return "-";
  return Number(n).toFixed(digits);
}

function fmtPct(n) {
  if (n == null || Number.isNaN(Number(n))) return "-";
  return `${(Number(n) * 100).toFixed(2)}%`;
}

function fmtDelta(n, digits = 0) {
  if (n == null || Number.isNaN(Number(n))) return "-";
  const v = Number(n);
  const sign = v > 0 ? "+" : "";
  return `${sign}${v.toFixed(digits)}`;
}

/**
 * @param {object} opts
 */
export function buildSummaryMarkdown({
  current,
  previous,
  deltas,
  watchwords,
  candidates,
  today,
  usedWindowDays,
}) {
  const lines = [];
  lines.push(`### Snapshots`);
  lines.push("");
  if (!current) {
    lines.push("- No rank-history snapshots yet.");
    lines.push("");
    return lines.join("\n");
  }
  const windowLabel =
    usedWindowDays != null
      ? `windowDays=${usedWindowDays}`
      : `windowDays=${current.windowDays ?? 1}`;
  const rangeLabel =
    current.startDate && current.endDate
      ? `${current.startDate}..${current.endDate}`
      : current.date;
  lines.push(
    `- current: **${current.date}** (${windowLabel}, range=${rangeLabel}, rows=${current.rows?.length ?? 0}, source=${current.source || "-"}, matchedNonZero=${current.meta?.matchedNonZero ?? "-"})`,
  );
  lines.push(
    previous
      ? `- previous: **${previous.date}** (windowDays=${previous.windowDays ?? 1}, rows=${previous.rows?.length ?? 0})`
      : `- previous: _(none - first snapshot)_`,
  );
  lines.push("");

  lines.push(`### Large changes`);
  lines.push("");
  if (!previous) {
    lines.push("_Baseline only - deltas available from the second run._");
  } else if (deltas.length === 0) {
    lines.push("_No notable changes vs previous snapshot._");
  } else {
    for (const d of deltas) {
      lines.push(
        `- **${d.keyword}** (\`${d.page || "-"}\`)` +
          ` pos ${fmtNum(d.position.from, 1)}->${fmtNum(d.position.to, 1)} (${fmtDelta(d.position.delta, 1)})` +
          ` · impr ${d.impressions.from}->${d.impressions.to} (${fmtDelta(d.impressions.delta, 0)})` +
          ` · clicks ${d.clicks.from}->${d.clicks.to} (${fmtDelta(d.clicks.delta, 0)})` +
          ` · CTR ${fmtPct(d.ctr.from)}->${fmtPct(d.ctr.to)}`,
      );
    }
  }
  lines.push("");

  const observingDue = (Array.isArray(watchwords) ? watchwords : []).filter(
    (w) =>
      w?.status === "observing" &&
      w.nextReviewDate &&
      String(w.nextReviewDate) <= today,
  );
  lines.push(`### Observing reviews due (<= ${today})`);
  lines.push("");
  if (observingDue.length === 0) {
    lines.push("_None_");
  } else {
    for (const w of observingDue) {
      lines.push(
        `- **${w.keyword}** \`${w.targetPath || "-"}\` nextReviewDate=${w.nextReviewDate}`,
      );
    }
  }
  lines.push("");

  lines.push(`### Discovered candidates (not registered)`);
  lines.push("");
  const list = candidates?.candidates || [];
  if (list.length === 0) {
    lines.push("_None_");
  } else {
    for (const c of list.slice(0, 10)) {
      lines.push(
        `- **${c.keyword}** \`${c.page || "-"}\` impr=${c.impressions} clicks=${c.clicks} pos=${fmtNum(c.position, 1)}`,
      );
    }
  }
  lines.push("");

  return lines.join("\n");
}
