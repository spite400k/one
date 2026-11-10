import type { DMMItem } from "@/types/dmm";
import { formatProductCode } from "@/lib/seo/formatProductCode";
import { formatActressNames } from "@/lib/actress/formatActressNames";
import { getBrandSuffix } from "@/lib/siteConfig";

/** Runtime brand suffix from site config (evaluated at module load for export compat). */
export const ITEM_DETAIL_BRAND_SUFFIX = getBrandSuffix();

function brandSuffix(): string {
  return getBrandSuffix();
}

/** ブランド suffix 込みの title 全体の目安上限 */
const TITLE_MAX = 58;

/** document title からブランド suffix を除いたコア（H1 と揃える） */
export function stripItemDetailBrandSuffix(documentTitle: string): string {
  const t = (documentTitle ?? "").trim();
  const suffix = brandSuffix();
  if (t.endsWith(suffix)) {
    return t.slice(0, -suffix.length).trimEnd();
  }
  return t;
}
/** 短すぎる title を避ける下限（suffix 込み） */
const TITLE_TARGET_MIN = 28;

function coreMax(): number {
  return TITLE_MAX - brandSuffix().length;
}

function sanitize(text?: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/**
 * 作品名を自然な区切りで短縮する。
 * 長尺ベスト盤などで actress/品番を落とさずに収めるため。
 */
export function shortenWorkTitle(title: string, maxLen: number): string {
  const t = sanitize(title);
  if (t.length <= maxLen) return t;
  if (maxLen <= 1) return "…";

  const window = t.slice(0, maxLen);
  const breakMarks = ["！！", "！", "？", "。", "、", "・", " ", "　", "〜", "～"];
  let cut = -1;
  for (const mark of breakMarks) {
    const idx = window.lastIndexOf(mark);
    if (idx >= Math.min(8, maxLen - 1)) {
      cut = Math.max(cut, idx + mark.length);
    }
  }
  if (cut > 0 && cut <= maxLen) {
    return t.slice(0, cut).trimEnd();
  }
  return `${t.slice(0, maxLen - 1).trimEnd()}…`;
}

function clampTitle(core: string): string {
  const suffix = brandSuffix();
  const full = `${core}${suffix}`;
  if (full.length <= TITLE_MAX) return full;
  const allowed = coreMax() - 1;
  // 末尾の｜セグメントを壊さないよう、可能な限り手前の区切りで切る
  const head = core.slice(0, allowed);
  const pipe = head.lastIndexOf("｜");
  if (pipe >= 12) {
    return `${core.slice(0, pipe).trimEnd()}${suffix}`;
  }
  return `${head.trimEnd()}…${suffix}`;
}

function titleBudget(fixedLen: number): number {
  // 固定パーツ（女優・品番・カテゴリ等）を残しつつ作品名に使える長さ
  return Math.max(8, coreMax() - fixedLen);
}

function uniqueTitles(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const s = sanitize(v);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

/**
 * 作品詳細の <title>。
 * 作品名・女優名・品番・ジャンルを前方に、ブランド名は末尾のみ。
 * 長尺タイトルは短縮して actress / 品番を優先的に残す。
 */
export function buildItemDetailDocumentTitle(
  item: Pick<DMMItem, "title" | "actress" | "maker" | "genres" | "content_id" | "product_id">,
  categoryJa: string,
  options?: { includeMaker?: boolean },
): string {
  const suffix = brandSuffix();
  const rawTitle = sanitize(item.title);
  const actress = formatActressNames(item.actress);
  const genre = sanitize(item.genres?.[0]);
  const maker = options?.includeMaker ? sanitize(item.maker) : "";
  const code = formatProductCode(item);
  const preferMaker = Boolean(options?.includeMaker && maker);

  const titleVariants = uniqueTitles([
    rawTitle,
    // actress + code を残すための短縮候補（P0: gqhb00022 対策）
    shortenWorkTitle(rawTitle, titleBudget((actress ? actress.length + 2 : 0) + (code ? code.length + 2 : 0) + 1)),
    shortenWorkTitle(rawTitle, titleBudget((actress ? actress.length + 2 : 0) + (code ? code.length + 2 : 0) + categoryJa.length + 1)),
    shortenWorkTitle(rawTitle, 16),
    shortenWorkTitle(rawTitle, 12),
  ]);

  const cores: string[] = [];

  for (const title of titleVariants) {
    if (preferMaker && actress) {
      cores.push(`${title}（${actress}）｜${maker}・${categoryJa}`);
    }
    if (preferMaker) {
      cores.push(`${title}｜${maker}・${categoryJa}`);
      cores.push(`${title}｜${maker}・${categoryJa}・サンプル・レビュー`);
    }
    if (actress && code && genre) {
      cores.push(`${title}（${actress}）【${code}】｜${genre}・${categoryJa}`);
    }
    if (actress && code) {
      cores.push(`${title}（${actress}）【${code}】｜${categoryJa}`);
      // カテゴリなしでも actress+品番を優先（長尺タイトル向け）
      cores.push(`${title}（${actress}）【${code}】`);
    }
    if (actress && genre) {
      cores.push(`${title}（${actress}）｜${genre}・${categoryJa}`);
    }
    if (actress) {
      cores.push(`${title}（${actress}）｜${categoryJa}`);
    }
    if (code && genre) {
      cores.push(`${title}【${code}】｜${genre}・${categoryJa}`);
    }
    if (code) {
      cores.push(`${title}【${code}】｜${categoryJa}`);
      cores.push(`${title}【${code}】`);
    }
    if (genre) {
      cores.push(`${title}｜${genre}・${categoryJa}`);
    }
    if (maker && !preferMaker) {
      cores.push(`${title}｜${maker}・${categoryJa}`);
      cores.push(`${title}｜${maker}・${categoryJa}・サンプル・レビュー`);
    }
    cores.push(`${title}｜${categoryJa}`);
    cores.push(`${title}｜${categoryJa}・サンプル・レビュー`);
  }

  const inRange = cores
    .map((core) => `${core}${suffix}`)
    .filter(
      (full) =>
        full.length >= TITLE_TARGET_MIN && full.length <= TITLE_MAX,
    );
  if (inRange.length > 0) {
    // ブランド suffix 長が変わっても actress / 品番を落とさない
    const withSignals = inRange.filter((full) => {
      const hasActress = actress ? full.includes(actress) : true;
      const hasCode = code ? full.includes(code) : true;
      return hasActress && hasCode;
    });
    return (withSignals.length > 0 ? withSignals : inRange)[0];
  }

  const withSuffix = cores.map((core) => `${core}${suffix}`);
  const meetingMin = withSuffix.filter((full) => full.length >= TITLE_TARGET_MIN);
  if (meetingMin.length > 0) {
    // 最短ではなく、actress/品番を含むものを優先しつつ上限内へ
    const withSignals = meetingMin.filter((full) => {
      const hasActress = actress ? full.includes(actress) : true;
      const hasCode = code ? full.includes(code) : true;
      return hasActress && hasCode;
    });
    const pool = withSignals.length > 0 ? withSignals : meetingMin;
    const best = pool.sort((a, b) => a.length - b.length)[0];
    if (best.length <= TITLE_MAX) return best;
    return clampTitle(best.slice(0, -suffix.length));
  }

  const padded = `${shortenWorkTitle(rawTitle, 20)}｜${categoryJa}・サンプル・レビュー${suffix}`;
  if (padded.length <= TITLE_MAX) return padded;

  return clampTitle(`${shortenWorkTitle(rawTitle, 20)}｜${categoryJa}`);
}
