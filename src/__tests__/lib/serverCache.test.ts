import { describe, expect, it, vi } from "vitest";
import { createCachedServerFn } from "@/lib/serverCache";

describe("createCachedServerFn", () => {
  it("calls underlying fn with args (test mock passthrough)", async () => {
    const fn = vi.fn(async (a: string, b: number) => `${a}:${b}`);
    const cached = createCachedServerFn(fn, "test-key", { revalidate: 60 });
    await expect(cached("x", 1)).resolves.toBe("x:1");
    expect(fn).toHaveBeenCalledWith("x", 1);
  });
});
