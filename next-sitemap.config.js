
/** @type {import('next-sitemap').IConfig} */
// next-sitemap.config.js
const fs = require('fs');
const path = require('path');

const siteId =
  process.env.NEXT_PUBLIC_SITE_ID?.trim() ||
  process.env.SITE_ID?.trim() ||
  'kyonyu-av';

let siteConfig = { features: { floors: ['digital_videoa'] } };
try {
  siteConfig = JSON.parse(
    fs.readFileSync(path.resolve(`./sites/${siteId}.json`), 'utf-8'),
  );
} catch {
  // fall back to videoa-only
}

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  'https://www.fanzaportal.com';

const contentData = JSON.parse(fs.readFileSync('./contentIds.json', 'utf-8'));

const floorToContentKey = {
  digital_videoa: 'videoa',
  digital_videoc: 'videoc',
  ebook_comic: 'comic',
  ebook_photo: 'photo',
  doujin_digital_doujin: 'digital_doujin',
};

module.exports = {
  siteUrl,
  generateRobotsTxt: false,
  outDir: './public',
  additionalPaths: async () => {
    const enabled = new Set(
      (siteConfig.features?.floors ?? []).map(
        (k) => floorToContentKey[k] ?? k,
      ),
    );

    const paths = [];
    if (enabled.has('videoa') && Array.isArray(contentData.videoa)) {
      paths.push(...contentData.videoa.map((id) => ({ loc: `/videoa/${id}` })));
    }
    if (enabled.has('videoc') && Array.isArray(contentData.videoc)) {
      paths.push(...contentData.videoc.map((id) => ({ loc: `/videoc/${id}` })));
    }
    if (enabled.has('comic') && Array.isArray(contentData.comic)) {
      paths.push(...contentData.comic.map((id) => ({ loc: `/comic/${id}` })));
    }
    if (enabled.has('digital_doujin') && Array.isArray(contentData.digital_doujin)) {
      paths.push(
        ...contentData.digital_doujin.map((id) => ({
          loc: `/digital_doujin/${id}`,
        })),
      );
    }

    return paths;
  },

  robotsTxtOptions: {
    policies: [
      { userAgent: "*", allow: "/" },
      { userAgent: "*", disallow: ["/api/*", "/admin/*"] },
    ],
  },
};
