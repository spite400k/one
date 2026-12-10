import { getGridType, getServiceFloorFromSegment } from "@/lib/typeMapping";
import { getSiteConfig, isFloorAllowed } from "@/lib/siteConfig";
import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextResponse } from "next/server";

/**
 * GET /api/works/related
 * 関連作品（出演者・シリーズ・ジャンル・メーカー・レーベル）。
 * サイト固定ジャンル（defaultGenreNames）とフロアで必ず絞り込む。
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // "actress" | "series" | "genre" | "maker" | "label"
  const value = searchParams.get("value");
  const excludeId = searchParams.get("excludeId");
  const floorParam = searchParams.get("floor")?.trim();

  if (!type || !value) {
    return NextResponse.json({ error: "Missing query parameters" }, { status: 400 });
  }

  const site = getSiteConfig();
  const floor = floorParam || site.dmm.floor;
  const resolved = getServiceFloorFromSegment(floor);
  if (!resolved) {
    return NextResponse.json({ error: "Invalid floor" }, { status: 400 });
  }
  const gridType = getGridType(resolved.service, resolved.floor);
  if (!gridType || !isFloorAllowed(gridType, site)) {
    return NextResponse.json(
      { error: "Floor not allowed for this site" },
      { status: 403 },
    );
  }

  let query = supabase
    .from("trn_dmm_items")
    .select("*")
    .eq("service", resolved.service)
    .eq("floor", resolved.floor)
    .neq("content_id", excludeId)
    .limit(50);

  const siteGenres = site.filters.defaultGenreNames ?? [];
  if (siteGenres.length > 0) {
    query = query.overlaps("genres", siteGenres);
  }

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
