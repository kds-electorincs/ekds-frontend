import { initConsentDefaults } from './consent';

let gtmInitialized = false;

function isLocalhost() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
}

export function isAnalyticsEnabled() {
  const gtmId = import.meta.env.VITE_GTM_ID;
  if (!gtmId || typeof gtmId !== 'string' || !gtmId.startsWith('GTM-')) {
    return false;
  }
  if (import.meta.env.VITE_ENABLE_ANALYTICS === 'true') {
    return true;
  }
  return import.meta.env.PROD && !isLocalhost();
}

/**
 * Initializes Consent Mode v2 defaults first, then loads GTM asynchronously
 * without blocking the main thread. Never fires from localhost unless explicitly enabled.
 */
export function initGtm() {
  try {
    if (gtmInitialized || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    // Always set Consent Mode v2 defaults before GTM or dataLayer usage
    initConsentDefaults();

    if (!isAnalyticsEnabled()) {
      return;
    }

    const gtmId = import.meta.env.VITE_GTM_ID.trim();
    const gtmAuth = import.meta.env.VITE_GTM_AUTH?.trim();
    const gtmPreview = import.meta.env.VITE_GTM_PREVIEW?.trim();

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'gtm.start': new Date().getTime(),
      event: 'gtm.js',
    });

    const envQuery = gtmAuth && gtmPreview
      ? `&gtm_auth=${encodeURIComponent(gtmAuth)}&gtm_preview=${encodeURIComponent(gtmPreview)}&gtm_cookies_win=x`
      : '';

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}${envQuery}`;
    document.head.appendChild(script);

    gtmInitialized = true;
  } catch {
    // Analytics failure must never break the application
  }
}
