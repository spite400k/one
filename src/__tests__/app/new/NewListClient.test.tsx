import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@/test/render";
import NewListClient from "@/app/(main)/new/NewListClient";
import type { DMMItem } from "@/types/dmm";

vi.mock("@/components/AccessLogger", () => ({
  default: () => null,
}));

vi.mock("@/components/button/FanzaButton", () => ({
  default: () => <button type="button">FANZA</button>,
}));

const sampleArticle = {
  content_id: "test-1",
  title: "テスト記事",
  floor: "videoa",
  created_at: "2026-11-01T00:00:00Z",
  auto_comment: "コメント",
  affiliate_url: "https://example.com",
} as DMMItem;

describe("NewListClient sidebar layout", () => {
  beforeEach(() => {
    vi.mocked(fetch).mockImplementation((input) => {
      const url = String(input);
      if (url.includes("/api/new/daily-counts")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              { date: "2026-11-01", period: "2026-11", count: 14 },
            ]),
          status: 200,
        } as Response);
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
        status: 200,
      } as Response);
    });
  });

  it("keeps desktop year-month sidebar in normal flow without translate offset", () => {
    render(<NewListClient initialArticles={[sampleArticle]} />);

    const desktop = screen.getByTestId("new-sidebar-desktop");
    expect(desktop.className).toContain("filter-sidebar-desktop");
    expect(desktop.className).toContain("md:block");
    expect(desktop.className).toContain("hidden");
    expect(desktop.className).toContain("sticky");
    expect(desktop.className).toContain("order-2");
    expect(desktop.className).not.toContain("fixed");
    expect(desktop.className).not.toContain("-translate-x-full");
    expect(desktop.style.maxHeight).toBe("calc(100vh - 8rem)");
    expect(desktop.style.top).toBe("6rem");

    const mobile = screen.getByTestId("new-sidebar-mobile");
    expect(mobile.className).toContain("fixed");
    expect(mobile.className).toContain("md:hidden");
    expect(mobile.className).toContain("-translate-x-full");
  });
});
