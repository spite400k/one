import { NextResponse } from "next/server";
import { fetchItemsFromDb, type FetchItemsType } from "@/lib/fetchItemsData";
import { getSiteConfig, isFloorAllowed, mergeDefaultGenres } from "@/lib/siteConfig";
import { typeMapping } from "@/lib/typeMapping";

/**
 * POST /api/dmm/items
 * body?:
 * {
 *   "type": "digital_doujin",
 *   "genres": ["RPG"],
 *   "makers": ["KAGUYA"],
 *   "series": [],
 *   "actresses": ["????"],
 *   "directors": ["???"],
 *   "limit": 30,
 *   "page": 1
 * }
 *
 * Site defaultGenreNames are always applied server-side.
 * lockGenreFilter サイトでは body.genres を無視し固定ジャンルのみ使う。
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const site = getSiteConfig();

    const type = body.type as FetchItemsType;
    const genres: string[] = mergeDefaultGenres(body.genres ?? [], site);
    const makers: string[] = body.makers ?? [];
    const series: string[] = body.series ?? [];
    const actresses: string[] = body.actresses ?? [];
    const directors: string[] = body.directors ?? [];
    const limit = Number(body.limit ?? 30);
    const page = Number(body.page ?? 1);

    if (!type || !typeMapping[type]) {
      return NextResponse.json(
        { error: "Invalid or missing 'type' parameter: " + type },
        { status: 400 }
      );
    }

    if (!isFloorAllowed(type, site)) {
      return NextResponse.json(
        { error: `Floor type "${type}" is not enabled for this site` },
        { status: 403 }
      );
    }

    console.log(
      `/api/dmm/items POST called. site=${site.id}, type=${type}, genres=${genres}, makers=${makers}, series=${series}, actresses=${actresses}, directors=${directors}, limit=${limit}, page=${page}`
    );

    const response = await fetchItemsFromDb(type, {
      genres,
      makers,
      series,
      actresses,
      directors,
      limit,
      page,
    });

    return NextResponse.json(response);
  } catch (err) {
    console.error("/api/dmm/items POST error:", err);
    return NextResponse.json(
      { error: "Failed to fetch items", details: err },
      { status: 500 }
    );
  }
}
