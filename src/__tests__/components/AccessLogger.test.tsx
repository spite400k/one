"use client";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test/render";
import AccessLogger from "@/components/AccessLogger";
import { sendAccessLog } from "@/lib/sendAccessLog";

describe("AccessLogger", () => {
  it("sends access log on mount", () => {
    const spy = vi.mocked(sendAccessLog);
    render(<AccessLogger accessType="display" screenId="S" itemId="1" />);
    expect(spy).toHaveBeenCalledWith({
      accessType: "display",
      screenId: "S",
      itemId: "1",
    });
  });

  it("uses null as default itemId", () => {
    const spy = vi.mocked(sendAccessLog);
    render(<AccessLogger accessType="display" screenId="S" />);
    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: null }),
    );
  });
});
