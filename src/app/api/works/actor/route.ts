import { NextResponse } from "next/server";
import { supabaseServer as supabase } from "@/lib/supabaseServer";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const actorIdStr = searchParams.get("actor_id");
  // const excludeId = searchParams.get("exclude_id");

  if (!actorIdStr) {
    return NextResponse.json({ error: "actor_id is required" }, { status: 400 });
  }

  const actorId = Number(actorIdStr);
  if (isNaN(actorId)) {
    return NextResponse.json({ error: "actor_id must be a number" }, { status: 400 });
  }

  // console.log(`[ActorWorks API] Request received. actor_id=${actorId}`);

  try {
    const { data, error } = await supabase
      .from("trn_dmm_items")
      .select("id,content_id,floor, title, image_large_url")
      .ilike("actress_ids", `%${actorIdStr}%`) // 部分一致
      // .neq("id", excludeId)
      .limit(50);

    if (error) {
      console.error(`[ActorWorks API] Supabase error:`, error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // console.log(`[ActorWorks API] Success. Returned ${data?.length || 0} works`);
    return NextResponse.json(data);
  } catch (err) {
    console.error(`[ActorWorks API] Unexpected error:`, err);
    return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
  }
}
