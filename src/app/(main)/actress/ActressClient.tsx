"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { MstActress } from "@/types/mstActress";
import ItemGrid from "@/components/ActressGrid";
import ActressSearchBar from "@/components/actress/ActressSearchBar";
import ActressKanaNav from "@/components/actress/ActressKanaNav";

interface Props {
  initialActress: MstActress[];
}

type ActressListResponse = {
  items: MstActress[];
  hasMore: boolean;
};

export default function ActressClient({ initialActress }: Props) {
  const [actressList, setActressList] = useState<MstActress[]>(initialActress);
  const [displayList, setDisplayList] = useState<MstActress[]>(initialActress);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const fetchActressList = async (nextPage: number) => {
    try {
      const res = await fetch(`/api/dmm/actress?page=${nextPage}&hits=30`);
      if (!res.ok) throw new Error("API request failed");
      const data: ActressListResponse = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      return {
        items: [] as MstActress[],
        hasMore: false,
      };
    }
  };

  useEffect(() => {
    setActressList(initialActress);
    setDisplayList(initialActress);
    setPage(1);
    setHasMore(true);
  }, [initialActress]);

  const handleFilter = useCallback((filtered: MstActress[]) => {
    setDisplayList(filtered);
  }, []);

  const loadMore = async () => {
    if (!hasMore || isLoading) return;
    setIsLoading(true);

    const nextPage = page + 1;
    const result = await fetchActressList(nextPage);

    setActressList((prev) => {
      const merged = [...prev, ...(result.items || [])];
      setDisplayList((current) =>
        current.length === prev.length ? merged : current,
      );
      return merged;
    });
    setPage(nextPage);
    setHasMore(result.hasMore ?? false);
    setIsLoading(false);
  };

  useEffect(() => {
    if (!loadMoreRef.current || !hasMore || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { threshold: 0.1 },
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasMore, isLoading, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10">
      <ActressKanaNav />
      <ActressSearchBar actresses={actressList} onFilter={handleFilter} />
      <ItemGrid items={displayList} type="actress" />

      <div ref={loadMoreRef} className="h-1" />
      {isLoading && <p className="my-4 text-center text-neutral-400">読み込み中...</p>}
      {!hasMore && !isLoading && actressList.length > 0 && (
        <p className="py-4 text-center text-neutral-500">すべての女優を表示しました</p>
      )}
    </div>
  );
}
