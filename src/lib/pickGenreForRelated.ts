/**
 * 関連作品ジャンルカルーセル用の表示ジャンルを選ぶ。
 * サイト固定ジャンル（defaultGenreNames）を優先し、見出しがサイト本命とずれないようにする。
 */
export function pickGenreForRelated(
  itemGenres: string[] | null | undefined,
  siteDefaultGenres: string[] | null | undefined,
  random: () => number = Math.random,
): string | null {
  const item = (itemGenres ?? []).map((g) => g.trim()).filter(Boolean);
  const defaults = (siteDefaultGenres ?? []).map((g) => g.trim()).filter(Boolean);

  if (defaults.length > 0) {
    const overlap = defaults.filter((g) => item.includes(g));
    const pool = overlap.length > 0 ? overlap : defaults;
    const index = Math.floor(random() * pool.length);
    return pool[index] ?? pool[0] ?? null;
  }

  if (item.length === 0) return null;
  const index = Math.floor(random() * item.length);
  return item[index] ?? item[0] ?? null;
}
