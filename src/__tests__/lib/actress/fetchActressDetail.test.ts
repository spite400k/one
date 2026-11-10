import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
  },
}));

import { fetchActressDetail } from "@/lib/actress/fetchActressDetail";

describe("fetchActressDetail", () => {
  const env = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.DMM_API_ID = "api";
    process.env.DMM_AFFILIATE_ID = "aff";
  });

  afterEach(() => {
    process.env.DMM_API_ID = env.DMM_API_ID;
    process.env.DMM_AFFILIATE_ID = env.DMM_AFFILIATE_ID;
  });

  it("returns null for invalid id", async () => {
    await expect(fetchActressDetail("abc")).resolves.toBeNull();
    await expect(fetchActressDetail("0")).resolves.toBeNull();
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it("returns null when actress is missing from mst_actress", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: null }),
    );
    await expect(fetchActressDetail("999")).resolves.toBeNull();
    expect(mockFrom).toHaveBeenCalledWith("mst_actress");
  });

  it("returns null on mst_actress query error", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db" } }),
    );
    await expect(fetchActressDetail("1")).resolves.toBeNull();
  });

  it("merges DB extras when actress exists", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: {
          actress_id: 10,
          x_account: "@a",
          ai_summary: "特徴",
          ai_career: "キャリア",
          ai_appeal: "魅力",
        },
        error: null,
      }),
    );
    vi.spyOn(global, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          result: {
            actress: [
              {
                actress_id: "10",
                name: "Alice",
                imageURL: { small: "https://example.com/a.jpg" },
              },
            ],
          },
        }),
        { status: 200 },
      ),
    );

    const actress = await fetchActressDetail("10");
    expect(actress?.name).toBe("Alice");
    expect(actress?.ai_summary).toBe("特徴");
    expect(actress?.x_account).toBe("@a");
  });
});
