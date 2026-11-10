import type { DMMItem } from "@/types/dmm";
import { parseActressIds } from "@/lib/actress/parseActressIds";

export type ActressLink = {
  id: number;
  name: string;
};

type PersonRow = { id?: number; name?: string };

function parseActressNames(data: DMMItem["actress"]): PersonRow[] {
  try {
    if (!data) return [];
    let arr: unknown[] = [];
    if (typeof data === "string") {
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];
      arr = parsed;
    } else if (Array.isArray(data)) {
      arr = data;
    } else {
      return [];
    }

    const rows: PersonRow[] = [];
    for (const row of arr) {
      if (typeof row === "string") {
        const name = row.trim();
        if (name) rows.push({ name });
        continue;
      }
      if (typeof row === "object" && row !== null) {
        const o = row as PersonRow;
        const name = (o.name ?? "").trim();
        if (!name) continue;
        const id =
          typeof o.id === "number" && o.id > 0 ? o.id : undefined;
        rows.push({ id, name });
      }
    }
    return rows;
  } catch {
    return [];
  }
}

/** 作品データから女優プロフィールへの内部リンク用 ID・名前を組み立てる */
export function buildActressLinksFromItem(
  item: Pick<DMMItem, "actress" | "actress_ids">,
): ActressLink[] {
  const ids = parseActressIds(item.actress_ids);
  const names = parseActressNames(item.actress);

  return names
    .map((person, index) => {
      const id = ids[index] ?? person.id ?? 0;
      return { id, name: person.name ?? "" };
    })
    .filter((link) => link.name && link.id > 0);
}

export function pickActressLinkByName(
  links: ActressLink[],
  name: string | null | undefined,
): ActressLink | undefined {
  if (!name?.trim()) return links[0];
  const trimmed = name.trim();
  return links.find((link) => link.name === trimmed) ?? links[0];
}
