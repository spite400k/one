// scripts/generateSitemap.js
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

import {
  actressAiCharCount,
  fetchActressWorkCounts,
  fetchAllRows,
  fetchWeeklyGenreIds,
  fetchWeeklyRankingContentIds,
  INDEXING_POLICY,
  isIndexableActressRecord,
  isIndexableGenreRecord,
  isIndexableProductRecord,
  isWithinLookbackWeeks,
  normalizePathname,
  selectIndexableEntries,
  shouldRetainCategoryEntry,
} from "./indexingPolicy.js";
import {
  sitemapMetaForPath,
  sitemapMetaForProduct,
  SITEMAP_TIERS,
} from "./sitemapPriority.js";
import {
  buildSiteGenreScope,
  genreSitemapFilename,
  hasRestrictedGenreScope,
  isWeeklyRankingFloorEnabled,
  listStaleSitemapFiles,
  shouldIncludeGenreInSitemap,
} from "./sitemapSiteScope.js";

dotenv.config();

// =======================
// Site config（SITE_ID / sites/<id>.json）
// =======================
const siteId =
  process.env.NEXT_PUBLIC_SITE_ID?.trim() ||
  process.env.SITE_ID?.trim() ||
  "kyonyu-av";
const siteConfigPath = path.resolve(`./sites/${siteId}.json`);
let siteConfig = {
  features: { floors: ["digital_videoa"], showActressHub: true },
  filters: { defaultGenreNames: [] },
};
if (fs.existsSync(siteConfigPath)) {
  siteConfig = JSON.parse(fs.readFileSync(siteConfigPath, "utf8"));
  console.log(`Loaded site config: ${siteId}`);
} else {
  console.warn(`Site config not found: ${siteConfigPath}; using defaults`);
}

const GRID_TO_FILETYPE = {
  digital_videoa: "videoa",
  digital_videoc: "videoc",
  ebook_comic: "comic",
  ebook_photo: "photo",
  doujin_digital_doujin: "digital_doujin",
  actress: "actress",
};

const enabledFiletypes = new Set(
  (siteConfig.features?.floors ?? ["digital_videoa"]).map(
    (k) => GRID_TO_FILETYPE[k] ?? k,
  ),
);
if (siteConfig.features?.showActressHub) {
  enabledFiletypes.add("actress");
}
const defaultGenreNames = siteConfig.filters?.defaultGenreNames ?? [];
const defaultGenreId = siteConfig.filters?.defaultGenreId ?? null;
const showGenreIndex = siteConfig.features?.showGenreIndex !== false;

/** @type {import("./sitemapSiteScope.js").SiteGenreScope} */
let siteGenreScope = buildSiteGenreScope({
  defaultGenreNames,
  defaultGenreId,
});

const LEGACY_PORTAL_ORIGINS = new Set([
  "https://www.fanzaportal.com",
  "https://fanzaportal.com",
  "http://www.fanzaportal.com",
  "http://fanzaportal.com",
]);

function resolveSitemapSiteUrl() {
  const fromConfig = siteConfig.seo?.siteUrl?.trim()?.replace(/\/+$/, "");
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim()?.replace(/\/+$/, "");
  if (fromEnv) {
    if (fromConfig && LEGACY_PORTAL_ORIGINS.has(fromEnv)) {
      console.warn(
        `NEXT_PUBLIC_SITE_URL is legacy portal (${fromEnv}); using sites/${siteId}.json seo.siteUrl instead`,
      );
      return fromConfig;
    }
    console.log(`sitemap siteUrl from NEXT_PUBLIC_SITE_URL: ${fromEnv}`);
    return fromEnv;
  }
  if (fromConfig) {
    console.log(`sitemap siteUrl from sites/${siteId}.json: ${fromConfig}`);
    return fromConfig;
  }
  const fallback = "https://www.fanzaportal.com";
  console.warn(
    `sitemap siteUrl fallback (set NEXT_PUBLIC_SITE_URL or seo.siteUrl): ${fallback}`,
  );
  return fallback;
}

