// _components/GenreJsonLd.tsx
import type { FetchedGenre } from "@/lib/fetchGenreById";
import { getSiteUrl } from "@/lib/siteUrl";

interface Props {
  /** URL セグメント（videoa / videoc / comic / digital_doujin） */
  floor: string;
  genre: Pick<FetchedGenre, "genre_id" | "genres_name">;
}

export default function GenreJsonLd({ floor, genre }: Props) {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: genre.genres_name,
        url: `${siteUrl}/${floor}/genre/${genre.genre_id}`,
      },
    ],
  };

  return (
    <script
      id="genre-detail-json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
