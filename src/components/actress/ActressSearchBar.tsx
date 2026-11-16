"use client";

import { useMemo, useState } from "react";
import type { MstActress } from "@/types/mstActress";

type Props = {
  onFilter: (filtered: MstActress[]) => void;
  actresses: MstActress[];
};

export default function ActressSearchBar({ actresses, onFilter }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actresses;
    return actresses.filter((a) => {
      const targets = [a.name, a.name_kana, a.name_en]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());
      return targets.some((t) => t.includes(q));
    });
  }, [actresses, query]);

  const handleChange = (value: string) => {
    setQuery(value);
    const q = value.trim().toLowerCase();
    if (!q) {
      onFilter(actresses);
      return;
    }
    onFilter(
      actresses.filter((a) => {
        const targets = [a.name, a.name_kana, a.name_en]
          .filter(Boolean)
          .map((v) => String(v).toLowerCase());
        return targets.some((t) => t.includes(q));
      }),
    );
  };

  return (
    <div className="mb-6">
      <label htmlFor="actress-search" className="mb-2 block text-xs font-medium text-site-muted">
        名前で検索
      </label>
      <input
        id="actress-search"
        type="search"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="女優名・かな・英字で検索"
        className="w-full rounded-xl border border-site-border bg-site-surface/90 px-4 py-2.5 text-sm text-site-fg placeholder:text-site-muted focus:border-site-primary/50 focus:outline-none focus:ring-2 focus:ring-site-primary/20"
      />
      {query && (
        <p className="mt-2 text-xs text-site-muted">
          {filtered.length}件ヒット
        </p>
      )}
    </div>
  );
}
