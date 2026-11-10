import type { DMMActress } from "@/types/dmmActress";

const META_DESC_MAX = 155;
const META_DESC_MIN = 80;

function sanitize(text?: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export type ActressMetaOptions = {
  workCount?: number;
  featuredTitles?: string[];
};

/**
 * 女優プロフィール用 meta description。
 * 「{女優名}のAV出演動画・作品一覧」を先頭に置き、「女優名 av」意図と CTR を高める。
 * 80〜155文字に収める（短すぎ判定を避ける）。
 */
export function buildActressMetaDescription(
  actress: DMMActress,
  options?: ActressMetaOptions | number,
): string {
  const normalizedOptions: ActressMetaOptions =
    typeof options === "number" ? { workCount: options } : (options ?? {});

  const name = sanitize(actress.name);
  const workCount = normalizedOptions.workCount ?? 0;
  const featuredTitles = (normalizedOptions.featuredTitles ?? [])
    .map((title) => sanitize(title))
    .filter(Boolean)
    .slice(0, 2);

  const stats: string[] = [];
  if (actress.height) stats.push(`身長${actress.height}cm`);
  if (actress.prefectures) stats.push(`出身${actress.prefectures}`);
  const statsText = stats.length > 0 ? stats.join("・") : "";

  let lead = `${name}のAV出演動画・作品一覧。`;
  if (workCount > 0) {
    lead += `全${workCount}本を人気作・新作から比較できます。`;
  } else {
    lead += "プロフィールとAV出演作をまとめて確認できます。";
  }
  lead += "無料サンプルとレビューで内容をチェック。";

  if (featuredTitles.length > 0) {
    const quoted = featuredTitles.map((title) => `「${truncate(title, 18)}」`).join("");
    lead += `代表作${quoted}ほか。`;
  }

  if (statsText) {
    lead += `${statsText}。`;
  }

  const aiLead = sanitize(actress.ai_summary);
  if (aiLead.length >= 40 && aiLead.length <= 90) {
    lead += `${truncate(aiLead, 60)} `;
  }

  const enrichments = [
    "キャリアや関連ジャンルも確認できます。",
    "気になる作品の詳細ページへすぐ進めます。",
    "新作やおすすめ作品もチェックできます。",
  ];

  let body = lead;
  for (const piece of enrichments) {
    if (body.length >= META_DESC_MIN) break;
    body += piece;
  }
  while (body.length < META_DESC_MIN) {
    body += "購入前の比較に便利です。";
  }

  return truncate(body, META_DESC_MAX);
}
