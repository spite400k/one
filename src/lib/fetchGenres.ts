// src/lib/fetchGenres.ts
import { DMMItem } from "@/types/dmm";

// const baseUrl =
//   process.env.NEXT_PUBLIC_SITE_URL ||
//   (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXT_PUBLIC_VERCEL_URL ??
  "http://localhost:3000"; // フォールバック

/**
 * DMMアイテム一覧の取得結果型
 */
export interface FetchGenresResult {
  Genres: DMMItem[];
  genres: string[];
  makers: string[];
  series: string[];
  actresses: string[];
  directors: string[];
  hasMore: boolean; // 次ページがあるか
}

/**
 * アイテム一覧取得
 * @param type videos | comics | doujins など
 * @param filters 絞り込み条件
 */
export async function fetchGenres(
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
): Promise<FetchGenresResult> {
  const res = await fetch(`${baseUrl}/api/dmm/genres`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    next: { revalidate: 3600 },
    body: JSON.stringify({
      type,
      genres: filters?.genres || [],
      makers: filters?.makers || [],
      series: filters?.series || [],
      actresses: filters?.actresses || [],
      directors: filters?.directors || [],
      limit: filters?.limit || 30,
      page: filters?.page || 1, // 👈 ページ番号を追加
    }),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${type} Genres. ${baseUrl}/api/dmm/Genres`);
  }

  const data = await res.json();

  return {
    Genres: data.Genres || [],
    genres: data.genres || [],
    makers: data.makers || [],
    series: data.series || [],
    actresses: data.actresses || [],
    directors: data.directors || [],
    hasMore: data.hasMore ?? false, // 👈 次ページの有無
  };
}
