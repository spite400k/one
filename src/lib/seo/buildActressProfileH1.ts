/**
 * 女優プロフィールページの H1。
 * document title（ブランド suffix なし）と意味を揃える。
 * 「女優名 av」クエリ向けに AV を明示し、workCount>=3 では「｜サンプル比較」を含める。
 */
export function buildActressProfileH1(
  actressName: string,
  workCount = 0,
): string {
  const name = (actressName ?? "").replace(/\s+/g, " ").trim();
  if (!name) return "女優のAV出演動画・作品一覧";

  if (workCount >= 3) {
    return `${name}のAV出演動画・作品一覧（${workCount}本）｜サンプル比較`;
  }
  if (workCount > 0) {
    return `${name}のAV出演動画・作品一覧（${workCount}本）`;
  }
  return `${name}のAV出演動画・作品一覧・プロフィール`;
}
