"use client";
import React, { useState, useEffect, useRef } from "react";
import ActiveFilterChips from "@/components/common/ActiveFilterChips";
import FilterSidebar from "@/components/common/FilterSidebar";
import ItemGrid from "@/components/ItemGrid";
import { useListingFacets } from "@/hooks/useListingFacets";
import { fetchItems } from "@/lib/fetchItem";
import { buildListingFilterChipGroups } from "@/lib/listingFilterChips";
import { scrollListingResults } from "@/lib/scrollListingResults";
import { getSiteConfig, mergeDefaultGenres } from "@/lib/siteConfig";
import { DMMItem } from "@/types/dmm";
import { typeMapping } from "@/lib/typeMapping";

interface Props {
  initialVideos: DMMItem[];
  genres: string[];
  makers: string[];
  series: string[];
  actresses?: string[];
  directors?: string[];
}

export default function VideoaClient({
  initialVideos,
  genres,
  makers,
  series,
  actresses = [],
  directors = [],
}: Props) {
  const site = getSiteConfig();
  const lockedGenres = site.filters.defaultGenreNames;
  const lockGenreFilter = site.filters.lockGenreFilter;
  const sidebar = new Set(site.filters.sidebar);
  const { facets, mergeFacetsFromResult } = useListingFacets({
    genres,
    makers,
    series,
    actresses,
    directors,
  });

  const [videoc, setVideos] = useState<DMMItem[]>(initialVideos);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    lockGenreFilter ? [] : [...lockedGenres],
  );
  const [selectedMakers, setSelectedMakers] = useState<string[]>([]);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([]);
  const [selectedActresses, setSelectedActresses] = useState<string[]>([]);
  const [selectedDirectors, setSelectedDirectors] = useState<string[]>([]);

  const loadMoreRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const requestGenres = () =>
    mergeDefaultGenres(lockGenreFilter ? [] : selectedGenres, site);

  // フィルター変更時 → 1ページ目を取得
  useEffect(() => {
    const loadFiltered = async () => {
      setIsLoading(true);
      setPage(1);

      try {
        const result = await fetchItems("digital_videoa", {
          genres: requestGenres(),
          makers: selectedMakers,
          series: selectedSeries,
          actresses: selectedActresses,
          directors: selectedDirectors,
          limit: 30,
          page: 1,
        });

        setVideos(result.items);
        setHasMore(result.hasMore ?? false);
        mergeFacetsFromResult(result);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadFiltered();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- site defaults are stable per build
  }, [
    selectedGenres,
    selectedMakers,
    selectedSeries,
    selectedActresses,
    selectedDirectors,
  ]);

  // Intersection Observer で無限スクロール
  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting) {
          loadMore();
        }
      },
      { threshold: 1 }
    );

    observer.observe(loadMoreRef.current);

    return () => {
      if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
    };
  }, [loadMoreRef, hasMore, isLoading, page, selectedGenres, selectedMakers, selectedSeries, selectedActresses, selectedDirectors]);

  const loadMore = async () => {
    if (!hasMore || isLoading) return;

    setIsLoading(true);
    const nextPage = page + 1;

    try {
      const result = await fetchItems("digital_videoa", {
        genres: requestGenres(),
        makers: selectedMakers,
        series: selectedSeries,
        actresses: selectedActresses,
        directors: selectedDirectors,
        limit: 30,
        page: nextPage,
      });

      setVideos((prev) => [...prev, ...result.items]);
      setPage(nextPage);
      setHasMore(result.hasMore ?? false);
      mergeFacetsFromResult(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };
  
  type ItemType = keyof typeof typeMapping;
  const type :ItemType = typeMapping.digital_videoa.keyword as ItemType;

  return (
    <div className="relative flex items-start">
      <FilterSidebar
        genres={facets.genres}
        makers={facets.makers}
        series={facets.series}
        actresses={facets.actresses}
        directors={facets.directors}
        selectedGenres={selectedGenres}
        selectedMakers={selectedMakers}
        selectedSeries={selectedSeries}
        selectedActresses={selectedActresses}
        selectedDirectors={selectedDirectors}
        setSelectedGenres={setSelectedGenres}
        setSelectedMakers={setSelectedMakers}
        setSelectedSeries={setSelectedSeries}
        setSelectedActresses={setSelectedActresses}
        setSelectedDirectors={setSelectedDirectors}
        hideGenres={lockGenreFilter}
        showMakers={sidebar.has("makers")}
        showSeries={sidebar.has("series")}
        showActresses={sidebar.has("actresses")}
        showDirectors={sidebar.has("directors")}
        lockedGenreLabels={lockGenreFilter ? lockedGenres : []}
        onMobileDrawerClosed={() => scrollListingResults(resultsRef.current)}
      />

      <div ref={resultsRef} className="flex-1 scroll-mt-24 p-4 md:ml-10">
        <ActiveFilterChips
          lockedLabels={lockGenreFilter ? lockedGenres : []}
          groups={buildListingFilterChipGroups({
            selectedGenres,
            selectedMakers,
            selectedSeries,
            selectedActresses,
            selectedDirectors,
            setSelectedGenres,
            setSelectedMakers,
            setSelectedSeries,
            setSelectedActresses,
            setSelectedDirectors,
          })}
        />
        <ItemGrid items={videoc} type={type} />
        <div ref={loadMoreRef} className="h-1"></div>
        {isLoading && <p className="text-center my-4">読み込み中...</p>}
        {!hasMore && !isLoading && (
          <p className="text-center py-4 text-neutral-400">これ以上アイテムはありません</p>
        )}
      </div>
    </div>
  );
}
