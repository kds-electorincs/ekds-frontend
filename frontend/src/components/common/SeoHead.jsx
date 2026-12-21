import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BRAND_INFO, ROUTE_SEO, SITE_URL } from '../../config/seoConfig';
import {
  buildBreadcrumbNode,
  buildGraph,
  buildLocalBusinessNode,
  buildOrganizationNode,
  buildWebSiteNode,
} from '../../lib/schema';

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

const SeoHead = ({
  title,
  description,
  canonicalPath,
  indexable,
  ogType = 'website',
  ogImage = BRAND_INFO.ogImage,
  breadcrumbs,
  extraSchemas = [],
}) => {
  const location = useLocation();
  const routeMeta = ROUTE_SEO[location.pathname];

  const resolvedTitle = title || routeMeta?.title || `${BRAND_INFO.name}`;
  const resolvedDesc = description || routeMeta?.description || BRAND_INFO.description;
  const resolvedIndexable =
    indexable !== undefined
      ? indexable
      : routeMeta?.indexable ??
        (!location.pathname.startsWith('/admin') && !location.pathname.startsWith('/user'));

  const cleanPath = canonicalPath || (location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, ''));
  const canonicalUrl = cleanPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`;

  useEffect(() => {
    document.title = resolvedTitle;
    upsertMeta('name', 'description', resolvedDesc);
    upsertMeta('name', 'robots', resolvedIndexable ? 'index, follow' : 'noindex, nofollow');
    upsertLink('canonical', canonicalUrl);

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', BRAND_INFO.name);
    upsertMeta('property', 'og:title', resolvedTitle);
    upsertMeta('property', 'og:description', resolvedDesc);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', resolvedTitle);
    upsertMeta('name', 'twitter:description', resolvedDesc);
    upsertMeta('name', 'twitter:image', ogImage);

    const nodes = [buildOrganizationNode(), buildWebSiteNode(), buildLocalBusinessNode()];
    if (breadcrumbs) {
      nodes.push(buildBreadcrumbNode(breadcrumbs, canonicalUrl));
    }
    if (Array.isArray(extraSchemas)) {
      nodes.push(...extraSchemas.filter(Boolean));
    }

    let script = document.head.querySelector('script[data-seo-jsonld="true"]');
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(buildGraph(nodes));
  }, [resolvedTitle, resolvedDesc, resolvedIndexable, canonicalUrl, ogType, ogImage, breadcrumbs, extraSchemas]);

  return null;
};

export default SeoHead;
