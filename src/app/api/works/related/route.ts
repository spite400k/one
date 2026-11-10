import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // "actress" | "series" | "genre"
  const value = searchParams.get("value");
  const excludeId = searchParams.get("excludeId");

  if (!type || !value) {
    return NextResponse.json({ error: "Missing query parameters" }, { status: 400 });
  }

  let query = supabase
    .from("trn_dmm_items")
    .select("*")
    .neq("content_id", excludeId)
    .limit(50);

  if (type === "actress") query = query.ilike("actress", `%${value}%`);
  if (type === "series") query = query.ilike("series", `%${value}%`);
  if (type === "genre") query = query.contains("genres", [value]);
  if (type === "maker") query = query.ilike("maker", `%${value}%`);
  if (type === "label") query = query.ilike("label", `%${value}%`);

  const { data, error } = await query;

  if (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}
