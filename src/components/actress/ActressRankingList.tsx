import Image from "next/image";
import Link from "next/link";
import HorizontalScrollRow from "@/components/common/HorizontalScrollRow";
import type { ActressRankingEntry } from "@/lib/actress/fetchActressRanking";
import { resolveActressImageUrl } from "@/lib/actress/resolveActressImageUrl";

type Props = {
  items: ActressRankingEntry[];
  days?: number;
  compact?: boolean;
  moreHref?: string;
};

function rankBadgeClass(rank: number): string {
  if (rank === 1) return "bg-yellow-500 text-neutral-950";
  if (rank === 2) return "bg-gray-300 text-neutral-900";
  if (rank === 3) return "bg-orange-500 text-white";
  return "bg-neutral-700 text-neutral-100";
}

export default function ActressRankingList({
  items,
  days = 7,
  compact = false,
  moreHref,
}: Props) {
  if (items.length === 0) {
    return (
      <p className="py-8 text-center text-neutral-400">
        ランキングデータを取得できませんでした。
      </p>
    );
  }

  const topItems = compact ? items.slice(0, 8) : items;
  const top3 = topItems.slice(0, 3);
  const rest = topItems.slice(3);

  return (
    <div>
      {!compact && (
        <p className="mb-6 text-sm text-neutral-400">
          直近{days}日間の人気作品アクセス数を、出演女優ごとに集計しています。
        </p>
      )}

      {compact ? (
        <HorizontalScrollRow ariaLabel="女優アクセスランキング">
          {topItems.map((item, index) => {
            const rank = index + 1;
            const faceUrl = resolveActressImageUrl(item.image_url, item.actress_id);
            const workImg = item.top_work_image || faceUrl;
            const profileHref = `/actress/${item.actress_id}`;
            const workHref =
              item.top_work_content_id && item.top_work_floor
                ? `/${item.top_work_floor}/${item.top_work_content_id}`
                : profileHref;

            return (
              <div
                key={item.actress_id}
                className="w-36 shrink-0 snap-start rounded-xl elev-1 ring-1 ring-white/10 transition hover:ring-site-primary/30 sm:w-40"
              >
                <Link
                  href={profileHref}
                  className="flex items-center gap-2 border-b border-white/10 px-2.5 py-2"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold ${rankBadgeClass(rank)}`}
                  >
                    {rank}
                  </span>
                  <div className="relative h-9 w-7 shrink-0 overflow-hidden rounded-md ring-1 ring-white/15">
                    <Image
                      src={faceUrl}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="28px"
                      className="object-cover object-top"
                    />
                  </div>
                  <p className="min-w-0 flex-1 truncate text-xs font-bold text-neutral-100">
                    {item.name}
                  </p>
                </Link>

                <Link href={workHref} className="group block p-2">
                  <div className="relative mb-1.5 aspect-[3/4] overflow-hidden rounded-lg bg-neutral-950">
                    <Image
                      src={workImg}
                      alt={item.top_work_title ?? item.name}
                      fill
                      unoptimized
                      sizes="160px"
                      className="object-cover transition group-hover:scale-105"
                    />
                    <span className="absolute right-1 top-1 rounded bg-neutral-950/80 px-1.5 py-0.5 text-[9px] font-semibold text-site-accent">
                      {item.access_score.toLocaleString()}
                    </span>
                  </div>
                  <p className="line-clamp-2 min-h-[2rem] text-[11px] leading-snug text-neutral-300 group-hover:text-site-accent">
                    {item.top_work_title ?? "プロフィールを見る"}
                  </p>
                </Link>
              </div>
            );
          })}
        </HorizontalScrollRow>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {top3.map((item, index) => {
              const rank = index + 1;
              const href = `/actress/${item.actress_id}`;
              const img = resolveActressImageUrl(item.image_url, item.actress_id);

              return (
                <Link
                  key={item.actress_id}
                  href={href}
                  className="group elev-1 flex flex-col overflow-hidden rounded-2xl transition hover:ring-1 hover:ring-site-primary/30"
                >
                  <div className="relative flex items-center gap-4 p-4">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${rankBadgeClass(rank)}`}
                    >
                      {rank}
                    </span>
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/10">
                      <Image
                        src={img}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-bold text-neutral-100 group-hover:text-site-accent">
                        {item.name}
                      </p>
                      {item.name_kana && (
                        <p className="truncate text-xs text-neutral-400">{item.name_kana}</p>
                      )}
                      <p className="mt-1 text-xs font-semibold text-site-accent">
                        スコア {item.access_score.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {item.top_work_title && (
                    <div className="border-t border-white/10 bg-neutral-950/50 px-4 py-3">
                      <p className="mb-1 text-[10px] text-neutral-500">話題作</p>
                      <div className="flex items-center gap-2">
                        {item.top_work_image && (
                          <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded">
                            <Image
                              src={item.top_work_image}
                              alt={item.top_work_title}
                              fill
                              unoptimized
                              sizes="36px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <p className="line-clamp-2 text-xs text-neutral-300">
                          {item.top_work_title}
                        </p>
                      </div>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          {rest.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {rest.map((item, index) => {
                const rank = index + 4;
                const href = `/actress/${item.actress_id}`;
                const img = resolveActressImageUrl(item.image_url, item.actress_id);

                return (
                  <Link
                    key={item.actress_id}
                    href={href}
                    className="group elev-1 rounded-xl p-3 transition hover:ring-1 hover:ring-site-primary/30"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-400">{rank}位</span>
                      <span className="text-[10px] text-site-accent">
                        {item.access_score.toLocaleString()}
                      </span>
                    </div>
                    <div className="relative mx-auto mb-2 h-28 w-20 overflow-hidden rounded-xl">
                      <Image
                        src={img}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="80px"
                        className="object-cover transition group-hover:scale-105"
                      />
                    </div>
                    <p className="line-clamp-2 text-center text-sm font-semibold text-neutral-100 group-hover:text-site-accent">
                      {item.name}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}

      {compact && moreHref && (
        <div className="mt-3 text-right">
          <Link
            href={moreHref}
            className="text-sm font-medium text-site-accent underline underline-offset-4 hover:text-site-accent"
          >
            女優ランキングをもっと見る →
          </Link>
        </div>
      )}
    </div>
  );
}
