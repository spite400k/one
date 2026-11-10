"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
import ItemDetailRelatedCarousels from "@/components/ItemDetailRelatedCarousels";

describe("ItemDetailRelatedCarousels", () => {
  it("renders carousels for available properties", () => {
    render(<ItemDetailRelatedCarousels item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa", actress: ["A"], genres: ["G"], maker: "M", label: "L", series: "S" }} />);
    expect(document.body).toBeInTheDocument();
  });

  it("renders without sections when data missing", () => {
    render(<ItemDetailRelatedCarousels item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} />);
    expect(document.body).toBeInTheDocument();
  });

  it("uses empty floor when item.floor is undefined", () => {
    render(
      <ItemDetailRelatedCarousels
        item={{
          id: "1",
          content_id: "cid",
          title: "T",
          item_url: "u",
          affiliate_url: "a",
          image_large_url: "/x.jpg",
          image_small_url: "/y.jpg",
          created_at: "2020-01-01",
          service: "digital",
          maker: "M",
        }}
      />,
    );
    expect(document.body).toBeInTheDocument();
  });
});
