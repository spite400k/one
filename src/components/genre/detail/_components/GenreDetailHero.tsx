import { buildGenreListingPageTitle } from "@/lib/seo/genreListingMetadata";

interface Props {
  categoryLabel: string;
  genreName: string;
}

export default function GenreDetailHero({
  categoryLabel,
  genreName,
}: Props) {
  const h1 = buildGenreListingPageTitle(genreName, categoryLabel);

  return (
    <section className="elev-1 mb-6 p-5">
      <h1 className="text-2xl font-bold text-neutral-100">{h1}</h1>
      <p className="mt-2 text-sm text-neutral-400">
        「{genreName}」ジャンルの{categoryLabel}を人気順・新着順で一覧できます。
      </p>
    </section>
  );
}
