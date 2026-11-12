"use client";

import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";
import type { ShowcaseItem } from "./showcase";

type Props = {
  item: ShowcaseItem;
  /** バッジに表示するカテゴリ名（例: AV） */
  categoryLabel: string;
};

/**
 * 今週の1位を全幅ビルボードで見せるヒーローセクション。
 * 背景は同じジャケ写のブラー拡大でシアター感を出す。
 */
export default function HeroSpotlight({ item, categoryLabel }: Props) {
  const img = item.imageLarge ?? item.image;
  if (!img) return null;

  return (
    <section className="relative overflow-hidden rounded-2xl md:rounded-3xl">
      {/* 背景: ジャケ写のブラー拡大（absolute + min-h で高さを確保） */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden>
        <Image
          src={img}
          alt={`${item.title}のビジュアル背景`}
          fill
          unoptimized
          sizes="100vw"
          className="scale-110 object-cover opacity-40 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-neutral-950/80" />
      </div>

      <div className="relative z-10 flex flex-col items-center px-4 pb-6 pt-4 text-center">
        <span className="mb-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-500 px-3 py-1 text-xs font-extrabold text-neutral-950 shadow-lg shadow-amber-900/40">
          👑 今週の{categoryLabel}ランキング 1位
        </span>

        <Link
          href={item.href}
          className="inline-block active:scale-[0.98] transition"
        >
          <Image
            src={img}
            alt={item.title}
            width={560}
            height={800}
            priority
            fetchPriority="high"
            unoptimized
            sizes="(max-width: 768px) 85vw, 280px"
            className="mx-auto h-auto w-auto max-h-[50vh] max-w-[min(280px,85vw)] rounded-xl object-contain shadow-2xl shadow-site-primary/60 ring-1 ring-white/20"
          />
        </Link>

        <h2 className="mt-3 line-clamp-2 w-full max-w-sm text-base font-bold leading-snug md:text-lg">
          {item.title}
        </h2>

        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-sm">
          {item.reviewAverage != null && item.reviewAverage > 0 && (
            <span className="flex items-center gap-1 text-amber-400">
              <Star size={14} className="fill-amber-400 stroke-amber-400" />
              {item.reviewAverage.toFixed(1)}
              {item.reviewCount != null && (
                <span className="text-neutral-400">({item.reviewCount})</span>
              )}
            </span>
          )}
          {item.price != null && (
            <span className="font-bold text-site-accent">
              ¥{item.price.toLocaleString()}
            </span>
          )}
        </div>

        <div className="mt-4 flex w-full max-w-sm gap-2">
          <Link
            href={item.href}
            className="flex-1 rounded-full bg-white/10 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur transition active:scale-95"
          >
            作品ページ
          </Link>
          {item.affiliateUrl && (
            <a
              href={item.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-full bg-gradient-to-r from-site-primary to-site-primary-hover py-2.5 text-sm font-bold text-white shadow-lg shadow-site-primary/50 transition active:scale-95"
              onClick={() => {
                sendAccessLog({
                  accessType: "click",
                  screenId: "HomeHero",
                  itemId: item.content_id,
                });
                trackAffiliateClick(item.title, item.content_id);
              }}
            >
              FANZA公式へ ▶
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
