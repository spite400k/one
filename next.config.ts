import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
    /** 初回の render-blocking CSS を抑える（実験的）https://nextjs.org/docs/app/api-reference/config/next-config-js/inlineCss */
    inlineCss: true,
  },
  // 静的アセットの再取得を抑え PSI「効率的なキャッシュ」対策（CDN 配下で有効）
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/img/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fanza-images-portal.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "fanza-images-portal.s3.ap-northeast-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "ebook-assets.dmm.co.jp",
      },
      {
        protocol: "https",
        hostname: "pics.dmm.co.jp",
      },
      {
        protocol: "https",
        hostname: "doujin-assets.dmm.co.jp",
      },
    ],
    unoptimized: true,
  },
  async redirects() {
    // ホスト正規化（apex→www）と bltl/av の遮断は middleware に一本化。
    // next.config の host redirect が先に走ると、1ホップ化と bltl robots.txt が効かない。
    return [
      {
        source: "/videos/:slug*",
        destination: "/videoc/:slug*",
        permanent: true,
      },
      {
        source: "/comics/:slug*",
        destination: "/comic/:slug*",
        permanent: true,
      },
      {
        source: "/doujins/:slug*",
        destination: "/digital_doujin/:slug*",
        permanent: true,
      },
      // /ebook/... → 現行パス（middleware と二重化。静的層・CDN向け）
      {
        source: "/ebook/photo/performers/:id",
        destination: "/actress/:id",
        permanent: true,
      },
      {
        source: "/ebook/comic",
        destination: "/comic",
        permanent: true,
      },
      {
        source: "/ebook/comic/:path*",
        destination: "/comic/:path*",
        permanent: true,
      },
      {
        source: "/ebook/photo",
        destination: "/photo",
        permanent: true,
      },
      {
        source: "/ebook/photo/:path*",
        destination: "/photo/:path*",
        permanent: true,
      },
      {
        source: "/ebook/novel",
        destination: "/comic",
        permanent: true,
      },
      {
        source: "/ebook/novel/:id",
        destination: "/content/:id",
        permanent: true,
      },
      {
        source: "/ebook/otherbooks",
        destination: "/comic",
        permanent: true,
      },
      {
        source: "/ebook/otherbooks/:id",
        destination: "/content/:id",
        permanent: true,
      },
      {
        source: "/novel/:id",
        destination: "/content/:id",
        permanent: true,
      },
      {
        source: "/otherbooks/:id",
        destination: "/content/:id",
        permanent: true,
      },
      {
        source: "/ranking/ebook/comic",
        destination: "/ranking/comic",
        permanent: true,
      },
      {
        source: "/ranking/ebook/comic/:path*",
        destination: "/ranking/comic/:path*",
        permanent: true,
      },
      {
        source: "/ranking/ebook/photo",
        destination: "/ranking/photo",
        permanent: true,
      },
      {
        source: "/ranking/ebook/photo/:path*",
        destination: "/ranking/photo/:path*",
        permanent: true,
      },
      {
        source: "/ranking/ebook/novel",
        destination: "/ranking/comic",
        permanent: true,
      },
      {
        source: "/ranking/ebook/novel/:path*",
        destination: "/ranking/comic/:path*",
        permanent: true,
      },
      {
        source: "/ranking/ebook/otherbooks",
        destination: "/ranking/comic",
        permanent: true,
      },
      {
        source: "/ranking/ebook/otherbooks/:path*",
        destination: "/ranking/comic/:path*",
        permanent: true,
      },
      {
        source: "/ranking/access-weekly",
        destination: "/ranking/access",
        permanent: true,
      },
      {
        source: "/ranking/likes-weekly",
        destination: "/ranking/likes",
        permanent: true,
      },
      {
        source: "/digital_doujin_tl/:path*",
        destination: "/digital_doujin/:path*",
        permanent: true,
      },
      {
        source: "/digital_doujin_bl/:path*",
        destination: "/digital_doujin/:path*",
        permanent: true,
      },
      {
        source: "/talent",
        destination: "/actress",
        permanent: true,
      },
      {
        source: "/talent/:path*",
        destination: "/actress",
        permanent: true,
      },
      {
        source: "/lod",
        destination: "/",
        permanent: true,
      },
      {
        source: "/lod/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/mono",
        destination: "/",
        permanent: true,
      },
      {
        source: "/mono/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/pcsoft",
        destination: "/",
        permanent: true,
      },
      {
        source: "/pcsoft/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/dmmtv_video",
        destination: "/",
        permanent: true,
      },
      {
        source: "/ranking/lod/:path*",
        destination: "/ranking",
        permanent: true,
      },
      {
        source: "/ranking/mono/:path*",
        destination: "/ranking",
        permanent: true,
      },
      {
        source: "/ranking/pcsoft/:path*",
        destination: "/ranking",
        permanent: true,
      },
      {
        source: "/ranking/dmmtv/:path*",
        destination: "/ranking",
        permanent: true,
      },
      {
        source: "/ranking/ebook",
        destination: "/ranking",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
