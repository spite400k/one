import { describe, expect, it } from "vitest";
import { getGenreConfig } from "@/lib/getGenreConfig";

describe("getGenreConfig", () => {
  it("returns default config when genreType is undefined", () => {
    const config = getGenreConfig();
    expect(config.score_type).toBe("standard");
    expect(config.axes).toHaveLength(2);
  });

  it("returns specific config for known genre", () => {
    const config = getGenreConfig("ebook_comic");
    expect(config.score_type).toBe("comic");
  });

  it("returns idol stream config for lod groups", () => {
    const config = getGenreConfig("lod_akb48");
    expect(config.score_type).toBe("idol_stream");
  });

  it("returns default for unknown genre", () => {
    expect(getGenreConfig("unknown_genre").score_type).toBe("standard");
  });
});
