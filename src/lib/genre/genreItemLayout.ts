import type { GenreItemLayout } from "@/components/genre/_components/GenreGrid";

/** videoc は横長サムネが多いため横スクロール + 全体表示 */
export function getGenreItemLayout(floor: string): GenreItemLayout {
  return floor === "videoc" ? "horizontal" : "grid";
}
