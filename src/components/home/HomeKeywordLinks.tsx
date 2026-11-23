import Link from "next/link";
import { Fragment } from "react";
import { getSitePrimaryWeeklyHref } from "@/lib/ranking/siteRankingScope";

const LINKS = [
  { href: "/actress", label: "女優名で探す" },
  { href: "/digital_doujin/genre/weekly", label: "同人のジャンル" },
  { href: "/comic/genre/weekly", label: "コミックのジャンル" },
  { href: "/videoa", label: "動画AV" },
  { href: getSitePrimaryWeeklyHref(), label: "AVランキング" },
] as const;

/** H1直下のテキスト内部リンク。女優名・ジャンル名の入口を先に見せる */
export default function HomeKeywordLinks() {
  return (
    <nav
      aria-label="キーワードから探す"
      className="mb-3 flex flex-wrap justify-center gap-x-3 gap-y-1 px-4 text-xs text-site-muted"
    >
      {LINKS.map((link, index) => (
        <Fragment key={link.href}>
          {index > 0 && (
            <span aria-hidden className="text-neutral-700">
              ·
            </span>
          )}
          <Link
            href={link.href}
            className="underline-offset-2 hover:text-site-fg hover:underline"
          >
            {link.label}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