const siteUrl = resolveSitemapSiteUrl();
const outputDir = path.resolve("./public");
const indexablePathsFile = path.resolve("./src/data/indexable-paths.json");
const keptIndexedPaths = new Set(
  (
    JSON.parse(
      fs.readFileSync(path.resolve("./src/data/gsc-indexed-paths.json"), "utf8"),
    ).paths ?? []
  ).map(normalizePathname),
);

// =======================
// Supabase 設定（未設定時は DB 不要分だけ SITE_ID スコープで出力）
// =======================
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// =======================
// カテゴリ定義
// =======================
const typeMapping = {
  videoa: { service: "digital", floor: "videoa" },
  videoc: { service: "digital", floor: "videoc" },
  comic: { service: "ebook", floor: "comic" },
  photo: { service: "ebook", floor: "photo" },
  digital_doujin: { service: "doujin", floor: "digital_doujin" },
  actress: { service: "actress", floor: "actress" },
};

const allCategories = [
  { name: typeMapping.videoa, view: "vw_posted_dmm_items", filetype: "videoa" },
  { name: typeMapping.videoc, view: "vw_posted_dmm_items", filetype: "videoc" },
  { name: typeMapping.comic, view: "vw_posted_dmm_items", filetype: "comic" },
  { name: typeMapping.photo, view: "vw_posted_dmm_items", filetype: "photo" },
  { name: typeMapping.digital_doujin, view: "vw_posted_dmm_items", filetype: "digital_doujin" },
  { name: typeMapping.actress, view: "mst_actress", filetype: "actress" },
];

const categories = allCategories.filter((c) =>
  enabledFiletypes.has(c.filetype),
);

/** ルートセグメント（getServiceFloorFromSegment と一致）— 日付なしランキングのみ */
const rankingFloorKeys = Object.keys(typeMapping);

/** 作品フロアのランキング（actress は作品フロアではない） */
const productRankingFloors = rankingFloorKeys.filter((f) => f !== "actress");

/** 週間ランキング sitemap / ルートから除外するフロア（UI と同期） */
const WEEKLY_RANKING_EXCLUDED_FLOORS = new Set(["photo"]);

/** DB に依存しない固定パス（日付パラメータなし）— サイト有効フロアに絞る */
const enabledProductRankingFloors = productRankingFloors.filter((floor) =>
  enabledFiletypes.has(floor),
);

const isGenreAxisSite = defaultGenreNames.length > 0;

const staticPathList = [
  "/",
  "/about",
  "/campaigns",
  "/guide/international-purchase",
  "/dmm-premium",
  ...[...enabledFiletypes]
    .filter((f) => f !== "actress")
    .map((f) => `/${f}`),
  ...(enabledFiletypes.has("actress") ? ["/actress"] : []),
  "/ranking",
  ...(isGenreAxisSite
    ? [
        "/ranking/genre/access",
        "/ranking/genre/likes",
        "/ranking/genre/weekly",
      ]
    : [
        "/ranking/access",
        "/ranking/likes",
        ...enabledProductRankingFloors.flatMap((floor) => [
          `/ranking/${floor}/access`,
          `/ranking/${floor}/likes`,
          ...(WEEKLY_RANKING_EXCLUDED_FLOORS.has(floor)
            ? []
            : [`/ranking/${floor}/weekly`]),
        ]),
      ]),
  ...(enabledFiletypes.has("actress") ? ["/ranking/actress/access"] : []),
];

// =======================
// JST ISO形式へ変換
// =======================
function toJstIso(dateStr) {
  if (!dateStr) return new Date().toISOString();
  const date = new Date(dateStr);
  const jst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().replace("Z", "+09:00");
}

// =======================
// XML 1件生成（priority / changefreq で救済対象を明示）
// =======================
function generateUrl(loc, lastmod, meta = { priority: "0.5", changefreq: "weekly" }) {
  return `
  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority}</priority>
  </url>`;
}

function toEntry({ file, urlPath, lastmod, meta, score = 0, forceKeep = false }) {
  const normalized = normalizePathname(urlPath);
  return {
    file,
    path: normalized,
    lastmod,
    meta,
    score,
    keep: forceKeep || keptIndexedPaths.has(normalized),
  };
}

