import type { Metadata } from "next";

import GenreIndexContent from "@/components/genre/GenreIndexContent";
import { buildGenreIndexMetadata } from "@/lib/seo/genreListingMetadata";
import { floorRouteConfig } from "@/lib/siteRouteConfig";

const route = floorRouteConfig("digital_videoa");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

export const metadata: Metadata = buildGenreIndexMetadata("digital_videoa");

export default function GenreIndexPage() {
  return <GenreIndexContent gridType="digital_videoa" />;
}
