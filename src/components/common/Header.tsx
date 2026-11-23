"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useChineseLocale } from "@/hooks/useChineseLocale";
import { getBrandLogoPath } from "@/lib/brandImages";
import { getSiteConfig } from "@/lib/siteConfig";
import { typeMapping } from "@/lib/typeMapping";
import type { SiteFloorKey } from "@/types/siteConfig";
import {
  getSiteAccessRankingHref,
  getSiteLikesRankingHref,
  getSitePrimaryWeeklyHref,
} from "@/lib/ranking/siteRankingScope";

const FLOOR_ICONS: Partial<Record<SiteFloorKey, string>> = {
  digital_videoa: "🎬",
  digital_videoc: "🎬",
  ebook_comic: "📖",
  ebook_photo: "📷",
  doujin_digital_doujin: "🖋",
  actress: "🚺",
};

export default function Header() {
  const [rankingOpen, setRankingOpen] = useState(false);
  const isChinese = useChineseLocale();
  const site = getSiteConfig();
  const enabledFloors = site.features.floors.filter(
    (key) => key !== "actress" && typeMapping[key],
  );
  const showActress = site.features.showActressHub;
  const weeklyHref = getSitePrimaryWeeklyHref(site);
  const accessHref = getSiteAccessRankingHref(site);
  const likesHref = getSiteLikesRankingHref(site);

  return (
    <header className="md:fixed md:top-0 md:left-0 w-full bg-site-bg/95 backdrop-blur shadow-md shadow-black/10 dark:shadow-black/40 z-[100] flex flex-wrap items-center justify-center md:justify-between px-3 py-1 md:py-2 border-b border-site-border gap-2">
      
      {/* ロゴ */}
      <Link href="/" className="flex items-center flex-shrink-0">
        <Image
          src={getBrandLogoPath(site)}
          alt={site.brand.name}
          width={100}
          height={32}
          priority
        />
      </Link>

      {/* PCナビ（2行対応） */}
      <nav className="hidden md:flex flex-wrap items-center gap-2 font-medium text-sm text-site-muted">
        {/* ホーム・新着 */}
        {[
          { href: "/", label: "ホーム", icon: "🏡" },
          { href: "/new", label: "新着", icon: "🆕" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3 py-2 rounded-md transition-all hover:bg-site-primary/10 hover:text-site-accent hover:underline flex flex-col items-center text-center"
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-xs">{item.label}</span>
          </Link>
        ))}

        {/* ランキングドロップダウン */}
        <div className="relative">
          <button
            onClick={() => setRankingOpen(!rankingOpen)}
            className="px-3 py-2 rounded-md transition-all hover:bg-site-primary/10 hover:text-site-accent flex flex-col items-center text-center gap-1"
          >
            <span className="text-base">📊</span>
            <span className="text-xs">ランキング ▼</span>
          </button>

          {rankingOpen && (
            <div className="absolute top-full left-0 mt-1 bg-site-surface border border-site-border rounded shadow-xl shadow-black/50 z-50 w-52">
              <MenuItem href="/ranking" close={setRankingOpen}>
                📊 ランキングトップ
              </MenuItem>
              <MenuItem href={weeklyHref} close={setRankingOpen}>
                🎬 {typeMapping[site.dmm.gridType].label.ja}週間ランキング
              </MenuItem>
              <MenuItem href={accessHref} close={setRankingOpen}>
                📈 アクセス数ランキング
              </MenuItem>
              <MenuItem href={likesHref} close={setRankingOpen}>
                ❤️ いいねランキング
              </MenuItem>
            </div>
          )}
        </div>

        <span className="w-px h-6 bg-white/15 mx-2"></span>

        {/* カテゴリー（サイト設定の有効フロアのみ） */}
        {[
          ...enabledFloors.map((key) => ({
            href: typeMapping[key].href,
            label: typeMapping[key].label.ja,
            icon: FLOOR_ICONS[key] ?? "📁",
          })),
          ...(showActress
            ? [
                {
                  href: typeMapping.actress.href,
                  label: typeMapping.actress.label.ja,
                  icon: FLOOR_ICONS.actress ?? "🚺",
                },
              ]
            : []),
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3 py-2 rounded-md transition-all hover:bg-site-primary/10 hover:text-site-accent hover:underline flex flex-col items-center text-center"
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-xs">{item.label}</span>
          </Link>
        ))}

        <span className="w-px h-6 bg-white/15 mx-2"></span>

        {/* その他 */}
        {[
          { href: "/campaigns", label: "キャンペーン一覧",  icon: "🎉", highlight: true },
          { href: "/dmm-premium", label: "DMMプレミアム" ,  icon: "🎁", highlight: false },
          ...(isChinese
            ? [{ href: "/guide/international-purchase", label: "海外購入ガイド", icon: "🌏", highlight: false }]
            : []),
          { href: "/about", label: "サイトについて" ,  icon: "❓", highlight: false },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3 py-2 rounded-md transition-all hover:underline  flex flex-col items-center text-center ${
              item.highlight
                ? "bg-site-primary/15 text-site-accent font-semibold"
                : "hover:bg-site-primary/10 hover:text-site-accent"
            }`}
          >
            <span className="text-base">{item.icon}</span>
            <span className="text-xs">{item.label}</span>
          </Link>
        ))}

      </nav>
    </header>
  );
}

/* -----------------------------------------------------
   MenuItem コンポーネント（型安全）
----------------------------------------------------- */
type MenuItemProps = {
  href: string;
  children: React.ReactNode;
  close: (open: boolean) => void;
  highlight?: boolean;
};

function MenuItem({ href, children, close, highlight = false }: MenuItemProps) {
  return (
    <Link
      href={href}
      onClick={() => close(false)}
      className={`block py-2 px-3 rounded transition-all ${
        highlight
          ? "bg-site-primary/15 text-site-accent font-semibold"
          : "text-site-fg hover:bg-site-primary/10 hover:text-site-accent"
      }`}
    >
      {children}
    </Link>
  );
}
