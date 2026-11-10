"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import InternationalPurchaseGuide from "@/components/InternationalPurchaseGuide";

describe("InternationalPurchaseGuide", () => {
  it("renders guide sections with non-affiliate external CTAs", () => {
    render(<InternationalPurchaseGuide />);
    expect(screen.getByText(/ZenMarket 与 Play-Asia 使用教程/)).toBeInTheDocument();

    const zen = screen.getByRole("link", { name: /打开 ZenMarket 官网/ });
    const playAsia = screen.getByRole("link", { name: /查看日本礼品卡/ });
    expect(zen).toHaveAttribute("href", expect.stringContaining("zenmarket.jp"));
    expect(zen.getAttribute("href")).not.toContain("affid=");
    expect(playAsia).toHaveAttribute("href", expect.stringContaining("play-asia.com"));
    expect(playAsia.getAttribute("href")).not.toContain("affiliate_id=");
    expect(zen).toHaveAttribute("rel", "noopener noreferrer");
  });
});
