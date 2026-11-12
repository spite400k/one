"use client";

import Link from "next/link";
import { WeeklyRankingItem } from "@/lib/ranking";
import { type GridType, typeMapping } from "@/lib/typeMapping";
import { Star } from "lucide-react";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

type Props = {
  item: WeeklyRankingItem;
  type: GridType;
};

export default function RankingItemCard({ item, type }: Props) {
  const detailHref = `${typeMapping[type].href}/${item.content_id}`;

  return (
    <div id={`rank-${item.rank}`} className="elev-1 mb-4 p-4">
      {/* 上部：ランク＋変動 */}
      <div className="mb-2 flex items-center justify-between">
        <span className="elev-3 px-2.5 py-0.5 text-lg font-bold text-neutral-100">
          #{item.rank}
        </span>

        {item.is_new && (
          <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">
            🆕 初登場
          </span>
        )}

        {!item.is_new && item.rank_diff !== null && (
          <span className="text-xs text-neutral-400">
            {item.rank_diff > 0
              ? `⬆️ ${item.rank_diff}`
              : item.rank_diff < 0
              ? `⬇️ ${Math.abs(item.rank_diff)}`
              : "➡️ 変動なし"}
          </span>
        )}
      </div>

      {/* タイトル */}
      <h3 className="mb-2 text-sm font-semibold leading-snug text-neutral-100">
        <Link
          href={detailHref}
          className="hover:underline"
        >
          {item.title}
        </Link>
      </h3>

      {/* 価格（強調） */}
      {item.price && (
        <div className="text-site-accent text-lg font-bold mb-1">
          {item.price.toLocaleString()}円
        </div>
      )}

      {/* レビュー（視覚特化） */}
      {item.review_average != null && (
        <div className="flex items-center text-sm mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={16}
              className={
                i < Math.round(item.review_average ?? 0)
                  ? "fill-yellow-400 stroke-yellow-400"
                  : "stroke-neutral-600"
              }
            />
          ))}
          <span className="ml-2 font-medium">
            {item.review_average.toFixed(1)}
          </span>
          {item.review_count != null && (
            <span className="ml-1 text-neutral-400 text-xs">
              ({item.review_count}件)
            </span>
          )}
        </div>
      )}

      {/* スコア（小さく） */}
      <div className="text-xs text-neutral-500 mb-3">
        人気スコア: {item.final_score}
      </div>

      {/* CTAボタン（最重要） */}
      {item.affiliate_url && (
        <a
          href={item.affiliate_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center bg-yellow-400 text-neutral-950 py-3 rounded-xl font-bold text-sm shadow-md active:scale-95 transition"
          onClick={() => {
            sendAccessLog({
              accessType: "click",
              screenId: "RankingItemCard",
              itemId: item?.content_id,
            });
            trackAffiliateClick(item.title, item.content_id);
          }}
        >
          ▶ 今すぐDMMで見る
        </a>
      )}
    </div>
  );
}
