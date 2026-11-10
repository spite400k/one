// src/lib/fetchDetailItem.ts
import { withAffiliateUrls } from "@/lib/dmmAffiliate";
import { isValidDetailItem } from "@/lib/isValidDetailItem";
import { createCachedServerFn } from "@/lib/serverCache";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { DMMItem } from "@/types/dmm";

/**
 * 作品詳細を取得する。
 * 公開 URL への自己 HTTP（Cloudflare / middleware 403）を避けるため、Supabase を直接参照する。
 */
async function getDetailItemByIdUncached(
  content_id: string,
): Promise<DMMItem | null> {
  try {
    const { data, error } = await supabase
      .from("vw_posted_dmm_items")
      .select("*")
      .eq("content_id", content_id)
      .single();

    if (error || !data) {
      if (error && error.code !== "PGRST116") {
        console.error("❌ Failed to fetch item:", error.message);
      }
      return null;
    }

    const campaign =
      typeof data.campaign === "string" ? JSON.parse(data.campaign) : data.campaign;

    const item = withAffiliateUrls({ ...data, campaign }) as DMMItem;
    if (!isValidDetailItem(item)) {
      return null;
    }
    return item;
  } catch (e) {
    console.error("❌ Fetch error:", e);
    return null;
  }
}

/** 旧 fetch revalidate: 3600 */
export const getDetailItemById = createCachedServerFn(
  getDetailItemByIdUncached,
  "getDetailItemById",
  { revalidate: 3600, tags: ["detail-item"] },
);
