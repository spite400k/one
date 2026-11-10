import { describe, expect, it } from "vitest";
import { generateBreadcrumbItems } from "@/lib/breadcrumb";

describe("generateBreadcrumbItems", () => {
  it("returns home only for home page type", () => {
    expect(generateBreadcrumbItems({ pageType: "home" })).toEqual([
      { label: "ホーム", href: "/" },
    ]);
  });

  it.each([
    ["comic", "コミック作品一覧", "/comic"],
    ["photo", "写真集作品一覧", "/photo"],
    ["videoc", "動画(素人)作品一覧", "/videoc"],
    ["videoa", "動画(AV)作品一覧", "/videoa"],
    ["digital_doujin", "同人作品一覧", "/digital_doujin"],
    ["actress", "女優一覧", "/actress"],
    ["maker", "メーカー一覧", "/maker"],
  ] as const)("adds breadcrumb for %s", (pageType, label, href) => {
    expect(generateBreadcrumbItems({ pageType })).toEqual([
      { label: "ホーム", href: "/" },
      { label, href },
    ]);
  });

  it("uses custom page label", () => {
    expect(
      generateBreadcrumbItems({ pageType: "comic", pageLabel: "カスタム" }),
    ).toEqual([
      { label: "ホーム", href: "/" },
      { label: "カスタム", href: "/comic" },
    ]);
  });
});
