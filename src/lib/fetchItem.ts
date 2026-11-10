// src/lib/fetchItem.ts
import type { FetchItemsResult } from "@/lib/fetchItemsData";

export type { FetchItemsResult } from "@/lib/fetchItemsData";

/**
 * クライアント向けアイテム一覧取得（相対パスで同一オリジン API を呼ぶ）。
 * SSR / プリレンダーでは fetchItemsFromDb を使い、公開 URL への自己 HTTP を避けること。
 */
export async function fetchItems(
  type: string,
  filters?: {
    genres?: string[];
    makers?: string[];
    series?: string[];
    actresses?: string[];
    directors?: string[];
    limit?: number;
    page?: number;
  }
): Promise<FetchItemsResult> {
  const res = await fetch("/api/dmm/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type,
      genres: filters?.genres || [],
      makers: filters?.makers || [],
      series: filters?.series || [],
      actresses: filters?.actresses || [],
      directors: filters?.directors || [],
      limit: filters?.limit || 30,
      page: filters?.page || 1,
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${type} items. /api/dmm/items`);
  }

  const data = await res.json();

  return {
    items: data.items || [],
    genres: data.genres || [],
    makers: data.makers || [],
    series: data.series || [],
    actresses: data.actresses || [],
    directors: data.directors || [],
    hasMore: data.hasMore ?? false,
  };
}
