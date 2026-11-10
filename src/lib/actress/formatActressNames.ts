type PersonRow = { id?: number; name?: string };

/** DB / API 由来で string[] 以外（JSON文字列・オブジェクト配列）も入りうる */
export type ActressNameSource =
  | string
  | ReadonlyArray<unknown>
  | null
  | undefined;

function sanitize(text?: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** DMMItem.actress（配列 / JSON文字列 / 素の名前）から表示名のリストを返す */
export function parseActressNameList(data: ActressNameSource): string[] {
  try {
    if (!data) return [];

    let arr: unknown[] = [];

    if (typeof data === "string") {
      const trimmed = data.trim();
      if (!trimmed) return [];

      // JSON 配列・オブジェクト文字列をパース（素の名前文字列はそのまま）
      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        try {
          const parsed = JSON.parse(trimmed) as unknown;
          if (Array.isArray(parsed)) {
            arr = parsed;
          } else if (
            parsed &&
            typeof parsed === "object" &&
            "name" in (parsed as object)
          ) {
            arr = [parsed];
          } else {
            return [];
          }
        } catch {
          return [sanitize(trimmed)].filter(Boolean);
        }
      } else {
        return [sanitize(trimmed)].filter(Boolean);
      }
    } else if (Array.isArray(data)) {
      arr = [...data];
    } else {
      return [];
    }

    const names: string[] = [];
    for (const row of arr) {
      if (typeof row === "string") {
        const name = sanitize(row);
        if (name) names.push(name);
        continue;
      }
      if (typeof row === "object" && row !== null) {
        const name = sanitize((row as PersonRow).name);
        if (name) names.push(name);
      }
    }
    return names;
  } catch {
    return [];
  }
}

/** H1 / title / description 用に女優名を「・」区切りで整形 */
export function formatActressNames(
  actress: ActressNameSource,
  max = 2,
): string {
  return parseActressNameList(actress).slice(0, max).join("・");
}
