import { buildGenreIndexPageTitle } from "@/lib/seo/genreListingMetadata";
import { formatGenreWeekLabel } from "@/lib/genre/weeklyGenreRanking";
import type { GenreTopWeek } from "@/types/mstGenreSort";

interface Props {
  categoryLabel: string;
  week?: GenreTopWeek | null;
  source?: "weekly_ranking" | "manual";
}

export default function GenreHero({ categoryLabel, week, source }: Props) {
  const h1 = buildGenreIndexPageTitle(categoryLabel);
  const isWeekly = source === "weekly_ranking" && week != null;

  const description = isWeekly
    ? `FANZA週間ランキング（${formatGenreWeekLabel(week.year, week.week)}）から算出した人気ジャンルTOP10を紹介します。`
    : `人気・定番ジャンルを中心に、${categoryLabel}のおすすめジャンルを紹介します。`;

  return (
    <section className="elev-1 mb-6 p-5">
      <h1 className="text-2xl font-bold text-neutral-100">{h1}</h1>
      <p className="mt-2 text-sm text-neutral-400">{description}</p>
      {isWeekly && (
        <p className="mt-1 text-xs text-neutral-500">
          更新: {formatGenreWeekLabel(week.year, week.week)} ·
          FANZA週間ランキングから算出
        </p>
      )}
    </section>
  );
}
