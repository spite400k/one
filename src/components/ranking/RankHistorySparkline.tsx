import type { RankingHistoryEntry } from "@/lib/ranking/rankingHistory";
import {
  formatRankHistoryText,
  sortRankingHistoryChronological,
} from "@/lib/ranking/rankingHistory";

type Props = {
  entries: RankingHistoryEntry[];
  className?: string;
};

const WIDTH = 88;
const HEIGHT = 28;
const PAD = 2;

export default function RankHistorySparkline({ entries, className = "" }: Props) {
  const sorted = sortRankingHistoryChronological(entries);
  if (sorted.length < 2) return null;

  const ranks = sorted.map((e) => e.rank);
  const minRank = Math.min(...ranks);
  const maxRank = Math.max(...ranks);
  const span = Math.max(maxRank - minRank, 1);

  const points = sorted.map((entry, i) => {
    const x =
      PAD +
      (i / Math.max(sorted.length - 1, 1)) * (WIDTH - PAD * 2);
    const normalized = (entry.rank - minRank) / span;
    const y = PAD + normalized * (HEIGHT - PAD * 2);
    return `${x},${y}`;
  });

  const text = formatRankHistoryText(sorted);

  return (
    <div
      className={`flex items-center gap-2 ${className}`}
      aria-label={`直近${sorted.length}週の順位: ${text}`}
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="shrink-0 text-emerald-400"
        aria-hidden
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points.join(" ")}
        />
        {sorted.map((entry, i) => {
          const x =
            PAD +
            (i / Math.max(sorted.length - 1, 1)) * (WIDTH - PAD * 2);
          const normalized = (entry.rank - minRank) / span;
          const y = PAD + normalized * (HEIGHT - PAD * 2);
          return (
            <circle
              key={`${entry.year}-w${entry.week}`}
              cx={x}
              cy={y}
              r="2"
              fill="currentColor"
            />
          );
        })}
      </svg>
      <span className="text-[10px] tabular-nums text-neutral-500">{text}</span>
    </div>
  );
}
