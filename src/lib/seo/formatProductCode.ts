import type { DMMItem } from "@/types/dmm";

/**
 * 検索されやすい品番表記を返す。
 * product_id / content_id のどちらも letter+digit ならハイフン整形する
 *（例: gqhb00022 / GQHB00022 → GQHB-00022）。
 */
function normalizeProductCodeRaw(raw: string): string | null {
  const cid = raw.replace(/\s+/g, " ").trim();
  if (!cid) return null;

  const hyphenated = cid.match(/^([a-zA-Z]+)-(\d+)$/);
  if (hyphenated) {
    return `${hyphenated[1].toUpperCase()}-${hyphenated[2]}`;
  }

  const simple = cid.match(/^([a-zA-Z]+)(\d+)$/);
  if (simple) {
    return `${simple[1].toUpperCase()}-${simple[2]}`;
  }

  return cid.toUpperCase();
}

export function formatProductCode(
  item: Pick<DMMItem, "content_id" | "product_id">,
): string | null {
  const fromProduct = normalizeProductCodeRaw(item.product_id ?? "");
  if (fromProduct) return fromProduct;
  return normalizeProductCodeRaw(item.content_id ?? "");
}
