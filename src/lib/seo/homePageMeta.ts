import { generatePageMeta } from "@/lib/metadata";
import { getSiteConfig } from "@/lib/siteConfig";
import { typeMapping } from "@/lib/typeMapping";

/** マルチフロアホーム向け（homeIsListing=false） */
export const HOME_PAGE_TITLE =
  "女優名・ジャンル名で探す出演動画・同人・コミック";

export const HOME_PAGE_DESCRIPTION =
  "女優名から出演動画を探し、ジャンル名で同人誌と電子コミックを比較できます。サンプル・レビュー・価格で絞り込み、人気の出演作をすぐ探せます。週間ランキングも掲載しています。";

export function buildHomePageMeta() {
  const site = getSiteConfig();
  if (site.dmm.homeIsListing) {
    const genreLabel = site.filters.defaultGenreNames.join("・");
    const floorLabel = typeMapping[site.dmm.gridType].label.ja;
    return generatePageMeta({
      pageTitle: `${genreLabel}${floorLabel}作品一覧`,
      path: "/",
      description: site.brand.description,
    });
  }

  return generatePageMeta({
    pageTitle: HOME_PAGE_TITLE,
    path: "/",
    description: HOME_PAGE_DESCRIPTION,
  });
}
