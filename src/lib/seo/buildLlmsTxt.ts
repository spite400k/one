import { getSiteConfig } from "@/lib/siteConfig";
import { getSiteUrl } from "@/lib/siteUrl";
import { typeMapping } from "@/lib/typeMapping";

/** llms.txt v2 用のサイト概要テキスト（https://llmstxt.org/） */
export function buildLlmsTxt(siteUrl: string = getSiteUrl()): string {
  const base = siteUrl.replace(/\/$/, "");
  const site = getSiteConfig();
  const brand = site.brand.name;
  const genreLabel = site.filters.defaultGenreNames.join("・");
  const floorLines = site.features.floors
    .filter((k) => k !== "actress")
    .map((k) => {
      const t = typeMapping[k];
      return `- [${t.label.ja}](${base}${t.href}): ${t.label.ja}の一覧・検索`;
    })
    .join("\n");

  return `# ${brand}

> ${site.brand.description}

${brand}（${base}）は DMM/FANZA の${genreLabel}作品を中心に探せる日本語特化サイトです。作品詳細・女優プロフィール・ジャンル別一覧・週間ランキングを提供します。購入・決済は DMM 公式サイトで行われ、当サイトは参考情報とアフィリエイトリンクを掲載します。

主要コンテンツは日本語です。女優ページには AI 生成の解説文、作品ページには独自の説明文・レビュー要約を掲載する場合があります。

## 主要ページ

- [ホーム](${base}/): ${genreLabel}作品の入口
- [新着作品](${base}/new): 直近の新着作品一覧
- [サイトについて](${base}/about): 運営情報・利用規約・プライバシーポリシー・お問い合わせ

## 作品フロア

${floorLines}

## 女優・ランキング

- [女優一覧](${base}/actress): 女優名で検索・プロフィールへ
- [ランキング](${base}/ranking): ${site.filters.defaultGenreNames.join("・") || typeMapping[site.dmm.gridType].label.ja}の週間・アクセス・いいね入口
- [${site.filters.defaultGenreNames.join("・") || typeMapping[site.dmm.gridType].label.ja}週間ランキング](${base}/ranking/genre/weekly): 固定ジャンルの直近週人気作品
- [アクセスランキング](${base}/ranking/genre/access): 固定ジャンル作品の直近アクセス
- [いいねランキング](${base}/ranking/genre/likes): 固定ジャンル作品の直近いいね
- [女優アクセスランキング](${base}/ranking/actress/access): 当サイト内の女優ページ閲覧数順

## URL パターン（動的ページ）

- 作品詳細: \`/${site.dmm.floor}/{content_id}\`
- 女優詳細: \`/actress/{actress_id}\` — 出演作品一覧・AI 解説・FAQ
- ジャンル詳細: \`/${site.dmm.floor}/genre/{genre_id}\` — ジャンル別作品一覧
- 週間ランキング（過去週）: \`/ranking/genre/weekly/{YYYY}-w{WW}\`

## クロール・インデックス

- [robots.txt](${base}/robots.txt): クローラー向け方針
- [sitemap.xml](${base}/sitemap.xml): インデックス対象 URL のサイトマップ index

品質基準を満たすページのみ検索エンジン・サイトマップに掲載しています（レビュー数・女優 AI 解説文字数・週間ランキング掲載など）。

## Optional

- [キャンペーン](${base}/campaigns): DMM/FANZA のセール・キャンペーン情報
- [DMM Premium](${base}/dmm-premium): DMM Premium 会員向け情報
- [海外からの購入ガイド](${base}/guide/international-purchase): 海外在住者向け購入の参考
`;
}
