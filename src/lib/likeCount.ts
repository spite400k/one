import { supabaseServer } from "@/lib/supabaseServer";

/** trn_likes の件数を trn_contents.like_count に同期 */
export async function syncLikeCount(contentId: string): Promise<number> {
  const { count, error: countError } = await supabaseServer
    .from("trn_likes")
    .select("*", { head: true, count: "exact" })
    .eq("content_id", contentId);

  if (countError) {
    console.error("[syncLikeCount] count error:", countError);
    return 0;
  }

  const likeCount = count ?? 0;

  const { error: updateError } = await supabaseServer
    .from("trn_contents")
    .update({ like_count: likeCount })
    .eq("content_id", contentId);

  if (updateError) {
    console.error("[syncLikeCount] update error:", updateError);
  }

  return likeCount;
}
