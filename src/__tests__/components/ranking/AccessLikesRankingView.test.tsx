"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import AccessLikesRankingView from "@/components/ranking/AccessLikesRankingView";

const sampleItems = [
  {
    content_id: "c1",
    title: "Title One",
    price: 1000,
    list_price: 2000,
    count: 50,
    service: "digital",
    floor: "videoa",
    image_large_url: "/a.jpg",
    review_average: 4.5,
    review_count: 10,
  },
  {
    content_id: "c2",
    title: "Title Two",
    price: 500,
    count: 30,
    service: "digital",
    floor: "videoa",
    image_large_url: "/b.jpg",
  },
  {
    content_id: "c3",
    title: "Title Three",
    price: 800,
    count: 20,
    service: "digital",
    floor: "videoa",
  },
  {
    content_id: "c4",
    title: "Title Four",
    price: 300,
    count: 10,
    service: "digital",
    floor: "videoa",
  },
];

describe("AccessLikesRankingView", () => {
  it("renders top3 and rest with count labels", () => {
    render(
      <AccessLikesRankingView
        kind="access"
        items={sampleItems}
        title="Test Access Ranking"
      />,
    );
    expect(screen.getByText("Test Access Ranking")).toBeInTheDocument();
    expect(screen.getByText("アクセス数 TOP3")).toBeInTheDocument();
    expect(screen.getByText("4位以下")).toBeInTheDocument();
    expect(screen.getByText("Title One")).toBeInTheDocument();
    expect(screen.getByText("Title Four")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ランキングトップ/ })).toHaveAttribute(
      "href",
      "/ranking",
    );
    expect(screen.queryByText("写真集")).not.toBeInTheDocument();
  });

  it("renders empty state", () => {
    render(
      <AccessLikesRankingView kind="likes" items={[]} title="Empty" showGenreLinks={false} />,
    );
    expect(screen.getByText("ランキングデータがありません。")).toBeInTheDocument();
  });
});
