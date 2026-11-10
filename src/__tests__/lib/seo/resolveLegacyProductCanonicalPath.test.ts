import { beforeEach, describe, expect, it, vi } from "vitest";

const maybeSingle = vi.fn();

vi.mock("@/lib/supabaseServer", () => ({
  supabaseServer: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle,
        }),
      }),
    }),
  },
}));

describe("resolveLegacyProductCanonicalPath", () => {
  beforeEach(() => {
    maybeSingle.mockReset();
  });

  it("returns floor detail path when item exists", async () => {
    maybeSingle.mockResolvedValue({
      data: {
        content_id: "b123",
        service: "ebook",
        floor: "comic",
        title: "作品タイトル",
      },
      error: null,
    });

    const { resolveLegacyProductCanonicalPath } = await import(
      "@/lib/seo/resolveLegacyProductCanonicalPath"
    );
    await expect(resolveLegacyProductCanonicalPath("b123")).resolves.toBe(
      "/comic/b123",
    );
  });

  it("returns null when item is missing", async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null });

    const { resolveLegacyProductCanonicalPath } = await import(
      "@/lib/seo/resolveLegacyProductCanonicalPath"
    );
    await expect(resolveLegacyProductCanonicalPath("missing")).resolves.toBeNull();
  });

  it("returns null for invalid/thin titles", async () => {
    maybeSingle.mockResolvedValue({
      data: {
        content_id: "thin",
        service: "digital",
        floor: "videoa",
        title: " ",
      },
      error: null,
    });

    const { resolveLegacyProductCanonicalPath } = await import(
      "@/lib/seo/resolveLegacyProductCanonicalPath"
    );
    await expect(resolveLegacyProductCanonicalPath("thin")).resolves.toBeNull();
  });

  it("returns null for empty content id", async () => {
    const { resolveLegacyProductCanonicalPath } = await import(
      "@/lib/seo/resolveLegacyProductCanonicalPath"
    );
    await expect(resolveLegacyProductCanonicalPath("  ")).resolves.toBeNull();
    expect(maybeSingle).not.toHaveBeenCalled();
  });
});
