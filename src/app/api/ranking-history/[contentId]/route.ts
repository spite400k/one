import { supabaseServer as supabase } from "@/lib/supabaseServer";
import { NextRequest, NextResponse } from "next/server";

export const revalidate = 3600;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ contentId: string }> }
) {
  const { contentId } = await params;

  const limit = Number(
    request.nextUrl.searchParams.get("limit") ?? 3
  );

  const { data, error } = await supabase
    .from("dmm_weekly_rankings")
    .select("year, week, rank, service, floor")
    .eq("content_id", contentId)
    .order("year", { ascending: false })
    .order("week", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json(
      { error: "fetch failed" },
      { status: 500 }
    );
  }

  return NextResponse.json(data ?? []);
}