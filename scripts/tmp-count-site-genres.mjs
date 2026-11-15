/**
 * sites/*.json の defaultGenreNames について、
 * vw_posted_dmm_items の件数（service/floor + overlaps）を集計する。
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

config();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);
const sitesDir = path.join(process.cwd(), "sites");

async function countItems(service, floor, genres) {
  let q = supabase
    .from("vw_posted_dmm_items")
    .select("content_id", { count: "exact", head: true })
    .eq("service", service)
    .eq("floor", floor);
  if (genres?.length) {
    q = q.overlaps("genres", genres);
  }
  const { count, error } = await q;
  if (error) throw new Error(`${service}/${floor} [${genres}] ${error.message}`);
  return count ?? 0;
}

async function genreExistsOnFloor(service, floor, genreName) {
  const { data, error } = await supabase
    .from("vw_posted_dmm_genres")
    .select("genre")
    .eq("service", service)
    .eq("floor", floor)
    .eq("genre", genreName)
    .limit(1);
  if (error) {
    // view が genre 列のみの可能性 — fallback: sample items
    return null;
  }
  return (data?.length ?? 0) > 0;
}

const files = readdirSync(sitesDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

const rows = [];

for (const file of files) {
  const site = JSON.parse(readFileSync(path.join(sitesDir, file), "utf8"));
  const { service, floor } = site.dmm;
  const genres = site.filters?.defaultGenreNames ?? [];
  const total = await countItems(service, floor, genres);
  const perGenre = [];
  for (const g of genres) {
    const c = await countItems(service, floor, [g]);
    perGenre.push({ genre: g, count: c });
  }
  rows.push({
    id: site.id,
    floor,
    genres: genres.join(" / "),
    total,
    perGenre,
  });
  process.stdout.write(".");
}

console.log("\n");
console.log(
  ["SITE_ID", "floor", "defaultGenreNames", "count", "breakdown"].join("\t"),
);
for (const r of rows) {
  const breakdown = r.perGenre
    .map((g) => `${g.genre}:${g.count}`)
    .join(", ");
  console.log(
    [r.id, r.floor, r.genres, String(r.total), breakdown].join("\t"),
  );
}

const zero = rows.filter((r) => r.total === 0);
if (zero.length) {
  console.log("\n## 件数 0（ジャンル名不一致の可能性）");
  for (const r of zero) {
    console.log(`- ${r.id}: ${r.genres}`);
  }
}
