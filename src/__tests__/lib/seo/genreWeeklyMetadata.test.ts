import { describe, expect, it } from "vitest";
import {
  buildGenreWeeklyArchiveMetadata,
  buildGenreWeeklyIndexMetadata,
} from "@/lib/seo/genreWeeklyMetadata";
import { isoYearWeek } from "@/lib/seo/isoWeek";

describe("buildGenreWeeklyArchiveMetadata", () => {
  it("indexes recent archive weeks within the lookback window", () => {
    const current = isoYearWeek(new Date());
    const date = `${current.year}-w${String(current.week).padStart(2, "0")}`;
    const meta = buildGenreWeeklyArchiveMetadata("digital_videoa", date);
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(meta.title).toContain("動画(AV)");
  });

  it("noindexes an old archive week", () => {
    const meta = buildGenreWeeklyArchiveMetadata("digital_videoa", "2020-w01");
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("returns empty metadata for an invalid date", () => {
    expect(buildGenreWeeklyArchiveMetadata("digital_videoa", "bad")).toEqual({});
  });
});

describe("buildGenreWeeklyIndexMetadata", () => {
  it("builds weekly genre index metadata", () => {
    const meta = buildGenreWeeklyIndexMetadata("digital_videoa");
    expect(meta.title).toContain("動画(AV)");
    expect(meta.alternates?.canonical).toContain("/videoa/genre/weekly");
  });
});
