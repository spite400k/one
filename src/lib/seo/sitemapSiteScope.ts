/**
 * ジャンル特化サイト向け sitemap スコープ判定。
 * scripts/sitemapSiteScope.js と同期すること。
 */

export type SiteGenreScope = {
  /** 空ならジャンル詳細を絞り込まない（全ジャンル） */
  allowedNames: readonly string[];
  /** 空なら ID では絞り込まない */
  allowedIds: ReadonlySet<number>;
};

export type GenreSitemapCandidate = {
  genre_id: number | string;
  genres_name?: string | null;
};

/** サイト設定からスコープを組み立てる（名前は trim・空除去） */
export function buildSiteGenreScope(input: {
  defaultGenreNames?: readonly string[] | null;
  defaultGenreId?: number | null;
  resolvedGenreIds?: Iterable<number> | null;
}): SiteGenreScope {
  const allowedNames = [
    ...new Set(
      (input.defaultGenreNames ?? [])
        .map((n) => (typeof n === "string" ? n.trim() : ""))
        .filter(Boolean),
    ),
  ];
  const allowedIds = new Set<number>();
  if (
    input.defaultGenreId != null &&
    Number.isFinite(Number(input.defaultGenreId))
  ) {
    allowedIds.add(Number(input.defaultGenreId));
  }
  for (const id of input.resolvedGenreIds ?? []) {
    const n = Number(id);
    if (Number.isFinite(n)) allowedIds.add(n);
  }
  return { allowedNames, allowedIds };
}

/** 固定ジャンルがあるサイトか（詳細 URL を絞り込む） */
export function hasRestrictedGenreScope(scope: SiteGenreScope): boolean {
  return scope.allowedNames.length > 0 || scope.allowedIds.size > 0;
}

/**
 * ジャンル詳細を sitemap に含めるか。
 * スコープ未設定（名前も ID も空）なら常に true。
 */
export function shouldIncludeGenreInSitemap(
  genre: GenreSitemapCandidate,
  scope: SiteGenreScope,
): boolean {
  if (!hasRestrictedGenreScope(scope)) return true;

  const id = Number(genre.genre_id);
  if (Number.isFinite(id) && scope.allowedIds.has(id)) return true;

  const name =
    typeof genre.genres_name === "string" ? genre.genres_name.trim() : "";
  if (name && scope.allowedNames.includes(name)) return true;

  return false;
}

/** ジャンル sitemap のファイル名（特化サイトは siteId 単位で分ける） */
export function genreSitemapFilename(input: {
  siteId: string;
  filetype: string;
  scope: SiteGenreScope;
}): string {
  if (hasRestrictedGenreScope(input.scope) && input.siteId.trim()) {
    return `sitemap-genre-${input.siteId.trim()}.xml`;
  }
  return `sitemap-genre-${input.filetype}.xml`;
}

/** 週間ランキング sitemap に載せるフロアか */
export function isWeeklyRankingFloorEnabled(
  floor: string,
  enabledFiletypes: ReadonlySet<string>,
  excludedFloors: ReadonlySet<string> = new Set(),
): boolean {
  if (!floor) return false;
  if (excludedFloors.has(floor)) return false;
  return enabledFiletypes.has(floor);
}

/**
 * 今回の生成で書かなかった public/sitemap*.xml を削除対象にする。
 * sitemap.xml（index）は keepFiles に含める想定。
 */
export function listStaleSitemapFiles(
  existingFilenames: readonly string[],
  keepFilenames: ReadonlySet<string>,
): string[] {
  return existingFilenames.filter(
    (name) =>
      /^sitemap.*\.xml$/i.test(name) &&
      !keepFilenames.has(name),
  );
}
