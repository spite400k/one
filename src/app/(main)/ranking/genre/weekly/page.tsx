import { getSitePrimaryRankingFloor } from "@/lib/ranking/siteRankingScope";
import FloorWeeklyPage, {
  generateMetadata as floorGenerateMetadata,
} from "../../[floor]/weekly/page";

export { revalidate } from "../../[floor]/weekly/page";

export async function generateMetadata() {
  const floor = getSitePrimaryRankingFloor();
  return floorGenerateMetadata({ params: Promise.resolve({ floor }) });
}

/** Genre-axis canonical weekly hub (`/ranking/genre/weekly`). */
export default async function GenreWeeklyRankingPage() {
  const floor = getSitePrimaryRankingFloor();
  return FloorWeeklyPage({ params: Promise.resolve({ floor }) });
}
