import type { Metadata } from "next";

import GenreIndexContent from "@/components/genre/GenreIndexContent";
import { buildGenreIndexMetadata } from "@/lib/seo/genreListingMetadata";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata: Metadata = buildGenreIndexMetadata("digital_videoc");

export default function GenreIndexPage() {
  return <GenreIndexContent gridType="digital_videoc" />;
}
