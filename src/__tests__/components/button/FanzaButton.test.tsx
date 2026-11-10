"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import FanzaButton from "@/components/button/FanzaButton";
import { trackAffiliateClick } from "@/lib/gtag";
import { sendAccessLog } from "@/lib/sendAccessLog";

describe("FanzaButton", () => {
  it("calls tracking and access log on click", () => {
    const logSpy = vi.mocked(sendAccessLog);
    const trackSpy = vi.mocked(trackAffiliateClick);
    render(<FanzaButton url="https://example.com" title="t" contentId="c" />);
    fireEvent.click(screen.getByRole("link", { name: /FANZA公式で見る/i }));
    expect(logSpy).toHaveBeenCalledWith({
      accessType: "button_click",
      screenId: "FanzaButton",
      itemId: "c",
    });
    expect(trackSpy).toHaveBeenCalledWith("t", "c");
  });

  it("falls back itemId to none", () => {
    const logSpy = vi.mocked(sendAccessLog);
    render(<FanzaButton url="https://example.com" title="t" />);
    fireEvent.click(screen.getByRole("link", { name: /FANZA公式で見る/i }));
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "none" }),
    );
  });

  it("uses source screenId when provided", () => {
    const logSpy = vi.mocked(sendAccessLog);
    render(
      <FanzaButton
        url="https://example.com"
        title="t"
        contentId="c"
        screenId="New"
      />,
    );
    fireEvent.click(screen.getByRole("link", { name: /FANZA公式で見る/i }));
    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({ screenId: "New", itemId: "c" }),
    );
  });
});
