import type { DMMItem } from "@/types/dmm";
import { formatActressNames } from "@/lib/actress/formatActressNames";

type DetailCtx = {
  title: string;
  maker: string;
  genres: string;
  priceLine: string;
  actressLine: string;
  reviewLine: string;
  releaseLine: string;
  seriesLine: string;
  pointLine: string;
};

function buildCtx(item: DMMItem): DetailCtx {
  const title = item.title;
  const maker = item.maker ?? "人気レーベル";
  const genres =
    item.genres?.slice(0, 4).join("、") ?? "様々なテーマ";
  const price = item.price ?? item.list_price;
  const priceLine =
    price != null
      ? `価格は${price.toLocaleString()}円前後で、キャンペーン期間中は割引対象になる場合もあります。`
      : `価格は公式配信ページでご確認ください。`;

  const actressNames = formatActressNames(item.actress, 3);
  const actressLine = actressNames
    ? `出演は${actressNames}。`
    : "";

  const reviewLine =
    item.review_count != null &&
    item.review_count > 0 &&
    item.review_average != null
      ? `ユーザーレビューは平均${Number(item.review_average).toFixed(1)}点（${item.review_count.toLocaleString()}件）です。`
      : "";

  const releaseLine = item.release_date
    ? `配信開始日は${new Date(item.release_date).toLocaleDateString("ja-JP", {
        dateStyle: "long",
      })}です。`
    : "";

  const seriesLine = item.series?.trim()
    ? `シリーズ「${item.series.trim()}」の一作です。`
    : "";

  const point = item.auto_point?.trim();
  const pointLine = point
    ? `見どころとしては、${point.slice(0, 120)}${point.length > 120 ? "…" : ""}。`
    : "";

  return {
    title,
    maker,
    genres,
    priceLine,
    actressLine,
    reviewLine,
    releaseLine,
    seriesLine,
    pointLine,
  };
}

function joinExtra(parts: string[]): string {
  return parts.filter(Boolean).join("\n");
}

function describeComic(c: DetailCtx): string {
  return `
『${c.title}』は、${c.maker}から配信されている電子コミック作品です。
${c.genres}といった要素を含み、ストーリー性とキャラクター描写のバランスに定評があります。
${joinExtra([c.seriesLine, c.releaseLine, c.reviewLine, c.pointLine])}

本作では、登場人物同士の関係性の変化や感情の揺れ動きが丁寧に描かれており、
ジャンルが初めての方でも読みやすい構成となっています。
一方で、心理描写や距離感の詰め方など、同ジャンル好きの読者にも刺さる要素が随所に盛り込まれています。

${c.priceLine}
気になった方は、公式配信ページで詳細をチェックしてみてください。
`.trim();
}

function describeDigitalDoujin(c: DetailCtx): string {
  return `
『${c.title}』は、${c.maker}系の同人コミックとして配信されている作品です。
${c.genres}などの要素を含み、同人ならではの作風や题材の面白さが楽しめます。
${joinExtra([c.seriesLine, c.releaseLine, c.reviewLine, c.pointLine])}

サンプルページや立ち読みなどで雰囲気を確かめてから購入しやすく、
自分好みかどうかを納得してから手に取れる流れが魅力です。

${c.priceLine}
気になる作品は、公式ページで作品情報と入手方法をご確認ください。
`.trim();
}

function describeVideoA(c: DetailCtx): string {
  return `
『${c.title}』は、${c.maker}より配信されている女優主演の動画作品です。
${c.actressLine}
AV女優が主演し、${c.genres}といった要素もあわせて楽める内容です。
${joinExtra([c.seriesLine, c.releaseLine, c.reviewLine, c.pointLine])}

映像のクオリティや展開のテンポ、収録時間などは公式ページで確認できるほか、
サンプル動画で雰囲気を掴んでから購入する流れにも適しています。

${c.priceLine}
本作に興味を持った方は、公式配信ページで最新情報をチェックしてみてください。
`.trim();
}

function describeVideoC(c: DetailCtx): string {
  return `
『${c.title}』は、${c.maker}より配信されている素人動画作品です。
${c.actressLine}
素人女優が主演で、${c.genres}といった要素を含むリアル感のある一本です。
${joinExtra([c.seriesLine, c.releaseLine, c.reviewLine, c.pointLine])}

再生環境や収録内容の詳細は公式案内が最新のため、あわせてサンプル映像で雰囲気を確かめてから
購入するスタイルにも向いています。

${c.priceLine}
続きや関連タイトルは、公式サイトからスムーズに探せます。
`.trim();
}

function describeDefault(c: DetailCtx): string {
  return `
『${c.title}』は、${c.maker}から取り扱われている作品です。
${c.actressLine}
${c.genres}といった要素が含まれ、ジャンルや形式の特長を活かした内容になっています。
${joinExtra([c.seriesLine, c.releaseLine, c.reviewLine, c.pointLine])}

作品の詳細・サンプル・価格は公式ページの情報が最新です。

${c.priceLine}
気になった方は、公式配信ページで詳細をチェックしてみてください。
`.trim();
}

const FLOOR_DESCRIPTORS: Record<
  string,
  (c: DetailCtx) => string
> = {
  comic: describeComic,
  digital_doujin: describeDigitalDoujin,
  videoa: describeVideoA,
  videoc: describeVideoC,
};

/**
 * 作品詳細ページ用の説明文（SEO・JSON-LD・画面表示）。
 * floor 例: comic＝電子コミック / digital_doujin＝同人コミック /
 * videoa＝AV女優主演・単品ビデオ / videoc＝素人女優主演・単品ビデオ。
 * 未登録の floor は `describeDefault`。
 */
export function generateDetailDescription(item: DMMItem): string {
  const ctx = buildCtx(item);
  const floor = (item.floor ?? "").trim().toLowerCase();
  const fn = FLOOR_DESCRIPTORS[floor] ?? describeDefault;
  return fn(ctx);
}
