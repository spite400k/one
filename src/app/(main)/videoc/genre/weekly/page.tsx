import type { Metadata } from "next";
import GenreWeeklyIndexPage from "@/components/genre/GenreWeeklyPages";
import { buildGenreWeeklyIndexMetadata } from "@/lib/seo/genreWeeklyMetadata";
import { floorRouteConfig } from "@/lib/siteRouteConfig";

const route = floorRouteConfig("digital_videoc");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

export const metadata: Metadata = buildGenreWeeklyIndexMetadata("digital_videoc");

export default function Page() {
  return <GenreWeeklyIndexPage gridType="digital_videoc" />;
}
