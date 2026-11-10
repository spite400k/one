import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import { DMMItem } from "@/types/dmm";
import { supabaseServer as supabase } from "./supabaseServer";

/**
 * 関連作品を取得（出演者・メーカー・シリーズなどを優先）
 */
export async function getRelatedItems(item: DMMItem): Promise<DMMItem[]> {
  if (!item) return [];

  // 検索対象の候補を準備
  const keywords: string[] = [];

  const pushKeyword = (val: string | string[] | undefined) => {
    if (!val) return;
    if (Array.isArray(val)) {
      keywords.push(...val);
    } else {
      keywords.push(val);
    }
  };

  pushKeyword(item.actress);
  pushKeyword(item.maker);
  pushKeyword(item.series);

  if (keywords.length === 0) return [];

  // Supabaseクエリ（シンプルな or 条件で）
  const { data, error } = await supabase
    .from("trn_dmm_items")
    .select("*")
    .or(keywords.map((k) => `title.ilike.%${k}%`).join(","))
    .neq("content_id", item.content_id)
    .limit(12);

  if (error) {
    console.error("関連作品取得エラー:", error);
    return [];
  }

  return withAffiliateUrlsList((data ?? []) as DMMItem[]);
}
