"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import DMMPremiumPage from "@/app/(main)/dmm-premium/page";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";
import { DMM_PREMIUM_AFFILIATE_URL } from "@/lib/dmmPremium";

describe("DMMPremiumPage", () => {
  it("tracks affiliate clicks on hero and footer CTAs", () => {
    const logSpy = vi.mocked(sendAccessLog);
    const trackSpy = vi.mocked(trackAffiliateClick);
    render(<DMMPremiumPage />);

    fireEvent.click(
      screen.getByRole("link", { name: "▶ 今すぐDMMプレミアムを確認する" }),
    );
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ screenId: "DmmPremiumCTAHero" }),
    );
    expect(trackSpy).toHaveBeenCalledWith("DMMプレミアム", "dmm-premium");

    fireEvent.click(
      screen.getByRole("link", { name: "▶ DMMプレミアム特典を見る" }),
    );
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ screenId: "DmmPremiumCTAFooter" }),
    );
  });

  it("renders FAQ and internal links", () => {
    render(<DMMPremiumPage />);
    expect(screen.getByText("よくある質問")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "セール・キャンペーン一覧" }),
    ).toHaveAttribute("href", "/campaigns");
    expect(
      screen.getByRole("link", { name: "週間ランキング" }),
    ).toHaveAttribute("href", "/ranking/videoa/weekly");
    expect(screen.getByRole("link", { name: "新着一覧" })).toHaveAttribute(
      "href",
      "/new",
    );
    expect(
      screen.getByRole("link", { name: "▶ 今すぐDMMプレミアムを確認する" }),
    ).toHaveAttribute("href", DMM_PREMIUM_AFFILIATE_URL);
  });

  it("logs page display on mount", () => {
    const logSpy = vi.mocked(sendAccessLog);
    render(<DMMPremiumPage />);
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        accessType: "display",
        screenId: "DmmPremium",
      }),
    );
  });
});
