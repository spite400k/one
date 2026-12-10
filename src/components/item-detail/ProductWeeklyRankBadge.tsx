import Link from "next/link";
import { Crown, TrendingUp } from "lucide-react";
import type { ProductWeeklyRank } from "@/lib/ranking/productWeeklyRank";

type Props = {
  rank: ProductWeeklyRank;
};

export default function ProductWeeklyRankBadge({ rank }: Props) {
  return (
    <section className="border-t elev-divider elev-2 m-0 rounded-none border-x-0 p-5">
      <p className="text-elev-label mb-2">{rank.floorLabel}週間ランキング</p>
      <Link
        href={`${rank.weeklyHref}#rank-${rank.rank}`}
        className="group block rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 transition hover:border-amber-500/55 hover:bg-amber-500/15 dark:border-amber-500/25 dark:bg-amber-950/20 dark:hover:border-amber-400/40 dark:hover:bg-amber-950/35"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
            <Crown size={12} aria-hidden />
            {rank.floorLabel} {rank.weekLabel}
          </span>
          <span className="text-lg font-extrabold tabular-nums text-amber-950 dark:text-amber-100">
            第{rank.rank}位
          </span>
          {rank.isNew ? (
            <span className="rounded-full bg-site-primary/20 px-2 py-0.5 text-[10px] font-bold text-site-accent">
              NEW 初登場
            </span>
          ) : null}
          {!rank.isNew && rank.rankDiff != null && rank.rankDiff > 0 ? (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              <TrendingUp size={10} aria-hidden />
              先週比 +{rank.rankDiff}
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-xs text-site-muted group-hover:text-site-muted">
          週間チャートで順位推移を見る →
        </p>
      </Link>
    </section>
  );
}