function productScore(item, weeklyRankingIds) {
  const reviews = item.review_count ?? 0;
  const avg = item.review_average ?? 0;
  return reviews * avg + (weeklyRankingIds.has(item.content_id) ? 100000 : 0);
}

function writeUrlset(filename, xmlUrls) {
  if (!xmlUrls.length) return null;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls.join("\n")}
</urlset>`;
  fs.writeFileSync(path.join(outputDir, filename), xml);
  console.log(`Generated ${filename} (${xmlUrls.length} URLs)`);
  return filename;
}

function writeIndexablePaths(entries) {
  const paths = [...new Set(entries.map((entry) => entry.path))].sort();
  fs.writeFileSync(
    indexablePathsFile,
    `${JSON.stringify({ paths }, null, 2)}\n`,
  );
  console.log(`Wrote ${paths.length} indexable paths to src/data/indexable-paths.json`);
}

// =======================
// カテゴリ候補
// =======================
async function collectCategoryEntries(
  category,
  filetype,
  weeklyRankingIds,
  actressWorkCounts
) {
  let data;
  try {
    if (filetype === "actress") {
      data = await fetchAllRows(
        () =>
          supabase
            .from(category.view)
            .select(
              "actress_id, updated_at, created_at, ai_summary, ai_career, ai_appeal"
            )
            .order("actress_id", { ascending: false }),
        { label: `category ${filetype}` },
      );
    } else {
      data = await fetchAllRows(
        () => {
          let q = supabase
            .from(category.view)
            .select(
              "content_id, updated_at, created_at, review_count, review_average"
            )
            .eq("service", category.name.service)
            .eq("floor", category.name.floor);
          if (defaultGenreNames.length > 0) {
            q = q.overlaps("genres", defaultGenreNames);
          }
          return q.order("content_id", { ascending: false });
        },
        { label: `category ${filetype}` },
      );
    }
  } catch (error) {
    console.error(`Fetch error: ${filetype}`, error);
    return [];
  }

  const entries = [];
  let eligible = 0;
  for (const item of data) {
    const id = item.content_id || item.actress_id;
    const urlPath = `/${filetype}/${id}`;
    const keep = keptIndexedPaths.has(normalizePathname(urlPath));
    const indexable =
      filetype === "actress"
        ? isIndexableActressRecord(item, actressWorkCounts)
        : isIndexableProductRecord(item, weeklyRankingIds);
    if (indexable) eligible += 1;
    if (!shouldRetainCategoryEntry({ filetype, keep, indexable })) continue;
    const score =
      filetype === "actress"
        ? (actressWorkCounts.get(String(item.actress_id)) ?? 0) * 10 +
          actressAiCharCount(item)
        : productScore(item, weeklyRankingIds);
    entries.push(
      toEntry({
        file: `sitemap-${filetype}.xml`,
        urlPath,
        lastmod: toJstIso(item.updated_at || item.created_at),
        meta:
          filetype === "actress"
            ? SITEMAP_TIERS.actressDetail
            : sitemapMetaForProduct(weeklyRankingIds.has(item.content_id)),
        score,
      }),
    );
  }

  if (filetype === "actress") {
    entries.sort(
      (a, b) =>
        (b.score ?? 0) - (a.score ?? 0) ||
        a.path.localeCompare(b.path),
    );
    if (entries.length > INDEXING_POLICY.MAX_ACTRESS_URLS) {
      entries.length = INDEXING_POLICY.MAX_ACTRESS_URLS;
    }
  }

  console.log(
    filetype === "actress"
      ? `Index filter ${filetype}: ${eligible}/${data.length} eligible, ${entries.length} kept (AI + ≥${INDEXING_POLICY.MIN_ACTRESS_WORK_COUNT} works, cap ${INDEXING_POLICY.MAX_ACTRESS_URLS}; no GSC grandfather)`
      : `Index filter ${filetype}: ${eligible}/${data.length} eligible, ${entries.length} kept-or-eligible (weekly ranking + reviews + new)`,
  );
  return entries;
}

/** mst_genre_sort から固定ジャンル名 → genre_id を解決してスコープを更新 */
async function resolveSiteGenreScopeFromDb() {
  if (!hasRestrictedGenreScope(siteGenreScope)) {
    return siteGenreScope;
  }
  if (defaultGenreNames.length === 0) {
    return siteGenreScope;
  }

  const resolved = new Set(siteGenreScope.allowedIds);
  const floors = [...enabledFiletypes].filter((f) => f !== "actress");

  for (const filetype of floors) {
    const cfg = typeMapping[filetype];
    if (!cfg) continue;
    try {
      const rows = await fetchAllRows(
        () =>
          supabase
            .from("mst_genre_sort")
            .select("genre_id, genres_name")
            .eq("service_code", cfg.service)
            .eq("floor_code", cfg.floor)
            .in("genres_name", defaultGenreNames),
        { label: `resolve site genres ${filetype}` },
      );
      for (const row of rows) {
        const id = Number(row.genre_id);
        if (Number.isFinite(id)) resolved.add(id);
      }
    } catch (error) {
      console.error(`resolveSiteGenreScopeFromDb error (${filetype}):`, error);
    }
  }

  siteGenreScope = buildSiteGenreScope({
    defaultGenreNames,
    defaultGenreId,
    resolvedGenreIds: resolved,
  });
  console.log(
    `Site genre scope: names=[${siteGenreScope.allowedNames.join(",")}] ids=[${[
      ...siteGenreScope.allowedIds,
    ].join(",")}]`,
  );
  return siteGenreScope;
}

async function collectGenreEntries(weeklyGenreIds) {
  const entries = [];

  for (const [filetype, cfg] of Object.entries(typeMapping)) {
    if (filetype === "actress") continue;
    if (!enabledFiletypes.has(filetype)) continue;

    let data;
    try {
      data = await fetchAllRows(
        () =>
          supabase
            .from("vw_genre_last_updated")
            .select("genre_id, last_updated")
            .eq("service_code", cfg.service)
            .eq("floor_code", cfg.floor),
        { label: `genres ${filetype}` },
      );
    } catch (error) {
      console.error(`Genre fetch error: ${filetype}`, error);
      continue;
    }

    if (!data?.length) {
      console.error(`Genre fetch error: ${filetype}`, "empty");
      continue;
    }

    // 名前照合用に genres_name を付与（特化サイトの絞り込み）
    let nameById = new Map();
    try {
      const meta = await fetchAllRows(
        () =>
          supabase
            .from("mst_genre_sort")
            .select("genre_id, genres_name")
            .eq("service_code", cfg.service)
            .eq("floor_code", cfg.floor),
        { label: `genre names ${filetype}` },
      );
      nameById = new Map(
        meta.map((row) => [Number(row.genre_id), row.genres_name]),
      );
    } catch (error) {
      console.error(`Genre name fetch error: ${filetype}`, error);
    }

    const scopedData = data
      .map((g) => ({
        ...g,
        genres_name: nameById.get(Number(g.genre_id)) ?? null,
      }))
      .filter((g) => shouldIncludeGenreInSitemap(g, siteGenreScope));

    const latestGenreDate = (scopedData.length ? scopedData : data)
      .map((g) => g.last_updated)
      .filter(Boolean)
      .sort()
      .reverse()[0];
    const hubLastmod = toJstIso(latestGenreDate || new Date().toISOString());
    const file = genreSitemapFilename({
      siteId,
      filetype,
      scope: siteGenreScope,
    });

    if (showGenreIndex) {
      entries.push(
        toEntry({
          file,
          urlPath: `/${filetype}/genre`,
          lastmod: hubLastmod,
          meta: sitemapMetaForPath(`/${filetype}/genre`),
          score: 0,
          forceKeep: true,
        }),
        toEntry({
          file,
          urlPath: `/${filetype}/genre/weekly`,
          lastmod: hubLastmod,
          meta: sitemapMetaForPath(`/${filetype}/genre/weekly`),
          score: 0,
          forceKeep: true,
        }),
      );
    }

    let weeklyPages = [];
    if (showGenreIndex) {
      try {
        weeklyPages = await fetchAllRows(
          () =>
            supabase
              .from("dmm_weekly_ranking_pages")
              .select("year, week, created_at")
              .eq("service", cfg.service)
              .eq("floor", cfg.floor)
              .order("year", { ascending: false })
              .order("week", { ascending: false }),
          { label: `genre weekly pages ${filetype}` },
        );
      } catch (error) {
        console.error(`Genre weekly pages error: ${filetype}`, error);
      }

      for (const page of weeklyPages) {
        const date = `${page.year}-w${String(page.week).padStart(2, "0")}`;
        const urlPath = `/${filetype}/genre/weekly/${date}`;
        const keep = keptIndexedPaths.has(normalizePathname(urlPath));
        const recent = isWithinLookbackWeeks(
          page.year,
          page.week,
          INDEXING_POLICY.ARCHIVE_INDEX_WEEKS,
        );
        if (!keep && !recent) continue;
        entries.push(
          toEntry({
            file,
            urlPath,
            lastmod: toJstIso(page.created_at || new Date().toISOString()),
            meta: sitemapMetaForPath(urlPath),
            score: 100,
          }),
        );
      }
    }

    let eligible = 0;
    for (const genre of scopedData) {
      const urlPath = `/${filetype}/genre/${genre.genre_id}`;
      const keep = keptIndexedPaths.has(normalizePathname(urlPath));
      const indexable = isIndexableGenreRecord(genre, weeklyGenreIds);
      if (indexable) eligible += 1;
      // 特化サイトの固定ジャンルはサイトの主ページなので常に掲載
      const forceSiteGenre =
        hasRestrictedGenreScope(siteGenreScope) &&
        shouldIncludeGenreInSitemap(genre, siteGenreScope);
      if (!keep && !indexable && !forceSiteGenre) continue;
      entries.push(
        toEntry({
          file,
          urlPath,
          lastmod: toJstIso(genre.last_updated || new Date().toISOString()),
          meta: sitemapMetaForPath(urlPath),
          score: 5000,
          forceKeep: forceSiteGenre,
        }),
      );
    }

    console.log(
      `Index filter genre-${filetype}: ${eligible}/${scopedData.length}` +
        (hasRestrictedGenreScope(siteGenreScope)
          ? ` (scoped from ${data.length})`
          : "") +
        ` eligible detail URLs (` +
        (INDEXING_POLICY.GENRE_ACTIVE_DAYS > 0
          ? `weekly genre + active ${INDEXING_POLICY.GENRE_ACTIVE_DAYS}d`
          : "weekly genre only") +
        `) → ${file}`,
    );
  }

  return entries;
}

async function collectWeeklyRankingEntries() {
  let data;
  try {
    data = await fetchAllRows(
      () =>
        supabase
          .from("dmm_weekly_ranking_pages")
          .select("floor, year, week, created_at")
          .order("year", { ascending: false })
          .order("week", { ascending: false }),
      { label: "weekly ranking pages" },
    );
  } catch (error) {
    console.error("Weekly ranking sitemap error:", error);
    return [];
  }

  const entries = [];
  for (const row of data ?? []) {
    if (
      !isWeeklyRankingFloorEnabled(
        row.floor,
        enabledFiletypes,
        WEEKLY_RANKING_EXCLUDED_FLOORS,
      )
    ) {
      continue;
    }
    const date = `${row.year}-w${String(row.week).padStart(2, "0")}`;
    const urlPath = isGenreAxisSite
      ? `/ranking/genre/weekly/${date}`
      : `/ranking/${row.floor}/weekly/${date}`;
    const keep =
      keptIndexedPaths.has(normalizePathname(urlPath)) ||
      keptIndexedPaths.has(
        normalizePathname(`/ranking/${row.floor}/weekly/${date}`),
      );
    const recent = isWithinLookbackWeeks(
      row.year,
      row.week,
      INDEXING_POLICY.ARCHIVE_INDEX_WEEKS,
    );
    if (!keep && !recent) continue;
    entries.push(
      toEntry({
        file: "sitemap-weekly-ranking.xml",
        urlPath,
        lastmod: toJstIso(row.created_at || new Date().toISOString()),
        meta: sitemapMetaForPath(urlPath),
        score: 100,
        forceKeep: true,
      }),
    );
  }
  return entries;
}

/**
 * DB 未接続時: 既存の週間ランキング sitemap から無効フロア URL を落とす。
 */
function filterExistingWeeklyRankingSitemap() {
  const filename = "sitemap-weekly-ranking.xml";
  const filepath = path.join(outputDir, filename);
  if (!fs.existsSync(filepath)) return null;

  const xml = fs.readFileSync(filepath, "utf8");
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
  const kept = blocks.filter((block) => {
    const loc = block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i)?.[1] ?? "";
    let pathname = "";
    try {
      pathname = new URL(loc).pathname;
    } catch {
      return false;
    }
    const m = pathname.match(/^\/ranking\/([^/]+)\/weekly(?:\/|$)/);
    if (!m) return false;
    if (m[1] === "genre") return isGenreAxisSite;
    return isWeeklyRankingFloorEnabled(
      m[1],
      enabledFiletypes,
      WEEKLY_RANKING_EXCLUDED_FLOORS,
    );
  });

  if (!kept.length) {
    fs.unlinkSync(filepath);
    console.log(`Removed empty ${filename} after floor filter`);
    return null;
  }
  writeUrlset(filename, kept.map((b) => `\n  ${b.trim()}`));
  return filename;
}

/**
 * DB 未接続時: static / new / 特化ジャンルハブを SITE_ID スコープで書く。
 * 作品・女優・ジャンル詳細は本番ビルド（DB あり）で埋める。
 */
function writeOfflineScopedSitemaps() {
  const offlineEntries = [
    ...collectStaticEntries(),
    ...collectNewEntry(),
  ];

  if (showGenreIndex && hasRestrictedGenreScope(siteGenreScope)) {
    const lastmod = new Date().toISOString().split("T")[0];
    const file = genreSitemapFilename({
      siteId,
      filetype: "videoa",
      scope: siteGenreScope,
    });
    for (const ft of enabledFiletypes) {
      if (ft === "actress") continue;
      for (const suffix of ["", "/weekly"]) {
        const urlPath = `/${ft}/genre${suffix}`;
        offlineEntries.push(
          toEntry({
            file,
            urlPath,
            lastmod,
            meta: sitemapMetaForPath(urlPath),
            score: 0,
            forceKeep: true,
          }),
        );
      }
    }
  }

  const written = writeSelectedSitemaps(offlineEntries);
  const weekly = filterExistingWeeklyRankingSitemap();
  if (weekly) written.push(weekly);
  return written;
}

/**
 * DB 未接続時に残してよい sitemap ファイル名。
 * 無効フロア／旧ジャンル分割（sitemap-genre-videoa.xml 等）は含めない。
 */
function expectedSitemapFilesWithoutDb() {
  const keep = [
    "sitemap.xml",
    "sitemap-static.xml",
    "sitemap-new.xml",
    "sitemap-weekly-ranking.xml",
  ];
  for (const ft of enabledFiletypes) {
    if (ft === "actress") {
      keep.push("sitemap-actress.xml");
      continue;
    }
    keep.push(`sitemap-${ft}.xml`);
    keep.push(
      genreSitemapFilename({
        siteId,
        filetype: ft,
        scope: siteGenreScope,
      }),
    );
  }
  return keep;
}

/** 今回書かなかった sitemap*.xml（他フロア／旧ジャンル分割）を削除 */
function removeStaleSitemapFiles(writtenFiles) {
  const keep = new Set(writtenFiles);
  keep.add("sitemap.xml");
  let existing = [];
  try {
    existing = fs.readdirSync(outputDir);
  } catch {
    return;
  }
  const stale = listStaleSitemapFiles(existing, keep);
  for (const name of stale) {
    try {
      fs.unlinkSync(path.join(outputDir, name));
      console.log(`Removed stale ${name}`);
    } catch (error) {
      console.warn(`Failed to remove ${name}:`, error.message);
    }
  }
}

function collectStaticEntries() {
  const lastmod = new Date().toISOString().split("T")[0];
  return staticPathList.map((urlPath) =>
    toEntry({
      file: "sitemap-static.xml",
      urlPath,
      lastmod,
      meta: sitemapMetaForPath(urlPath),
      score: 0,
      forceKeep: true,
    }),
  );
}

function collectNewEntry() {
  return [
    toEntry({
      file: "sitemap-new.xml",
      urlPath: "/new",
      lastmod: new Date().toISOString(),
      meta: sitemapMetaForPath("/new"),
      score: 0,
    }),
  ];
}

function writeSelectedSitemaps(entries) {
  const byFile = new Map();
  for (const entry of entries) {
    const loc = entry.path === "/" ? siteUrl : `${siteUrl}${entry.path}`;
    const xml = generateUrl(loc, entry.lastmod, entry.meta);
    const list = byFile.get(entry.file) ?? [];
    list.push(xml);
    byFile.set(entry.file, list);
  }

  const files = [];
  for (const [filename, xmlUrls] of byFile) {
    const written = writeUrlset(filename, xmlUrls);
    if (written) files.push(written);
  }
  return files;
}

// =======================
// sitemap index
// =======================
function generateSitemapIndex(files) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${files
  .map(
    (file) => `
  <sitemap>
    <loc>${siteUrl}/${file}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  fs.writeFileSync(path.join(outputDir, "sitemap.xml"), xml);
  console.log("Generated sitemap.xml");
}

