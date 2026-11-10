import Link from "next/link";
import type { GenreActressLink } from "@/lib/genre/fetchGenreTopActresses";

type Props = {
  genreName: string;
  actresses: GenreActressLink[];
};

export default function GenreActressLinks({ genreName, actresses }: Props) {
  if (actresses.length === 0) return null;

  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-neutral-900/60 p-5">
      <h2 className="text-base font-bold text-neutral-100">
        「{genreName}」の人気出演女優
      </h2>
      <p className="mt-2 text-sm text-neutral-400">
        このジャンルでよく見られる女優のプロフィール・出演作品一覧へ進めます。
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {actresses.map((actress) => (
          <li key={actress.actress_id}>
            <Link
              href={`/actress/${actress.actress_id}`}
              className="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-sm text-rose-100 transition hover:border-rose-400/60 hover:bg-rose-500/20"
            >
              {actress.name}
              <span className="ml-2 text-xs text-rose-200/80">
                {actress.work_count}作品
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
