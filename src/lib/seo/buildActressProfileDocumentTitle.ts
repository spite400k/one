import { getBrandSuffix } from "@/lib/siteConfig";

const TITLE_MAX = 58;
const TITLE_TARGET_MIN = 28;

function brandSuffix(): string {
  return getBrandSuffix();
}

function sanitize(text?: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** 途中切れの「…」を避け、自然な区切りで短縮する */
export function truncateWorkTitleForActressTitle(text: string, max: number): string | null {
  const t = sanitize(text);
  if (!t) return null;
  if (t.length <= max) return t;
  if (max < 6) return null;

  const window = t.slice(0, max);
  const marks = [" ", "　", "・", "、", "！", "？"];
  let cut = -1;
  for (const mark of marks) {
    const idx = window.lastIndexOf(mark);
    if (idx >= 4) cut = Math.max(cut, idx);
  }
  if (cut >= 4) {
    return t.slice(0, cut).trimEnd();
  }
  // きれいに切れないなら引用パターン自体を使わない
  return null;
}

/** 女優名とほぼ同じ／短すぎる代表作名は CTR に寄与しないので使わない */
function isUsefulTopWorkTitle(actressName: string, workTitle: string): boolean {
  const name = sanitize(actressName).replace(/\s+/g, "");
  const work = sanitize(workTitle).replace(/\s+/g, "");
  if (work.length < 4) return false;
  if (work === name) return false;
  if (name.length >= 2 && (work.startsWith(name) || name.startsWith(work))) return false;
  return true;
}

function clampTitle(core: string): string {
  const suffix = brandSuffix();
  const full = `${core}${suffix}`;
  if (full.length <= TITLE_MAX) return full;
  const allowed = TITLE_MAX - suffix.length - 1;
  return `${core.slice(0, allowed).trimEnd()}…${suffix}`;
}

export type ActressTitleOptions = {
  workCount?: number;
  topWorkTitle?: string;
};

/**
 * 女優プロフィールの <title>。
 * 「{女優名}のAV出演動画」を先頭に置き、「女優名 av」クエリとの一致と CTR を優先。
 * 弱い代表作引用（女優名のみ等）は使わない。
 */
export function buildActressProfileDocumentTitle(
  actressName: string,
  options?: ActressTitleOptions,
): string {
  const suffix = brandSuffix();
  const name = sanitize(actressName);
  const workCount = options?.workCount ?? 0;
  const topWork = sanitize(options?.topWorkTitle);
  const cleanTopWork =
    topWork && isUsefulTopWorkTitle(name, topWork)
      ? truncateWorkTitleForActressTitle(topWork, 12)
      : null;
  const shortTopWork =
    topWork && topWork.length <= 12 && isUsefulTopWorkTitle(name, topWork) ? topWork : null;

  const cores: string[] = [];

  // 薄いページ（1〜2本）は途中切れ引用より、すっきりしたパターンを優先
  if (workCount > 0 && workCount <= 2) {
    cores.push(`${name}のAV出演動画・作品一覧（${workCount}本）`);
    cores.push(`${name}のAV出演動画・サンプル・レビュー`);
    cores.push(`${name}の出演動画・作品一覧（${workCount}本）`);
    if (cleanTopWork) {
      cores.push(`${name}のAV出演動画「${cleanTopWork}」`);
    }
  }

  // CTR優先（表示あり女優向け）: AVキーワード＋作品数＋サンプル訴求
  if (workCount >= 3) {
    cores.push(`${name}のAV出演動画・作品一覧（${workCount}本）｜サンプル比較`);
    cores.push(`${name}のAV出演動画一覧｜無料サンプル・レビュー`);
    cores.push(`${name}の出演動画・作品一覧（${workCount}本）｜サンプル比較`);
  }

  if (workCount > 2 && cleanTopWork) {
    cores.push(`${name}のAV出演動画・作品一覧（${workCount}本）「${cleanTopWork}」`);
    cores.push(`${name}の出演動画・作品一覧（${workCount}本）「${cleanTopWork}」`);
  }
  if (workCount > 2 && shortTopWork) {
    cores.push(`${name}のAV出演動画・作品一覧（${workCount}本）「${shortTopWork}」`);
    cores.push(`${name}の出演動画・作品一覧（${workCount}本）「${shortTopWork}」`);
  }
  if (workCount > 0) {
    cores.push(`${name}のAV出演動画・作品一覧（${workCount}本）`);
    cores.push(`${name}の出演動画・作品一覧（${workCount}本）`);
  }
  cores.push(`${name}のAV出演動画・作品一覧`);
  cores.push(`${name}の出演動画・作品一覧`);
  cores.push(`${name}のAV出演動画・作品一覧・プロフィール`);
  cores.push(`${name}の出演動画・作品一覧・プロフィール`);
  cores.push(`${name}のAV出演動画・プロフィール`);
  cores.push(`${name}の出演動画・プロフィール`);
  cores.push(`${name}のAV出演動画・サンプル・レビュー`);
  cores.push(`${name}の出演動画・サンプル・レビュー`);
  cores.push(`${name} AV出演動画・人気作・プロフィール`);
  cores.push(`${name} 出演動画・人気作・プロフィール`);

  // 重複除去（順序維持）
  const seen = new Set<string>();
  const uniqueCores = cores.filter((c) => {
    if (seen.has(c)) return false;
    seen.add(c);
    return true;
  });

  const inRange = uniqueCores
    .map((core) => `${core}${suffix}`)
    .filter(
      (full) =>
        full.length >= TITLE_TARGET_MIN && full.length <= TITLE_MAX,
    );
  if (inRange.length > 0) {
    const withAv = inRange.filter((full) => full.includes("AV出演動画"));
    return (withAv.length > 0 ? withAv : inRange)[0];
  }

  const withSuffix = uniqueCores.map((core) => `${core}${suffix}`);
  const meetingMin = withSuffix.filter((full) => full.length >= TITLE_TARGET_MIN);
  if (meetingMin.length > 0) {
    const withAv = meetingMin.filter((full) => full.includes("AV出演動画"));
    const pool = withAv.length > 0 ? withAv : meetingMin;
    const best = pool.sort((a, b) => a.length - b.length)[0];
    if (best.length <= TITLE_MAX) return best;
    return clampTitle(best.slice(0, -suffix.length));
  }

  const preferred =
    uniqueCores.find((c) => c.includes("AV出演動画")) ??
    uniqueCores[uniqueCores.length - 1];
  return clampTitle(preferred);
}
