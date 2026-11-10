import { NextResponse } from "next/server";
import { fetchHomeData } from "@/lib/fetchHomeData";

export async function GET() {
  try {
    const data = await fetchHomeData();

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (error) {
    console.error("/api/home error:", error);
    return NextResponse.json(
      { error: "Failed to fetch items" },
      { status: 500 },
    );
  }
}
