import { DMMItem } from "@/types/dmm";

/** タイトル・ID が欠けたレコードはソフト404扱いにする */
export function isValidDetailItem(
  item: DMMItem | null | undefined
): item is DMMItem {
  if (!item) return false;
  const title = item.title?.trim();
  const contentId = item.content_id?.trim();
  return Boolean(contentId && title && title.length >= 2);
}