// =======================
// main
// =======================
async function main() {
  console.log(
    `Generating sitemaps for site=${siteId} floors=[${[...enabledFiletypes].join(",")}] genres=[${defaultGenreNames.join(",")}]`,
  );

  if (!supabase) {
    console.warn(
      "[generate:content] NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が無いため、DB 不要分のみ出力します",
    );
    const written = writeOfflineScopedSitemaps();
    const keep = [
      ...expectedSitemapFilesWithoutDb(),
      ...written,
    ];
    removeStaleSitemapFiles(keep);
    const remaining = [...new Set(keep)].filter(
      (name) =>
        name !== "sitemap.xml" && fs.existsSync(path.join(outputDir, name)),
    );
    generateSitemapIndex(remaining);
    return;
  }

  await resolveSiteGenreScopeFromDb();

  const weeklyRankingIds = await fetchWeeklyRankingContentIds(supabase);
  const actressWorkCounts = await fetchActressWorkCounts(supabase, {
    genreNames: defaultGenreNames,
  });
  const weeklyGenreIds = await fetchWeeklyGenreIds(supabase);
  console.log(`Weekly ranking content IDs: ${weeklyRankingIds.size}`);
  console.log(`Actress IDs with works: ${actressWorkCounts.size}`);
  console.log(`Weekly genre IDs: ${weeklyGenreIds.size}`);
  console.log(`Kept indexed paths: ${keptIndexedPaths.size}`);

  const collected = [];
  for (const category of categories) {
    collected.push(
      ...(await collectCategoryEntries(
        category,
        category.filetype,
        weeklyRankingIds,
        actressWorkCounts
      )),
    );
  }
  collected.push(...(await collectGenreEntries(weeklyGenreIds)));
  collected.push(...(await collectWeeklyRankingEntries()));
  collected.push(...collectNewEntry());
  collected.push(...collectStaticEntries());

  const selected = selectIndexableEntries(
    collected,
    keptIndexedPaths,
    INDEXING_POLICY.MAX_DISCOVERY_URLS,
  );
  const discoveryCount = selected.filter((entry) => !entry.keep).length;
  const keptCount = selected.length - discoveryCount;
  console.log(
    `Index selection: kept ${keptCount}, discovery ${discoveryCount}/${INDEXING_POLICY.MAX_DISCOVERY_URLS}`,
  );

  writeIndexablePaths(selected);
  const allFiles = writeSelectedSitemaps(selected);
  generateSitemapIndex(allFiles);
  removeStaleSitemapFiles(allFiles);

  const totalUrls = allFiles.reduce((sum, file) => {
    const xml = fs.readFileSync(path.join(outputDir, file), "utf8");
    return sum + (xml.match(/<url>/g) || []).length;
  }, 0);
  console.log(`Sitemap URL total: ${totalUrls}`);
}

main().catch(console.error);
