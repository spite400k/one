import { supabaseServer } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";
import { getClientIp, isValidContentId } from "@/lib/apiValidation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const contentId = searchParams.get("contentId");
  const userId = searchParams.get("userId");

  if (!contentId || !isValidContentId(contentId)) {
    return NextResponse.json({ error: "contentId required" }, { status: 400 });
  }

  const ip = getClientIp(req);

  let likeQuery = supabaseServer
    .from("trn_likes")
    .select("id")
    .eq("content_id", contentId);

  if (userId) {
    likeQuery = likeQuery.eq("user_id", userId);
  } else {
    likeQuery = likeQuery.eq("ip_address", ip);
  }

  const { data: likedData, error: likedError } = await likeQuery
    .limit(1)
    .maybeSingle();

  if (likedError) {
    console.error("[LikeAPI] Error checking like:", likedError);
  }

  const { data: countData, error: countError } = await supabaseServer
    .from("trn_contents")
    .select("like_count")
    .eq("content_id", contentId)
    .limit(1)
    .maybeSingle();

  if (countError) {
    console.error("[LikeAPI] Error getting like count:", countError);
  }

  return NextResponse.json({
    liked: !!likedData,
    count: countData?.like_count ?? 0,
  });
}
