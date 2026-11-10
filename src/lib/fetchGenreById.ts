import { createCachedServerFn } from "@/lib/serverCache";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import type { MstGenreSort } from "@/types/mstGenreSort";

/** API / ページが使うジャンル詳細（MstGenreSort の主要フィールド ＋任意） */
export type FetchedGenre = Pick<
  MstGenreSort,
  "genre_id" | "genres_name" | "genre_ruby"
> & { tendencies?: string[] };

/**
 * ジャンルマスタ取得（メタデータ・ページ本体の双方で利用）。
 * 公開 URL への自己 HTTP を避け、Supabase を直接参照する。
 */
async function fetchGenreByIdUncached(
  genreId: string,
): Promise<FetchedGenre | null> {
  if (!genreId) return null;

  try {
    const { data: genre, error } = await supabase
      .from("mst_genre")
      .select("genre_id, genres_name, genre_ruby")
      .eq("genre_id", genreId)
      .single();

    if (error || !genre) {
      if (error && error.code !== "PGRST116") {
        console.error("[fetchGenreById]", error.message);
      }
      return null;
    }

    return genre as FetchedGenre;
  } catch (e) {
    console.error("[fetchGenreById]", e);
    return null;
  }
}

/** 旧 fetch revalidate: 3600 / metadata+page の dedupe 用 */
export const fetchGenreById = createCachedServerFn(
  fetchGenreByIdUncached,
  "fetchGenreById",
  { revalidate: 3600, tags: ["genre-by-id"] },
);
