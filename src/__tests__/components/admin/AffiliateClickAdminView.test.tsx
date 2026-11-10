import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@/test/render";
import AffiliateClickAdminView from "@/components/admin/AffiliateClickAdminView";
import AffiliateClickDailyChart from "@/components/admin/AffiliateClickDailyChart";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import RankingHubContent from "@/components/ranking/RankingHubContent";

vi.mock("@/hooks/useChineseLocale", () => ({
  useChineseLocale: () => false,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("AffiliateClickDailyChart", () => {
  it("renders chart container when series exist", () => {
    render(
      <AffiliateClickDailyChart
        days={14}
        rows={[
          {
            day: "2026-09-01",
            content_id: "c1",
            title: "Work One",
            click_count: 3,
          },
          {
            day: "2026-09-02",
            content_id: "c1",
            title: "Work One",
            click_count: 1,
          },
        ]}
      />,
    );
    expect(screen.getByTestId("affiliate-click-daily-chart")).toBeTruthy();
    expect(screen.getByTestId("line-chart")).toBeTruthy();
  });
});

describe("AffiliateClickAdminView", () => {
  it("shows ranking and daily chart on the same page", () => {
    render(
      <AffiliateClickAdminView
        days={7}
        trendDays={14}
        items={[
          {
            content_id: "c1",
            title: "Top Work",
            price: 1000,
            count: 10,
            prev_count: 5,
            rank: 1,
            prev_rank: 2,
            rank_diff: 1,
            change_rate: 100,
            service: "digital",
            floor: "videoa",
          },
        ]}
        daily={[
          {
            day: "2026-09-01",
            content_id: "c1",
            title: "Top Work",
            click_count: 4,
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("heading", {
        name: /アフィリエイトクリック数ランキング/,
      }),
    ).toBeTruthy();
    expect(screen.getByText(/日別クリック推移/)).toBeTruthy();
    expect(screen.getByText(/全作品/)).toBeTruthy();
    expect(screen.getByTestId("affiliate-click-daily-chart")).toBeTruthy();
    expect(screen.getByTestId("affiliate-click-daily-table")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "作品" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "合計" })).toBeTruthy();
    expect(screen.getAllByText("Top Work").length).toBeGreaterThanOrEqual(2);
  });
});

describe("public nav has no admin affiliate link", () => {
  it("Header does not link to /admin/affiliate-clicks", () => {
    const { container } = render(<Header />);
    expect(
      container.querySelector('a[href="/admin/affiliate-clicks"]'),
    ).toBeNull();
  });

  it("Footer does not link to /admin/affiliate-clicks", () => {
    const { container } = render(<Footer />);
    expect(
      container.querySelector('a[href="/admin/affiliate-clicks"]'),
    ).toBeNull();
  });

  it("Ranking hub does not link to /admin/affiliate-clicks", () => {
    const { container } = render(
      <RankingHubContent champions={[]} />,
    );
    expect(
      container.querySelector('a[href="/admin/affiliate-clicks"]'),
    ).toBeNull();
    expect(container.textContent).not.toMatch(/アフィリエイトクリック/);
  });
});
