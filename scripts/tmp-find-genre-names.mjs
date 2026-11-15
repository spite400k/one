import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL.trim(),
  process.env.SUPABASE_SERVICE_ROLE_KEY.trim(),
);

const probes = [
  { floor: "videoa", service: "digital", needles: ["乳首"] },
  {
    floor: "videoc",
    service: "digital",
    needles: ["マッサージ", "メンズエステ", "エステ"],
  },
  {
    floor: "comic",
    service: "ebook",
    needles: ["調教", "NTR", "寝取", "催眠", "洗脳", "催"],
  },
];

for (const probe of probes) {
  console.log(`\n## ${probe.service}/${probe.floor}`);
  // distinct genres via items sample is hard; use genres view if available
  const { data, error } = await supabase
    .from("vw_posted_dmm_genres")
    .select("genre")
    .eq("service", probe.service)
    .eq("floor", probe.floor)
    .limit(5000);
  if (error) {
    console.log("genres view error:", error.message);
    continue;
  }
  const names = [...new Set((data ?? []).map((r) => r.genre).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "ja"),
  );
  console.log(`total distinct genres: ${names.length}`);
  for (const needle of probe.needles) {
    const hits = names.filter((n) => n.includes(needle));
    console.log(`contains "${needle}": ${hits.length ? hits.join(" | ") : "(none)"}`);
  }
}
