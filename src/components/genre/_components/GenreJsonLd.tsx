// _components/GenreJsonLd.tsx
import { GenreBlock } from "@/types/mstGenreSort";
import { getSiteUrl } from "@/lib/siteUrl";

interface Props {
  /** URL セグメント（videoa / videoc / comic / digital_doujin） */
  floor: string;
  genres: GenreBlock[];
}

export default function GenreJsonLd({ floor, genres }: Props) {
  const siteUrl = getSiteUrl();
  const safeGenres = genres ?? [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: safeGenres.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: g.genre.genres_name,
      url: `${siteUrl}/${floor}/genre/${g.genre.genre_id}`,
    })),
  };

  return (
    <script
      id="genre-json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
