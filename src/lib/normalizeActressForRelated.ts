function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function nameFromActressEntry(el: unknown): string | null {
  if (el == null) return null;
  if (isRecord(el) && typeof el.name === "string") {
    const n = el.name.trim();
    return n || null;
  }
  if (typeof el === "string") {
    const t = el.trim();
    if (!t) return null;
    if (t.startsWith("[") || t.startsWith("{")) {
      try {
        return pickRandomActressNameForRelated(JSON.parse(t) as unknown);
      } catch {
        return t;
      }
    }
    return t;
  }
  return null;
}

/**
 * 正規化済み actress からランダムに1人選び、API/見出し用は name のみ使う
 */
export function pickRandomActressNameForRelated(norm: unknown): string | null {
  if (norm == null || norm === "") return null;

  if (Array.isArray(norm)) {
    const names = norm
      .map((el) => nameFromActressEntry(el))
      .filter((n): n is string => n !== "");
    if (names.length === 0) return null;
    return names[Math.floor(Math.random() * names.length)] ?? null;
  }

  return nameFromActressEntry(norm);
}

/**
 * trn_dmm_items.actress が JSON 文字列・string[] の1要素が JSON などにパースされている場合に
 * RelatedCarousel が解釈しやすい形へ寄せる
 */
export function normalizeActressForRelated(raw: unknown): unknown {
  if (raw == null || raw === "") return null;

  const tryParse = (s: string): unknown => {
    const t = s.trim();
    if (!t.startsWith("[") && !t.startsWith("{")) return null;
    try {
      return JSON.parse(t) as unknown;
    } catch {
      return null;
    }
  };

  if (typeof raw === "string") {
    const parsed = tryParse(raw);
    return parsed ?? raw;
  }

  if (Array.isArray(raw)) {
    if (raw.length === 0) return null;
    const first = raw[0];
    if (typeof first === "string") {
      const parsed = tryParse(first);
      if (parsed != null) return parsed;
    }
    return raw;
  }

  return raw;
}
