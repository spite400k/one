"use client";
import { describe, expect, it, vi } from "vitest";
import { render } from "@/test/render";
import SampleImagesViewerLazy from "@/components/util/SampleImagesViewerLazy";

vi.mock("@/components/util/SampleImagesViewer", () => ({
  default: vi.fn(() => new Promise<never>(() => {})),
}));

describe("SampleImagesViewerLazy", () => {
  it("shows loading fallback while chunk loads", () => {
    render(
      <SampleImagesViewerLazy
        floor="videoa"
        product_id="pid"
        affiliateUrl="https://example.com"
        sample_images={["/1.jpg"]}
      />,
    );
    expect(document.querySelector(".min-h-\\[140px\\]")).toBeTruthy();
  });
});
