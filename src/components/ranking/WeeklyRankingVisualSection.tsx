import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Image from "next/image";
import Link from "next/link";
import { Crown, Star, TrendingDown, TrendingUp } from "lucide-react";
import type { WeeklyRankingItem } from "@/lib/ranking";
import type { GridType } from "@/lib/typeMapping";
import { typeMapping } from "@/lib/typeMapping";
import WeeklyRankingDealButton from "./WeeklyRankingDealButton";
import WeeklyRankingHighlightsSection from "./WeeklyRankingHighlightsSection";
import RankHistorySparkline from "./RankHistorySparkline";
import type { RankingHistoryEntry } from "@/lib/ranking/rankingHistory";
import {
  bestRankFromHistory,
  consecutiveWeeksAtRank,
} from "@/lib/ranking/rankingHistory";

const PLACEHOLDER = getBrandPlaceholderPath();

type PodiumTier = "gold" | "silver" | "bronze";

const PODIUM_TIER_STYLES: Record<
  PodiumTier,
  {
    ring: string;
    badge: string;
    rankBadge: string;
    label: string;
  }
> = {
  gold: {
    ring: "ring-2 ring-amber-400/90 ring-offset-2 ring-offset-neutral-950 shadow-amber-500/20 shadow-2xl",
    badge: "bg-linear-to-r from-amber-500 to-orange-500 text-amber-950",
    rankBadge:
      "border-amber-100/90 bg-linear-to-br from-amber-300 via-amber-500 to-orange-600 ring-4 ring-white/90",
    label: "今週の王座",
  },
  silver: {
    ring: "ring-2 ring-slate-300/70 ring-offset-2 ring-offset-neutral-950",
    badge: "bg-linear-to-r from-slate-300 to-slate-400 text-slate-900",
    rankBadge:
      "border-slate-200/90 bg-linear-to-br from-slate-200 via-slate-400 to-slate-600 ring-[3px] ring-white/80",
    label: "2位",
  },
  bronze: {
    ring: "ring-2 ring-orange-600/60 ring-offset-2 ring-offset-neutral-950",
    badge: "bg-linear-to-r from-orange-700 to-amber-800 text-orange-100",
    rankBadge:
      "border-orange-200/80 bg-linear-to-br from-orange-400 via-orange-600 to-amber-800 ring-[3px] ring-white/70",
    label: "3位",
  },
};

function parseSampleImages(raw: WeeklyRankingItem["sample_images"]): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter(Boolean).map(String).slice(0, 8);
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw) as unknown;
      if (Array.isArray(p)) return p.filter(Boolean).map(String).slice(0, 8);
    } catch {
      return raw ? [raw] : [];
    }
  }
  return [];
}

function RankMovement({ item }: { item: WeeklyRankingItem }) {
  if (item.is_new) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-site-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
        NEW 初登場
      </span>
    );
  }
  if (item.rank_diff === null) return null;
  if (item.rank_diff > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
        <TrendingUp size={12} aria-hidden />
        先週比 +{item.rank_diff}
      </span>
    );
  }
  if (item.rank_diff < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-neutral-700/80 px-2.5 py-1 text-xs font-semibold text-neutral-300">
        <TrendingDown size={12} aria-hidden />
        {Math.abs(item.rank_diff)}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-neutral-800 px-2.5 py-1 text-xs text-neutral-500">
      → 変動なし
    </span>
  );
}

