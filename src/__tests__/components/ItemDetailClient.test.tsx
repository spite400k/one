"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ItemDetailClient from "@/components/ItemDetailClient";

describe("ItemDetailClient", () => {
  it("renders without crash", async () => {
    render(<ItemDetailClient item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} initialLiked={false} initialCount={0} />);
    expect(document.body).toBeInTheDocument();
  });
});
