/** フィルター適用後に作品一覧へ戻す */
export function scrollListingResults(el: HTMLElement | null | undefined): void {
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}
