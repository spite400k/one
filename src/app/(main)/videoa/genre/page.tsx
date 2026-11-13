import type { Metadata } from "next";

import GenreIndexContent from "@/components/genre/GenreIndexContent";
import { buildGenreIndexMetadata } from "@/lib/seo/genreListingMetadata";

/* SITE_ROUTE_SEGMENT_BEGIN */
export const dynamic = "force-static";
export const revalidate = 3600;
/* SITE_ROUTE_SEGMENT_END */

export const metadata: Metadata = buildGenreIndexMetadata("digital_videoa");

export default function GenreIndexPage() {
  return <GenreIndexContent gridType="digital_videoa" />;
}
