"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useChineseLocale } from "@/hooks/useChineseLocale";
import { typeMapping } from "@/lib/typeMapping";
import { Home, Sparkles, Film, BookOpen, ChevronRight, ChevronDown, Medal } from "lucide-react";

export default function Footer() {
  const [menuOpen, setMenuOpen] = useState<"none" | "video" | "comic" | "ranking" | "genre" | "other">("none");
  const isChinese = useChineseLocale();
  const pathname = usePathname();

  const toggleMenu = (menu: "video" | "comic" | "ranking" | "genre" | "other") => {
    setMenuOpen(menuOpen === menu ? "none" : menu);
  };

  const menuBg = "bg-neutral-800/60"; // 薄めの背景色

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const navItemClass = (active: boolean) =>
    `flex flex-col items-center flex-1 text-xs transition-colors ${
      active ? "text-site-accent font-semibold" : "text-neutral-400 hover:text-site-accent"
    }`;

  return (
    <>
      {/* モバイル固定ボトムバー（セーフエリア対応） */}
      <nav className="fixed bottom-0 left-0 right-0 bg-neutral-950/95 backdrop-blur border-t border-white/10 md:hidden flex justify-around pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-50">
        <Link href="/" className={navItemClass(isActive("/"))}>
          <Home size={22} />
          <span>ホーム</span>
        </Link>
        <Link href="/new" className={navItemClass(isActive("/new"))}>
          <Sparkles size={22} />
          <span>新着</span>
        </Link>

        {/* ランキングボタン */}
        <button
          onClick={() => toggleMenu("ranking")}
          className={`${navItemClass(menuOpen === "ranking" || isActive("/ranking"))} relative`}
        >
          <Medal size={22} />
          <span className="flex items-center gap-1">
            ランキング
            <ChevronDown
              size={12}
              className={`transition-transform duration-200 ${menuOpen === "ranking" ? "rotate-180" : ""}`}
            />
          </span>
        </button>

        {/* ジャンルボタン */}
        <button
          onClick={() => toggleMenu("genre")}
          className={`${navItemClass(menuOpen === "genre")} relative`}
        >
          <BookOpen size={22} />
          <span className="flex items-center gap-1">
            ジャンル
            <ChevronDown
              size={12}
              className={`transition-transform duration-200 ${menuOpen === "genre" ? "rotate-180" : ""}`}
            />
          </span>
        </button>

        {/* 作品ボタン */}
        <button
          onClick={() => toggleMenu("video")}
          className={`${navItemClass(menuOpen === "video")} relative`}
        >
          <Film size={22} />
          <span className="flex items-center gap-1">
            作品
            <ChevronDown
              size={12}
              className={`transition-transform duration-200 ${menuOpen === "video" ? "rotate-180" : ""}`}
            />
          </span>
        </button>

        {/* その他ボタン */}
        <button
          onClick={() => toggleMenu("other")}
          className={navItemClass(menuOpen === "other")}
        >
          <span>⋯</span>
          <span>その他</span>
        </button>
      </nav>

      {/* サブメニュー モーダル */}
      <div
        className={`fixed left-2 right-2 bottom-14 bg-neutral-900 text-neutral-200 z-50 shadow-2xl shadow-black/60 rounded-xl max-h-1/2 overflow-y-auto transform transition-transform duration-300 border border-white/10
          ${menuOpen === "none" ? "translate-y-full opacity-0" : "translate-y-0 opacity-100"}
        `}
      >
        {menuOpen === "ranking" && (
          <div className="flex flex-col gap-2 p-4">
            <h4 className="font-semibold text-neutral-300 mb-2 border-b border-white/10 pb-1">ランキング</h4>
            <Link
              href="/ranking"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              📊 ランキングトップ
            </Link>
            <Link
              href="/ranking/access"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              📈 アクセス数ランキング
            </Link>
            <Link
              href="/ranking/likes"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              ❤️ いいねランキング
            </Link>
          </div>
        )}

        {menuOpen === "genre" && (
          <div className="flex flex-col gap-2 p-4">
            <h4 className="font-semibold text-neutral-300 mb-2 border-b border-white/10 pb-1">ジャンル別
            </h4>
            <Link
              href="/videoa/genre"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
               動画（AV）
            </Link>
            <Link
              href="/videoc/genre"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              動画（素人）
            </Link>
            <Link
              href="/comic/genre"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              コミック
            </Link>
            <Link
              href="/photo/genre"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              写真集
            </Link>
            <Link
              href="/digital_doujin/genre"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              同人誌
            </Link>
          </div>
        )}

        {menuOpen === "video" && (
          <div className="flex flex-col gap-2 p-4">
            <h4 className="font-semibold text-neutral-300 mb-2 border-b border-white/10 pb-1">動画カテゴリ</h4>
            <Link
              href={typeMapping.digital_videoa.href}
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              AV
            </Link>
            <Link
              href={typeMapping.digital_videoc.href}
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              素人
            </Link>
            <h4 className="font-semibold text-neutral-300 mb-2 border-b border-white/10 pb-1">コミックカテゴリ</h4>
            <Link
              href={typeMapping.ebook_comic.href}
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              コミック
            </Link>
            <Link
              href={typeMapping.ebook_photo.href}
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              写真集
            </Link>
            <Link
              href={typeMapping.doujin_digital_doujin.href}
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              同人誌
            </Link>
            <h4 className="font-semibold text-neutral-300 mb-2 border-b border-white/10 pb-1">女優カテゴリ</h4>
            <Link
              href="/actress"
              className={`hover:underline hover:text-site-accent py-1 px-2 rounded flex items-center gap-1 ${menuBg}`}
              onClick={() => setMenuOpen("none")}
            >
              <ChevronRight size={14} className="text-neutral-500" />
              女優
            </Link>
          </div>
        )}
        {menuOpen === "other" && (
          <div className="flex flex-col gap-2 p-4">
            <h4 className="font-semibold text-neutral-300 mb-2 border-b border-white/10 pb-1">その他</h4>
            <Link href="/campaigns" className={`hover:underline hover:text-site-accent py-1 px-2 rounded ${menuBg}`} onClick={() => setMenuOpen("none")}>
              キャンペーン一覧
            </Link>
            <Link href="/dmm-premium" className={`hover:underline hover:text-site-accent py-1 px-2 rounded ${menuBg}`} onClick={() => setMenuOpen("none")}>
              DMMプレミアム
            </Link>
            {isChinese && (
              <Link href="/guide/international-purchase" className={`hover:underline hover:text-site-accent py-1 px-2 rounded ${menuBg}`} onClick={() => setMenuOpen("none")}>
                海外購入ガイド（ZenMarket / Play-Asia）
              </Link>
            )}
            <Link href="/about" className={`hover:underline hover:text-site-accent py-1 px-2 rounded ${menuBg}`} onClick={() => setMenuOpen("none")}>
              サイトについて
            </Link>
          </div>
        )}
      </div>

      {/* 背景クリックで閉じる */}
      {menuOpen !== "none" && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          data-testid="footer-menu-backdrop"
          onClick={() => setMenuOpen("none")}
        />
      )}
    </>
  );
}
