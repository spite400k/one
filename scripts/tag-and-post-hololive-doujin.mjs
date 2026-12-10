/**
 * ホロライブ同人サイト用: 手動投入した作品にサイト固定ジャンル「ホロライブ」を付与する。
 * （FANZA 同人に正式ジャンル「ホロライブ」が無いため。抽出は vw_posted_dmm_items の overlaps）
 *
 * Note: vw_posted_dmm_items は is_posted で絞らない（trn_dmm_items の投影 + discount）。
 *
 * Usage:
 *   node scripts/tag-and-post-hololive-doujin.mjs
 *   node scripts/tag-and-post-hololive-doujin.mjs --dry-run
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { readFileSync } from "node:fs";
import path from "node:path";

config();

const dryRun = process.argv.includes("--dry-run");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);
const manifestPath = path.join(
  process.cwd(),
  "data/hololive-doujin-content-ids.json",
);
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const genreTag = String(manifest.genreTag || "ホロライブ").trim();
const contentIds = [...new Set(manifest.contentIds || [])].filter(Boolean);

if (!genreTag || contentIds.length === 0) {
  console.error("Invalid manifest:", manifestPath);
  process.exit(1);
}

const BATCH = 50;
let updated = 0;
let skipped = 0;
let missing = 0;

for (let i = 0; i < contentIds.length; i += BATCH) {
  const chunk = contentIds.slice(i, i + BATCH);
  const { data, error } = await supabase
    .from("trn_dmm_items")
    .select("content_id, genres")
    .in("content_id", chunk)
    .eq("service", "doujin")
    .eq("floor", "digital_doujin");

  if (error) {
    console.error("select failed:", error.message);
    process.exit(1);
  }

  const found = new Map((data ?? []).map((row) => [row.content_id, row]));
  for (const id of chunk) {
    if (!found.has(id)) {
      missing += 1;
      console.warn(`missing: ${id}`);
    }
  }

  const nowIso = new Date().toISOString();
  for (const row of data ?? []) {
    const genres = Array.isArray(row.genres)
      ? row.genres.map(String).filter(Boolean)
      : [];
    if (genres.includes(genreTag)) {
      skipped += 1;
      continue;
    }

    const patch = {
      genres: [...genres, genreTag],
      updated_at: nowIso,
    };

    if (dryRun) {
      console.log(`[dry-run] ${row.content_id}: genres+=${genreTag}`);
      updated += 1;
      continue;
    }

    const { error: upErr } = await supabase
      .from("trn_dmm_items")
      .update(patch)
      .eq("content_id", row.content_id)
      .eq("service", "doujin")
      .eq("floor", "digital_doujin");

    if (upErr) {
      console.error(`update failed ${row.content_id}:`, upErr.message);
      process.exit(1);
    }
    updated += 1;
  }
}

const { count, error: countErr } = await supabase
  .from("vw_posted_dmm_items")
  .select("content_id", { count: "exact", head: true })
  .eq("service", "doujin")
  .eq("floor", "digital_doujin")
  .overlaps("genres", [genreTag, "VTuber"]);

if (countErr) {
  console.error("verify count failed:", countErr.message);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      dryRun,
      genreTag,
      contentIds: contentIds.length,
      updated,
      skipped,
      missing,
      overlapsCount: count ?? 0,
    },
    null,
    2,
  ),
);
