"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ItemCarousel from "@/components/itemCarousel";

describe("ItemCarousel", () => {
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

  it("renders title and read-more link", () => {
    render(<ItemCarousel title="tt" items={[]} type="digital_videoa" />);
    expect(screen.getByText("tt")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "もっと読む" })).toHaveAttribute("href", "/videoa");
  });

  it("renders items in carousel", () => {
    render(<ItemCarousel title="tt" items={[item]} type="digital_videoa" priorityFirstImage />);
    expect(screen.getByText("T")).toBeInTheDocument();
  });
});
