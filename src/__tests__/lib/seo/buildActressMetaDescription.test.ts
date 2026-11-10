import { describe, expect, it } from "vitest";
import { buildActressMetaDescription } from "@/lib/seo/buildActressMetaDescription";
import { makeActress } from "@/__tests__/helpers/lib";

describe("buildActressMetaDescription", () => {
  it("leads with Japanese query and includes stats and featured titles", () => {
    const desc = buildActressMetaDescription(
      makeActress({ name: "山田花子", height: "160", prefectures: "東京" }),
      {
        workCount: 12,
        featuredTitles: ["代表作A", "代表作B"],
      },
    );
    expect(desc.startsWith("山田花子のAV出演動画・作品一覧")).toBe(true);
    expect(desc).toContain("全12本");
    expect(desc).toContain("代表作A");
    expect(desc).toContain("身長160cm");
    expect(desc).toContain("出身東京");
    expect(desc).toContain("無料サンプル");
    expect(desc).toContain("レビュー");
    expect(desc).not.toMatch(/^FANZA/);
    expect(desc).not.toContain("『山田花子』");
    expect(desc.length).toBeGreaterThanOrEqual(80);
    expect(desc.length).toBeLessThanOrEqual(155);
  });

  it("supports legacy workCount number argument", () => {
    const desc = buildActressMetaDescription(makeActress({ name: "名前" }), 12);
    expect(desc).toContain("全12本");
    expect(desc.length).toBeGreaterThanOrEqual(80);
  });

  it("builds description without stats", () => {
    const desc = buildActressMetaDescription(makeActress({ name: "名前" }));
    expect(desc.startsWith("名前のAV出演動画・作品一覧")).toBe(true);
    expect(desc).not.toContain("FANZA Portalの女優ページ");
    expect(desc.length).toBeGreaterThanOrEqual(80);
  });

  it("pads thin actress names to at least 80 characters", () => {
    const desc = buildActressMetaDescription(makeActress({ name: "A" }), {
      workCount: 5,
    });
    expect(desc.startsWith("AのAV出演動画・作品一覧")).toBe(true);
    expect(desc.length).toBeGreaterThanOrEqual(80);
    expect(desc.length).toBeLessThanOrEqual(155);
  });

  it("truncates long descriptions", () => {
    const desc = buildActressMetaDescription(
      makeActress({
        name: "あ".repeat(200),
        height: "160",
        prefectures: "東京",
      }),
      { workCount: 20, featuredTitles: ["あ".repeat(40)] },
    );
    expect(desc.length).toBeLessThanOrEqual(155);
  });
});
