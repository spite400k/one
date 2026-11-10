import type { DMMItem } from "@/types/dmm";
import type { DMMActress } from "@/types/dmmActress";
import type { MstActress } from "@/types/mstActress";

export function makeDMMItem(overrides: Partial<DMMItem> = {}): DMMItem {
  return {
    id: "1",
    content_id: "abc123",
    title: "テスト作品",
    item_url: "https://example.com",
    affiliate_url: "https://www.dmm.co.jp/product/abc123",
    image_large_url: "https://example.com/large.jpg",
    image_small_url: "https://example.com/small.jpg",
    service: "digital",
    floor: "videoa",
    created_at: "2024-01-01T00:00:00Z",
    ...overrides,
  };
}

export function makeActress(overrides: Partial<DMMActress> = {}): DMMActress {
  return {
    actress_id: "1001",
    name: "テスト女優",
    ai_summary: "summary",
    ai_career: "career",
    ai_appeal: "appeal",
    ...overrides,
  };
}

export function makeMstActress(overrides: Partial<MstActress> = {}): MstActress {
  return {
    id: 1,
    actress_id: 1001,
    name: "テスト女優",
    ...overrides,
  };
}
