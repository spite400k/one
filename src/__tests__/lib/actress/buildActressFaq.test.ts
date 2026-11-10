import { describe, expect, it } from "vitest";
import { buildActressFaq } from "@/lib/actress/buildActressFaq";
import type { DMMActress } from "@/types/dmmActress";
import type { ActressWork } from "@/lib/actress/fetchActressWorks";

function makeActress(overrides: Partial<DMMActress> = {}): DMMActress {
  return {
    actress_id: "1",
    name: "テスト女優",
    ...overrides,
  };
}

function makeWork(
  title: string,
  overrides: Partial<ActressWork> = {},
): ActressWork {
  return {
    id: title,
    content_id: title,
    title,
    floor: "videoa",
    image_large_url: null,
    review_count: 10,
    review_average: 4,
    ...overrides,
  };
}

describe("buildActressFaq", () => {
  it("includes profile, works, AI, and featured titles", () => {
    const faq = buildActressFaq(
      makeActress({
        height: "160",
        bust: "80",
        waist: "58",
        hip: "85",
        prefectures: "東京",
        birthday: "1995-01-01",
        ai_summary: "特徴テキスト。",
        ai_career: "キャリアテキスト。",
        ai_appeal: "魅力テキスト。",
      }),
      [makeWork("代表作A"), makeWork("代表作B")],
    );

    const questions = faq.map((q) => q.question);
    expect(questions).toEqual(
      expect.arrayContaining([
        "テスト女優の身長は？",
        "テスト女優のスリーサイズは？",
        "テスト女優の出身地は？",
        "テスト女優の生年月日は？",
        "テスト女優の出演作品はどこで見られる？",
        "テスト女優の代表作・注目作は？",
        "テスト女優の特徴・魅力は？",
        "テスト女優のキャリアは？",
        "テスト女優の魅力ポイントは？",
      ]),
    );
    expect(faq.find((q) => q.question.includes("代表作"))?.answer).toContain(
      "代表作A",
    );
  });
});
