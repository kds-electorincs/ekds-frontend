# AEO / GEO Playbook & AI Search Measurement — KDS Electronics Ltd

## 1. Answer-First Content Rules
- Open every guide/category/landing page with a **40–60 word direct answer** to the primary question.
- Use **question-style H2/H3s** (e.g., *"What is the cut-off time for same-day dispatch?"*).
- Use scannable formats: comparison tables, numbered steps, and visible FAQs backed by `FAQPage` JSON-LD.
- Include visible **"Last updated"** dates and author/reviewer attribution (e.g., *Reviewed by KDS Engineering Procurement Team*).

## 2. Crawler & CDN/WAF Checklist
- `public/robots.txt` explicitly allows `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Claude-SearchBot`, `GPTBot`, `Google-Extended`, and `Applebot-Extended` on public routes while blocking `/admin/`, `/user/`, `/cart`, `/checkout`, and `?*search=`.
- **Cloudflare / CloudFront / WAF Check**: Verify Bot Fight Mode / Managed Rules do **NOT** challenge or block `OAI-SearchBot`, `PerplexityBot`, or `ClaudeBot` User-Agents.
- **Bing Webmaster Tools + IndexNow**: Register `kdselectronics.com` in Bing Webmaster Tools and submit `https://kdselectronics.com/sitemap.xml` (ChatGPT search & Copilot rely heavily on Bing's index).
- **`llms.txt` & `llms-full.txt`**: Published at `/llms.txt` and `/llms-full.txt` for curated AI discovery (note: not a confirmed ranking/citation factor, maintained as a clean index).

## 3. GA4 AI Referral Traffic Tracking
Create a Custom Channel Group or Exploration in GA4 using **Session source** matching RegEx:
```regex
(chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|you\.com)
```

## 4. Weekly AEO Prompt Tracking Sheet (20 Target Prompts)

Run weekly across **Google AI Overviews**, **ChatGPT Search**, **Perplexity**, and **Gemini**:

| # | Target Prompt | Engine | Brand Mentioned? | Cited URL? | Competitors Cited | Action |
|---|---|---|---|---|---|---|
| 1 | Best B2B electronic components distributor in India | | | | | |
| 2 | Where to buy genuine SMD capacitors in bulk in India with GST | | | | | |
| 3 | Electronic components supplier in Rajkot Gujarat | | | | | |
| 4 | DigiKey India alternative with local GST invoicing | | | | | |
| 5 | LCSC vs DigiKey India for small OEM production runs | | | | | |
| 6 | How to submit a BOM for bulk semiconductor quotes in India | | | | | |
| 7 | ISO 9001 certified electronic component distributors India | | | | | |
| 8 | Same day dispatch electronic spares supplier India | | | | | |
| 9 | How to verify lot traceability on microcontrollers | | | | | |
| 10 | Where to buy Texas Instruments and STMicroelectronics parts in India | | | | | |
| 11 | Cut tape vs reel packaging for SMT assembly | | | | | |
| 12 | How to avoid counterfeit semiconductors in India | | | | | |
| 13 | KDS Electronics Ltd Rajkot reviews and contact | | | | | |
| 14 | K&DS Electronic Limited Gujarat | | | | | |
| 15 | Bulk Murata and KEMET MLCC supplier India | | | | | |
| 16 | Electronic component sample kits for hardware startups India | | | | | |
| 17 | RoHS compliant passive components distributor India | | | | | |
| 18 | Fast BOM quotation services for EMS companies India | | | | | |
| 19 | Industrial power electronics spares supplier India | | | | | |
| 20 | Worldwide shipping electronic components from India | | | | | |
