import AccessLikesRankingView from "@/components/ranking/AccessLikesRankingView";
import {
  ACCESS_LIKES_DEFAULT_DAYS,
  ACCESS_LIKES_DEFAULT_LIMIT,
  fetchGlobalAccessLikesRanking,
} from "@/lib/ranking/accessLikesRanking";

export async function generateMetadata() {
  const days = ACCESS_LIKES_DEFAULT_DAYS;
  const title = `DMM いいね数 人気ランキング｜${days}日間`;
  const description =
    `DMM作品のいいね数ランキング（${days}日間）を掲載。` +
    "ユーザー支持の高いタイトルをジャンル横断で比較でき、評価の集まる話題作や継続的に人気の作品を効率よくチェックできます。";

  return { title, description, openGraph: { title, description } };
}

export default async function GlobalLikesRankingPage() {
  const items = await fetchGlobalAccessLikesRanking(
    "likes",
    ACCESS_LIKES_DEFAULT_DAYS,
    ACCESS_LIKES_DEFAULT_LIMIT,
  );

  return (
    <AccessLikesRankingView
      kind="likes"
      items={items}
      title={`DMM いいね数 人気ランキング（${ACCESS_LIKES_DEFAULT_DAYS}日間）`}
      genreHeading="ジャンル別 いいね ランキング"
    />
  );
}
