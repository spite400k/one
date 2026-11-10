"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import TachiyomiButton from "@/components/button/TachiyomiModal";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";

describe("TachiyomiButton", () => {
  it("tracks click and sends access log", () => {
    const logSpy = vi.mocked(sendAccessLog);
    const trackSpy = vi.mocked(trackAffiliateClick);
    render(<TachiyomiButton url="https://example.com" title="t" contentId="c" />);
    fireEvent.click(screen.getByRole("link", { name: /無料で試し読み/i }));
    expect(logSpy).toHaveBeenCalledWith({
      accessType: "button_click",
      screenId: "TachiyomiButton",
      itemId: "c",
    });
    expect(trackSpy).toHaveBeenCalledWith("t", "c");
  });

  it("uses none when contentId is absent", () => {
    const logSpy = vi.mocked(sendAccessLog);
    render(<TachiyomiButton url="https://example.com" title="t" />);
    fireEvent.click(screen.getByRole("link", { name: /無料で試し読み/i }));
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "none" }),
    );
  });
});
