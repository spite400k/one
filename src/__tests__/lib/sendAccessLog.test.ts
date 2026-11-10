import { afterEach, describe, expect, it, vi } from "vitest";
import { sendAccessLog } from "@/lib/sendAccessLog";
vi.unmock("@/lib/sendAccessLog");

describe("sendAccessLog", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("posts access log successfully", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    await sendAccessLog({ accessType: "click", screenId: "Home", itemId: "abc" });

    expect(fetchMock).toHaveBeenCalledWith("/api/access-history", expect.objectContaining({
      method: "POST",
    }));
  });

  it("logs error on non-ok response", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await sendAccessLog({ accessType: "display", screenId: "Home" });
    expect(error).toHaveBeenCalled();
  });

  it("logs error on fetch failure", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));

    await sendAccessLog({ accessType: "display", screenId: "Home" });
    expect(error).toHaveBeenCalled();
  });
});
