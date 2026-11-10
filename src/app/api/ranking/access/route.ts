// src/app/api/ranking/access/route.ts

import { withAffiliateUrlsList } from "@/lib/dmmAffiliate";
import { supabaseServer as supabase } from "@/lib/supabaseServer";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // パラメータ取得（なければデフォルト値を使う）
  const days = parseInt(searchParams.get("days") ?? "7", 10);
  const limit_count = parseInt(searchParams.get("limit") ?? "20", 10);

  const { data: accessData, error } = await supabase.rpc("get_access_ranking", {
    days,
    limit_count,
  });

  if (error) {
    console.log(error)
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ items: withAffiliateUrlsList(accessData ?? []) });
}
