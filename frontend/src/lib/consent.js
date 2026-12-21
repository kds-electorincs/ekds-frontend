export const CONSENT_STORAGE_KEY = 'kds_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'kds:open-cookie-preferences';

const DEFAULT_CONSENT_STATE = {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

function ensureGtag() {
  if (typeof window === 'undefined') return null;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  return window.gtag;
}

export function getStoredConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.analytics === 'boolean' && typeof parsed?.marketing === 'boolean') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function toGoogleConsentState({ analytics, marketing }) {
  return {
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied',
  };
}

/**
 * Must run BEFORE GTM loads so Consent Mode v2 defaults are always set first.
 */
export function initConsentDefaults() {
  try {
    const gtag = ensureGtag();
    if (!gtag) return;

    const alreadyInitialized = Array.isArray(window.dataLayer) &&
      window.dataLayer.some((entry) => entry && entry[0] === 'consent' && entry[1] === 'default');

    if (!alreadyInitialized) {
      gtag('consent', 'default', {
        ...DEFAULT_CONSENT_STATE,
        wait_for_update: 500,
      });
    }

    const saved = getStoredConsent();
    if (saved) {
      gtag('consent', 'update', toGoogleConsentState(saved));
    }
  } catch {
    // Never break UI if storage or dataLayer is restricted
  }
}

export function saveAndApplyConsent({ analytics, marketing }) {
  try {
    const payload = {
      analytics: Boolean(analytics),
      marketing: Boolean(marketing),
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));

    const gtag = ensureGtag();
    if (gtag) {
      gtag('consent', 'update', toGoogleConsentState(payload));
      window.dataLayer.push({
        event: 'consent_update',
        analytics_consent: payload.analytics ? 'granted' : 'denied',
        marketing_consent: payload.marketing ? 'granted' : 'denied',
      });
    }
    return payload;
  } catch {
    return null;
  }
}

export function openCookiePreferences() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}
