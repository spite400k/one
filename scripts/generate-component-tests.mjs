import fs from "fs";
import path from "path";

const root = process.cwd();

const cases = [
  ["src/components/AccessLogger.tsx", "AccessLogger", "default", '<AccessLogger accessType="display" screenId="S" itemId="1" />'],
  ["src/components/AccessLoggerDeferred.tsx", "AccessLoggerDeferred", "default", '<AccessLoggerDeferred accessType="display" screenId="S" itemId="1" />'],
  ["src/components/ActressCard.tsx", "ActressCard", "default", '<ActressCard item={{ actress_id: 1, name: "A" }} type="actress" />'],
  ["src/components/ActressGrid.tsx", "ActressGrid", "default", '<ActressGrid items={[{ actress_id: 1, name: "A" }]} type="actress" />'],
  ["src/components/ActressRelatedWorksClient.tsx", "ActressRelatedWorksClient", "default", '<ActressRelatedWorksClient actorId="10" />'],
  ["src/components/DeferredClarityLoader.tsx", "DeferredClarityLoader", "default", '<DeferredClarityLoader projectId="abc123" />'],
  ["src/components/DeferredGtagLoader.tsx", "DeferredGtagLoader", "default", '<DeferredGtagLoader gaId="G-1" />'],
  ["src/components/DmmWidgetSection.tsx", "DmmWidgetSection", "default", "<DmmWidgetSection />"],
  ["src/components/GAProvider.tsx", "GAProvider", "default", "<GAProvider />"],
  ["src/components/HomeItemCarousels.tsx", "HomeItemCarousels", "default", '<HomeItemCarousels videoa={[]} videoc={[]} comic={[]} digital_doujin={[]} />'],
  ["src/components/InternationalPurchaseGuide.tsx", "InternationalPurchaseGuide", "default", "<InternationalPurchaseGuide />"],
  ["src/components/InternationalPurchasePanel.tsx", "InternationalPurchasePanel", "default", '<InternationalPurchasePanel title="t" />'],
  ["src/components/InternationalUserBanner.tsx", "InternationalUserBanner", "default", "<InternationalUserBanner />"],
  ["src/components/ItemCard.tsx", "ItemCard", "default", '<ItemCard item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} type={{ keyword: "digital_videoa", service: "digital", floor: "videoa", label: { ja: "ja", en: "en" }, href: "/videoa" }} />'],
  ["src/components/ItemDetail.tsx", "ItemDetail", "default", '<ItemDetail item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} initialLiked={false} initialCount={0} descriptionText="desc" />'],
  ["src/components/ItemDetailClient.tsx", "ItemDetailClient", "default", '<ItemDetailClient item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} initialLiked={false} initialCount={0} descriptionText="d" />'],
  ["src/components/ItemDetailRelatedCarousels.tsx", "ItemDetailRelatedCarousels", "default", '<ItemDetailRelatedCarousels item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa", actress: ["A"], genres: ["G"], maker: "M", label: "L", series: "S" }} />'],
  ["src/components/ItemDetailRelatedCarouselsLazy.tsx", "ItemDetailRelatedCarouselsLazy", "default", '<ItemDetailRelatedCarouselsLazy item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} />'],
  ["src/components/ItemGrid.tsx", "ItemGrid", "default", '<ItemGrid items={[{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }]} type="digital_videoa" />'],
  ["src/components/RankingItemCard.tsx", "RankingItemCard", "default", '<RankingItemCard item={{ content_id: "c1", rank: 1, title: "t", is_new: false, rank_diff: 0, final_score: 10, avg_rating: 4, review_count: 1 }} />'],
  ["src/components/RankingItemGrid.tsx", "RankingItemGrid", "default", '<RankingItemGrid items={[{ content_id: "c1", rank: 1, title: "t", is_new: false, rank_diff: 0, final_score: 10, avg_rating: 4, review_count: 1 }]} type="digital_videoa" />'],
  ["src/components/WorkCard.tsx", "WorkCard", "named", '<WorkCard contentId="c1" title="t" imageUrl="/x.jpg" price={1000} />'],
  ["src/components/itemCarousel.tsx", "ItemCarousel", "default", '<ItemCarousel title="tt" items={[]} type="digital_videoa" />'],
  ["src/components/campaigns/CampaignDiscountSection.tsx", "CampaignDiscountSection", "default", '<CampaignDiscountSection campaigns={{ ongoingDiscount: [], ongoingClosing: [] }} />'],
  ["src/components/campaigns/ManualCampaignCard.tsx", "ManualCampaignCard", "default", '<ManualCampaignCard campaign={{ id: "1", title: "c", feature_url: "https://example.com" }} />'],
  ["src/components/campaigns/ManualCampaignsSection.tsx", "ManualCampaignsSection", "default", '<ManualCampaignsSection campaigns={[{ id: "1", title: "c", feature_url: "https://example.com" }]} />'],
  ["src/components/button/FanzaButton.tsx", "FanzaButton", "default", '<FanzaButton url="https://example.com" title="t" contentId="c" />'],
  ["src/components/button/LikeIconButton.tsx", "LikeIconButton", "default", '<LikeIconButton contentId="c" initialLiked={false} initialCount={0} />'],
  ["src/components/button/TachiyomiModal.tsx", "TachiyomiButton", "default", '<TachiyomiButton url="https://example.com" title="t" contentId="c" />'],
  ["src/components/common/Breadcrumb.tsx", "Breadcrumb", "default", '<Breadcrumb items={[{ label: "Top", href: "/" }, { label: "Now" }]} />'],
  ["src/components/common/FilterSidebar.tsx", "FilterSidebar", "default", '<FilterSidebar genres={["g1"]} makers={["m1"]} series={["s1"]} selectedGenres={[]} selectedMakers={[]} selectedSeries={[]} setSelectedGenres={() => {}} setSelectedMakers={() => {}} setSelectedSeries={() => {}} />'],
  ["src/components/common/Footer.tsx", "Footer", "default", "<Footer />"],
  ["src/components/common/Header.tsx", "Header", "default", "<Header />"],
  ["src/components/common/Seo.tsx", "Seo", "default", '<Seo title="t" url="/u" description="d" />'],
  ["src/components/genre/_components/GenreGrid.tsx", "GenreGrid", "default", '<GenreGrid category="videoa" genres={[{ genre: { genre_id: 1, genres_name: "g", sort: 1, genre_ruby: null }, items: [{ content_id: "c", title: "t", image_small_url: "/x.jpg", image_large_url: "/x.jpg", release_date: "2020-01-01", genre_ids: [1] }] }]} />'],
  ["src/components/genre/_components/GenreHero.tsx", "GenreHero", "default", '<GenreHero categoryLabel="動画" />'],
  ["src/components/genre/_components/GenreJsonLd.tsx", "GenreJsonLd", "default", '<GenreJsonLd category="videoa" genres={[{ genre: { genre_id: 1, genres_name: "g", sort: 1, genre_ruby: null }, items: [] }]} />'],
  ["src/components/genre/detail/_components/GenreDetailHero.tsx", "GenreDetailHero", "default", '<GenreDetailHero categoryLabel="動画" genreName="巨乳" />'],
  ["src/components/genre/detail/_components/GenreItemGrid.tsx", "GenreItemGrid", "default", '<GenreItemGrid type="videoa" items={[{ content_id: "c", title: "t", image_small_url: "/x.jpg", image_large_url: "/x.jpg" }]} />'],
  ["src/components/genre/detail/_components/GenreJsonLd.tsx", "GenreDetailJsonLd", "default", '<GenreDetailJsonLd category="videoa" genre={{ service_code: "digital", floor_code: "videoa", genre_id: 1, sort: 1, genres_name: "g", genre_ruby: null }} />'],
  ["src/components/item-detail/AIScoreSection.tsx", "AIScoreSection", "default", '<AIScoreSection item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} aiReview={null} />'],
  ["src/components/item-detail/BottomCTA.tsx", "BottomCTA", "default", '<BottomCTA item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} onFreeSample={() => {}} />'],
  ["src/components/item-detail/CTASection.tsx", "CTASection", "default", '<CTASection item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} variant="middle" onFreeSample={() => {}} />'],
  ["src/components/item-detail/ItemDetailPage.tsx", "ItemDetailPage", "default", '<ItemDetailPage item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa", sample_images: [] }} initialLiked={false} initialCount={0} descriptionText="d" />'],
  ["src/components/item-detail/ItemInfo.tsx", "ItemInfo", "default", '<ItemInfo item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} descriptionText="d" initialLiked={false} initialCount={0} />'],
  ["src/components/item-detail/PurchaseStickyBox.tsx", "PurchaseStickyBox", "default", '<PurchaseStickyBox item={{ id: "1", content_id: "cid", title: "T", item_url: "u", affiliate_url: "a", image_large_url: "/x.jpg", image_small_url: "/y.jpg", created_at: "2020-01-01", service: "digital", floor: "videoa" }} aiReview={null} onFreeSample={() => {}} />'],
  ["src/components/ranking/WeeklyRankingDealButton.tsx", "WeeklyRankingDealButton", "default", '<WeeklyRankingDealButton url="https://example.com" title="t" contentId="c">go</WeeklyRankingDealButton>'],
  ["src/components/ranking/WeeklyRankingVisualSection.tsx", "WeeklyRankingVisualSection", "default", '<WeeklyRankingVisualSection gridType="digital_videoa" items={[{ content_id: "c1", rank: 1, title: "t", is_new: false, rank_diff: 0, final_score: 10, avg_rating: 4, review_count: 1 }]} />'],
  ["src/components/ui/AutoAspectImage.tsx", "AutoAspectImage", "default", '<AutoAspectImage src="/x.jpg" alt="a" />'],
  ["src/components/ui/badge.tsx", "Badge", "named", '<Badge>label</Badge>'],
  ["src/components/ui/rader.tsx", "ScoreRadar", "default", "<ScoreRadar />"],
  ["src/components/ui/scoreBadge.tsx", "ScoreBadge", "default", '<ScoreBadge status="new" />'],
  ["src/components/util/DeferredViewport.tsx", "DeferredViewport", "default", "<DeferredViewport><div>child</div></DeferredViewport>"],
  ["src/components/util/RelatedCarousel.tsx", "RelatedCarousel", "default", '<RelatedCarousel type="maker" value="maker" excludeId="x" floor="videoa" />'],
  ["src/components/util/SampleImages.tsx", "SampleImages", "default", '<SampleImages images={["/1.jpg", "/2.jpg"]} />'],
  ["src/components/util/SampleImagesViewer.tsx", "SampleImagesViewer", "default", '<SampleImagesViewer floor="videoa" product_id="pid" affiliateUrl="https://example.com" sample_images={["/1.jpg"]} />'],
  ["src/components/util/SampleImagesViewerLazy.tsx", "SampleImagesViewerLazy", "default", '<SampleImagesViewerLazy floor="videoa" product_id="pid" affiliateUrl="https://example.com" sample_images={["/1.jpg"]} />'],
  ["src/components/util/SampleMovieViewer.tsx", "SampleMovieViewer", "default", '<SampleMovieViewer bucket="b" floor="videoa" contentId="pid" />'],
  ["src/components/util/TwitterTimeline.tsx", "TwitterTimeline", "default", '<TwitterTimeline x_account="abc" />'],
];

for (const [sourcePath, componentName, kind, jsx] of cases) {
  const abs = path.join(root, sourcePath);
  if (!fs.existsSync(abs)) continue;
  const testPath = abs.replace(/\.(tsx|ts)$/, ".test.tsx");
  const relImport = "./" + path.basename(sourcePath).replace(/\.(tsx|ts)$/, "");
  const importLine =
    kind === "named"
      ? `import { ${componentName} } from "${relImport}";`
      : `import ${componentName} from "${relImport}";`;

  const content = `"use client";
import { describe, expect, it } from "vitest";
import { render, screen } from "@/test/render";
${importLine}

describe("${componentName}", () => {
  it("renders without crash", async () => {
    render(${jsx});
    expect(document.body).toBeInTheDocument();
  });
});
`;
  fs.writeFileSync(testPath, content, "utf8");
}

