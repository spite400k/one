"use client";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import Header from "@/components/common/Header";
import { useChineseLocale } from "@/hooks/useChineseLocale";

vi.mock("@/hooks/useChineseLocale", () => ({
  useChineseLocale: vi.fn(),
}));

describe("Header", () => {
  it("hides international purchase guide when locale is not chinese", () => {
    vi.mocked(useChineseLocale).mockReturnValue(false);
    render(<Header />);
    expect(screen.queryByText("海外購入ガイド")).not.toBeInTheDocument();
  });

  it("shows international purchase guide when locale is chinese", () => {
    vi.mocked(useChineseLocale).mockReturnValue(true);
    render(<Header />);
    expect(screen.getByText("海外購入ガイド")).toBeInTheDocument();
  });

  it("opens ranking dropdown and closes through menu click", () => {
    render(<Header />);

    fireEvent.click(screen.getAllByRole("button", { name: /ランキング/i })[0]);
    expect(screen.getByText(/🎬 動画\(AV\)週間ランキング/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /🎬 動画\(AV\)週間ランキング/ }),
    ).toHaveAttribute("href", "/ranking/videoa/weekly");
    const likesLink = screen.getByText(/❤️ いいねランキング/);
    expect(likesLink).toBeInTheDocument();
    fireEvent.click(likesLink);
    expect(screen.queryByText(/❤️ いいねランキング/)).not.toBeInTheDocument();
  });

  it("hides genre nav because site genres are fixed", () => {
    render(<Header />);
    expect(screen.queryByRole("button", { name: /ジャンル/i })).not.toBeInTheDocument();
  });

  it("uses site brand logo alt and hides non-enabled floors", () => {
    render(<Header />);
    const logo = screen.getByAltText("巨乳AVナビ");
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute("src", expect.stringContaining("/img/kyonyu-av/logo-240"));
    expect(screen.queryByText("コミック")).not.toBeInTheDocument();
    expect(screen.queryByText("同人誌")).not.toBeInTheDocument();
    expect(screen.getByText("動画(AV)")).toBeInTheDocument();
    expect(screen.getByText("女優")).toBeInTheDocument();
  });
});

