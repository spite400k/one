"use client";
import React, { useState } from "react";

interface CheckboxListProps {
  label: string;
  items: string[];
  selected: string[];
  setSelected: (val: string[]) => void;
}

function CheckboxList({ label, items, selected, setSelected }: CheckboxListProps) {
  const [expanded, setExpanded] = useState(false);
  const visibleItems = expanded ? items : items.slice(0, 10);
  const hiddenCount = items.length - visibleItems.length;

  return (
    <div className="mb-4">
      <h3 className="mb-2 font-bold text-neutral-100">{label}</h3>
      <ul className="space-y-1">
        {visibleItems.map((item) => {
          const isChecked = selected.includes(item);
          return (
            <li key={item}>
              <label
                className={`flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-sm transition ${
                  isChecked
                    ? "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30"
                    : "text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() =>
                    setSelected(
                      isChecked
                        ? selected.filter((i) => i !== item)
                        : [...selected, item]
                    )
                  }
                  className="mt-0.5 shrink-0 accent-rose-500"
                />
                <span className="leading-snug">{item}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="mt-1 text-xs text-sky-400 hover:text-sky-300"
        >
          {expanded ? "閉じる" : `さらに${hiddenCount}件表示`}
        </button>
      )}
      <button
        type="button"
        onClick={() => setSelected([])}
        className="ml-2 mt-1 text-xs text-rose-400 hover:text-rose-300"
      >
        解除
      </button>
    </div>
  );
}

interface FilterSidebarProps {
  genres: string[];
  makers: string[];
  series: string[];
  actresses?: string[];
  directors?: string[];
  selectedGenres: string[];
  selectedMakers: string[];
  selectedSeries: string[];
  selectedActresses?: string[];
  selectedDirectors?: string[];
  setSelectedGenres: (val: string[]) => void;
  setSelectedMakers: (val: string[]) => void;
  setSelectedSeries: (val: string[]) => void;
  setSelectedActresses?: (val: string[]) => void;
  setSelectedDirectors?: (val: string[]) => void;
  /** Hide genre checkboxes when the site locks a fixed genre */
  hideGenres?: boolean;
  showMakers?: boolean;
  showSeries?: boolean;
  showActresses?: boolean;
  showDirectors?: boolean;
  lockedGenreLabels?: string[];
  /** モバイルドロワーを閉じたとき（選択・閉じる・背面タップ） */
  onMobileDrawerClosed?: () => void;
}

export default function FilterSidebar({
  genres,
  makers,
  series,
  actresses = [],
  directors = [],
  selectedGenres,
  selectedMakers,
  selectedSeries,
  selectedActresses = [],
  selectedDirectors = [],
  setSelectedGenres,
  setSelectedMakers,
  setSelectedSeries,
  setSelectedActresses,
  setSelectedDirectors,
  hideGenres = false,
  showMakers = true,
  showSeries = true,
  showActresses = true,
  showDirectors = true,
  lockedGenreLabels = [],
  onMobileDrawerClosed,
}: FilterSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const closeDrawer = () => {
    if (!isOpen) return;
    setIsOpen(false);
    onMobileDrawerClosed?.();
  };

  const bindMobileClose =
    (setter: ((val: string[]) => void) | undefined) =>
    (val: string[]) => {
      setter?.(val);
      if (isOpen) closeDrawer();
    };

  return (
    <>
      {/* モバイル用トグルボタン */}
      <button
        type="button"
        className="
          fixed top-22 right-2 z-50 md:hidden
          rounded-full bg-gradient-to-r from-rose-600 to-pink-500
          px-4 py-2 font-semibold text-white shadow-lg shadow-rose-900/40
          transition hover:scale-105 hover:shadow-xl
          focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-neutral-950
        "
        onClick={() => setIsOpen(true)}
      >
        フィルター
      </button>

      {/* モバイルオーバーレイ */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60"
          data-testid="filter-backdrop"
          onClick={closeDrawer}
        />
      )}

      {/*
        Tailwind v4 は未使用ユーティリティを出さないことがあるため、
        既存の NewListClient と同じ「生成済み」クラスのみ使う。
        - モバイル: fixed ドロワー
        - デスクトップ: md:relative でフロー内 + max-h + overflow-y-auto で内スクロール
      */}
      <aside
        data-testid="filter-sidebar"
        className={`fixed top-0 left-0 z-50 h-full w-72 overflow-y-auto border-r border-white/10 bg-neutral-900 p-4 text-neutral-200 shadow-lg shadow-black/40 transform transition-transform duration-300 ease-in-out md:relative md:top-auto md:z-0 md:h-auto md:max-h-[calc(100vh-8rem)] md:w-64 md:translate-x-0 md:rounded-xl md:border md:border-white/10 md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* モバイル用閉じるボタン */}
        {isOpen && (
          <button
            type="button"
            className="mb-4 rounded-md bg-neutral-800 px-3 py-1.5 text-sm font-medium text-neutral-200 transition hover:bg-neutral-700"
            onClick={closeDrawer}
          >
            閉じる
          </button>
        )}

        <h2 className="mb-4 hidden font-semibold text-neutral-100 md:block">
          絞り込み
        </h2>

        {lockedGenreLabels.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-2 font-bold text-neutral-100">固定ジャンル</h3>
            <ul className="space-y-1">
              {lockedGenreLabels.map((label) => (
                <li
                  key={label}
                  className="rounded-md bg-rose-500/15 px-2 py-1.5 text-sm text-rose-300 ring-1 ring-rose-500/30"
                >
                  {label}
                </li>
              ))}
            </ul>
          </div>
        )}

        {!hideGenres && genres.length > 0 && (
          <CheckboxList
            label="ジャンル"
            items={genres}
            selected={selectedGenres}
            setSelected={bindMobileClose(setSelectedGenres)}
          />
        )}
        {showMakers && makers.length > 0 && (
          <CheckboxList
            label="メーカー"
            items={makers}
            selected={selectedMakers}
            setSelected={bindMobileClose(setSelectedMakers)}
          />
        )}
        {showSeries && series.length > 0 && (
          <CheckboxList
            label="シリーズ"
            items={series}
            selected={selectedSeries}
            setSelected={bindMobileClose(setSelectedSeries)}
          />
        )}
        {showActresses && actresses.length > 0 && setSelectedActresses && (
          <CheckboxList
            label="出演女優"
            items={actresses}
            selected={selectedActresses}
            setSelected={bindMobileClose(setSelectedActresses)}
          />
        )}
        {showDirectors && directors.length > 0 && setSelectedDirectors && (
          <CheckboxList
            label="監督"
            items={directors}
            selected={selectedDirectors}
            setSelected={bindMobileClose(setSelectedDirectors)}
          />
        )}
      </aside>
    </>
  );
}
