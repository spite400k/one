import { describe, expect, it, vi } from "vitest";
import { scrollListingResults } from "@/lib/scrollListingResults";

describe("scrollListingResults", () => {
  it("scrolls the element into view when present", () => {
    const el = document.createElement("div");
    el.scrollIntoView = vi.fn();
    scrollListingResults(el);
    expect(el.scrollIntoView).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "start",
    });
  });

  it("no-ops for null", () => {
    expect(() => scrollListingResults(null)).not.toThrow();
  });
});
