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
                    ? "bg-site-primary/15 text-site-accent ring-1 ring-site-primary/30"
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
                  className="mt-0.5 shrink-0 accent-site-primary"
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
        className="ml-2 mt-1 text-xs text-site-accent hover:text-site-accent"
      >
        解除
      </button>
    </div>
  );
}

type FilterBodyProps = {
  genres: string[];
  makers: string[];
  series: string[];
  actresses: string[];
  directors: string[];
  selectedGenres: string[];
  selectedMakers: string[];
  selectedSeries: string[];
  selectedActresses: string[];
  selectedDirectors: string[];
  setSelectedGenres: (val: string[]) => void;
  setSelectedMakers: (val: string[]) => void;
  setSelectedSeries: (val: string[]) => void;
  setSelectedActresses?: (val: string[]) => void;
  setSelectedDirectors?: (val: string[]) => void;
  hideGenres: boolean;
  showMakers: boolean;
  showSeries: boolean;
  showActresses: boolean;
  showDirectors: boolean;
  lockedGenreLabels: string[];
  showTitle: boolean;
};

function FilterBody({
  genres,
  makers,
  series,
  actresses,
  directors,
  selectedGenres,
  selectedMakers,
  selectedSeries,
  selectedActresses,
  selectedDirectors,
  setSelectedGenres,
  setSelectedMakers,
  setSelectedSeries,
  setSelectedActresses,
  setSelectedDirectors,
  hideGenres,
  showMakers,
  showSeries,
  showActresses,
  showDirectors,
  lockedGenreLabels,
  showTitle,
}: FilterBodyProps) {
  return (
    <>
      {showTitle && (
        <h2 className="mb-4 font-semibold text-neutral-100">絞り込み</h2>
      )}

      {lockedGenreLabels.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 font-bold text-neutral-100">固定ジャンル</h3>
          <ul className="space-y-1">
            {lockedGenreLabels.map((label) => (
              <li
                key={label}
                className="rounded-md bg-site-primary/15 px-2 py-1.5 text-sm text-site-accent ring-1 ring-site-primary/30"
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
          setSelected={setSelectedGenres}
        />
      )}
      {showMakers && makers.length > 0 && (
        <CheckboxList
          label="メーカー"
          items={makers}
          selected={selectedMakers}
          setSelected={setSelectedMakers}
        />
      )}
      {showSeries && series.length > 0 && (
        <CheckboxList
          label="シリーズ"
          items={series}
          selected={selectedSeries}
          setSelected={setSelectedSeries}
        />
      )}
      {showActresses && actresses.length > 0 && setSelectedActresses && (
        <CheckboxList
          label="出演女優"
          items={actresses}
          selected={selectedActresses}
          setSelected={setSelectedActresses}
        />
      )}
      {showDirectors && directors.length > 0 && setSelectedDirectors && (
        <CheckboxList
          label="監督"
          items={directors}
          selected={selectedDirectors}
          setSelected={setSelectedDirectors}
        />
      )}
    </>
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

  const bodyProps: Omit<FilterBodyProps, "showTitle"> = {
    genres,
    makers,
    series,
    actresses,
    directors,
    selectedGenres,
    selectedMakers,
    selectedSeries,
    selectedActresses,
    selectedDirectors,
    setSelectedGenres,
    setSelectedMakers,
    setSelectedSeries,
    setSelectedActresses,
    setSelectedDirectors,
    hideGenres,
    showMakers,
    showSeries,
    showActresses,
    showDirectors,
    lockedGenreLabels,
  };

  return (
    <>
      <button
        type="button"
        className="
          fixed top-22 right-2 z-50 md:hidden
          rounded-full bg-gradient-to-r from-site-primary to-site-primary-hover
          px-4 py-2 font-semibold text-white shadow-lg shadow-site-primary/40
          transition hover:scale-105 hover:shadow-xl
          focus:outline-none focus:ring-2 focus:ring-site-accent focus:ring-offset-2 focus:ring-offset-neutral-950
        "
        onClick={() => setIsOpen(true)}
      >
        フィルター
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          data-testid="filter-backdrop"
          onClick={closeDrawer}
        />
      )}

      {/* モバイル専用: fixed ドロワー（デスクトップでは非表示） */}
      <aside
        data-testid="filter-sidebar-mobile"
        className={`fixed top-0 left-0 z-50 h-full w-72 overflow-y-auto border-r border-white/10 bg-site-surface p-4 text-neutral-200 shadow-lg shadow-black/40 transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {isOpen && (
          <button
            type="button"
            className="mb-4 rounded-md bg-neutral-800 px-3 py-1.5 text-sm font-medium text-neutral-200 transition hover:bg-neutral-700"
            onClick={closeDrawer}
          >
            閉じる
          </button>
        )}
        <FilterBody
          {...bodyProps}
          showTitle={false}
          setSelectedGenres={bindMobileClose(setSelectedGenres)}
          setSelectedMakers={bindMobileClose(setSelectedMakers)}
          setSelectedSeries={bindMobileClose(setSelectedSeries)}
          setSelectedActresses={
            setSelectedActresses
              ? bindMobileClose(setSelectedActresses)
              : undefined
          }
          setSelectedDirectors={
            setSelectedDirectors
              ? bindMobileClose(setSelectedDirectors)
              : undefined
          }
        />
      </aside>

      {/*
        デスクトップ専用: 通常フローの左帯（モバイル fixed とは別要素）。
        追従は globals.css の position:sticky + 保険の sticky / style.top。
      */}
      <aside
        data-testid="filter-sidebar"
        className="filter-sidebar-desktop sticky top-24 hidden w-64 shrink-0 self-start overflow-y-auto rounded-xl border border-white/10 bg-site-surface p-4 text-neutral-200 md:block"
        style={{ maxHeight: "calc(100vh - 8rem)", top: "6rem" }}
      >
        <FilterBody {...bodyProps} showTitle />
      </aside>
    </>
  );
}
