import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { isValidContentId } from "@/lib/apiValidation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const content_id = searchParams.get("content_id");

  if (!content_id || !isValidContentId(content_id)) {
    return NextResponse.json({ error: "content_id required" }, { status: 400 });
  }

  const { count } = await supabaseServer
    .from("trn_likes")
    .select("*", { head: true, count: "exact" })
    .eq("content_id", content_id);

  return NextResponse.json({ count: count ?? 0 });
}
