import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL.trim(),
  process.env.SUPABASE_SERVICE_ROLE_KEY.trim(),
);

async function listGenres(service, floor) {
  const { data, error } = await supabase
    .from("vw_posted_dmm_genres")
    .select("genre")
    .eq("service", service)
    .eq("floor", floor)
    .limit(5000);
  if (error) throw error;
  return [...new Set((data ?? []).map((r) => r.genre).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "ja"),
  );
}

async function count(service, floor, genres) {
  const { count, error } = await supabase
    .from("vw_posted_dmm_items")
    .select("content_id", { count: "exact", head: true })
    .eq("service", service)
    .eq("floor", floor)
    .overlaps("genres", genres);
  if (error) throw error;
  return count ?? 0;
}

const videoa = await listGenres("digital", "videoa");
const videoc = await listGenres("digital", "videoc");
const comic = await listGenres("ebook", "comic");

const videoaNeedles = ["乳首", "乳", "責め"];
console.log("\n## videoa candidates");
for (const n of videoaNeedles) {
  console.log(
    n,
    videoa.filter((g) => g.includes(n)).slice(0, 30).join(" | ") || "(none)",
  );
}

console.log("\n## videoc: エステ/マッサージ系");
for (const g of videoc.filter(
  (x) => x.includes("エステ") || x.includes("マッサージ") || x.includes("リフレ"),
)) {
  console.log(`- ${g}: ${await count("digital", "videoc", [g])}`);
}

console.log("\n## comic: NTR/調教/催眠/触手/支配 周辺");
for (const n of ["寝取", "NTR", "調教", "催眠", "洗脳", "支配", "拘束", "SM", "触手", "催"]) {
  const hits = comic.filter((g) => g.includes(n));
  if (!hits.length) {
    console.log(`${n}: (none)`);
    continue;
  }
  for (const g of hits) {
    console.log(`- ${g}: ${await count("ebook", "comic", [g])}`);
  }
}

console.log("\n## proposed recount");
const proposed = [
  ["chikubi-av", "digital", "videoa", ["乳首責め"]],
  ["menseste-videoc", "digital", "videoc", ["エステ"]],
  ["massage-videoc", "digital", "videoc", ["マッサージ・リフレ"]],
  ["ntr-comic", "ebook", "comic", ["寝取り・寝取られ・NTR"]],
];
for (const [id, service, floor, genres] of proposed) {
  console.log(id, genres.join("|"), await count(service, floor, genres));
}
