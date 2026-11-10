import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chainable, mockFrom, mockRpc, mockStorageFrom } from "@/__tests__/helpers/supabaseRouteMock";

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: (...args: unknown[]) => mockFrom(...args),
    rpc: (...args: unknown[]) => mockRpc(...args),
    storage: { from: (...args: unknown[]) => mockStorageFrom(...args) },
  },
}));

import { getDetailItemById } from "@/lib/fetchDetailItem";

describe("getDetailItemById", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("returns item on success", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: {
          content_id: "abc",
          title: "テスト作品",
          item_url: "https://www.dmm.co.jp/digital/videoa/-/detail/=/cid=abc/",
          campaign: null,
        },
        error: null,
      }),
    );
    const item = await getDetailItemById("abc");
    expect(item?.content_id).toBe("abc");
    expect(item?.title).toBe("テスト作品");
  });

  it("returns null when not found", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "not found", code: "PGRST116" } }),
    );
    expect(await getDetailItemById("missing")).toBeNull();
  });

  it("returns null on unexpected db error", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom.mockReturnValueOnce(
      chainable({ data: null, error: { message: "db down", code: "XX000" } }),
    );
    expect(await getDetailItemById("abc")).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
  });

  it("returns null on exception", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFrom.mockImplementationOnce(() => {
      throw new Error("boom");
    });
    expect(await getDetailItemById("abc")).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
  });

  it("returns null when item lacks required fields", async () => {
    mockFrom.mockReturnValueOnce(
      chainable({
        data: { content_id: "abc", title: "", campaign: null },
        error: null,
      }),
    );
    expect(await getDetailItemById("abc")).toBeNull();
  });
});
