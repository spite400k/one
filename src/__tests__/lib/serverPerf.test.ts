import { afterEach, describe, expect, it, vi } from "vitest";
import { withServerPerf } from "@/lib/serverPerf";

describe("withServerPerf", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns fn result and logs slow operations", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(Date, "now")
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(500);

    const result = await withServerPerf("slow-op", async () => "ok", 400);
    expect(result).toBe("ok");
    expect(info).toHaveBeenCalledWith("[perf] slow-op: 500ms");
  });

  it("logs when LOG_PERF is enabled", async () => {
    vi.stubEnv("LOG_PERF", "1");
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(Date, "now")
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(10);

    await withServerPerf("fast-op", async () => 42);
    expect(info).toHaveBeenCalledWith("[perf] fast-op: 10ms");
  });

  it("rethrows errors from fn", async () => {
    vi.spyOn(Date, "now")
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(1);
    await expect(
      withServerPerf("err-op", async () => {
        throw new Error("fail");
      }),
    ).rejects.toThrow("fail");
  });
});
