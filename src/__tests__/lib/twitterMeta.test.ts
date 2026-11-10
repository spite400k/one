import { describe, expect, it } from "vitest";
import { buildTwitterMeta } from "@/lib/twitterMeta";
import { makeDMMItem } from "@/__tests__/helpers/lib";

describe("buildTwitterMeta", () => {
  it("uses jpg/png sample image when available", () => {
    const meta = buildTwitterMeta(
      makeDMMItem({
        content_id: "cid1",
        title: "Title",
        auto_summary: "Summary",
        sample_images: ["https://example.com/a.webp", "https://example.com/b.jpg"],
      }),
      "https://site.com",
    );
    expect(meta.image).toBe("https://example.com/b.jpg");
    expect(meta.url).toBe("https://site.com/videoa/cid1");
    expect(meta.description).toBe("Summary");
  });

  it("falls back to default image and description", () => {
    const meta = buildTwitterMeta(
      makeDMMItem({ sample_images: [], auto_summary: undefined }),
      "https://site.com",
    );
    expect(meta.image).toBe("https://site.com/default.png");
    expect(meta.description).toBe("詳細はこちらをご覧ください。");
  });
});
