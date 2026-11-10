import type { MstActress } from "@/types/mstActress";

export const KANA_ROWS = [
  { slug: "a", label: "あ", chars: "あいうえおアイウエオ" },
  { slug: "ka", label: "か", chars: "かきくけこがぎぐげごカキクケコガギグゲゴ" },
  { slug: "sa", label: "さ", chars: "さしすせそざじずぜぞサシスセソザジズゼゾ" },
  { slug: "ta", label: "た", chars: "たちつてとだぢづでどタチツテトダヂヅデド" },
  { slug: "na", label: "な", chars: "なにぬねのナニヌネノ" },
  { slug: "ha", label: "は", chars: "はひふへほばびぶべぼぱぴぷぺぽハヒフヘホバビブベボパピプペポ" },
  { slug: "ma", label: "ま", chars: "まみむめもマミムメモ" },
  { slug: "ya", label: "や", chars: "やゆよヤユヨ" },
  { slug: "ra", label: "ら", chars: "らりるれろラリルレロ" },
  { slug: "wa", label: "わ", chars: "わをんワヲン" },
] as const;

export type KanaRowSlug = (typeof KANA_ROWS)[number]["slug"];

export function getKanaRowFromSlug(slug: string) {
  return KANA_ROWS.find((row) => row.slug === slug) ?? null;
}

export function getKanaRowLabel(slug: string): string {
  return getKanaRowFromSlug(slug)?.label ?? slug;
}

export function matchesKanaRow(
  nameKana: string | null | undefined,
  row: (typeof KANA_ROWS)[number],
): boolean {
  const source = nameKana?.trim();
  if (!source) return false;
  const first = source[0];
  return row.chars.includes(first);
}

export function filterActressesByKanaRow(
  actresses: MstActress[],
  slug: string,
): MstActress[] {
  const row = getKanaRowFromSlug(slug);
  if (!row) return [];
  return actresses.filter((a) =>
    matchesKanaRow(a.name_kana ?? a.name, row),
  );
}

export function buildKanaPageTitle(slug: string): string {
  const label = getKanaRowLabel(slug);
  return `女優一覧（${label}行）｜プロフィール・出演作品検索`;
}
