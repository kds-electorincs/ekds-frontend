# KDS Electronics — GA4 + GTM Analytics Specification

## 1. Architecture & Privacy Guardrails
- **Framework**: React 19 + Vite 8 SPA (`react-router-dom` v7).
- **Tag Loading**: GA4 loads **exclusively through Google Tag Manager** (`VITE_GTM_ID`). Direct `gtag.js` snippets are prohibited to prevent double counting.
- **Environment Gating**: GTM only loads when `VITE_GTM_ID` is configured and either `import.meta.env.PROD` is true (non-localhost) or `VITE_ENABLE_ANALYTICS=true` is explicitly set for GTM Preview/Debug testing. GTM Environments (`VITE_GTM_AUTH`, `VITE_GTM_PREVIEW`) are supported for staging/dev containers.
- **Consent Mode v2**: Defaults (`ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization` = `denied`, `wait_for_update: 500`) are initialized **before** GTM loads. Choice is persisted in `localStorage` (`kds_cookie_consent_v1`) and updated via `gtag('consent', 'update', ...)`.
- **No PII**: Never send email, phone number, full name, street address, GSTIN, or full IP in any `dataLayer` event parameter or URL.
- **SPA Pageview Strategy**: Virtual `page_view` events are pushed explicitly on `react-router-dom` route changes via `trackPageView()` in `src/lib/analytics.js`. **Disable** GA4 Enhanced Measurement *"Page changes based on browser history events"* in GA4 Admin to avoid duplicate `page_view` hits.

---

## 2. Event Tracking Plan

| Event Name | Trigger | Parameters | Type | Key Event? | Owner |
|---|---|---|---|---|---|
| `page_view` | Route change in `App.jsx` (`AnalyticsTracker`) | `page_location`, `page_path`, `page_title`, `page_referrer`, `utm_*` | GA4 Recommended | No | Frontend / Martech |
| `search` | Header search submit or ProductListing search | `search_term`, `search_location` | GA4 Recommended | No | Frontend |
| `view_item` | `ProductDetails` loads product | `currency`, `value`, `items` (`item_id`, `item_name`, `item_brand`, `item_category`, `price`) — `ecommerce` cleared first | GA4 Recommended | No | Frontend |
| `add_to_cart` | `CartContext.addToCart` succeeds | `currency`, `value`, `items` (`item_id`, `item_name`, `price`, `quantity`) — `ecommerce` cleared first | GA4 Recommended | No | Frontend |
| `remove_from_cart` | `CartContext.removeItem` succeeds | `currency`, `value`, `items` (`item_id`, `quantity`) — `ecommerce` cleared first | GA4 Recommended | No | Frontend |
| `view_cart` | Cart drawer opened or `/cart` visited | `currency`, `value`, `items` — `ecommerce` cleared first | GA4 Recommended | No | Frontend |
| `begin_checkout` | `/checkout` mounted with available items | `currency`, `value`, `items` — `ecommerce` cleared first | GA4 Recommended | Yes (Funnel) | Frontend |
| `purchase` | `OrderStatus` confirms `paymentStatus === 'PAID'` (deduplicated per `transaction_id`) | `transaction_id`, `currency`, `value`, `tax`, `shipping`, `items` — `ecommerce` cleared first | GA4 Recommended | **Yes** | Frontend |
| `login` | `Login` succeeds | `method` (`password` \| `google`) | GA4 Recommended | No | Frontend |
| `sign_up` | `Register` succeeds | `method` (`password` \| `google`), `marketing_consent` | GA4 Recommended | **Yes** | Frontend |
| `generate_lead` | Contact form, B2B Quotation, Newsletter, or Grievance form submitted | `form_id`, `form_name`, `lead_type`, `utm_source`, `utm_medium`, `utm_campaign`, `first_utm_source`, `first_utm_campaign` | GA4 Recommended | **Yes** | Frontend |
| `form_start` | First focus/input on tracked forms | `form_id`, `form_name` | Custom | No | Frontend |
| `cta_click` | Hero or key CTA clicked (`data-track="cta"`) | `cta_text`, `cta_location`, `destination` | Custom | No | Frontend |
| `whatsapp_click` | Floating WhatsApp button clicked | `link_url`, `location` | Custom | **Yes** | Frontend |
| `phone_click` | `tel:` link clicked | `location` (no phone number PII in event if personal; corporate line label only) | Custom | **Yes** | Frontend |
| `email_click` | `mailto:` link clicked | `location` (no email PII) | Custom | No | Frontend |
| `outbound_click` | External link clicked (`target="_blank"` / external host) | `link_url`, `link_domain`, `link_text` | Custom | No | Frontend |
| `file_download` | Datasheet PDF / file download clicked | `file_name`, `file_extension`, `link_url` | GA4 Recommended | No | Frontend |
| `scroll_depth` | User scrolls past 25%, 50%, 75%, 90% on a page | `percent_scrolled`, `page_path` | Custom | No | Frontend |
| `404_view` | Unmatched route or missing product/order record | `page_path`, `referrer` | Custom | No | Frontend |
| `app_error` | `ErrorBoundary` catches a runtime error | `error_message`, `page_path` (sanitized, no PII) | Custom | No | Frontend |
