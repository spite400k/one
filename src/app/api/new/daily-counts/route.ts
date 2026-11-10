import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

/**
 * 📅 日別件数取得API（GET）
 * 例: /api/new/daily-counts
 */
export async function GET() {
  const { data, error } = await supabase
    .from("vw_new_item_counts")
    .select("*")
    .order("period", { ascending: false })
    .order("date", { ascending: false });

  if (error) {
    console.error("Supabase error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
