import { getItemDetailHref } from "@/lib/typeMapping";
import { supabaseServer } from "@/lib/supabaseServer";

/**
 * 旧 /content|/item|/novel 等から現行 `/{floor}/{content_id}` への写像。
 * DB に無い・無効な作品は null（呼び出し側で notFound）。
 */
export async function resolveLegacyProductCanonicalPath(
  contentId: string,
): Promise<string | null> {
  const id = contentId?.trim();
  if (!id) return null;

  const { data, error } = await supabaseServer
    .from("vw_posted_dmm_items")
    .select("content_id, service, floor, title")
    .eq("content_id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const title = typeof data.title === "string" ? data.title.trim() : "";
  const resolvedId =
    typeof data.content_id === "string" ? data.content_id.trim() : "";
  if (!resolvedId || title.length < 2) {
    return null;
  }

  return getItemDetailHref(data.service, data.floor, resolvedId);
}
