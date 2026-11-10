import { supabaseServer } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  isValidContentId,
} from "@/lib/apiValidation";
import { syncLikeCount } from "@/lib/likeCount";

export async function POST(req: Request) {
  const ip = getClientIp(req);

  if (!checkRateLimit(`like:delete:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { contentId, userId } = await req.json();

  if (!contentId || !isValidContentId(contentId)) {
    return NextResponse.json({ error: "Invalid contentId" }, { status: 400 });
  }

  let query = supabaseServer
    .from("trn_likes")
    .delete()
    .eq("content_id", contentId);

  if (userId && typeof userId === "string") {
    query = query.eq("user_id", userId);
  } else {
    query = query.eq("ip_address", ip);
  }

  const { error } = await query;

  if (error) {
    console.error("Error deleting like:", error);
    return NextResponse.json({ error }, { status: 500 });
  }

  const count = await syncLikeCount(contentId);
  return NextResponse.json({ ok: true, count });
}
