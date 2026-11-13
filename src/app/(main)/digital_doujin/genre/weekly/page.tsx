import type { Metadata } from "next";
import GenreWeeklyIndexPage from "@/components/genre/GenreWeeklyPages";
import { buildGenreWeeklyIndexMetadata } from "@/lib/seo/genreWeeklyMetadata";
import { floorRouteConfig } from "@/lib/siteRouteConfig";

const route = floorRouteConfig("doujin_digital_doujin");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

export const metadata: Metadata = buildGenreWeeklyIndexMetadata("doujin_digital_doujin");

export default function Page() {
  return <GenreWeeklyIndexPage gridType="doujin_digital_doujin" />;
}
