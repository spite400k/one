import type { Metadata } from "next";
import GenreWeeklyIndexPage from "@/components/genre/GenreWeeklyPages";
import { buildGenreWeeklyIndexMetadata } from "@/lib/seo/genreWeeklyMetadata";

/* SITE_ROUTE_SEGMENT_BEGIN */
export const dynamic = "force-static";
export const revalidate = 3600;
/* SITE_ROUTE_SEGMENT_END */

export const metadata: Metadata = buildGenreWeeklyIndexMetadata("digital_videoc");

export default function Page() {
  return <GenreWeeklyIndexPage gridType="digital_videoc" />;
}
