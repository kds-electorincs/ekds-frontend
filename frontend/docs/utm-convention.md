# UTM & Attribution Convention

## 1. Naming Rules
- **Always lowercase** (`a-z`, `0-9`, `-` or `_`). Never use spaces or mixed case.
- **No PII**: Never put names, emails, or customer IDs in any `utm_*` parameter.
- **Standard Parameters**:
  - `utm_source`: Platform or referrer (e.g., `google`, `linkedin`, `whatsapp`, `newsletter`, `indiamart`).
  - `utm_medium`: Marketing channel (e.g., `cpc`, `organic_social`, `email`, `referral`, `qr`).
  - `utm_campaign`: Specific initiative or product push (e.g., `q4_bom_quotes`, `smd_capacitors_2026`).
  - `utm_content`: Ad creative or CTA variant (e.g., `hero_banner_a`, `footer_cta`).
  - `utm_term`: Paid search keyword (e.g., `bulk_mlcc_supplier`).

## 2. Persistence & Attribution Flow
Implemented in `src/lib/utm.js`:
1. On every route load, `captureUtmParams()` reads `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, and `gclid` (stored as a boolean `has_gclid` flag, never raw PII) from `window.location.search`.
2. **First-touch** is persisted in `localStorage` (`kds_utm_first`) and a first-party cookie (`kds_utm_first`, `SameSite=Lax`, 90 days) only if analytics consent is granted (or `sessionStorage` for current session only when denied).
3. **Last-touch** is updated in `sessionStorage` (`kds_utm_last`) so UTMs survive client-side redirects (e.g. `/login?redirect=...` or `/products` → `/contact`).
4. When a lead form submits (`generate_lead`), `getAttributionParams()` attaches `utm_source`, `utm_medium`, `utm_campaign`, `first_utm_source`, and `first_utm_campaign` to the GA4 event and optionally to non-PII form metadata.
