import type { Metadata } from "next";
import GenreWeeklyIndexPage from "@/components/genre/GenreWeeklyPages";
import { buildGenreWeeklyIndexMetadata } from "@/lib/seo/genreWeeklyMetadata";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata: Metadata = buildGenreWeeklyIndexMetadata("digital_videoa");

export default function Page() {
  return <GenreWeeklyIndexPage gridType="digital_videoa" />;
}
