import Link from "next/link";
import {
  getSiteAccessRankingHref,
  getSiteLikesRankingHref,
} from "@/lib/ranking/siteRankingScope";

const STORIES = [
  { href: "/actress", label: "女優", title: "女優名で探す", emoji: "🚺" },
  { href: "/ranking/actress/access", label: "女優R", title: "女優ランキング", emoji: "👑" },
  { href: "/videoa/genre/weekly", label: "ジャンル", title: "AVのジャンル", emoji: "🗂️" },
  {
    href: "/digital_doujin/genre/weekly",
    label: "同人G",
    title: "同人のジャンル",
    emoji: "📕",
  },
  {
    href: "/comic/genre/weekly",
    label: "コミG",
    title: "コミックのジャンル",
    emoji: "📘",
  },
  { href: "/new", label: "新着", emoji: "🆕" },
  { href: "/campaigns", label: "セール", emoji: "🏷️" },
  { href: "/dmm-premium", label: "プレミアム", emoji: "🎁" },
  { href: getSiteAccessRankingHref(), label: "急上昇", emoji: "📈" },
  { href: getSiteLikesRankingHref(), label: "いいね", emoji: "❤️" },
  { href: "/videoa", label: "AV", emoji: "🎬" },
  { href: "/digital_doujin", label: "同人", emoji: "📕" },
  { href: "/comic", label: "コミック", emoji: "📘" },
  { href: "/videoc", label: "素人", emoji: "🎥" },
] as const;

/** Instagram のストーリーズ風・グラデーションリングの入口メニュー */
export default function StoriesRow() {
  return (
    <nav
      aria-label="クイックメニュー"
      className="overflow-x-auto no-scrollbar overscroll-x-contain pl-4 pr-4"
    >
      <div className="flex w-max gap-3 md:gap-4">
        {STORIES.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            title={"title" in s ? s.title : s.label}
            className="flex w-[3.75rem] shrink-0 flex-col items-center gap-1 active:scale-95 transition"
          >
            <span className="rounded-full bg-gradient-to-tr from-site-primary via-site-primary-hover to-amber-400 p-[2.5px]">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-site-surface text-lg ring-2 ring-neutral-950">
                {s.emoji}
              </span>
            </span>
            <span className="w-full truncate text-center text-[10px] text-site-muted">
              {s.label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
