import type { Metadata } from "next";

import GenreIndexContent from "@/components/genre/GenreIndexContent";
import { buildGenreIndexMetadata } from "@/lib/seo/genreListingMetadata";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata: Metadata = buildGenreIndexMetadata("doujin_digital_doujin");

export default function GenreIndexPage() {
  return <GenreIndexContent gridType="doujin_digital_doujin" />;
}
