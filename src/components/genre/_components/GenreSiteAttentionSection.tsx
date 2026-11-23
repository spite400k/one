import { getBrandPlaceholderPath } from "@/lib/brandImages";
import Link from "next/link";
import type { SiteAttentionGenre } from "@/types/mstGenreSort";
import AutoAspectImage from "@/components/ui/AutoAspectImage";
import type { GenreItemLayout } from "@/components/genre/_components/GenreGrid";
import { getSiteAccessRankingHref } from "@/lib/ranking/siteRankingScope";

interface Props {
  floor: string;
  days: number;
  genres: SiteAttentionGenre[];
  itemLayout?: GenreItemLayout;
}

export default function GenreSiteAttentionSection({
  floor,
  days,
  genres,
  itemLayout = "grid",
}: Props) {
  if (!genres.length) return null;

  const isHorizontal = itemLayout === "horizontal";
  const imageFit = isHorizontal ? "contain" : "auto";

  return (
    <section className="elev-1 mb-8 p-5 ring-1 ring-sky-500/20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-site-fg">👀 当サイトで注目のジャンル</h2>
          <p className="mt-1 text-sm text-site-muted">
            直近{days}日間の当サイト閲覧数から算出した、ユーザーが実際に見ているジャンルです。
          </p>
        </div>
        <Link
          href={getSiteAccessRankingHref()}
          className="text-sm text-sky-400 hover:underline"
        >
          アクセスランキングを見る →
        </Link>
      </div>

      <ul className="mt-5 space-y-5">
        {genres.map((genre) => (
          <li
            key={genre.genre_id}
            className="rounded-lg border border-site-border bg-site-surface/70 p-4"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-sky-400">#{genre.sort}</span>
              <Link
                href={`/${floor}/genre/${genre.genre_id}`}
                className="font-medium text-site-fg hover:text-site-accent"
              >
                {genre.genres_name}
              </Link>
              <span className="rounded bg-sky-500/15 px-2 py-0.5 text-xs text-sky-300">
                {genre.access_count.toLocaleString()} PV
              </span>
            </div>

            <ul
              className={
                isHorizontal
                  ? "flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
                  : "grid grid-cols-3 gap-3"
              }
            >
              {genre.items.map((item) => (
                <li
                  key={item.content_id}
                  className={isHorizontal ? "w-44 shrink-0 snap-start sm:w-52" : undefined}
                >
                  <Link href={`/${floor}/${item.content_id}`} className="group block">
                    <div className="overflow-hidden rounded-lg ring-1 ring-site-border">
                      <AutoAspectImage
                        src={
                          item.image_large_url ||
                          item.image_small_url ||
                          getBrandPlaceholderPath()
                        }
                        alt={item.title}
                        fit={imageFit}
                      />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-site-muted group-hover:text-site-fg">
                      {item.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
