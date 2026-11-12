import type { Metadata } from "next";

import GenreIndexContent from "@/components/genre/GenreIndexContent";
import { buildGenreIndexMetadata } from "@/lib/seo/genreListingMetadata";
import { floorRouteConfig } from "@/lib/siteRouteConfig";

const route = floorRouteConfig("doujin_digital_doujin");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

export const metadata: Metadata = buildGenreIndexMetadata("doujin_digital_doujin");

export default function GenreIndexPage() {
  return <GenreIndexContent gridType="doujin_digital_doujin" />;
}
