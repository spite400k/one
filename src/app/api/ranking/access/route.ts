import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import {
  ACCESS_LIKES_DEFAULT_DAYS,
  ACCESS_LIKES_DEFAULT_LIMIT,
  fetchSiteAccessLikesRanking,
} from "@/lib/ranking/accessLikesRanking";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const days = parseInt(
    searchParams.get("days") ?? String(ACCESS_LIKES_DEFAULT_DAYS),
    10,
  );
  const limit_count = parseInt(
    searchParams.get("limit") ?? String(ACCESS_LIKES_DEFAULT_LIMIT),
    10,
  );
  const floor = searchParams.get("floor") ?? undefined;

  try {
    const items = await fetchSiteAccessLikesRanking("access", {
      days,
      limit: limit_count,
      floorSegment: floor || undefined,
    });
    return Response.json({ items: withAffiliateUrlsList(items) });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown error";
    console.error("[api/ranking/access]", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
