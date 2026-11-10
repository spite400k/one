import {
  buildAffiliateClickDailyChartData,
  type AffiliateClickDailyRow,
} from "@/lib/ranking/affiliateClickRankingShared";

type Props = {
  rows: AffiliateClickDailyRow[];
};

export default function AffiliateClickDailyTable({ rows }: Props) {
  const { series, points } = buildAffiliateClickDailyChartData(rows);

  if (series.length === 0) {
    return null;
  }

  const days = points.map((p) => String(p.day));

  return (
    <div
      className="mt-4 overflow-x-auto rounded-xl border border-white/10 bg-neutral-900"
      data-testid="affiliate-click-daily-table"
    >
      <table className="min-w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-neutral-950/80 text-xs text-neutral-400">
            <th className="sticky left-0 z-10 bg-neutral-950 px-3 py-2.5 font-semibold whitespace-nowrap">
              作品
            </th>
            {days.map((day) => (
              <th
                key={day}
                className="px-2 py-2.5 text-center font-semibold tabular-nums whitespace-nowrap"
              >
                {day.slice(5)}
              </th>
            ))}
            <th className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">
              合計
            </th>
          </tr>
        </thead>
        <tbody>
          {series.map((s) => {
            const total = points.reduce(
              (sum, point) => sum + Number(point[s.content_id] ?? 0),
              0,
            );
            return (
              <tr
                key={s.content_id}
                className="border-b border-white/5 last:border-b-0 hover:bg-white/5"
              >
                <th
                  scope="row"
                  className="sticky left-0 z-10 max-w-[14rem] truncate bg-neutral-900 px-3 py-2 font-medium text-neutral-100"
                  title={s.title}
                >
                  {s.title}
                </th>
                {points.map((point) => {
                  const count = Number(point[s.content_id] ?? 0);
                  return (
                    <td
                      key={`${s.content_id}-${point.day}`}
                      className={`px-2 py-2 text-center tabular-nums ${
                        count > 0 ? "text-neutral-100" : "text-neutral-600"
                      }`}
                    >
                      {count}
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-right font-semibold tabular-nums text-sky-300">
                  {total.toLocaleString()}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