function WeeklyRankCard({
  item,
  gridType,
  isVideo,
  priority,
  podiumTier,
  history,
}: {
  item: WeeklyRankingItem;
  gridType: GridType;
  isVideo: boolean;
  priority?: boolean;
  podiumTier?: PodiumTier;
  history?: RankingHistoryEntry[];
}) {
  const detailHref = `${typeMapping[gridType].href}/${item.content_id}`;
  const mainSrc =
    item.image_large_url || item.image_small_url || PLACEHOLDER;

  const extraSamples = parseSampleImages(item.sample_images).filter(
    (u) => u && u !== mainSrc,
  );
  const thumbStrip = extraSamples.slice(0, podiumTier === "gold" ? 6 : 4);

  const aspectClass = isVideo ? "aspect-video" : "aspect-[2/3]";
  const rating = item.review_average ?? item.avg_rating;
  const tierStyle = podiumTier ? PODIUM_TIER_STYLES[podiumTier] : null;
  const isChampion = podiumTier === "gold";
  const streak = history?.length
    ? consecutiveWeeksAtRank(history, 1)
    : 0;
  const bestRank = history?.length ? bestRankFromHistory(history) : null;

  return (
    <article
      id={`rank-${item.rank}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-md shadow-black/40 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/40 ${
        tierStyle?.ring ?? ""
      } ${isChampion ? "md:min-h-[32rem]" : ""}`}
    >
      <Link
        href={detailHref}
        className={`relative block w-full shrink-0 overflow-hidden bg-neutral-800 ${aspectClass} ${
          isChampion ? "md:aspect-[4/5]" : ""
        }`}
      >
        <Image
          src={mainSrc}
          alt={item.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
          sizes={
            isChampion
              ? "(max-width: 768px) 100vw, 40vw"
              : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          }
          priority={priority}
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent opacity-90 transition group-hover:opacity-100" />

        {isChampion && (
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-2 -left-1 z-0 select-none text-[5.5rem] font-black italic leading-none tracking-tighter text-neutral-950 [-webkit-text-stroke:2px_#fbbf24] sm:text-[7rem]"
          >
            {item.rank}
          </span>
        )}

        <div className="absolute left-2 top-2 z-10 flex flex-wrap items-start gap-2 sm:left-3 sm:top-3">
          {tierStyle ? (
            <span
              className={`flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-1 font-black tabular-nums text-white shadow-2xl backdrop-blur-[2px] ${tierStyle.rankBadge} ${
                isChampion
                  ? "min-h-[4.5rem] min-w-[4.5rem] sm:min-h-20 sm:min-w-20"
                  : "min-h-14 min-w-14"
              }`}
            >
              {isChampion ? (
                <>
                  <Crown size={14} className="mb-0.5 text-amber-50" aria-hidden />
                  <span className="text-[0.6rem] font-extrabold uppercase leading-none tracking-[0.15em] text-amber-50">
                    Rank
                  </span>
                  <span className="text-3xl leading-none sm:text-4xl">{item.rank}</span>
                  <span className="text-xs font-bold leading-none text-amber-50">位</span>
                </>
              ) : (
                <>
                  <span className="text-2xl leading-none">{item.rank}</span>
                  <span className="text-xs font-bold leading-none opacity-90">位</span>
                </>
              )}
            </span>
          ) : (
            <span className="flex min-h-[3.25rem] min-w-[3.25rem] flex-col items-center justify-center rounded-2xl border-2 border-white/95 bg-linear-to-br from-slate-800 to-slate-950 px-3 py-1.5 font-black tabular-nums text-white shadow-2xl ring-[3px] ring-white/90 backdrop-blur-[2px] sm:min-h-14 sm:min-w-14">
              <span className="flex items-baseline gap-0.5 leading-none">
                <span className="text-2xl sm:text-[1.75rem]">{item.rank}</span>
                <span className="text-sm font-bold text-slate-200">位</span>
              </span>
            </span>
          )}
          <div className="pt-0.5">
            <RankMovement item={item} />
          </div>
        </div>

        {tierStyle && (
          <span
            className={`absolute right-2 top-2 z-10 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-lg sm:right-3 sm:top-3 ${tierStyle.badge}`}
          >
            {streak >= 2 ? `連続${streak}週1位` : tierStyle.label}
          </span>
        )}
      </Link>

      <div className="border-b border-white/10 bg-neutral-950/40 px-3 py-2">
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-site-accent hover:text-site-accent hover:underline"
        >
          サイト内でサンプル・詳細を見る
          <span aria-hidden>→</span>
        </Link>
      </div>

      {thumbStrip.length > 0 && (
        <div
          className={`flex gap-1 overflow-x-auto border-b border-white/10 bg-neutral-950/40 px-2 py-1.5 no-scrollbar ${
            isChampion ? "md:flex-wrap md:overflow-visible" : ""
          }`}
        >
          {thumbStrip.map((src, i) => (
            <div
              key={`${item.content_id}-s-${i}`}
              className={`relative shrink-0 overflow-hidden rounded-md ring-1 ring-white/10 ${
                isChampion ? "h-12 w-12 sm:h-14 sm:w-14" : "h-11 w-11"
              }`}
            >
              <Image
                src={src}
                alt=""
                fill
                className="object-cover"
                sizes={isChampion ? "56px" : "44px"}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col p-4 pt-3">
        <h2
          className={`line-clamp-2 font-bold leading-snug text-neutral-100 ${
            isChampion ? "text-lg sm:text-xl" : "text-base"
          }`}
        >
          <Link href={detailHref} className="hover:text-site-accent hover:underline">
            {item.title}
          </Link>
        </h2>

        {item.maker && (
          <p className="mt-1 text-xs text-neutral-400">{item.maker}</p>
        )}

        {history && history.length >= 2 && (
          <div className="mt-2">
            <RankHistorySparkline entries={history} />
            {bestRank != null && bestRank < item.rank && (
              <p className="mt-0.5 text-[10px] text-neutral-500">
                最高 {bestRank}位
              </p>
            )}
          </div>
        )}

        {rating != null && Number.isFinite(rating) && (
          <div className="mt-2 flex flex-wrap items-center gap-1 text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={isChampion ? 16 : 14}
                className={
                  i < Math.round(rating)
                    ? "fill-amber-400 stroke-amber-400"
                    : "stroke-neutral-600 text-transparent"
                }
              />
            ))}
            <span className="ml-1 text-xs font-medium text-neutral-300">
              {rating.toFixed(1)}
              {item.review_count != null ? (
                <span className="text-neutral-500">（{item.review_count}件）</span>
              ) : null}
            </span>
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          {item.price != null && (
            <p
              className={`font-extrabold text-site-accent tabular-nums ${
                isChampion ? "text-xl sm:text-2xl" : "text-lg"
              }`}
            >
              {item.price.toLocaleString()}
              <span className="text-sm font-semibold">円〜</span>
            </p>
          )}
          <span className="text-[11px] text-neutral-500">
            人気 {item.final_score}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-4">
          {item.affiliate_url ? (
            <WeeklyRankingDealButton
              url={item.affiliate_url}
              title={item.title}
              contentId={item.content_id}
              className={`block w-full rounded-xl bg-linear-to-r from-site-primary to-site-primary-hover text-center font-bold text-white shadow-md shadow-site-primary/25 transition hover:from-site-primary-hover hover:to-site-primary-hover ${
                isChampion
                  ? "py-3.5 text-sm sm:text-base"
                  : "py-3 text-sm"
              }`}
            >
              {isChampion ? "今週イチ推し — 公式で見る" : "公式で見る・購入する"}
            </WeeklyRankingDealButton>
          ) : null}
          <Link
            href={detailHref}
            className="block w-full rounded-xl border border-white/10 bg-neutral-800 py-2.5 text-center text-xs font-semibold text-neutral-300 transition hover:bg-neutral-700"
          >
            このサイトで詳細・サンプル一覧
          </Link>
        </div>
      </div>
    </article>
  );
}

function WeeklyTop3Podium({
  top3,
  gridType,
  isVideo,
  historyByContentId,
}: {
  top3: WeeklyRankingItem[];
  gridType: GridType;
  isVideo: boolean;
  historyByContentId?: Record<string, RankingHistoryEntry[]>;
}) {
  const byRank = Object.fromEntries(top3.map((item) => [item.rank, item]));
  const first = byRank[1];
  const second = byRank[2];
  const third = byRank[3];

  return (
    <section
      aria-labelledby="weekly-top3-heading"
      className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-linear-to-b from-amber-950/30 via-neutral-900/80 to-neutral-950 p-4 sm:p-6 md:p-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b from-amber-500/10 to-transparent"
      />

      <div className="relative mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-400/90">
            Weekly Champion
          </p>
          <h2
            id="weekly-top3-heading"
            className="flex items-center gap-2 text-xl font-bold text-neutral-100 sm:text-2xl"
          >
            <Crown size={22} className="text-amber-400" aria-hidden />
            今週のトップ3
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            1位は今週イチ推し。2・3位とあわせて、まずはこの3作品からチェック
          </p>
        </div>
      </div>

      {/* 表彰台: モバイル=1位フル幅→2・3位横並び / デスクトップ=2位|1位|3位 */}
      <div className="relative grid grid-cols-2 items-end gap-4 md:grid-cols-3 md:gap-5 lg:gap-6">
        {first && (
          <div className="col-span-2 md:order-2 md:col-span-1 md:-mt-4">
            <WeeklyRankCard
              item={first}
              gridType={gridType}
              isVideo={isVideo}
              priority
              podiumTier="gold"
              history={historyByContentId?.[first.content_id]}
            />
          </div>
        )}

        {second && (
          <div className="md:order-1 md:pb-4">
            <WeeklyRankCard
              item={second}
              gridType={gridType}
              isVideo={isVideo}
              priority
              podiumTier="silver"
              history={historyByContentId?.[second.content_id]}
            />
          </div>
        )}

        {third && (
          <div className="md:order-3 md:pb-8">
            <WeeklyRankCard
              item={third}
              gridType={gridType}
              isVideo={isVideo}
              podiumTier="bronze"
              history={historyByContentId?.[third.content_id]}
            />
          </div>
        )}
      </div>

      {/* 表彰台ベース */}
      <div
        aria-hidden
        className="relative mx-auto mt-6 hidden h-3 max-w-4xl overflow-hidden rounded-t-lg md:block"
      >
        <div className="absolute inset-0 flex">
          <div className="flex-1 bg-linear-to-t from-slate-500/40 to-slate-400/20" />
          <div className="flex-[1.2] bg-linear-to-t from-amber-500/50 to-amber-400/25" />
          <div className="flex-1 bg-linear-to-t from-orange-700/40 to-orange-600/20" />
        </div>
      </div>
    </section>
  );
}

type Props = {
  items: WeeklyRankingItem[];
  gridType: GridType;
  historyByContentId?: Record<string, RankingHistoryEntry[]>;
};

export default function WeeklyRankingVisualSection({
  items,
  gridType,
  historyByContentId,
}: Props) {
  if (!items.length) {
    return (
      <p className="text-neutral-400">この週の掲載作品はありません。</p>
    );
  }

  const isVideo =
    gridType === "digital_videoa" || gridType === "digital_videoc";
  const top3 = items.filter((i) => i.rank <= 3);
  const rest = items.filter((i) => i.rank > 3);

  return (
    <div className="space-y-12">
      <WeeklyRankingHighlightsSection items={items} gridType={gridType} />

      {top3.length > 0 && (
        <WeeklyTop3Podium
          top3={top3}
          gridType={gridType}
          isVideo={isVideo}
          historyByContentId={historyByContentId}
        />
      )}

      {rest.length > 0 && (
        <section aria-labelledby="weekly-rest-heading">
          <h2
            id="weekly-rest-heading"
            className="mb-5 text-lg font-bold text-neutral-100"
          >
            4位以下の注目作
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rest.map((item) => (
              <WeeklyRankCard
                key={item.content_id}
                item={item}
                gridType={gridType}
                isVideo={isVideo}
                history={historyByContentId?.[item.content_id]}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
