# 0151 — The public website: a bilingual Astro site under the equality standard

**Status:** Accepted, 2026-08-30. **Owner decisions folded in:** the website initiative adopted this session (owner: "continue"); D1 (free early release), D4 (no Arabic slugs — Latin on both), D7 (Cloudflare Web Analytics, public site only), D10 (product-led About), D12 (brand-first launch) — all recorded 2026-08-30 in the launch folder's decision register.

## Context

Katib Studio needs a public marketing site (`katibstudio.com`), a NEW surface separate from the shipped app (`app.katibstudio.com`). The full plan lives in the launch folder (`~/Downloads/KATIB-STUDIO-360`), which is the plan and drafts, not build authority (ADR 0006 stands): its operative parts land here the house way — this ADR, the roadmap, the corpus, the parity gate as executable guard — in the same commit as the code.

The site's law is the **language-equality standard** (launch folder `02`): Arabic and English are equals, *structurally not decoratively*. English content ships first; the Arabic tree follows as its own authored release (D3/D11), slotting into a structure that was equality-ready from the first commit — **zero URL changes, zero new redirects, zero layout rework** when it lands. That readiness is the whole reason English lives at `/en/` and never at the bare root.

Two research passes grounded the build (persisted to the corpus, below): the page-structure/IA grounding (13 real comparable sites) and the About-page grounding (18 sites). The IA grounding corrected the plan's flat "six equal tabs" into a two-tier nav; the About grounding + D12 settled a product-led About.

## Decision

**A new workspace package, `apps/web/`** — Astro static, its own gate — alongside `apps/studio`. It builds here and flows to the `katib-studio` mirror the usual way; nothing in `apps/studio`, `packages/*` changes.

- **Stack:** Astro static output, i18n `locales: ['en','ar']`, `prefixDefaultLocale: true` + `redirectToDefaultLocale: false` so **no unprefixed content route is ever generated** and `/` is our own page. `defaultLocale: 'en'` names only the x-default target, never a bare-root language. `trailingSlash: 'always'`.
- **Routing:** `/` is the x-default **language chooser** (static fallback; in production the edge Worker 302s by `Accept-Language`). Every content page lives under `/en/…` (and `/ar/…` at the release). `hreflang` for each LIVE locale + `x-default → /` on every page; self-canonical per page.
- **The one launch-state flag** is `src/i18n/config.ts` `ARABIC_LIVE` (currently `false` → `LIVE_LOCALES = ['en']`). Flipping it to `true` is the ENTIRE structural change the Arabic release makes: hreflang gains its `ar` alternate, the language controls become links instead of the honest "coming" status. This is the readiness rule made mechanical.
- **The parity gate** (`scripts/parity-gate.mjs`, zero-deps, over built `dist/`) is the equality standard as CI (§6). Readiness mode now: no content page at the bare root; every content page carries lang/dir/canonical/hreflang(+x-default)/title/description/OG. Parity mode (flip with the Arabic release): additionally every route exists in both locales, or the build fails — "ships in both, or ships in neither."
- **Logical CSS only**, reusing the repo's own `tools/lint-logical-css.mjs` (the site's `lint` script), so `dir="rtl"` mirrors the whole site. Per-script tuning (Arabic a step larger, more leading) is equality, not divergence.
- **The gate for this package** (its own, per the handoff): `astro build` · `parity` · `lint` (logical-CSS) · `typecheck` (`astro check`). All green at adoption. The workspace-wide `pnpm -r typecheck` includes it.
- **Fonts inherited from the product**, self-hosted: Newsreader (editorial serif) + IBM Plex Sans Arabic (UI/chrome, covers Latin + Arabic), copied from `apps/studio/public/fonts` with their OFL license texts shipped. The Arabic *editorial* face is D6 (deferred, swappable). Each language tree preloads its own script's faces.

**The IA — a two-tier nav (from the page-structure grounding), not six equal tabs.** All six pages exist, but every comparable site puts About in the footer and a manifesto/spec page in the secondary tier:
- **Primary nav:** Product · Handoff · Help + the **Open Studio** CTA (Home = the logo). Standard sits at secondary weight.
- **Footer:** Product · Studio (About, Contact) · Help · Legal (Privacy, Terms, Licenses) + the language control.
- **Pricing and Download are deliberately absent** — correct for us: free early release (D1) means no price, and a zero-install web app means "Open Studio" replaces "Download" (Linear's "Open app" pattern). The grounding flagged the deviation; the owner's own decisions justify it.
- **About is product-led** (D10, following brand-first D12): the studio and its principles lead; the maker's name appears only as a plain fact, never a personal-brand story. Grounded on iA Writer / Panic / Zed / BBEdit.
- **Handoff is the one genuinely novel page** (no precedent in the comparable set): built from GitHub's *browsable-content + provenance* and StudioBinder's *live sample link*, not a screenshot. The real sanitized sample (D14) drops in later — harmless, freely changeable.

**Colour is deferred, on purpose.** The product palette is reopened (register row 65) and every direction tried was rejected; the taste layer forbids a Claude-picked colour. So the site ships a neutral, near-monochrome placeholder in one file (`src/styles/tokens.css`) — no chosen hue, the accent is ink — a one-file swap when the owner's palette pass lands.

**Content is scaffold copy** from the launch folder's copy deck (`05`), plain and held to the AI-writing catalog. The owner is the copywriter; this is so no page starts blank.

## Honest limits

- **Scaffold copy and placeholder screenshots** — the pages carry the grounded STRUCTURE with the copy deck's drafts and labelled shot-slots (real interfaces only; no mockups). The owner's copy pass and a real screenshot set are the next steps, not this unit.
- **English-first only.** The `/ar/` tree is not built; the machinery is ready (`ARABIC_LIVE` flip). Arabic chrome strings in `src/i18n/ui.ts` are first-pass MSA awaiting the owner's native verification (§A12) — flagged in the file.
- **Legal pages (Privacy, Terms) are labelled drafts** pending review against the real entity/jurisdiction before public launch.
- **Deploy config (the second Worker `katib-web`), OG-image pipeline, sitemap, and the edge language-gate Worker are later units** — this unit is the static site skeleton that builds green under the equality gate.
- **The parity gate checks structure, not prose quality**; the human halves the standard names (a native Arabic read, an RTL visual pass, screen-reader smoke in both languages) are the Arabic release's gate, not automatable here.

## Corpus

The two grounding passes are kept as corpus entries (research-once-keep-it): `docs/studio/research/website-marketing-site.md` (page structure/IA + about + shared chrome, 2026-08-30). The launch folder's `11-GROUNDING.md` (URL/slug/font/hreflang/Cloudflare findings) is referenced there and folds in as later web units land.
