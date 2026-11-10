import { describe, expect, it } from "vitest";
import {
  FLOOR_LISTING_META,
  buildFloorListingPageMeta,
  type FloorListingKey,
} from "@/lib/seo/floorListingMeta";

const KEYS = Object.keys(FLOOR_LISTING_META) as FloorListingKey[];

describe("floorListingMeta", () => {
  it.each(KEYS)("%s puts search keywords first and keeps title length", (key) => {
    const { metadata, h1Text } = buildFloorListingPageMeta(key);
    const title = String(metadata.title);
    const description = String(metadata.description);
    const cfg = FLOOR_LISTING_META[key];

    expect(h1Text).toBe(cfg.pageTitle);
    expect(title.endsWith("｜巨乳AVナビ")).toBe(true);
    expect(title.length).toBeGreaterThanOrEqual(30);
    expect(title.length).toBeLessThanOrEqual(40);
    expect(h1Text.startsWith("FANZA")).toBe(false);
    expect(description.startsWith("FANZA")).toBe(false);
    expect(description.length).toBeGreaterThanOrEqual(80);
    expect(description.length).toBeLessThanOrEqual(120);
  });

  it("highlights actress/genre discovery on impressing floors", () => {
    const videoa = buildFloorListingPageMeta("videoa");
    expect(String(videoa.metadata.title)).toContain("女優名");
    expect(String(videoa.metadata.description)).toContain("女優名");

    const comic = buildFloorListingPageMeta("comic");
    expect(String(comic.metadata.title)).toContain("ジャンル名");
    expect(String(comic.metadata.description)).toContain("ジャンル名");

    const actress = buildFloorListingPageMeta("actress");
    expect(String(actress.metadata.title)).toContain("女優名");
    expect(String(actress.metadata.description)).toContain("女優名");
  });
});
