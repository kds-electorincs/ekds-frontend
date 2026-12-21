import { getStoredConsent } from './consent';

const FIRST_TOUCH_KEY = 'kds_utm_first';
const LAST_TOUCH_KEY = 'kds_utm_last';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

function setFirstPartyCookie(name, value, days = 90) {
  try {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}

export function captureUtmParams(search = '') {
  try {
    if (typeof window === 'undefined') return {};
    const params = new URLSearchParams(search || window.location.search);
    const captured = {};

    for (const key of UTM_KEYS) {
      const val = params.get(key);
      if (val && val.trim()) {
        captured[key] = val.trim().toLowerCase().slice(0, 120);
      }
    }

    if (params.get('gclid')) {
      captured.has_gclid = true;
    }

    if (Object.keys(captured).length === 0) {
      return {};
    }

    sessionStorage.setItem(LAST_TOUCH_KEY, JSON.stringify(captured));

    const consent = getStoredConsent();
    if (consent?.analytics && !localStorage.getItem(FIRST_TOUCH_KEY)) {
      const serialized = JSON.stringify(captured);
      localStorage.setItem(FIRST_TOUCH_KEY, serialized);
      setFirstPartyCookie(FIRST_TOUCH_KEY, serialized, 90);
    }

    return captured;
  } catch {
    return {};
  }
}

export function getAttributionParams() {
  try {
    const lastRaw = sessionStorage.getItem(LAST_TOUCH_KEY);
    const firstRaw = localStorage.getItem(FIRST_TOUCH_KEY);
    const last = lastRaw ? JSON.parse(lastRaw) : {};
    const first = firstRaw ? JSON.parse(firstRaw) : {};

    return {
      ...(last.utm_source ? { utm_source: last.utm_source } : {}),
      ...(last.utm_medium ? { utm_medium: last.utm_medium } : {}),
      ...(last.utm_campaign ? { utm_campaign: last.utm_campaign } : {}),
      ...(last.utm_content ? { utm_content: last.utm_content } : {}),
      ...(last.utm_term ? { utm_term: last.utm_term } : {}),
      ...(first.utm_source ? { first_utm_source: first.utm_source } : {}),
      ...(first.utm_campaign ? { first_utm_campaign: first.utm_campaign } : {}),
    };
  } catch {
    return {};
  }
}
