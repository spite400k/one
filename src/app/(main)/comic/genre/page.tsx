import type { Metadata } from "next";

import GenreIndexContent from "@/components/genre/GenreIndexContent";
import { buildGenreIndexMetadata } from "@/lib/seo/genreListingMetadata";
import { floorRouteConfig } from "@/lib/siteRouteConfig";

const route = floorRouteConfig("ebook_comic");
export const dynamic = route.dynamic;
export const revalidate = route.revalidate;

export const metadata: Metadata = buildGenreIndexMetadata("ebook_comic");

export default function GenreIndexPage() {
  return <GenreIndexContent gridType="ebook_comic" />;
}
