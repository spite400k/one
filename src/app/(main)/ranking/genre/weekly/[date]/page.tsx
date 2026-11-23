import { getSitePrimaryRankingFloor } from "@/lib/ranking/siteRankingScope";
import FloorWeeklyDatePage, {
  generateMetadata as floorGenerateMetadata,
} from "../../../[floor]/weekly/[date]/page";

export { revalidate } from "../../../[floor]/weekly/[date]/page";

type Props = {
  params: Promise<{ date: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { date } = await params;
  const floor = getSitePrimaryRankingFloor();
  return floorGenerateMetadata({
    params: Promise.resolve({ floor, date }),
  });
}

/** Genre-axis canonical weekly archive (`/ranking/genre/weekly/{date}`). */
export default async function GenreWeeklyDatePage({ params }: Props) {
  const { date } = await params;
  const floor = getSitePrimaryRankingFloor();
  return FloorWeeklyDatePage({
    params: Promise.resolve({ floor, date }),
  });
}
