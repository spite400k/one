import { getBrandPlaceholderPath } from "@/lib/brandImages";
// _components/GenreGrid.tsx
import Link from "next/link";
import type { GenreBlock } from "@/types/mstGenreSort";
import AutoAspectImage from "@/components/ui/AutoAspectImage";

export type GenreItemLayout = "grid" | "horizontal";

interface Props {
  category: string;
  genres: GenreBlock[];
  /** videoc など横長サムネ向け：横スクロール + 画像全体表示 */
  itemLayout?: GenreItemLayout;
}

/** 🥇〜🥉 説明文自動生成 */
function getTopDescription(rank: number, name: string) {
  if (rank === 1)
    return `現在もっとも人気のFANZAジャンル「${name}」。圧倒的な支持を集めています。`;
  if (rank === 2)
    return `注目度急上昇中の「${name}」。多くのユーザーに選ばれています。`;
  if (rank === 3)
    return `安定した人気を誇る「${name}」。定番ジャンルとして根強い支持があります。`;
  return null;
}

/** ランク表示 */
function RankBadge({ rank }: { rank: number }) {
  const map: Record<number, string> = {
    1: "🥇",
    2: "🥈",
    3: "🥉",
  };

  return (
    <span className="flex items-center gap-1 text-sm font-bold text-site-accent">
      {map[rank] ?? `#${rank}`}
    </span>
  );
}

/** 先週比バッジ */
function RankDiffBadge({
  rankDiff,
  isNew,
}: {
  rankDiff?: number | null;
  isNew?: boolean;
}) {
  if (isNew) {
    return (
      <span className="rounded bg-site-primary/20 px-1.5 py-0.5 text-xs font-bold text-site-accent">
        NEW
      </span>
    );
  }

  if (rankDiff != null && rankDiff > 0) {
    return (
      <span className="text-xs font-bold text-emerald-400">▲{rankDiff}</span>
    );
  }

  if (rankDiff != null && rankDiff < 0) {
    return (
      <span className="text-xs font-bold text-neutral-500">▼{Math.abs(rankDiff)}</span>
    );
  }

  return null;
}

export default function GenreGrid({
  category,
  genres,
  itemLayout = "grid",
}: Props) {
  const safeGenres = genres ?? [];
  const isHorizontal = itemLayout === "horizontal";
  const imageFit = isHorizontal ? "contain" : "auto";

  return (
    <div className="space-y-12">
      {safeGenres.map(({ genre, items }) => {
        const desc = getTopDescription(genre.sort, genre.genres_name);
        const isTop3 = genre.sort <= 3;

        return (
          <section
            key={genre.genre_id}
            className={`elev-1 p-5 ${isTop3 ? "ring-1 ring-site-primary/25" : ""}`}
          >
            {/* ヘッダー */}
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold text-neutral-100">
                  <RankBadge rank={genre.sort} />
                  {genre.genres_name}
                  <RankDiffBadge rankDiff={genre.rank_diff} isNew={genre.is_new} />
                </h2>
                {desc && (
                  <p className="mt-1 text-sm text-neutral-400">
                    {desc}
                  </p>
                )}
              </div>

            </div>

            {/* 作品一覧 */}
            <ul
              className={
                isHorizontal
                  ? "flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
                  : "grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6"
              }
            >
              {items.slice(0, 6).map((item) => (
                <li
                  key={item.content_id}
                  className={isHorizontal ? "w-44 shrink-0 snap-start sm:w-52" : undefined}
                >
                  <Link
                    href={`/${category}/${item.content_id}`}
                    className="group block"
                  >
                    <div className="overflow-hidden rounded-lg ring-1 ring-white/10">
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
                    <p className="mt-1 line-clamp-2 text-xs text-neutral-400 group-hover:text-neutral-100">
                      {item.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 sm:flex justify-end">
              <Link
                href={`/${category}/genre/${genre.genre_id}`}
                className="text-base font-bold text-site-accent transition hover:text-site-accent hover:underline"
              >
                {genre.genres_name}のジャンルをもっと見る →
              </Link>
            </div>
          </section>
        );
      })}

    </div>
  );
}
