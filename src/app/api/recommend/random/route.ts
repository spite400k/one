import { getBrandPlaceholderPath } from "@/lib/brandImages";
import { NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";

const POOL_SIZE = 100;
const RETURN_COUNT = 6;
const FALLBACK_THUMBNAIL = getBrandPlaceholderPath();

export async function GET() {
  const { data, error } = await supabase
    .from("vw_posted_dmm_items")
    .select("content_id, title, image_large_url, image_small_url")
    .eq("floor", "comic")
    .order("created_at", { ascending: false })
    .limit(POOL_SIZE);

  if (error) {
    console.error("/api/recommend/random error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const shuffled = [...(data ?? [])].sort(() => Math.random() - 0.5);
  const items = shuffled.slice(0, RETURN_COUNT).map((item) => ({
    content_id: item.content_id,
    title: item.title,
    thumbnail:
      item.image_large_url || item.image_small_url || FALLBACK_THUMBNAIL,
  }));

  return NextResponse.json(items, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
