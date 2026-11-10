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

  if (!checkRateLimit(`like:add:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { contentId } = await req.json();

  if (!contentId || !isValidContentId(contentId)) {
    return NextResponse.json({ error: "Invalid contentId" }, { status: 400 });
  }

  const { data: existingLike } = await supabaseServer
    .from("trn_likes")
    .select("id")
    .eq("content_id", contentId)
    .eq("ip_address", ip)
    .limit(1)
    .maybeSingle();

  if (existingLike) {
    const count = await syncLikeCount(contentId);
    return NextResponse.json({ ok: true, count, alreadyLiked: true });
  }

  const { data: contentExists } = await supabaseServer
    .from("trn_contents")
    .select("content_id")
    .eq("content_id", contentId)
    .maybeSingle();

  if (!contentExists) {
    const { data: itemExists } = await supabaseServer
      .from("vw_posted_dmm_items")
      .select("content_id")
      .eq("content_id", contentId)
      .limit(1)
      .maybeSingle();

    if (!itemExists) {
      return NextResponse.json({ error: "Content not found" }, { status: 404 });
    }

    const { error: insertContentError } = await supabaseServer
      .from("trn_contents")
      .insert({ content_id: contentId, like_count: 0 });

    if (insertContentError) {
      console.error("Error adding trn_contents:", insertContentError);
      return NextResponse.json({ error: insertContentError }, { status: 500 });
    }
  }

  const { error } = await supabaseServer.from("trn_likes").insert({
    content_id: contentId,
    ip_address: ip,
  });

  if (error) {
    console.error("Error adding like:", error);
    return NextResponse.json({ error }, { status: 500 });
  }

  const count = await syncLikeCount(contentId);
  return NextResponse.json({ ok: true, count });
}
