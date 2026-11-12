import type { ActiveFilterChipGroup } from "@/components/common/ActiveFilterChips";

type FilterState = {
  selectedGenres: string[];
  selectedMakers: string[];
  selectedSeries: string[];
  selectedActresses: string[];
  selectedDirectors: string[];
  setSelectedGenres: (val: string[]) => void;
  setSelectedMakers: (val: string[]) => void;
  setSelectedSeries: (val: string[]) => void;
  setSelectedActresses: (val: string[]) => void;
  setSelectedDirectors: (val: string[]) => void;
};

export function buildListingFilterChipGroups(
  state: FilterState,
): ActiveFilterChipGroup[] {
  return [
    {
      key: "genres",
      label: "ジャンル",
      values: state.selectedGenres,
      onRemove: (value) =>
        state.setSelectedGenres(state.selectedGenres.filter((v) => v !== value)),
      onClear: () => state.setSelectedGenres([]),
    },
    {
      key: "makers",
      label: "メーカー",
      values: state.selectedMakers,
      onRemove: (value) =>
        state.setSelectedMakers(state.selectedMakers.filter((v) => v !== value)),
      onClear: () => state.setSelectedMakers([]),
    },
    {
      key: "series",
      label: "シリーズ",
      values: state.selectedSeries,
      onRemove: (value) =>
        state.setSelectedSeries(state.selectedSeries.filter((v) => v !== value)),
      onClear: () => state.setSelectedSeries([]),
    },
    {
      key: "actresses",
      label: "女優",
      values: state.selectedActresses,
      onRemove: (value) =>
        state.setSelectedActresses(
          state.selectedActresses.filter((v) => v !== value),
        ),
      onClear: () => state.setSelectedActresses([]),
    },
    {
      key: "directors",
      label: "監督",
      values: state.selectedDirectors,
      onRemove: (value) =>
        state.setSelectedDirectors(
          state.selectedDirectors.filter((v) => v !== value),
        ),
      onClear: () => state.setSelectedDirectors([]),
    },
  ];
}
