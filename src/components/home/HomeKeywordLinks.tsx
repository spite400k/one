import Link from "next/link";
import { Fragment } from "react";

const LINKS = [
  { href: "/actress", label: "女優名で探す" },
  { href: "/digital_doujin/genre/weekly", label: "同人のジャンル" },
  { href: "/comic/genre/weekly", label: "コミックのジャンル" },
  { href: "/videoa", label: "動画AV" },
  { href: "/ranking/videoa/weekly", label: "AVランキング" },
] as const;

/** H1直下のテキスト内部リンク。女優名・ジャンル名の入口を先に見せる */
export default function HomeKeywordLinks() {
  return (
    <nav
      aria-label="キーワードから探す"
      className="mb-3 flex flex-wrap justify-center gap-x-3 gap-y-1 px-4 text-xs text-neutral-400"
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
            className="underline-offset-2 hover:text-neutral-200 hover:underline"
          >
            {link.label}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
