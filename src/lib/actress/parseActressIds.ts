/** trn_dmm_items.actress_ids から女優IDを抽出（カンマ区切り・JSON配列などに対応） */
export function parseActressIds(raw: string | null | undefined): number[] {
  if (!raw?.trim()) return [];
  const matches = raw.match(/\d+/g);
  if (!matches) return [];
  return [...new Set(matches.map(Number).filter((n) => Number.isFinite(n) && n > 0))];
}
