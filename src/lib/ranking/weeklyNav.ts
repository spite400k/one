import { parseDate } from "@/lib/ranking";

/** 週ナビ解決用に取得する週一覧件数（8件だと過去週 detail で隣接週を見逃す） */
export const WEEKLY_NAV_WEEK_LIST_LIMIT = 104;

export function toWeeklySlug(year: string | number, week: string | number): string {
  return `${year}-w${String(week).padStart(2, "0")}`;
}

export function normalizeWeeklySlug(
  input: string | { year: string | number; week: string | number },
): string {
  if (typeof input === "string") {
    const parsed = parseDate(input);
    if (parsed) return toWeeklySlug(parsed.year, parsed.week);
    return input;
  }
  return toWeeklySlug(input.year, input.week);
}

type WeeklyPageNav = {
  year: string | number;
  week: string | number;
  prevDate?: string | null;
  nextDate?: string | null;
};

function findWeekIndex(currentSlug: string, recentWeeks: string[]): number {
  return recentWeeks.findIndex(
    (week) => normalizeWeeklySlug(week) === currentSlug,
  );
}

/** DB の prevDate/nextDate が欠けている側を、週一覧から補完する */
export function resolveWeeklyNavDates(
  page: WeeklyPageNav,
  recentWeeks: string[],
): { prevDate: string | null; nextDate: string | null } {
  const currentSlug = normalizeWeeklySlug({ year: page.year, week: page.week });
  const index = findWeekIndex(currentSlug, recentWeeks);

  let prevDate = page.prevDate ? normalizeWeeklySlug(page.prevDate) : null;
  let nextDate = page.nextDate ? normalizeWeeklySlug(page.nextDate) : null;

  if (index !== -1) {
    if (!prevDate && index < recentWeeks.length - 1) {
      prevDate = normalizeWeeklySlug(recentWeeks[index + 1]!);
    }
    if (!nextDate && index > 0) {
      nextDate = normalizeWeeklySlug(recentWeeks[index - 1]!);
    }
  }

  return { prevDate, nextDate };
}
