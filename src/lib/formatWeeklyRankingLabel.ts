import { parseDate } from "@/lib/ranking";

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

/** ISO 8601 の year/week から、その週の月曜日を返す */
function getIsoWeekMonday(year: number, week: number): Date {
  const jan4 = new Date(year, 0, 4);
  const jan4Day = jan4.getDay() || 7;
  const mondayWeek1 = new Date(jan4);
  mondayWeek1.setDate(jan4.getDate() - jan4Day + 1);

  const monday = new Date(mondayWeek1);
  monday.setDate(mondayWeek1.getDate() + (week - 1) * 7);
  return monday;
}

/** ISO週の木曜日が属する月を基準に、月内の第何週かを算出する */
function getMonthWeekFromMonday(monday: Date): { month: number; weekOfMonth: number } {
  const thursday = new Date(monday);
  thursday.setDate(monday.getDate() + 3);

  const monthIndex = thursday.getMonth();
  const year = thursday.getFullYear();

  const firstOfMonth = new Date(year, monthIndex, 1);
  const firstDay = firstOfMonth.getDay() || 7;
  const firstWeekMonday = new Date(firstOfMonth);
  firstWeekMonday.setDate(firstOfMonth.getDate() - (firstDay - 1));

  const weekOfMonth =
    Math.floor((monday.getTime() - firstWeekMonday.getTime()) / MS_PER_WEEK) + 1;

  return { month: monthIndex + 1, weekOfMonth };
}

/** ISO year/week を「6月1週目」形式のラベルに変換する */
export function formatWeeklyRankingLabel(
  year: string | number,
  week: string | number
): string {
  const monday = getIsoWeekMonday(Number(year), Number(week));
  const { month, weekOfMonth } = getMonthWeekFromMonday(monday);
  return `${month}月${weekOfMonth}週目`;
}

/** 「2026-w23」形式のスラッグを「6月1週目」形式のラベルに変換する */
export function formatWeeklyRankingLabelFromSlug(slug: string): string | null {
  const parsed = parseDate(slug);
  if (!parsed) return null;
  return formatWeeklyRankingLabel(parsed.year, parsed.week);
}

/** 「6月1週目ランキング」形式のラベルを返す */
export function formatWeeklyRankingTitle(
  year: string | number,
  week: string | number
): string {
  return `${formatWeeklyRankingLabel(year, week)}ランキング`;
}
