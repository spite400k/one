"use client";

import React from "react";

export type ActiveFilterChipGroup = {
  key: string;
  label: string;
  values: string[];
  onRemove: (value: string) => void;
  onClear: () => void;
};

type Props = {
  lockedLabels?: string[];
  groups: ActiveFilterChipGroup[];
};

export default function ActiveFilterChips({
  lockedLabels = [],
  groups,
}: Props) {
  const activeGroups = groups.filter((group) => group.values.length > 0);
  if (lockedLabels.length === 0 && activeGroups.length === 0) return null;

  const clearAll = () => {
    for (const group of activeGroups) group.onClear();
  };

  return (
    <div
      className="mb-4 rounded-xl border border-site-border bg-site-surface/80 p-3"
      data-testid="active-filter-chips"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-site-muted">
          選択中の条件
        </p>
        {activeGroups.length > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs text-site-accent hover:text-site-accent"
          >
            すべて解除
          </button>
        )}
      </div>
      <ul className="flex flex-wrap gap-2">
        {lockedLabels.map((label) => (
          <li
            key={`locked-${label}`}
            className="rounded-full bg-site-primary/15 px-2.5 py-1 text-xs text-site-accent ring-1 ring-site-primary/30"
          >
            {label}
          </li>
        ))}
        {activeGroups.flatMap((group) =>
          group.values.map((value) => (
            <li key={`${group.key}-${value}`}>
              <button
                type="button"
                onClick={() => group.onRemove(value)}
                className="inline-flex items-center gap-1 rounded-full bg-site-hover px-2.5 py-1 text-xs text-site-fg ring-1 ring-site-border transition hover:bg-neutral-300 hover:text-site-fg dark:hover:bg-neutral-700 dark:hover:text-white"
                aria-label={`${group.label}「${value}」を解除`}
              >
                <span className="text-site-muted">{group.label}</span>
                <span>{value}</span>
                <span aria-hidden className="text-site-accent">
                  ×
                </span>
              </button>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
