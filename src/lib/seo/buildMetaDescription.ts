import type { DMMItem } from "@/types/dmm";
import { formatProductCode } from "@/lib/seo/formatProductCode";
import { formatActressNames } from "@/lib/actress/formatActressNames";

/** これ未満は補足文を付与（検索エンジンが「短すぎ」と判定しやすい帯を避ける） */
const MIN_META_LENGTH = 80;
/** seo.mdc 推奨帯の上限（CTR 向けの目標） */
const TARGET_META_LENGTH = 120;
/** Bing 等のスニペット上限付近のハード上限 */
const HARD_META_LENGTH = 155;

function sanitize(text?: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function clampToLength(text: string, maxLength: number): string {
  const normalized = sanitize(text);
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

function sampleHintFor(categoryLabel: string): string {
  if (categoryLabel.includes("コミック") || categoryLabel.includes("同人")) {
    return "立ち読み・サンプル";
  }
  return "サンプル動画";
}

function formatReviewSnippet(item: DMMItem): string {
  const count = item.review_count ?? 0;
  const avg = item.review_average;
  if (count >= 1 && avg != null) {
    return `レビュー${count}件・平均${avg.toFixed(1)}点。`;
  }
  return "";
}

function formatPriceSnippet(item: DMMItem): string {
  const price = item.price ?? item.list_price;
  if (price != null) {
    return `価格${price.toLocaleString()}円。`;
  }
  return "";
}

/**
 * CTR 向け定型 description。
 * 先頭に作品名・女優・品番を置き、80〜120 文字を目標にする。
 */
function buildCtrDescription(item: DMMItem, categoryLabel: string): string {
  const title = sanitize(item.title);
  const actress = formatActressNames(item.actress);
  const code = formatProductCode(item);
  const genres =
    item.genres?.slice(0, 2).map((g) => sanitize(g)).filter(Boolean).join("・") ?? "";
  const sampleHint = sampleHintFor(categoryLabel);

  let lead = title ? `『${title}』` : "本作品";
  if (actress) lead += `（${actress}）`;
  if (code) lead += `【品番${code}】`;

  const parts: string[] = [];
  if (genres) {
    parts.push(`${lead}の見どころを掲載。${genres}など${categoryLabel}。`);
  } else {
    parts.push(`${lead}の見どころを掲載。`);
  }

  const review = formatReviewSnippet(item);
  if (review) parts.push(review);
  const price = formatPriceSnippet(item);
  if (price) parts.push(price);
  parts.push(`${sampleHint}・レビュー・価格を比較して購入前に内容をチェックできます。`);

  return parts.join("");
}

/** 一覧・固定ページ向け: メタ description の長さを上限付きで整形 */
export function trimMetaDescription(
  text: string,
  maxLength = HARD_META_LENGTH,
): string {
  return clampToLength(text, maxLength);
}

/**
 * 作品詳細ページ向け description。
 * auto_summary の長文より CTR 定型を優先し、80〜120 文字に収める。
 */
export function buildMetaDescription(item: DMMItem, categoryLabel: string): string {
  let description = buildCtrDescription(item, categoryLabel);
  description = clampToLength(description, TARGET_META_LENGTH);

  if (description.length < MIN_META_LENGTH) {
    const maker = sanitize(item.maker);
    const tail = maker
      ? `${maker}の${categoryLabel}。価格・レビュー・キャンペーン情報も確認できます。`
      : `${categoryLabel}の価格・レビュー・キャンペーン情報も確認できます。`;
    description = `${description}${tail}`;
    while (description.length < MIN_META_LENGTH) {
      description += "購入前の比較に便利です。";
    }
    description = clampToLength(description, TARGET_META_LENGTH);
  }

  return clampToLength(description, HARD_META_LENGTH);
}
