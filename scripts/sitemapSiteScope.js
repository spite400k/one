/**
 * ジャンル特化サイト向け sitemap スコープ判定。
 * src/lib/seo/sitemapSiteScope.ts と同期すること。
 */

/** @typedef {{ allowedNames: string[], allowedIds: Set<number> }} SiteGenreScope */

/**
 * @param {{
 *   defaultGenreNames?: string[] | null,
 *   defaultGenreId?: number | null,
 *   resolvedGenreIds?: Iterable<number> | null,
 * }} input
 * @returns {SiteGenreScope}
 */
export function buildSiteGenreScope(input) {
  const allowedNames = [
    ...new Set(
      (input.defaultGenreNames ?? [])
        .map((n) => (typeof n === "string" ? n.trim() : ""))
        .filter(Boolean),
    ),
  ];
  const allowedIds = new Set();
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

/** @param {SiteGenreScope} scope */
export function hasRestrictedGenreScope(scope) {
  return scope.allowedNames.length > 0 || scope.allowedIds.size > 0;
}

/**
 * @param {{ genre_id: number|string, genres_name?: string|null }} genre
 * @param {SiteGenreScope} scope
 */
export function shouldIncludeGenreInSitemap(genre, scope) {
  if (!hasRestrictedGenreScope(scope)) return true;

  const id = Number(genre.genre_id);
  if (Number.isFinite(id) && scope.allowedIds.has(id)) return true;

  const name =
    typeof genre.genres_name === "string" ? genre.genres_name.trim() : "";
  if (name && scope.allowedNames.includes(name)) return true;

  return false;
}

/**
 * @param {{ siteId: string, filetype: string, scope: SiteGenreScope }} input
 */
export function genreSitemapFilename(input) {
  if (hasRestrictedGenreScope(input.scope) && input.siteId.trim()) {
    return `sitemap-genre-${input.siteId.trim()}.xml`;
  }
  return `sitemap-genre-${input.filetype}.xml`;
}

/**
 * @param {string} floor
 * @param {Set<string>} enabledFiletypes
 * @param {Set<string>} [excludedFloors]
 */
export function isWeeklyRankingFloorEnabled(
  floor,
  enabledFiletypes,
  excludedFloors = new Set(),
) {
  if (!floor) return false;
  if (excludedFloors.has(floor)) return false;
  return enabledFiletypes.has(floor);
}

/**
 * @param {string[]} existingFilenames
 * @param {Set<string>} keepFilenames
 */
export function listStaleSitemapFiles(existingFilenames, keepFilenames) {
  return existingFilenames.filter(
    (name) =>
      /^sitemap.*\.xml$/i.test(name) &&
      !keepFilenames.has(name),
  );
}
