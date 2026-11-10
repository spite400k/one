// src/types/mst_genre_sort.ts
export interface MstGenreSort {
  service_code: string;
  floor_code: string;
  genre_id: number;
  sort: number;
  genres_name: string;
  genre_ruby?: string | null;
}

export interface GenreItem {
  content_id: string;
  title: string;
  image_small_url: string;
  image_large_url: string;
  release_date: string;
  genre_ids: number[];
}

export interface GenreBlock {
  genre: {
    genre_id: number;
    genres_name: string;
    sort: number;
    genre_ruby: string | null;
    rank_diff?: number | null;
    prev_sort?: number | null;
    is_new?: boolean;
  };
  items: GenreItem[];
}

export interface GenreTopWeek {
  year: number;
  week: number;
}

export interface TrendingGenre {
  genre_id: number;
  genres_name: string;
  sort: number;
  rank_diff: number | null;
  is_new: boolean;
  genre_ruby: string | null;
}

export interface GenreTopResponse {
  week: GenreTopWeek | null;
  source: "weekly_ranking" | "manual";
  genres: GenreBlock[];
  trending?: TrendingGenre[];
  prevDate?: string | null;
  nextDate?: string | null;
}

export interface SiteAttentionGenre {
  genre_id: number;
  genres_name: string;
  sort: number;
  access_count: number;
  genre_ruby: string | null;
  items: GenreItem[];
}

export interface SiteAttentionResponse {
  days: number;
  genres: SiteAttentionGenre[];
}

export interface GenrePageData extends GenreTopResponse {
  siteAttention: SiteAttentionResponse | null;
}