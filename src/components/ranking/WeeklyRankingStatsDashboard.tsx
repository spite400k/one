import type { WeeklyRankingStats } from "@/lib/ranking/weeklyRankingStats";

type Props = {
  stats: WeeklyRankingStats;
};

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-neutral-900/80 px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums text-neutral-100">{value}</p>
      {sub ? <p className="mt-1 line-clamp-2 text-xs text-neutral-400">{sub}</p> : null}
    </div>
  );
}

export default function WeeklyRankingStatsDashboard({ stats }: Props) {
  const hasContent =
    stats.newEntryCount > 0 ||
    stats.risingCount > 0 ||
    stats.maxRise != null ||
    stats.throneChanged ||
    stats.avgRankDiff != null;

  if (!hasContent) return null;

  return (
    <section
      aria-labelledby="weekly-stats-heading"
      className="mb-10 rounded-2xl border border-white/10 bg-linear-to-br from-neutral-900 via-neutral-950 to-neutral-900 p-4 ring-1 ring-white/5 sm:p-5"
    >
      <h2 id="weekly-stats-heading" className="mb-4 text-lg font-bold text-neutral-100">
        今週の数字で見る
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="初登場" value={`${stats.newEntryCount}作品`} />
        <StatCard label="急上昇（+3以上）" value={`${stats.risingCount}作品`} />
        <StatCard
          label="平均順位変動"
          value={
            stats.avgRankDiff != null
              ? stats.avgRankDiff > 0
                ? `+${stats.avgRankDiff}`
                : String(stats.avgRankDiff)
              : "—"
          }
        />
        <StatCard
          label="最大上昇"
          value={stats.maxRise ? `+${stats.maxRise.diff}` : "—"}
          sub={stats.maxRise ? `${stats.maxRise.rank}位 ${stats.maxRise.title}` : undefined}
        />
      </div>
      {stats.throneChanged && (
        <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-950/30 px-3 py-2 text-sm text-amber-100">
          👑 王座交代 — 前週1位「{stats.prevChampionTitle ?? "—"}」から、今週は「
          {stats.currentChampionTitle ?? "—"}」が首位に
        </p>
      )}
    </section>
  );
}
