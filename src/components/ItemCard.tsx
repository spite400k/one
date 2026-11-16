"use client";
import { getBrandPlaceholderPath } from "@/lib/brandImages";
import React from "react";
import Link from "next/link";
import { DMMItem } from "@/types/dmm";
import { Badge } from "./ui/badge";
import { Star } from "lucide-react";
import Image from "next/image";
import { typeMapping } from "@/lib/typeMapping";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";
import { productDiscoveryRel } from "@/lib/seo/indexingPolicy";

type TypeMappingItem = (typeof typeMapping)[keyof typeof typeMapping];

interface ItemCardProps {
  item: DMMItem;
  type: TypeMappingItem;  // ← ここをオブジェクト型に変更
  /** トップの先頭カードのみ true。大量の priority は LCP を悪化させる */
  highPriority?: boolean;
}

export default function ItemCard({ item, type, highPriority = false }: ItemCardProps) {
  const now = new Date().getTime();
  const releaseTime = item.release_date ? new Date(item.release_date).getTime() : null;
  const postedTime = item.posted_at ? new Date(item.posted_at).getTime() : null;

  const badges: { text: string; color: string }[] = [];

  // 配信日・投稿日に応じたバッジ
  if (releaseTime) {
    const daysSinceRelease = (now - releaseTime) / (1000 * 60 * 60 * 24);
    if (daysSinceRelease <= 31) badges.push({ text: "新着配信", color: "bg-green-500" });
    else badges.push({ text: "ロングセラー", color: "bg-gray-400" });
  }

  if (postedTime) {
    const daysSincePosted = (now - postedTime) / (1000 * 60 * 60 * 24);
    if (daysSincePosted <= 2) badges.push({ text: "SNSで掲載", color: "bg-blue-500" });
  }

  // 人気・評価・おすすめ系
  if (item.review_average && item.review_average >= 4) {
    badges.push({ text: "高評価", color: "bg-purple-500" });
  }
  if (item.review_count && item.review_count >= 50) {
    badges.push({ text: "レビュー多い", color: "bg-yellow-400" });
  }

  const { href } = type ?? { href: "/" };

  // 表示画像
  const raw = item.image_small_url;

  // small の決定ロジック
  const small =
    raw === null ||
    raw === "[]" ||                     // ← 文字列の "[]" を null 扱い
    (Array.isArray(raw) && raw.length === 0)
      ? null
      : Array.isArray(raw)
        ? raw[0]
        : raw;

  return (
    <div className="elev-1 flex w-40 shrink-0 flex-col bg-site-surface p-2 text-site-fg">

      {/* クリックで詳細ページへ */}
      <Link
        href={`${href}/${item.content_id}`}
        rel={productDiscoveryRel(item)}
        className="flex flex-col grow"
      >
        
        <div className="relative w-full rounded cursor-pointer overflow-hidden group">
          {/* 画像 */}
          <Image
            src={small || item.image_large_url || getBrandPlaceholderPath()}
            alt={item.title}
            className="w-full h-44 object-cover rounded"
            width={280}
            height={200}
            sizes="(max-width: 768px) 42vw, 160px"
            priority={highPriority}
            fetchPriority={highPriority ? "high" : "auto"}
            decoding={highPriority ? "sync" : "async"}
            unoptimized
          />

          {/* オーバーレイ */}
          <div className="absolute inset-0 bg-yellow-100 opacity-0 group-hover:opacity-40 transition" />

          {/* タイトル */}
          <h3 className="mt-2 text-sm font-semibold line-clamp-2 grow relative z-10 p-1 text-site-fg group-hover:text-site-accent">
            {item.title}
          </h3>
        </div>
      </Link>

      {/* バッジ表示 */}
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-1">
          {badges.map((b, i) => (
            <Badge key={i} className={`${b.color} text-white text-xs px-1 rounded`}>
              {b.text}
            </Badge>
          ))}
        </div>
      )}

      {/* メーカー */}
      {item.maker && (
        <div className="mt-1.5">
          <Badge variant="maker" className="max-w-full truncate">
            {item.maker}
          </Badge>
        </div>
      )}

      {/* 価格とキャンペーン */}
      <div className="flex items-center gap-2 mt-1">
        {/* 価格 */}
        {item.price && (
          <p className="text-xs font-bold text-site-accent whitespace-nowrap">
            {item.price.toLocaleString()}円
          </p>
        )}

        {/* キャンペーンバッジ */}
        {item.campaign && (
          <div className="flex flex-wrap gap-1">
            {item.campaign.map((c) => (
              <Badge key={c.title}>{c.title}</Badge>
            ))}
          </div>
        )}
      </div>

      {/* レビュー */}
      {item.review_average != null && (
        <div className="flex items-center text-xs text-yellow-500 mt-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={14}
              className={`${
                i < Math.round(item.review_average ?? 0)
                  ? "fill-yellow-400 stroke-yellow-400"
                  : "stroke-neutral-600"
              }`}
            />
          ))}
          <span className="ml-1">{item.review_average.toFixed(1)}</span>
          {item.review_count != null && (
            <span className="ml-1 text-site-muted">({item.review_count}件)</span>
          )}
        </div>
      )}

      {/* 配信日 */}
      {item.release_date && (
        <p className="text-xs text-site-fg mt-1">
          <span className="font-bold">発売日：</span>
          {new Date(item.release_date).toLocaleDateString("ja-JP")}
        </p>
      )}

      {/* 公式リンク */}
      {item.affiliate_url && (
        <div className="mt-2 text-center">
          <a
            href={item.affiliate_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-yellow-400 text-neutral-950 px-2 rounded-sm shadow hover:bg-yellow-300 text-xs"
            onClick={() => {
              sendAccessLog({
                accessType: "click",
                screenId: "ItemCard",
                itemId: item?.content_id,
              });
              trackAffiliateClick(item.title, item.content_id);
            }}
          >
            FANZA公式へ
          </a>
        </div>
      )}
    </div>
  );
}
