// src/app/api/campaigns/manual/list/route.ts
import { getManualCampaigns } from "@/lib/manualCampaigns";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const service = searchParams.get("service") ?? undefined;
  const floor = searchParams.get("floor") ?? undefined;

  try {
    const data = await getManualCampaigns({ service, floor });
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    console.error("[campaigns/manual/list] exception", { error: err });

    return NextResponse.json(
      { error: "Failed to fetch campaigns" },
      { status: 500 },
    );
  }
}
