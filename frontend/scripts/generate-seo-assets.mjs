import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND_INFO, CONTACT_FAQS, ROUTE_SEO, SITE_URL } from '../src/config/seoConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const TODAY = new Date().toISOString().slice(0, 10);

function generateRobotsTxt() {
  return `# KDS Electronics Ltd — Crawler & AI Search Policy
# Search & retrieval crawlers are allowed on public catalog/info routes.
# Non-public portals, cart/checkout, and internal search query URLs are disallowed.
# Training-only crawlers (GPTBot, Google-Extended, CCBot, Applebot-Extended) are
# currently allowed for maximum visibility; update below if you prefer to opt out.

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: *
Allow: /
Disallow: /admin/
Disallow: /user/
Disallow: /cart
Disallow: /checkout
Disallow: /login
Disallow: /register
Disallow: /verify-email
Disallow: /forgot-password
Disallow: /accept-invitation/
Disallow: /accept-invite
Disallow: /orders
Disallow: /*?search=
Disallow: /*&search=

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

function generateSitemapXml() {
  const indexableEntries = Object.entries(ROUTE_SEO).filter(([, meta]) => meta.indexable);
  const urls = indexableEntries
    .map(([route, meta]) => {
      const loc = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${meta.changefreq || 'weekly'}</changefreq>
    <priority>${meta.priority || '0.5'}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function generateLlmsTxt() {
  return `# ${BRAND_INFO.name}

> ${BRAND_INFO.description}

## Core Pages
- [Home](${SITE_URL}/): Overview of electronic component supply, BOM quoting, and ISO 9001:2015 traceable sourcing.
- [Product Catalog](${SITE_URL}/products): Searchable catalog of capacitors, microcontrollers, semiconductors, and industrial spares.
- [About Us](${SITE_URL}/about): Company background, quality assurance, and global supply chain capabilities.
- [Contact & BOM Quotes](${SITE_URL}/contact): Sales desk, Rajkot India headquarters, and bulk OEM quotation FAQs.
- [Privacy Policy](${SITE_URL}/privacy-policy): DPDP Act 2023 privacy notice and cookie consent terms.

## Contact
- Legal Name: ${BRAND_INFO.legalName}
- Location: ${BRAND_INFO.address.streetAddress}, ${BRAND_INFO.address.addressLocality}, ${BRAND_INFO.address.addressRegion} ${BRAND_INFO.address.postalCode}, ${BRAND_INFO.address.addressCountry}
- Email: ${BRAND_INFO.email}
- Phone: ${BRAND_INFO.phone}
`;
}

function generateLlmsFullTxt() {
  const faqText = CONTACT_FAQS.map((f) => `### ${f.q}\n${f.a}`).join('\n\n');
  return `${generateLlmsTxt()}
## Frequently Asked Questions
${faqText}
`;
}

function buildOrgGraph(route, meta) {
  const canonical = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: BRAND_INFO.name,
      legalName: BRAND_INFO.legalName,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: BRAND_INFO.logo,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BRAND_INFO.phone,
        email: BRAND_INFO.email,
        contactType: 'sales',
        areaServed: BRAND_INFO.areaServed,
        availableLanguage: ['en'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND_INFO.name,
      publisher: { '@id': `${SITE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${SITE_URL}/products?search={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: BRAND_INFO.name,
      url: SITE_URL,
      telephone: BRAND_INFO.phone,
      email: BRAND_INFO.email,
      address: {
        '@type': 'PostalAddress',
        ...BRAND_INFO.address,
      },
    },
  ];

  if (route !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: meta.h1 || meta.title, item: canonical },
      ],
    });
  }

  if (route === '/contact') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: CONTACT_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function getFallbackHtmlContent(route, meta) {
  const faqHtml =
    route === '/contact'
      ? `<section><h2>Frequently Asked Questions</h2>${CONTACT_FAQS.map((f) => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}</section>`
      : '';

  return `<noscript data-seo-prerender="true">
      <main style="max-width:960px;margin:0 auto;padding:24px;font-family:system-ui,sans-serif;color:#16243C;">
        <header>
          <a href="/">KDS Electronics Ltd</a> |
          <a href="/products">Catalog</a> |
          <a href="/about">About Us</a> |
          <a href="/contact">Contact</a>
        </header>
        <h1>${meta.h1 || meta.title}</h1>
        <p>${meta.description}</p>
        <p>${BRAND_INFO.description}</p>
        ${faqHtml}
        <footer>
          <p>${BRAND_INFO.legalName} — ${BRAND_INFO.address.streetAddress}, ${BRAND_INFO.address.addressLocality}, ${BRAND_INFO.address.addressRegion} ${BRAND_INFO.address.postalCode}</p>
          <p>Sales: ${BRAND_INFO.phone} | ${BRAND_INFO.email}</p>
        </footer>
      </main>
    </noscript>`;
}

function prerenderDistHtml() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.log('[seo] dist/index.html not found; skipping postbuild HTML prerender.');
    return;
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  for (const [route, meta] of Object.entries(ROUTE_SEO)) {
    const canonical = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
    const robots = meta.indexable ? 'index, follow' : 'noindex, nofollow';
    const headTags = `
    <title>${meta.title}</title>
    <meta name="description" content="${meta.description}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${BRAND_INFO.name}" />
    <meta property="og:title" content="${meta.title}" />
    <meta property="og:description" content="${meta.description}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${BRAND_INFO.ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${meta.title}" />
    <meta name="twitter:description" content="${meta.description}" />
    <meta name="twitter:image" content="${BRAND_INFO.ogImage}" />
    <script type="application/ld+json">${buildOrgGraph(route, meta)}</script>`;

    let routeHtml = baseHtml.replace(/<title>.*?<\/title>/i, headTags);
    routeHtml = routeHtml.replace('<div id="root"></div>', `<div id="root">${getFallbackHtmlContent(route, meta)}</div>`);

    if (route === '/') {
      fs.writeFileSync(indexHtmlPath, routeHtml, 'utf8');
    } else if (route === '/404') {
      fs.writeFileSync(path.join(DIST_DIR, '404.html'), routeHtml, 'utf8');
    } else {
      const targetDir = path.join(DIST_DIR, route.replace(/^\//, ''));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), routeHtml, 'utf8');
    }
  }
  console.log('[seo] Pre-rendered static SEO HTML snapshots in dist/');
}

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), generateRobotsTxt(), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), generateSitemapXml(), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), generateLlmsTxt(), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), generateLlmsFullTxt(), 'utf8');
console.log('[seo] Generated public/robots.txt, sitemap.xml, llms.txt, llms-full.txt');

if (process.argv.includes('--postbuild')) {
  prerenderDistHtml();
}
