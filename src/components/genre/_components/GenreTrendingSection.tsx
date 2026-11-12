import Link from "next/link";
import type { TrendingGenre } from "@/types/mstGenreSort";

interface Props {
  floor: string;
  trending: TrendingGenre[];
}

function TrendingBadge({ genre }: { genre: TrendingGenre }) {
  if (genre.is_new) {
    return (
      <span className="rounded bg-site-primary/20 px-2 py-0.5 text-xs font-bold text-site-accent">
        NEW
      </span>
    );
  }

  if (genre.rank_diff != null && genre.rank_diff > 0) {
    return (
      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">
        ▲{genre.rank_diff}
      </span>
    );
  }

  return null;
}

export default function GenreTrendingSection({ floor, trending }: Props) {
  if (!trending.length) return null;

  return (
    <section className="elev-1 mb-8 p-5 ring-1 ring-amber-500/20">
      <h2 className="text-lg font-bold text-neutral-100">🔥 今週の急上昇ジャンル</h2>
      <p className="mt-1 text-sm text-neutral-400">
        先週比で大きく順位を上げたジャンル、または今週新たにTOP5入りしたジャンルです。
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {trending.map((genre) => (
          <li key={genre.genre_id}>
            <Link
              href={`/${floor}/genre/${genre.genre_id}`}
              className="flex items-center justify-between rounded-lg border border-white/10 bg-neutral-900/60 px-4 py-3 transition hover:border-site-primary/30"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-site-accent">#{genre.sort}</span>
                <span className="font-medium text-neutral-100">{genre.genres_name}</span>
              </div>
              <TrendingBadge genre={genre} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
