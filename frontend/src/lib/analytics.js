import { captureUtmParams, getAttributionParams } from './utm';

const ECOMMERCE_EVENTS = new Set([
  'view_item_list',
  'select_item',
  'view_item',
  'add_to_cart',
  'remove_from_cart',
  'view_cart',
  'begin_checkout',
  'add_shipping_info',
  'add_payment_info',
  'purchase',
]);

const PII_KEYS = new Set([
  'email',
  'e-mail',
  'phone',
  'telephone',
  'mobile',
  'name',
  'fullname',
  'first_name',
  'last_name',
  'address',
  'street',
  'gstin',
  'password',
  'token',
  'ip',
]);

function sanitizeParams(params = {}) {
  const clean = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (PII_KEYS.has(key.toLowerCase())) continue;
    clean[key] = value;
  }
  return clean;
}

/**
 * Push a structured event to window.dataLayer.
 * Components must use this helper instead of touching dataLayer directly.
 */
export function track(eventName, params = {}) {
  try {
    if (typeof window === 'undefined' || !eventName) return;
    window.dataLayer = window.dataLayer || [];

    if (ECOMMERCE_EVENTS.has(eventName)) {
      // Clear previous ecommerce object per GA4 specification
      window.dataLayer.push({ ecommerce: null });
    }

    const sanitized = sanitizeParams(params);
    window.dataLayer.push({
      event: String(eventName).slice(0, 40),
      ...sanitized,
    });
  } catch {
    // Analytics failures must never break UI
  }
}

export function trackEcommerce(eventName, ecommerce) {
  track(eventName, { ecommerce });
}

export function trackPageView({ path, search, title } = {}) {
  try {
    if (typeof window === 'undefined') return;
    captureUtmParams(search);
    const attribution = getAttributionParams();
    const pagePath = `${path || window.location.pathname}${search ?? window.location.search}`;

    track('page_view', {
      page_location: window.location.origin + pagePath,
      page_path: pagePath,
      page_title: title || document.title,
      page_referrer: document.referrer || undefined,
      ...attribution,
    });
  } catch {
    // Ignore
  }
}

export function initGlobalTrackingListeners() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let firedDepths = new Set();
  let lastPath = window.location.pathname;

  const handleClick = (e) => {
    try {
      const target = e.target?.closest?.('a, button, [data-track]');
      if (!target) return;

      const trackType = target.getAttribute('data-track');
      if (trackType === 'cta') {
        track('cta_click', {
          cta_text: (target.getAttribute('data-track-label') || target.textContent || '').trim().slice(0, 80),
          cta_location: target.getAttribute('data-track-location') || 'page',
          destination: target.getAttribute('href') || target.getAttribute('to') || '',
        });
      }

      if (target.tagName !== 'A') return;
      const href = target.getAttribute('href') || '';
      if (!href) return;

      if (href.startsWith('tel:')) {
        track('phone_click', { location: target.getAttribute('data-track-location') || 'site' });
        return;
      }

      if (href.startsWith('mailto:')) {
        track('email_click', { location: target.getAttribute('data-track-location') || 'site' });
        return;
      }

      if (href.includes('wa.me/') || href.includes('whatsapp.com')) {
        track('whatsapp_click', {
          link_url: href.split('?')[0],
          location: target.getAttribute('data-track-location') || 'floating_widget',
        });
        return;
      }

      const fileMatch = href.match(/\/([^/?#]+\.(pdf|xlsx|xls|csv|zip|doc|docx))(\?|#|$)/i);
      if (fileMatch) {
        track('file_download', {
          file_name: fileMatch[1],
          file_extension: fileMatch[2].toLowerCase(),
          link_url: href,
        });
        return;
      }

      if (href.startsWith('http://') || href.startsWith('https://')) {
        const url = new URL(href);
        if (url.hostname !== window.location.hostname) {
          track('outbound_click', {
            link_url: url.origin + url.pathname,
            link_domain: url.hostname,
            link_text: (target.textContent || '').trim().slice(0, 80),
          });
        }
      }
    } catch {
      // Ignore
    }
  };

  const handleScroll = () => {
    try {
      if (window.location.pathname !== lastPath) {
        lastPath = window.location.pathname;
        firedDepths = new Set();
      }
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.round((window.scrollY / docHeight) * 100);
      for (const milestone of [25, 50, 75, 90]) {
        if (pct >= milestone && !firedDepths.has(milestone)) {
          firedDepths.add(milestone);
          track('scroll_depth', {
            percent_scrolled: milestone,
            page_path: window.location.pathname,
          });
        }
      }
    } catch {
      // Ignore
    }
  };

  document.addEventListener('click', handleClick, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    document.removeEventListener('click', handleClick);
    window.removeEventListener('scroll', handleScroll);
  };
}
