import fs from 'node:fs';
import path from 'node:path';

const HIDDEN_SLUGS = new Set(['jagetheswaren', 'resume']);
const rawBase = (process.env.SITE_URL || 'https://jagetheswaren-desk-portfolio.vercel.app').replace(/\/+$/, '');
const generatedPath = path.resolve('src/data/projects.generated.json');
const outPath = path.resolve('public/sitemap.xml');

const items = JSON.parse(fs.readFileSync(generatedPath, 'utf8'));
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: `${rawBase}/`, lastmod: today, priority: '1.0' },
  { loc: `${rawBase}/work`, lastmod: today, priority: '0.9' },
  { loc: `${rawBase}/about`, lastmod: today, priority: '0.8' },
  { loc: `${rawBase}/contact`, lastmod: today, priority: '0.8' },
  ...items
    .filter((item) => item && item.slug && !HIDDEN_SLUGS.has(item.slug))
    .map((item) => ({
      loc: `${rawBase}/projects/${item.slug}`,
      lastmod: typeof item.pushedAt === 'string' ? item.pushedAt.slice(0, 10) : today,
      priority: '0.7',
    })),
];

const escapeXml = (s) =>
  String(s).replace(/[<>&'"]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[ch]);

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`,
  ),
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(outPath, xml, 'utf8');
console.log(`Generated ${outPath} with ${urls.length} URLs (base: ${rawBase}).`);
