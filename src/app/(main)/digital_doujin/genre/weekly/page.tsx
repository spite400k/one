import type { Metadata } from "next";
import GenreWeeklyIndexPage from "@/components/genre/GenreWeeklyPages";
import { buildGenreWeeklyIndexMetadata } from "@/lib/seo/genreWeeklyMetadata";

/* SITE_ROUTE_SEGMENT_BEGIN */
export const dynamic = "force-static";
export const revalidate = 3600;
/* SITE_ROUTE_SEGMENT_END */

export const metadata: Metadata = buildGenreWeeklyIndexMetadata("doujin_digital_doujin");

export default function Page() {
  return <GenreWeeklyIndexPage gridType="doujin_digital_doujin" />;
}
