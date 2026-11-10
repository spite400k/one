import { generatePageMeta } from "@/lib/metadata";

type FloorMeta = {
  pageTitle: string;
  path: string;
  description: string;
};

/** フロア一覧の title / description。女優名・ジャンル名を前方に置き 80〜120文字に揃える */
export const FLOOR_LISTING_META = {
  videoa: {
    pageTitle: "動画(AV)人気・新着一覧｜女優名・品番で探せる",
    path: "/videoa",
    description:
      "女優名・品番・ジャンルからAV動画の人気作・新着を探せます。無料サンプル・レビュー・価格を比較し、気になる出演作をすぐ見つけられます。週間ランキングも確認できます。",
  },
  comic: {
    pageTitle: "コミック人気・新着一覧｜ジャンル名で探せる",
    path: "/comic",
    description:
      "ジャンル名から電子コミックの人気作・新着を探せます。立ち読みサンプル・レビュー・価格を比較し、気になる作品をすぐ見つけられます。人気ジャンル一覧も用意しています。",
  },
  videoc: {
    pageTitle: "動画(素人)人気・新着一覧｜ジャンル名で探せる",
    path: "/videoc",
    description:
      "ジャンル名から素人動画の人気作・新着を探せます。無料サンプル・レビュー・価格を比較しながら、気になる作品をすぐ見つけられます。人気ジャンル一覧も用意しています。",
  },
  digital_doujin: {
    pageTitle: "同人作品人気・新着一覧｜ジャンル名・サークルで探せる",
    path: "/digital_doujin",
    description:
      "ジャンル名・サークル名から同人誌の人気作・新着を探せます。立ち読みサンプル・レビュー・価格を比較し、気になる作品をすぐ見つけられます。人気ジャンル一覧も掲載しています。",
  },
  actress: {
    pageTitle: "女優一覧｜女優名から出演動画を探す",
    path: "/actress",
    description:
      "女優名からプロフィールと出演動画を探せます。人気作・新作・レビュー・無料サンプルを比較し、気になる女優の作品一覧へすぐ進めます。50音別の一覧も用意しています。",
  },
} as const satisfies Record<string, FloorMeta>;

export type FloorListingKey = keyof typeof FLOOR_LISTING_META;

export function buildFloorListingPageMeta(key: FloorListingKey) {
  return generatePageMeta(FLOOR_LISTING_META[key]);
}
