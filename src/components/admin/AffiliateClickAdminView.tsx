import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Image from "next/image";
import Link from "next/link";
import { Crown, Star } from "lucide-react";
import { getItemDetailHref } from "@/lib/typeMapping";
import type {
  AffiliateClickDailyRow,
  AffiliateClickRankingItem,
} from "@/lib/ranking/affiliateClickRankingShared";
import AffiliateClickDailyChart from "./AffiliateClickDailyChart";
import AffiliateClickDailyTable from "./AffiliateClickDailyTable";

const PLACEHOLDER = getBrandPlaceholderPath();

const PODIUM_RING = [
  "ring-2 ring-amber-400/90 ring-offset-2 ring-offset-neutral-950",
  "ring-2 ring-slate-300/70 ring-offset-2 ring-offset-neutral-950",
  "ring-2 ring-orange-600/60 ring-offset-2 ring-offset-neutral-950",
] as const;

const PODIUM_BADGE = [
  "bg-yellow-500",
  "bg-gray-400",
  "bg-orange-500",
] as const;

function RankDiffBadge({
  rankDiff,
  changeRate,
}: {
  rankDiff: number | null;
  changeRate: number | null;
}) {
  if (rankDiff == null && changeRate == null) {
    return (
      <span className="text-[10px] text-neutral-500">前期間なし</span>
    );
  }

  const rankText =
    rankDiff == null
      ? null
      : rankDiff > 0
        ? `順位 ▲${rankDiff}`
        : rankDiff < 0
          ? `順位 ▼${Math.abs(rankDiff)}`
          : "順位 →";

  const rateText =
    changeRate == null
      ? null
      : changeRate > 0
        ? `+${changeRate}%`
        : `${changeRate}%`;

  return (
    <span className="text-[10px] text-neutral-300">
      {[rankText, rateText].filter(Boolean).join(" / ")}
    </span>
  );
}

function RankingCard({
  item,
  featured,
}: {
  item: AffiliateClickRankingItem;
  featured?: boolean;
}) {
  const href =
    getItemDetailHref(item.service, item.floor, item.content_id) ?? "#";
  const src = item.image_large_url || item.image_small_url || PLACEHOLDER;
  const podiumIndex = item.rank - 1;

  return (
    <Link
      href={href}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl ${
        featured && podiumIndex >= 0 && podiumIndex < 3
          ? PODIUM_RING[podiumIndex]
          : ""
      }`}
    >
      <div
        className={`relative overflow-hidden bg-neutral-800 ${
          featured ? "aspect-[4/5] md:aspect-[3/4]" : "aspect-[2/3]"
        }`}
      >
        <Image
          src={src}
          alt={item.title || item.content_id}
          fill
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
          sizes={featured ? "(max-width:768px) 100vw, 33vw" : "200px"}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute left-2 top-2 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-bold text-white ${
              featured && podiumIndex >= 0 && podiumIndex < 3
                ? PODIUM_BADGE[podiumIndex]
                : "bg-neutral-800 ring-1 ring-white/20"
            }`}
          >
            {item.rank}位
          </span>
          <span className="rounded-full bg-neutral-950/80 px-2 py-0.5 text-[10px] font-semibold text-neutral-200 ring-1 ring-white/10">
            クリック: {item.count.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p
          className={`line-clamp-2 font-semibold text-neutral-100 ${
            featured ? "text-base" : "text-sm"
          }`}
        >
          {item.title || item.content_id}
        </p>
        <RankDiffBadge rankDiff={item.rank_diff} changeRate={item.change_rate} />
        {item.review_average != null && item.review_average > 0 && (
          <div className="mt-1 flex items-center gap-1 text-amber-400">
            <Star size={12} className="fill-amber-400 stroke-amber-400" />
            <span className="text-xs">{item.review_average}</span>
          </div>
        )}
        {item.price > 0 && (
          <p className="mt-auto pt-2 text-lg font-bold text-site-accent">
            ¥{item.price.toLocaleString()}
          </p>
        )}
      </div>
    </Link>
  );
}

type Props = {
  items: AffiliateClickRankingItem[];
  daily: AffiliateClickDailyRow[];
  days: number;
  trendDays: number;
};

export default function AffiliateClickAdminView({
  items,
  daily,
  days,
  trendDays,
}: Props) {
  const top3 = items.slice(0, 3);
  const rest = items.slice(3);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-400/90">
          Admin only
        </p>
        <h1 className="mt-1 text-2xl font-bold text-neutral-100">
          アフィリエイトクリック数ランキング
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          直近{days}日間の CTA クリック（access_type: click / button_click）。
          ページ閲覧（display）は含みません。
        </p>
      </div>

      <section className="mb-10" aria-labelledby="affiliate-daily-trend">
        <div className="mb-3 flex items-center gap-2">
          <Crown size={18} className="text-sky-400" />
          <h2 id="affiliate-daily-trend" className="text-lg font-semibold">
            日別クリック推移（直近{trendDays}日・全作品）
          </h2>
        </div>
        <AffiliateClickDailyChart rows={daily} days={trendDays} />
        <AffiliateClickDailyTable rows={daily} />
      </section>

      {items.length === 0 ? (
        <p className="rounded-xl border border-white/10 bg-neutral-900 px-4 py-10 text-center text-sm text-neutral-400">
          クリックデータがありません
        </p>
      ) : (
        <>
          {top3.length > 0 && (
            <section className="mb-8" aria-labelledby="affiliate-podium">
              <h2 id="affiliate-podium" className="mb-4 text-lg font-semibold">
                TOP3
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {top3.map((item) => (
                  <RankingCard key={item.content_id} item={item} featured />
                ))}
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section aria-labelledby="affiliate-list">
              <h2 id="affiliate-list" className="mb-4 text-lg font-semibold">
                {top3.length + 1}位以降
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {rest.map((item) => (
                  <RankingCard key={item.content_id} item={item} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
