import type { Metadata } from "next";
import { GenreWeeklyArchivePage } from "@/components/genre/GenreWeeklyPages";
import { buildGenreWeeklyArchiveMetadata } from "@/lib/seo/genreWeeklyMetadata";

type Props = {
  params: Promise<{ date: string }>;
};

export const revalidate = 86400;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  return buildGenreWeeklyArchiveMetadata("digital_videoc", date);
}

export default async function Page({ params }: Props) {
  const { date } = await params;
  return <GenreWeeklyArchivePage gridType="digital_videoc" date={date} />;
}
