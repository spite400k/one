import { supabaseServer as supabase } from "@/lib/supabaseServer";
import type { DMMActress, DMMActressResponse } from "@/types/dmmActress";
import {
  ACTRESS_IMAGE_PLACEHOLDER,
  normalizeActressImageUrl,
  resolveActressImageUrl,
} from "@/lib/actress/resolveActressImageUrl";

const DMM_API_BASE = "https://api.dmm.com/affiliate/v3/ActressSearch";

type ActressExtra = {
  x_account: string | null;
  ai_summary: string | null;
  ai_career: string | null;
  ai_appeal: string | null;
};

/**
 * 女優詳細。mst_actress 未登録（削除・未同期）は null → ページ側で 404。
 */
export async function fetchActressDetail(id: string): Promise<DMMActress | null> {
  const actressId = Number(id);
  if (!Number.isFinite(actressId) || actressId <= 0) {
    return null;
  }

  const { data: dbRow, error: dbError } = await supabase
    .from("mst_actress")
    .select("actress_id, x_account, ai_summary, ai_career, ai_appeal")
    .eq("actress_id", actressId)
    .maybeSingle();

  if (dbError) {
    console.error("[fetchActressDetail] mst_actress error:", dbError);
    return null;
  }

  if (!dbRow) {
    return null;
  }

  const extra: ActressExtra = {
    x_account: dbRow.x_account ?? null,
    ai_summary: dbRow.ai_summary ?? null,
    ai_career: dbRow.ai_career ?? null,
    ai_appeal: dbRow.ai_appeal ?? null,
  };

  const apiId = process.env.DMM_API_ID;
  const affiliateId = process.env.DMM_AFFILIATE_ID;

  if (!apiId || !affiliateId) {
    console.error("[fetchActressDetail] DMM API credentials missing");
    return null;
  }

  const params = new URLSearchParams({
    api_id: apiId,
    affiliate_id: affiliateId,
    actress_id: String(actressId),
    output: "json",
  });

  try {
    const res = await fetch(`${DMM_API_BASE}?${params.toString()}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;

    const json: DMMActressResponse & {
      result?: { actress?: Array<DMMActress & { id?: string }> };
    } = await res.json();
    const raw = json.result?.actress?.[0];
    if (!raw) return null;

    return {
      ...raw,
      actress_id: String(raw.actress_id ?? raw.id ?? actressId),
      x_account: extra.x_account ?? raw.x_account ?? null,
      ai_summary: extra.ai_summary ?? raw.ai_summary ?? "",
      ai_career: extra.ai_career ?? raw.ai_career ?? "",
      ai_appeal: extra.ai_appeal ?? raw.ai_appeal ?? "",
      imageURL: {
        small:
          normalizeActressImageUrl(
            raw.imageURL?.small || raw.image_url,
          ) || ACTRESS_IMAGE_PLACEHOLDER,
        large:
          normalizeActressImageUrl(
            raw.imageURL?.large ||
              raw.imageURL?.small ||
              raw.image_url,
          ) || ACTRESS_IMAGE_PLACEHOLDER,
      },
      image_url: resolveActressImageUrl(
        raw.imageURL?.small || raw.image_url,
        String(raw.actress_id ?? raw.id ?? actressId),
      ),
    };
  } catch (e) {
    console.error("[fetchActressDetail] Error:", e);
    return null;
  }
}
