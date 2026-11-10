"use client";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test/render";
import ItemDetailRelatedCarouselsLazy from "@/components/ItemDetailRelatedCarouselsLazy";

vi.mock("@/components/ItemDetailRelatedCarousels", () => ({
  default: vi.fn(() => new Promise<never>(() => {})),
}));

describe("ItemDetailRelatedCarouselsLazy", () => {
  it("shows loading fallback while chunk loads", () => {
    render(
      <ItemDetailRelatedCarouselsLazy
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
          floor: "videoa",
        }}
      />,
    );
    expect(document.querySelector(".min-h-\\[14rem\\]")).toBeTruthy();
  });
});
