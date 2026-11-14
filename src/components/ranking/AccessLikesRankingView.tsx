import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Image from "next/image";
import Link from "next/link";
import { Crown, Star } from "lucide-react";
import { getItemDetailHref } from "@/lib/typeMapping";
import {
  accessLikesCountLabel,
  type AccessLikesKind,
  type AccessLikesRankingItem,
} from "@/lib/ranking/accessLikesRanking";
import { RankingGenreLinks } from "@/components/ranking/RankingGenreLinks";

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

function discountPercent(item: AccessLikesRankingItem): number | null {
  if (!item.list_price || !item.price) return null;
  const pct = Math.round(((item.list_price - item.price) / item.list_price) * 100);
  return pct > 0 ? pct : null;
}

function AccessLikesCard({
  item,
  rank,
  kind,
  featured,
}: {
  item: AccessLikesRankingItem;
  rank: number;
  kind: AccessLikesKind;
  featured?: boolean;
}) {
  const href = getItemDetailHref(item.service, item.floor, item.content_id) ?? "#";
  const src = item.image_large_url || item.image_small_url || PLACEHOLDER;
  const discount = discountPercent(item);
  const countLabel = accessLikesCountLabel(kind);
  const podiumIndex = rank - 1;

  return (
    <Link
      href={href}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl ${
        featured && podiumIndex >= 0 && podiumIndex < 3 ? PODIUM_RING[podiumIndex] : ""
      }`}
    >
      <div
        className={`relative overflow-hidden bg-neutral-800 ${
          featured ? "aspect-[4/5] md:aspect-[3/4]" : "aspect-[2/3]"
        }`}
      >
        <Image
          src={src}
          alt={item.title}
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
            {rank}位
          </span>
          <span className="rounded-full bg-neutral-950/80 px-2 py-0.5 text-[10px] font-semibold text-neutral-200 ring-1 ring-white/10">
            {countLabel}: {item.count.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3">
        {(item.actress || item.author) && (
          <p className="mb-1 line-clamp-1 text-xs text-neutral-400">
            {item.actress || item.author}
          </p>
        )}
        <p
          className={`line-clamp-2 font-semibold text-neutral-100 ${
            featured ? "text-base" : "text-sm"
          }`}
        >
          {item.title}
        </p>
        {item.review_average != null && item.review_average > 0 && (
          <div className="mt-2 flex items-center gap-1 text-amber-400">
            <Star size={12} className="fill-amber-400 stroke-amber-400" />
            <span className="text-xs">
              {item.review_average}
              {item.review_count != null ? `（${item.review_count}件）` : ""}
            </span>
          </div>
        )}
        <div className="mt-auto flex items-center gap-2 pt-2">
          <p className="text-lg font-bold text-site-accent">
            ¥{item.price.toLocaleString()}
          </p>
          {discount != null && (
            <span className="rounded bg-red-500 px-1.5 py-0.5 text-xs font-bold text-white">
              -{discount}%
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

type Props = {
  kind: AccessLikesKind;
  items: AccessLikesRankingItem[];
  title: string;
  genreHeading?: string;
  currentFloor?: string;
  weeklyFloor?: string;
  showGenreLinks?: boolean;
};

export default function AccessLikesRankingView({
  kind,
  items,
  title,
  genreHeading,
  currentFloor,
  weeklyFloor,
  showGenreLinks = true,
}: Props) {
  const top3 = items.slice(0, 3);
  const rest = items.slice(3);
  const countLabel = accessLikesCountLabel(kind);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-neutral-100">{title}</h1>
        <Link href="/ranking" className="text-sm text-sky-400 hover:underline">
          ← ランキングトップ
        </Link>
      </div>

      {showGenreLinks && (
        <section className="mb-10">
          {genreHeading ? (
            <h2 className="mb-5 text-center text-lg font-bold text-neutral-100 sm:text-xl">
              {genreHeading}
            </h2>
          ) : null}
          <RankingGenreLinks
            kind={kind}
            currentFloor={currentFloor}
            weeklyFloor={weeklyFloor ?? currentFloor}
          />
        </section>
      )}

      {items.length === 0 ? (
        <p className="text-neutral-400">ランキングデータがありません。</p>
      ) : (
        <div className="space-y-12">
          {top3.length > 0 && (
            <section
              aria-labelledby="access-likes-top3-heading"
              className="rounded-3xl border border-white/10 bg-linear-to-b from-neutral-900 to-neutral-950 p-4 sm:p-6"
            >
              <h2
                id="access-likes-top3-heading"
                className="mb-5 flex items-center gap-2 text-lg font-bold text-neutral-100"
              >
                <Crown size={20} className="text-amber-400" aria-hidden />
                {countLabel} TOP3
              </h2>
              <div className="grid grid-cols-2 items-end gap-4 md:grid-cols-3 md:gap-5">
                {top3[0] && (
                  <div className="col-span-2 md:order-2 md:col-span-1 md:-mt-2">
                    <AccessLikesCard item={top3[0]} rank={1} kind={kind} featured />
                  </div>
                )}
                {top3[1] && (
                  <div className="md:order-1 md:pb-4">
                    <AccessLikesCard item={top3[1]} rank={2} kind={kind} featured />
                  </div>
                )}
                {top3[2] && (
                  <div className="md:order-3 md:pb-6">
                    <AccessLikesCard item={top3[2]} rank={3} kind={kind} featured />
                  </div>
                )}
              </div>
            </section>
          )}

          {rest.length > 0 && (
            <section aria-labelledby="access-likes-rest-heading">
              <h2
                id="access-likes-rest-heading"
                className="mb-5 text-lg font-bold text-neutral-100"
              >
                4位以下
              </h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-5">
                {rest.map((item, index) => (
                  <AccessLikesCard
                    key={item.content_id}
                    item={item}
                    rank={index + 4}
                    kind={kind}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
