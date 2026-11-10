// src/app/api/dmm/items/[content_id]/route.ts
import { NextResponse } from "next/server";
import { withAffiliateUrls } from "@/lib/dmmAffiliate";
import { supabaseServer as supabase } from "@/lib/supabaseServer";

export async function GET(_: Request, context: { params: Promise<{ content_id: string }> }) {
  // ✅ Next.js 15以降では params が Promise<{ content_id: string }> なので await 必須
  const { content_id } = await context.params;

  try {
    const { data, error } = await supabase
      .from("vw_posted_dmm_items")
      .select("*")
      .eq("content_id", content_id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // campaign が JSON文字列なら配列に変換
    const campaign =
      typeof data.campaign === "string" ? JSON.parse(data.campaign) : data.campaign;

    return NextResponse.json({
      item: withAffiliateUrls({ ...data, campaign }),
    });
  } catch (e) {
    console.error("❌ /api/dmm/items/[content_id] error:", e);
    return NextResponse.json({ error: "Failed to fetch item" }, { status: 500 });
  }
}
