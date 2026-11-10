import { describe, expect, it, vi } from "vitest";
import "@/__tests__/helpers/supabaseMock";
import { chainable, makeAwaitableChain, mockFrom } from "@/__tests__/helpers/supabaseMock";
import { syncLikeCount } from "@/lib/likeCount";

describe("syncLikeCount", () => {
  it("returns count and updates trn_contents", async () => {
    let call = 0;
    mockFrom.mockImplementation((table: string) => {
      call += 1;
      if (table === "trn_likes") {
        return chainable({ count: 5, error: null });
      }
      return chainable({ error: null });
    });

    const count = await syncLikeCount("abc123");
    expect(count).toBe(5);
    expect(mockFrom).toHaveBeenCalledWith("trn_likes");
    expect(mockFrom).toHaveBeenCalledWith("trn_contents");
  });

  it("returns 0 on count error", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom.mockReturnValue(chainable({ count: null, error: new Error("count fail") }));

    expect(await syncLikeCount("abc123")).toBe(0);
    expect(errorSpy).toHaveBeenCalled();
  });

  it("logs update error but returns count", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom.mockImplementation((table: string) => {
      if (table === "trn_likes") {
        return makeAwaitableChain({ count: 3, error: null });
      }
      return makeAwaitableChain({ error: { message: "update fail" } });
    });

    expect(await syncLikeCount("abc123")).toBe(3);
    expect(errorSpy).toHaveBeenCalledWith(
      "[syncLikeCount] update error:",
      expect.objectContaining({ message: "update fail" }),
    );
  });

  it("handles null count as 0", async () => {
    mockFrom.mockReturnValue(chainable({ count: null, error: null }));
    expect(await syncLikeCount("abc123")).toBe(0);
  });
});
