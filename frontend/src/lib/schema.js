import { BRAND_INFO, SITE_URL } from '../config/seoConfig';

export function buildOrganizationNode() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: BRAND_INFO.name,
    legalName: BRAND_INFO.legalName,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: BRAND_INFO.logo,
    },
    ...(BRAND_INFO.sameAs.length > 0 ? { sameAs: BRAND_INFO.sameAs } : {}),
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: BRAND_INFO.phone,
      email: BRAND_INFO.email,
      contactType: 'sales',
      areaServed: BRAND_INFO.areaServed,
      availableLanguage: ['en'],
    },
  };
}

export function buildWebSiteNode() {
  return {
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
  };
}

export function buildLocalBusinessNode() {
  return {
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
  };
}

export function buildBreadcrumbNode(items, canonical) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${SITE_URL}${item.url}`,
    })),
  };
}

export function buildFaqNode(faqs, canonical) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    '@id': `${canonical}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

export function buildProductNode({
  name,
  description,
  sku,
  mpn,
  brand,
  image,
  canonical,
  price,
  currency = 'INR',
  inStock = true,
}) {
  return {
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name,
    description,
    ...(sku ? { sku } : {}),
    ...(mpn ? { mpn } : {}),
    ...(image ? { image: [image] } : {}),
    ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: currency,
      ...(price != null && Number(price) > 0 ? { price: String(price) } : {}),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@id': `${SITE_URL}/#organization` },
    },
  };
}

export function buildGraph(nodes = []) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean),
  };
}
