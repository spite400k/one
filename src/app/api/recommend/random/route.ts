import { getBrandPlaceholderPath } from "@/lib/brandImages";
import { NextResponse } from "next/server";
import { getNewListFloors, getNewListGenreNames } from "@/lib/newListScope";
import { getSiteConfig } from "@/lib/siteConfig";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { getItemDetailHref } from "@/lib/typeMapping";

const POOL_SIZE = 100;
const RETURN_COUNT = 6;
const FALLBACK_THUMBNAIL = getBrandPlaceholderPath();

/** 404 等のおすすめ。サイト固定ジャンル・有効フロアで絞り込む。 */
export async function GET() {
  const site = getSiteConfig();
  const genres = getNewListGenreNames(site);
  const floors = getNewListFloors(site);

  let query = supabase
    .from("vw_posted_dmm_items")
    .select("content_id, floor, title, image_large_url, image_small_url")
    .order("created_at", { ascending: false })
    .limit(POOL_SIZE);

  if (genres.length > 0) {
    query = query.overlaps("genres", genres);
  }
  if (floors.length > 0) {
    query = query.in("floor", floors);
  }

  const { data, error } = await query;

  if (error) {
    console.error("/api/recommend/random error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const shuffled = [...(data ?? [])].sort(() => Math.random() - 0.5);
  const items = shuffled
    .map((item) => ({
      content_id: item.content_id,
      title: item.title,
      href: getItemDetailHref(null, item.floor, item.content_id),
      thumbnail:
        item.image_large_url || item.image_small_url || FALLBACK_THUMBNAIL,
    }))
    .filter((item): item is typeof item & { href: string } => item.href !== null)
    .slice(0, RETURN_COUNT);

  return NextResponse.json(items, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
