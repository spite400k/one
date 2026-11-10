import AccessLikesRankingView from "@/components/ranking/AccessLikesRankingView";
import {
  ACCESS_LIKES_DEFAULT_DAYS,
  ACCESS_LIKES_DEFAULT_LIMIT,
  fetchGlobalAccessLikesRanking,
} from "@/lib/ranking/accessLikesRanking";

export async function generateMetadata() {
  const days = ACCESS_LIKES_DEFAULT_DAYS;
  const title = `DMM アクセス数 人気ランキング｜${days}日間`;
  const description =
    `DMM作品のアクセス数ランキング（${days}日間）を掲載。` +
    "動画(AV/素人)・コミック・同人誌をジャンル横断で比較でき、急上昇作品や今注目の人気タイトルをまとめて確認できます。";

  return { title, description, openGraph: { title, description } };
}

export default async function GlobalAccessRankingPage() {
  const items = await fetchGlobalAccessLikesRanking(
    "access",
    ACCESS_LIKES_DEFAULT_DAYS,
    ACCESS_LIKES_DEFAULT_LIMIT,
  );

  return (
    <AccessLikesRankingView
      kind="access"
      items={items}
      title={`アクセス数 人気ランキング（${ACCESS_LIKES_DEFAULT_DAYS}日間）`}
      genreHeading="ジャンル別アクセス ランキング"
    />
  );
}
