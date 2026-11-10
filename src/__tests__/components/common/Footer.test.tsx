import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@/test/render";
import Footer from "@/components/common/Footer";
import { useChineseLocale } from "@/hooks/useChineseLocale";

vi.mock("@/hooks/useChineseLocale", () => ({
  useChineseLocale: vi.fn(),
}));

function openMenu(label: RegExp) {
  fireEvent.click(screen.getAllByRole("button", { name: label })[0]);
}

function openOtherMenu() {
  openMenu(/その他/);
}

describe("Footer", () => {
  it("opens ranking menu and navigates links", () => {
    render(<Footer />);
    openMenu(/ランキング/);
    fireEvent.click(screen.getByText(/アクセス数ランキング/));
    openMenu(/ランキング/);
    fireEvent.click(screen.getByText(/いいねランキング/));
  });

  it("opens genre menu and navigates all genre links", () => {
    render(<Footer />);
    openMenu(/ジャンル/);
    for (const text of [/動画（AV）/, /動画（素人）/, /コミック/, /同人誌/]) {
      fireEvent.click(screen.getByText(text));
      openMenu(/ジャンル/);
    }
  });

  it("opens video menu and navigates category links", () => {
    render(<Footer />);
    openMenu(/作品/);
    for (const text of ["AV", "素人", "コミック", "同人誌", "女優"]) {
      fireEvent.click(screen.getByText(text, { selector: "a" }));
      openMenu(/作品/);
    }
  });

  it("opens other menu and navigates links when locale is chinese", () => {
    vi.mocked(useChineseLocale).mockReturnValue(true);
    render(<Footer />);
    openOtherMenu();
    for (const text of [/キャンペーン一覧/, /DMMプレミアム/, /海外購入ガイド/, /サイトについて/]) {
      fireEvent.click(screen.getByText(text));
      openOtherMenu();
    }
  });

  it("hides international purchase guide in other menu when locale is not chinese", () => {
    vi.mocked(useChineseLocale).mockReturnValue(false);
    render(<Footer />);
    openOtherMenu();
    expect(screen.queryByText(/海外購入ガイド/)).not.toBeInTheDocument();
    expect(screen.getByText(/キャンペーン一覧/)).toBeInTheDocument();
  });

  it("closes menu via backdrop", () => {
    render(<Footer />);
    openMenu(/その他/);
    fireEvent.click(screen.getByTestId("footer-menu-backdrop"));
    expect(screen.queryByText(/キャンペーン一覧/)).not.toBeInTheDocument();
  });
});
