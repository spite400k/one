// app/(main)/digital_doujin/genre/[genreId]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GenreItemGrid from "../../../../../components/genre/detail/_components/GenreItemGrid";
import Breadcrumb from "@/components/common/Breadcrumb";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import GenreJsonLd from "../../../../../components/genre/detail/_components/GenreJsonLd";
import GenreDetailHero from "../../../../../components/genre/detail/_components/GenreDetailHero";
import { typeMapping } from "@/lib/typeMapping";
import { generateGenreDescription } from "@/lib/seo/generateGenreDescription";
import { fetchGenreById } from "@/lib/fetchGenreById";
import { fetchGenreItemsSafe } from "@/lib/genre/fetchGenreItems";
import { buildGenreListingMetadata, buildMissingGenreListingMetadata } from "@/lib/seo/genreListingMetadata";
import { withGenreListingIndexingRobots } from "@/lib/seo/withGenreListingIndexingRobots";

interface PageProps {
  params: Promise<{ genreId: string }>;
}

export const revalidate = 3600;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { genreId } = await params;
  const genre = await fetchGenreById(genreId);
  if (!genre?.genres_name) {
    return buildMissingGenreListingMetadata(genreId, "doujin_digital_doujin");
  }
  return withGenreListingIndexingRobots(
    buildGenreListingMetadata(genreId, genre.genres_name, "doujin_digital_doujin"),
    `/digital_doujin/genre/${genreId}`,
  );
}

export default async function GenreDetailPage({ params }: PageProps) {
  const { genreId } = await params;

  const genre = await fetchGenreById(genreId);
  if (!genre) return notFound();

  const category = "doujin_digital_doujin";
  const { items } = await fetchGenreItemsSafe(
    genreId,
    typeMapping[category].service,
    typeMapping[category].floor,
  );

  const description = generateGenreDescription({
    genreName: genre.genres_name,
    categoryLabel: typeMapping[category].label.ja,
    tendencies: genre.tendencies,
  });

  const breadcrumbs = [
    { label: "トップ", href: "/" },
    { label: "同人誌", href: typeMapping[category].href },
    { label: genre.genres_name },
  ];

  return (
    <>
      <BreadcrumbJsonLd items={breadcrumbs} />
      <Breadcrumb items={breadcrumbs} />

      <GenreDetailHero
        categoryLabel={typeMapping[category].label.ja}
        genreName={genre.genres_name}
      />

      <GenreJsonLd floor={typeMapping[category].floor} genre={genre} />

      <section className="mt-6 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
        <h2 className="text-base font-bold text-foreground mb-2">
          「{genre.genres_name}」ジャンルについて
        </h2>
        {description}
      </section>

      <GenreItemGrid
        type={typeMapping.doujin_digital_doujin.floor}
        items={items}
      />
    </>
  );
}
