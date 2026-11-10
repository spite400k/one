/** ISO 週（月曜始まり）の year/week 判定。sitemap / noindex の lookback で共用。 */

export type IsoYearWeek = {
  year: number;
  week: number;
};

export function parseIsoWeekSlug(date: string): IsoYearWeek | null {
  const match = date.match(/^(\d{4})-w?(\d{1,2})$/i);
  if (!match) return null;
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(week) || week < 1 || week > 53) {
    return null;
  }
  return { year, week };
}

export function isoYearWeek(date: Date): IsoYearWeek {
  const tmp = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { year: tmp.getUTCFullYear(), week };
}

export function mondayOfIsoWeek(year: number, week: number): Date {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const day = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - day + 1 + (week - 1) * 7);
  return monday;
}

/**
 * 指定 ISO 週が lookbackWeeks 以内か。
 * 未来週は最大 7 日先まで許容（タイムゾーンずれ対策）。
 */
export function isWithinLookbackWeeks(
  year: number | string,
  week: number | string,
  lookbackWeeks: number,
  now: Date = new Date(),
): boolean {
  const y = Number(year);
  const w = Number(week);
  if (!Number.isFinite(y) || !Number.isFinite(w) || w < 1 || w > 53) {
    return false;
  }
  const start = mondayOfIsoWeek(y, w);
  const ageDays = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays >= -7 && ageDays <= lookbackWeeks * 7 + 6;
}

export function isIndexableArchiveDate(
  date: string,
  lookbackWeeks: number,
  now: Date = new Date(),
): boolean {
  const parsed = parseIsoWeekSlug(date);
  if (!parsed) return false;
  return isWithinLookbackWeeks(parsed.year, parsed.week, lookbackWeeks, now);
}
