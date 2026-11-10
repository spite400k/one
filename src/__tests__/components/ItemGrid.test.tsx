"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ItemGrid from "@/components/ItemGrid";

describe("ItemGrid", () => {
  const item = {
    id: "1",
    content_id: "cid",
    title: "T",
    item_url: "u",
    affiliate_url: "a",
    image_large_url: "/x.jpg",
    image_small_url: "/y.jpg",
    created_at: "2020-01-01",
    service: "digital",
    floor: "videoa",
  };

  it("shows empty state for no items", () => {
    render(<ItemGrid items={[]} type="digital_videoa" />);
    expect(screen.getByText("現在このカテゴリには作品がありません。")).toBeInTheDocument();
  });

  it("renders cards for items", () => {
    render(<ItemGrid items={[{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }]} type="digital_videoa" />);
    expect(screen.getByText("T")).toBeInTheDocument();
    render(<ItemGrid items={[item]} type="digital_videoa" />);
  });
});
