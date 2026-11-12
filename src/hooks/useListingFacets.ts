"use client";

import { useState } from "react";
import type { FetchItemsResult } from "@/lib/fetchItemsData";

export type ListingFacets = {
  genres: string[];
  makers: string[];
  series: string[];
  actresses: string[];
  directors: string[];
};

/**
 * ビルド時 SSG は facets 空のことがある。
 * /api/dmm/items の結果でサイドバー候補を埋める。
 */
export function useListingFacets(initial: ListingFacets) {
  const [facets, setFacets] = useState<ListingFacets>(initial);

  function mergeFacetsFromResult(
    result: Pick<
      FetchItemsResult,
      "genres" | "makers" | "series" | "actresses" | "directors"
    >,
  ) {
    const next: ListingFacets = {
      genres: result.genres ?? [],
      makers: result.makers ?? [],
      series: result.series ?? [],
      actresses: result.actresses ?? [],
      directors: result.directors ?? [],
    };
    const hasAny =
      next.genres.length > 0 ||
      next.makers.length > 0 ||
      next.series.length > 0 ||
      next.actresses.length > 0 ||
      next.directors.length > 0;
    if (!hasAny) return;
    setFacets(next);
  }

  return { facets, mergeFacetsFromResult };
}
