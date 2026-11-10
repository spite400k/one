"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import WeeklyRankingDealButton from "@/components/ranking/WeeklyRankingDealButton";
import { sendAccessLog } from "@/lib/sendAccessLog";
import { trackAffiliateClick } from "@/lib/gtag";

describe("WeeklyRankingDealButton", () => {
  it("tracks click", () => {
    const logSpy = vi.mocked(sendAccessLog);
    const trackSpy = vi.mocked(trackAffiliateClick);
    render(<WeeklyRankingDealButton url="https://example.com" title="t" contentId="c">go</WeeklyRankingDealButton>);
    fireEvent.click(screen.getByRole("link", { name: "go" }));
    expect(logSpy).toHaveBeenCalledWith({
      accessType: "button_click",
      screenId: "WeeklyRankingAffiliate",
      itemId: "c",
    });
    expect(trackSpy).toHaveBeenCalledWith("t", "c");
  });
});
