"use client";

import type { DMMItem } from "@/types/dmm";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import LikeIconButton from "@/components/button/LikeIconButton";
import { buildActressLinksFromItem } from "@/lib/actress/buildActressLinksFromItem";
import { getSiteConfig } from "@/lib/siteConfig";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

function MetaGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="elev-2 p-4">
      <h3 className="text-elev-label mb-2.5">{label}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

type Props = {
  item: DMMItem;
  initialLiked: boolean;
  initialCount: number;
  /** 内部リンクしてよいジャンル ID（未指定時はリンクしない） */
  linkableGenreIds?: number[];
  /** サーバー生成の独自説明文 */
  descriptionText?: string;
  /** SSR 済み説明文の重複表示を抑止 */
  hideDescription?: boolean;
};

export default function ItemInfo({
  item,
  initialLiked,
  initialCount,
  linkableGenreIds = [],
  descriptionText = "",
  hideDescription = false,
}: Props) {
  const actressLinks = buildActressLinksFromItem(item);
  const linkableGenreSet = new Set(linkableGenreIds);
  const floor = item.floor ?? "videoa";
  const showActressHub = getSiteConfig().features.showActressHub;

  return (
    <section className="w-full border-t border-white/10 pt-12">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-neutral-100">作品詳細</h2>
          <p className="mt-1 text-sm text-neutral-400">読む・比べるための情報です</p>
        </div>
        <LikeIconButton
          contentId={item.content_id}
          initialLiked={initialLiked}
          initialCount={initialCount}
        />
      </div>

      <div className="elev-1 p-5 sm:p-6">
        <div className="grid gap-4 text-neutral-200 lg:grid-cols-2 lg:gap-5">
          <div className="space-y-4">
            {actressLinks.length > 0 && (
              <MetaGroup label="出演">
                {actressLinks.map((actress) => (
                  <Badge key={actress.id} variant="actress">
                    {showActressHub ? (
                      <Link
                        href={`/actress/${actress.id}`}
                        className="hover:underline"
                      >
                        {actress.name}
                      </Link>
                    ) : (
                      <span>{actress.name}</span>
                    )}
                  </Badge>
                ))}
              </MetaGroup>
            )}

            {item.maker && (
              <MetaGroup label="メーカー">
                <Badge variant="maker">{item.maker}</Badge>
              </MetaGroup>
            )}

            {item.release_date && (
              <MetaGroup label="配信開始日">
                <Badge variant="meta">
                  {new Date(item.release_date).toLocaleDateString("ja-JP", {
                    dateStyle: "long",
                  })}
                </Badge>
              </MetaGroup>
            )}
          </div>

          <div className="space-y-4">
            {item.genres && item.genres.length > 0 && (
              <MetaGroup label="ジャンル">
                {item.genres.map((genre, index) => {
                  const genreId = item.genre_ids?.[index];
                  if (genreId && linkableGenreSet.has(Number(genreId))) {
                    return (
                      <Badge key={`${genre}-${genreId}`} variant="genre">
                        <Link
                          href={`/${floor}/genre/${genreId}`}
                          className="hover:underline"
                        >
                          {genre}
                        </Link>
                      </Badge>
                    );
                  }
                  return (
                    <Badge key={`${genre}-${genreId ?? index}`} variant="genre">
                      {genre}
                    </Badge>
                  );
                })}
              </MetaGroup>
            )}

            {item.series && (
              <MetaGroup label="シリーズ">
                <Badge variant="series">{item.series}</Badge>
              </MetaGroup>
            )}

            {item.campaign && item.campaign.length > 0 && (
              <MetaGroup label="キャンペーン">
                {item.campaign.map((c) => (
                  <Badge key={c.title} variant="destructive" className="font-normal">
                    {c.title}
                    {c.date_begin
                      ? `（${new Date(c.date_begin).toLocaleDateString("ja-JP")}〜${
                          c.date_end
                            ? new Date(c.date_end).toLocaleDateString("ja-JP")
                            : ""
                        }）`
                      : ""}
                  </Badge>
                ))}
              </MetaGroup>
            )}
          </div>
        </div>
      </div>

      {item.auto_summary && (
        <div className="elev-1 mt-8 p-6">
          <h3 className="text-xl font-bold text-neutral-100">あらすじ</h3>
          <div className="mt-3 pl-2 text-base leading-relaxed text-neutral-300">
            {item.auto_summary.split("。").filter(Boolean).map((line, i) => (
              <span key={i}>
                {line}。<br />
              </span>
            ))}
          </div>
        </div>
      )}

      {descriptionText.trim().length > 0 && !hideDescription && (
        <div className="elev-1 mt-8 p-6">
          <h3 className="text-xl font-bold text-neutral-100">
            {item.title}の見どころ・レビュー・評価
          </h3>
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-neutral-300">
            {descriptionText}
          </p>
        </div>
      )}

      {item.tachiyomi_affiliate_url && (
        <div className="mt-8 sm:hidden">
          <a
            href={item.tachiyomi_affiliate_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              sendAccessLog({
                accessType: "button_click",
                screenId: "TachiyomiMobile",
                itemId: item.content_id,
              });
              trackAffiliateClick(item.title, item.content_id);
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-amber-500 to-orange-500 px-6 py-4 text-lg font-bold text-neutral-950 shadow-lg shadow-amber-500/35 ring-2 ring-amber-400/50 transition hover:from-amber-400 hover:to-orange-400 hover:shadow-xl hover:shadow-amber-500/45 active:scale-[0.98]"
          >
            立ち読みする
          </a>
        </div>
      )}
    </section>
  );
}
