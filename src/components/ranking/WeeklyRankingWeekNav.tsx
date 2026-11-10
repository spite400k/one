import Link from "next/link";

type Props = {
  floor: string;
  weekLabel: string;
  prevDate: string | null;
  nextDate: string | null;
};

export default function WeeklyRankingWeekNav({
  floor,
  weekLabel,
  prevDate,
  nextDate,
}: Props) {
  return (
    <nav
      aria-label="週間ランキングの週移動"
      className="sticky top-0 z-20 -mx-4 mb-6 flex items-center justify-between border-b border-white/10 bg-neutral-950/90 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:rounded-xl sm:border sm:px-4"
    >
      {prevDate ? (
        <Link
          href={`/ranking/${floor}/weekly/${prevDate}`}
          className="text-sm font-medium text-sky-400 hover:underline"
        >
          ← 前週
        </Link>
      ) : (
        <span className="text-sm text-neutral-600">← 前週なし</span>
      )}

      <span className="text-sm font-semibold text-neutral-300">{weekLabel}</span>

      {nextDate ? (
        <Link
          href={`/ranking/${floor}/weekly/${nextDate}`}
          className="text-sm font-medium text-sky-400 hover:underline"
        >
          次週 →
        </Link>
      ) : (
        <span className="text-sm text-neutral-600">次週なし →</span>
      )}
    </nav>
  );
}
