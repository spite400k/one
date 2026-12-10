"use client";

import type { DMMItem } from "@/types/dmm";
import type { DmmAiReviewSummaries } from "./aiReviewTypes";
import type { ProductWeeklyRank } from "@/lib/ranking/productWeeklyRank";
import ProductWeeklyRankBadge from "./ProductWeeklyRankBadge";
import { Star } from "lucide-react";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { buildItemDetailH1 } from "@/lib/seo/buildItemDetailH1";

const DETAIL_TITLE_ID = "item-detail-title";

type Props = {
  item: DMMItem;
  aiReview: DmmAiReviewSummaries | null;
  weeklyRank?: ProductWeeklyRank | null;
  onFreeSample: () => void;
};

function starRounded(rating: number | undefined) {
  const r = rating ?? 4.3;
  return Math.round(r);
}

function scoreAccent(score: number) {
  if (score >= 85) return "text-site-accent";
  if (score >= 70) return "text-orange-600 dark:text-orange-400";
  if (score >= 50) return "text-amber-700 dark:text-amber-400";
  return "text-site-muted";
}

export default function PurchaseStickyBox({
  item,
  aiReview,
  weeklyRank = null,
  onFreeSample,
}: Props) {
  const rounded = starRounded(item.review_average);
  const count = item.review_count ?? 0;
  const starLabel =
    item.review_average != null
      ? `${item.review_average.toFixed(1)}（${count}件）`
      : `${(item.review_average ?? 4.3).toFixed(1)}（参考）`;
  const aiScore = aiReview?.current_score;
  const hasAi = aiScore !== undefined && aiScore !== null;
  const priceText =
    item.price != null ? `${item.price.toLocaleString()}円〜` : "公式で価格を確認";

  const onPurchase = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId: "PurchaseStickyPrimary",
      itemId: item.content_id,
    });
    trackAffiliateClick(item.title, item.content_id);
  };

  const onSample = () => {
    sendAccessLog({
      accessType: "button_click",
      screenId: "PurchaseStickySample",
      itemId: item.content_id,
    });
    onFreeSample();
  };

  return (
    <aside className="elev-1 overflow-hidden">
      {/* L2: 作品情報 */}
      <section className="elev-2 m-0 rounded-none border-x-0 border-t-0 p-5">
        <p className="text-elev-label mb-2">作品情報</p>
        <p
          className="line-clamp-3 text-lg font-bold leading-snug text-site-fg"
          aria-labelledby={DETAIL_TITLE_ID}
        >
          {buildItemDetailH1(item)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-yellow-500">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={18}
              className={
                i < rounded
                  ? "fill-yellow-400"
                  : "stroke-neutral-600 text-transparent"
              }
            />
          ))}
          <span className="text-sm text-site-muted">{starLabel}</span>
        </div>
      </section>

      {/* L2: AI人気スコア */}
      <section className="border-t elev-divider elev-2 m-0 rounded-none border-x-0 p-5">
        <p className="text-elev-label text-amber-800 dark:text-amber-300/90">
          AI人気スコア
        </p>
        <div className="relative mt-1">
          <div
            className="pointer-events-none invisible flex select-none items-baseline gap-2"
            aria-hidden="true"
          >
            <span className="text-4xl font-extrabold tabular-nums">88</span>
            <span className="text-sm text-site-muted">/ 100</span>
          </div>
          <div
            className={`absolute inset-0 flex gap-2 ${hasAi ? "items-baseline" : "items-center"}`}
          >
            {hasAi ? (
              <>
                <span
                  className={`text-4xl font-extrabold tabular-nums ${scoreAccent(aiScore)}`}
                >
                  {aiScore}
                </span>
                <span className="text-sm text-site-muted">/ 100</span>
              </>
            ) : (
              <span className="text-sm font-semibold text-site-muted">集計中</span>
            )}
          </div>
        </div>
      </section>

      {weeklyRank ? <ProductWeeklyRankBadge rank={weeklyRank} /> : null}

      {/* L2: 価格（アクセント面） */}
      <section className="border-t elev-divider bg-site-primary/10 px-5 py-4">
        <p className="text-xs font-medium text-site-muted">価格（税込・目安）</p>
        <p className="mt-1 text-3xl font-extrabold text-site-accent">{priceText}</p>
      </section>

      {/* L3: CTA */}
      <section className="space-y-3 border-t elev-divider p-5">
        <button
          type="button"
          onClick={onSample}
          className="elev-3 w-full border-sky-600/50 bg-sky-500/15 px-4 py-4 text-center text-xl font-semibold text-sky-800 transition hover:bg-sky-500/25 active:scale-[0.99] dark:border-sky-500/40 dark:text-sky-200 sm:text-2xl"
        >
          無料サンプルを見る
        </button>
        {item.affiliate_url ? (
          <a
            href={item.affiliate_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onPurchase}
            className="block w-full rounded-xl bg-site-primary px-4 py-4 text-center text-xl font-bold text-white shadow-md shadow-site-primary/25 transition hover:bg-site-primary-hover hover:shadow-lg active:scale-[0.99] sm:text-2xl"
          >
            今すぐ購入する
          </a>
        ) : (
          <p className="text-center text-xs text-site-muted">購入リンクを準備中です</p>
        )}
        <p className="text-center text-[11px] leading-relaxed text-site-muted">
          ※購入・視聴は公式サイトへ移動します
        </p>
      </section>
    </aside>
  );
}
