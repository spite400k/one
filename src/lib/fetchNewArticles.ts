import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { DMMItem } from "@/types/dmm";

type FetchNewArticlesOptions = {
  page?: number;
  limit?: number;
  period?: string;
  category?: string;
};

/** 新着一覧のサーバー取得（/api/new と同等） */
export async function fetchNewArticles(
  options: FetchNewArticlesOptions = {}
): Promise<DMMItem[]> {
  const { page = 1, limit = 5, period, category } = options;
  const offset = (page - 1) * limit;

  let query = supabase
    .from("vw_posted_dmm_items")
    .select(
      `
      content_id,
      floor,
      title,
      auto_comment,
      created_at,
      sample_images,
      sample_movie_url,
      item_url,
      affiliate_url
      `
    )
    .order("created_at", { ascending: false });

  if (period) {
    if (period.length === 10) {
      query = query
        .gte("created_at", `${period}T00:00:00+09:00`)
        .lt("created_at", `${period}T23:59:59+09:00`);
    } else if (period.length === 7) {
      const [year, month] = period.split("-");
      const nextMonth =
        Number(month) === 12 ? "01" : String(Number(month) + 1).padStart(2, "0");
      const nextYear = Number(month) === 12 ? Number(year) + 1 : Number(year);

      query = query
        .gte("created_at", `${year}-${month}-01T00:00:00+09:00`)
        .lt("created_at", `${nextYear}-${nextMonth}-01T00:00:00+09:00`);
    }
  }

  if (category) {
    query = query.eq("floor", category);
  }

  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) {
    console.error("fetchNewArticles error:", error);
    return [];
  }

  return withAffiliateUrlsList(data ?? []) as DMMItem[];
}
