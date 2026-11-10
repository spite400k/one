export interface Campaign {
  title: string;
  date_begin?: string; // 日付文字列、存在しない場合もある
  date_end?: string;
}

export interface DMMItem {
  id: string;
  content_id: string;
  product_id?: string;
  title: string;
  volume?: string;
  review_count?: number;
  review_average?: number;
  item_url: string;
  affiliate_url: string;
  image_large_url: string;
  image_small_url: string;
  sample_images?: string[];
  sample_images_s?: string[];
  price?: number;
  list_price?: number;
  release_date?: string;
  genre_ids?: number[];
  genres?: string[];
  actress_ids?: string;
  series?: string;
  maker?: string;
  label?: string;
  actress?: string[];
  director?: string[];
  created_at: string;
  auto_comment?: string;
  auto_summary?: string;
  auto_point?: string;
  posted_at?: string;
  site?: string;
  service: string;
  floor: string;
  tachiyomi_affiliate_url?: string;
  sample_movie_url?: string;
  campaign?: Campaign[]; // 具体的な構造に変更
}
