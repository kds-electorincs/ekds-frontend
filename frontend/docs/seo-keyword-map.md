# SEO Keyword Map — KDS Electronics Ltd

> **Note**: Search Volume and Keyword Difficulty columns are marked `needs data` until you supply exports from **Google Search Console (Queries + Pages)**, **Google Keyword Planner**, or **Ahrefs/Semrush**. No volumes are fabricated.

| Page | Primary Keyword | Secondary / Semantic Keywords | Search Intent | Funnel Stage | Volume | Difficulty | Status |
|---|---|---|---|---|---|---|---|
| `/` | electronic components distributor india | buy electronic parts online india, oem component supplier, industrial electronics spares | Commercial / Transactional | MOFU / BOFU | needs data | needs data | Optimize |
| `/products` | electronic components catalog | capacitors, microcontrollers, semiconductors, smd resistors, industrial spares price india | Transactional | BOFU | needs data | needs data | Optimize |
| `/product/:id` | `[mpn] [part name] price india` | `[mpn] datasheet`, `[mpn] stock`, `[manufacturer] [mpn] supplier` | Transactional | BOFU | needs data | needs data | Optimize (Dynamic) |
| `/contact` | bulk bom quote electronic components india | oem component quotation, sample kit request, electronic parts supplier rajkot gujarat | Transactional / Commercial | BOFU | needs data | needs data | Optimize |
| `/about` | kds electronics ltd | k&ds electronic limited rajkot, iso 9001 electronic distributor india | Navigational / Branded | TOFU / Trust | needs data | needs data | Optimize |
| `/guides/bom-procurement-india` | how to submit bom for bulk electronic components | bom costing checklist, moq vs tape and reel, gst invoice electronics india | Informational | TOFU / MOFU | needs data | needs data | Create |
| `/guides/anti-counterfeit-sourcing` | how to avoid counterfeit electronic components | factory lot traceability, iso 9001 component sourcing, genuine semiconductor verification | Informational | TOFU | needs data | needs data | Create |
| `/compare/india-component-distributors` | lcsc vs digikey india vs kds electronics | best electronic component supplier india, customs duty digikey india alternative | Commercial | MOFU | needs data | needs data | Create |
| `/locations/rajkot-gujarat` | electronic components supplier near me rajkot | industrial electronics spares gujarat, b2b component distributor rajkot | Local / Transactional | BOFU | needs data | needs data | Create |

## Cannibalization & Gap Notes vs Competitors (`lcsc.com`, `digikey.in`)
- **Gap 1 — Category Landing Pages**: `lcsc.com` and `digikey.in` have dedicated indexable category URLs (`/products/capacitors`, `/products/microcontrollers`) instead of query-param-only `/products?category=...`. **Action**: Introduce clean hyphenated category routes in a future sprint and canonicalize query-param filters.
- **Gap 2 — Engineering & Procurement Guides**: Competitors publish parametric selection guides, package-size charts, and BOM tools. Creating the 10–12 guides in `docs/content-roadmap.md` captures informational & AI answer-engine queries.
- **Cannibalization Risk**: `/privacy-policy` and `/privacy-notice` render the same component; ensure canonical on both points to `/privacy-policy` (handled by `SeoHead` `canonicalPath` if needed, or 301 redirect `/privacy-notice` → `/privacy-policy`).
