// src/app/layout.tsx
import GAProvider from "@/components/GAProvider";
import DeferredClarityLoader from "@/components/DeferredClarityLoader";
import DeferredGtagLoader from "@/components/DeferredGtagLoader";
import "./globals.css";
import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { getBrandOgImagePath } from "@/lib/brandImages";
import { getSiteConfig } from "@/lib/siteConfig";
import {
  getSiteAppearance,
  getSiteForeground,
  getSiteHoverSurface,
  getSiteMutedForeground,
  getSiteThemeStyle,
} from "@/lib/siteTheme";
import { getSiteUrl } from "@/lib/siteUrl";

const siteUrl = getSiteUrl();
const site = getSiteConfig();
const ogImagePath = getBrandOgImagePath(site);
const defaultTitle = `${site.brand.name}｜${site.filters.defaultGenreNames.join("・")}特化`;
/** デプロイ env があれば優先（プレビュー用など）。なければ sites/<id>.json の seo */
const googleSiteVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ||
  site.seo?.googleSiteVerification?.trim() ||
  undefined;
const bingSiteVerification =
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() ||
  site.seo?.bingSiteVerification?.trim() ||
  undefined;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s",
  },
  description: site.brand.description,
  applicationName: site.brand.name,
  icons: {
    icon: site.brand.faviconPath,
    apple: site.brand.iconPath,
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: site.brand.name,
    title: defaultTitle,
    description: site.brand.description,
    url: siteUrl,
    images: [
      {
        url: ogImagePath,
        width: 1200,
        height: 630,
        alt: site.brand.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.brand.description,
    images: [ogImagePath],
  },
  alternates: {
    languages: {
      "ja-JP": siteUrl,
    },
  },
  other: {
    "content-language": "ja",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;
  const themeStyle = getSiteThemeStyle(site);
  const appearance = getSiteAppearance(site);
  const fg = getSiteForeground(site);
  const muted = getSiteMutedForeground(site);
  const bg = site.theme.background;
  const surface = site.theme.surface;
  const primary = site.theme.primary;
  const primaryHover = site.theme.primaryHover;
  const accent = site.theme.accent;
  const hover = getSiteHoverSurface(site);

  return (
    <html
      lang="ja"
      className={appearance === "dark" ? "dark" : undefined}
      style={themeStyle}
      data-appearance={appearance}
    >
      <head>
        {/* appearance 連動の実色。ビルド CSS の var(--site-*) 解決に依存しない */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
html,body{background-color:${bg}!important;color:${fg}!important}
.text-site-fg{color:${fg}!important}
.text-site-muted{color:${muted}!important}
.text-site-accent{color:${accent}!important}
.bg-site-bg{background-color:${bg}!important}
.bg-site-surface,.elev-1{background-color:${surface}!important;color:${fg}!important}
.bg-site-primary{background-color:${primary}!important}
.bg-site-hover,.elev-2,.elev-3{background-color:${hover}!important}
.bg-site-bg\\/95{background-color:color-mix(in oklab,${bg} 95%,transparent)!important}
.bg-site-primary\\/15{background-color:color-mix(in oklab,${primary} 15%,transparent)!important}
.from-site-primary{--tw-gradient-from:${primary}!important;--tw-gradient-stops:var(--tw-gradient-via-stops,var(--tw-gradient-position),var(--tw-gradient-from) var(--tw-gradient-from-position),var(--tw-gradient-to) var(--tw-gradient-to-position))!important}
.to-site-primary-hover{--tw-gradient-to:${primaryHover}!important}
`,
          }}
        />
        <link
          rel="preconnect"
          href="https://ebook-assets.dmm.co.jp"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://ebook-assets.dmm.co.jp" />
        <link
          rel="preconnect"
          href="https://pics.dmm.co.jp"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://pics.dmm.co.jp" />
        {/* GA: インラインでキュー化。gtag/js は DeferredGtagLoader で操作・アイドル後に注入（強制リフローを初動から外す） */}
        {gaId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());
gtag('config',${JSON.stringify(gaId)},{send_page_view:false,page_path:typeof location!=='undefined'?location.pathname:''});
`,
            }}
          />
        )}

        {googleSiteVerification ? (
          <meta
            name="google-site-verification"
            content={googleSiteVerification}
          />
        ) : null}
        {bingSiteVerification ? (
          <meta name="msvalidate.01" content={bingSiteVerification} />
        ) : null}
        <link rel="icon" href={site.brand.faviconPath} type="image/png" />
        <link rel="apple-touch-icon" href={site.brand.iconPath} />
        <link rel="describedby" href={`${siteUrl}/llms.txt`} type="text/plain" />
        <meta name="apple-mobile-web-app-title" content={site.brand.shortName} />
      </head>
      <body
        className="min-h-screen bg-site-bg text-site-fg"
        style={{
          backgroundColor: "var(--site-bg)",
          color: "var(--site-fg)",
        }}
      >
        {children}
        {gaId ? <DeferredGtagLoader gaId={gaId} /> : null}
        {clarityId ? <DeferredClarityLoader projectId={clarityId} /> : null}
        <GAProvider />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
