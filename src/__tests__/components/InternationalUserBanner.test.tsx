"use client";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@/test/render";
import InternationalUserBanner from "@/components/InternationalUserBanner";
import { useChineseLocale } from "@/hooks/useChineseLocale";

vi.mock("@/hooks/useChineseLocale", () => ({
  useChineseLocale: vi.fn(),
}));

describe("InternationalUserBanner", () => {
  it("returns null for non-chinese locale", () => {
    vi.mocked(useChineseLocale).mockReturnValue(false);
    const { container } = render(<InternationalUserBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders informational links without affiliate tracking", () => {
    vi.mocked(useChineseLocale).mockReturnValue(true);
    render(<InternationalUserBanner />);

    const zen = screen.getByRole("link", { name: /ZenMarket 官网/ });
    const playAsia = screen.getByRole("link", { name: /Play-Asia 日区点卡/ });
    expect(zen).toHaveAttribute("href", expect.stringContaining("zenmarket.jp"));
    expect(zen.getAttribute("href")).not.toContain("affid=");
    expect(playAsia).toHaveAttribute("href", expect.stringContaining("play-asia.com"));
    expect(playAsia.getAttribute("href")).not.toContain("affiliate_id=");
    expect(zen).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: /新手指南/ })).toHaveAttribute(
      "href",
      "/guide/international-purchase",
    );
  });
});
