import { NextResponse } from "next/server";
import { fetchAutoCampaigns } from "@/lib/fetchAutoCampaigns";

export async function GET() {
  try {
    const campaigns = await fetchAutoCampaigns();
    return NextResponse.json({ campaigns });
  } catch (error) {
    console.error("[campaigns/list] error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch campaigns",
        campaigns: {
          ongoingDiscount: [],
          ongoingClosing: [],
          upcoming: [],
          ended: [],
        },
      },
      { status: 500 },
    );
  }
}
