import { initConsentDefaults } from './consent';

let gtmInitialized = false;

export function isAnalyticsEnabled() {
  return typeof window !== 'undefined';
}

/**
 * Applies saved user Consent Mode v2 preferences on app boot.
 * GTM itself is loaded once via the official snippet in index.html
 * so there is no duplicate script injection during React renders.
 */
export function initGtm() {
  try {
    if (gtmInitialized || typeof window === 'undefined') {
      return;
    }
    initConsentDefaults();
    gtmInitialized = true;
  } catch {
    // Analytics failure must never break the application
  }
}
