# GTM & GA4 Setup Guide — KDS Electronics

## 1. Create GTM & GA4 IDs (Required Manual Step)
1. In **Google Tag Manager** (`tagmanager.google.com`), create a **Web** container for `kdselectronics.com` → copy the `GTM-XXXXXXX` ID.
2. In **Google Analytics** (`analytics.google.com`), create a GA4 Property + Web Data Stream → copy the `G-XXXXXXXXXX` Measurement ID.
3. Set `VITE_GTM_ID=GTM-XXXXXXX` in your production `.env` (and optionally `VITE_GTM_AUTH` / `VITE_GTM_PREVIEW` for staging GTM Environments).
4. **Do NOT** paste any `gtag.js` snippet into `index.html`. GA4 loads exclusively through GTM.

---

## 2. GTM Container Configuration (or Import `docs/gtm-container-template.json`)

### Folder Structure
- `01 - Config` (Constants & GA4 Google Tag)
- `02 - Variables` (Data Layer Variables & Lookup Tables)
- `03 - Triggers` (Custom Event triggers)
- `04 - Tags - GA4` (Event tags)

### Naming Convention
`[Type] - [Platform] - [Detail]` (e.g., `Tag - GA4 - Event - generate_lead`, `Trigger - CE - page_view`, `DLV - form_id`).

### Variables
| Name | Type | Data Layer Variable Name |
|---|---|---|
| `Const - GA4 Measurement ID` | Constant | `G-XXXXXXXXXX` (replace after import) |
| `DLV - page_location` | Data Layer Variable (v2) | `page_location` |
| `DLV - page_path` | Data Layer Variable (v2) | `page_path` |
| `DLV - page_title` | Data Layer Variable (v2) | `page_title` |
| `DLV - search_term` | Data Layer Variable (v2) | `search_term` |
| `DLV - form_id` | Data Layer Variable (v2) | `form_id` |
| `DLV - form_name` | Data Layer Variable (v2) | `form_name` |
| `DLV - lead_type` | Data Layer Variable (v2) | `lead_type` |
| `DLV - cta_text` | Data Layer Variable (v2) | `cta_text` |
| `DLV - cta_location` | Data Layer Variable (v2) | `cta_location` |
| `DLV - percent_scrolled` | Data Layer Variable (v2) | `percent_scrolled` |
| `DLV - utm_source` | Data Layer Variable (v2) | `utm_source` |
| `DLV - utm_medium` | Data Layer Variable (v2) | `utm_medium` |
| `DLV - utm_campaign` | Data Layer Variable (v2) | `utm_campaign` |

### Tags & Triggers
1. **`Tag - GA4 - Config - Base`** (Google Tag):
   - Tag ID: `{{Const - GA4 Measurement ID}}`
   - Configuration Parameter: `send_page_view = false` (because `page_view` is fired explicitly by our React Router `AnalyticsTracker`!)
   - Trigger: `Initialization - All Pages`
2. **`Tag - GA4 - Event - page_view`**:
   - Event Name: `page_view`
   - Parameters: `page_location`, `page_path`, `page_title`
   - Trigger: `Trigger - CE - page_view` (`event` equals `page_view`)
3. **`Tag - GA4 - Event - Ecommerce`**:
   - Event Name: `{{Event}}`
   - More Settings → Ecommerce → **Send Ecommerce data** (`Data Layer`)
   - Trigger: `Trigger - CE - Ecommerce` (`event` matches RegEx `^(view_item|add_to_cart|remove_from_cart|view_cart|begin_checkout|purchase)$`)
4. **`Tag - GA4 - Event - generate_lead`**:
   - Event Name: `generate_lead`
   - Parameters: `form_id`, `form_name`, `lead_type`, `utm_source`, `utm_medium`, `utm_campaign`
   - Trigger: `Trigger - CE - generate_lead`
5. **`Tag - GA4 - Event - Engagement`**:
   - Event Name: `{{Event}}`
   - Trigger: `Trigger - CE - Engagement` (`event` matches RegEx `^(search|login|sign_up|cta_click|form_start|whatsapp_click|phone_click|email_click|outbound_click|file_download|scroll_depth|404_view|app_error)$`)

### GTM Publish Checklist
- [ ] Replace `G-XXXXXXXXXX` in `Const - GA4 Measurement ID`
- [ ] Enable **Consent Overview** in GTM Container Settings → verify all GA4 tags have built-in `analytics_storage` consent check
- [ ] Test in **GTM Preview** (`Tag Assistant`) with Consent Denied vs Accepted
- [ ] Add version name & notes (e.g., `v1.0 - Initial GA4 + Consent Mode v2`) and Publish

---

## 3. GA4 Property Configuration (Click-by-Click Checklist)
1. **Data Retention**: Admin → Data Settings → Data Retention → set Event data retention to **14 months**; enable *Reset user data on new activity*.
2. **Google Signals**: Admin → Data Settings → Data Collection → decide based on legal review (keep OFF if strict DPDP/GDPR minimization is preferred; Consent Mode v2 respects `ad_personalization` either way).
3. **Internal & Developer Traffic**: Admin → Data Streams → Web → Configure tag settings → Define internal traffic (add office/VPN IPs); Admin → Data Settings → Data Filters → activate **Internal Traffic** and **Developer Traffic** filters.
4. **Unwanted Referrals**: Data Stream → Configure tag settings → List unwanted referrals → add `checkout.razorpay.com` and `accounts.google.com` so payment/OAuth redirects don't start new sessions!
5. **Enhanced Measurement**: Data Stream → Enhanced Measurement → **DISABLE** *Page changes based on browser history events* (prevents duplicate SPA `page_view`s); keep Scrolls/Outbound/File Downloads OFF if using our GTM custom events to avoid duplicates.
6. **Key Events**: Admin → Events / Key Events → mark `purchase`, `generate_lead`, `sign_up`, `begin_checkout`, `whatsapp_click`, `phone_click` as Key Events.
7. **Custom Dimensions** (Admin → Custom definitions → Create custom dimension, Event scope):
   - `form_id`, `form_name`, `lead_type`, `cta_text`, `cta_location`, `search_location`, `percent_scrolled`, `first_utm_source`, `first_utm_campaign`.
8. **Cross-Domain Measurement**: If storefront and CDN/portal ever use separate root domains, add them under Data Stream → Configure your domains.
9. **Integrations**: Link **Google Search Console**, **Google Ads** (if running search ads), and **BigQuery** (optional free daily export).
