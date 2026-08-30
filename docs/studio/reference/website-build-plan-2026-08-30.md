# Katib Studio public website — the full build plan

**Status:** For owner review BEFORE any code (owner directive 2026-08-30). This supersedes the
improvised `apps/web` skeleton (ADR 0151 + addendum), which is **discarded wholesale, not
patched**. On approval it lands the house way — an ADR revision, roadmap, corpus entries — in
the commits that build it.

**How this was grounded (no improvisation).** Every decision below traces to a real source:
the product's own records/code and a firsthand walk of the running studio; five product-ADR
clusters (a11y/perf, data-safety/deploy, bilingual, packaging/hand-off, marks/review); two
transcription passes over real comparable sites — writing/creative tools **and** the studio
software the studio's own UI was built from (Apple Final Cut/Logic/Motion, Adobe Premiere/
Photoshop) — measured live with `getComputedStyle`/DOM reads, dated 2026-08-30; a
professional-completeness pass (a senior FE/UX lens) against current standards (web.dev, W3C
WCAG 2.2, Google, Cloudflare, Astro, OGP). Source files (persisted in the repo): `reference/website-spec-system-2026-08-30.md`,
`reference/website-spec-pages-2026-08-30.md`, `reference/website-completeness-gaps-2026-08-30.md`,
`research/website-marketing-site.md`, `reference/website-implementation-grounding-2026-08-30.md`;
the About/association groundings are distilled into this plan (Part 1) and the launch folder's D10/D12.

**The acceptance test, per the owner:** provenance, not appearance. Every value, layout,
section, and string traces to a cited real source or the product's own tokens/records; if it
traces only to taste, it does not ship. "Looks fine" is not the test.

---

## Part 1 — The product, and the claim ledger (what the site may and may not say)

**Identity (Charter, ADR 0001, README `7ec8993`).** Katib Studio is a **general,
multi-format, bilingual (Arabic + English) writing studio**. The YouTube video is the
**first shipped project type**, shown as proof of the model, never the category. The site
**never** calls it a script app or a video app. What it deliberately is NOT: not an editor,
not an AI writer; craft/AI are pull-only and post-hoc; it ends at **hand-off** — pre-production
only.

**The real journey (verified in code + a firsthand walk of the running app).** Brief → one
continuous bilingual Script page (sections carry roles: Hook/Context/Payoff/CTA) → structure &
timing (two honest clocks, "~" on estimates) → production marks → review (comments, versions,
takes, cuts, held beats) → Packaging (platform limits as data) → Deliverables (shot list,
on-screen text, quote cards, captions, pronunciation, shorts, teaser…) → **Hand off** (one
folder, delivery language en/ar, honest pre-flight, "what's ready") → data safety.

**Distinctive, defensible selling points (each backed by a shipped feature).**
1. **The hand-off packet** — one ZIP that opens on a phone with nothing installed: a
   `00-START-HERE.html` that is both index and **SHA-256 manifest** (verifiable with `shasum`),
   `01-script/` (plain + real PDF & Word, correct bidi), `02-packaging/`, `03-deliverables/`,
   opt-in `04-working-notes/`. Everything **derived from the script**, format-aware,
   recipient-aware (Editor/Translator/Captioner subsets), refuses to ship empty files. (ADRs
   0021/0025/0027/0081/0086/0088/0103/0143.)
2. **"Your work stays on your device"** — verified by code search: no `fetch`/API/server for
   project data, no accounts, no login; IndexedDB local; `.ktb` is a plain portable file; the
   only outbound request is the font CDN. No autosave, by design. (ADRs 0011/0012/0111–0115.)
3. **Real Arabic + English equality** — per-run bidi isolation (content direction follows the
   content, not the chrome; `<bdi>`), not a toggled RTL mode; do-not-translate marks, staleness
   flags, hand-written translation. (ADRs 0064–0107, `packages/ui/src/bidi.tsx`.)
4. **Everything derived, nothing invented** — Basis Cards (click any number → its formula),
   Exposure footage-coverage bar (no score), Held Beats (declared silence feeding the clock),
   the Teaser (platform announcement post as pre-production), a deterministic non-AI version
   diff that reports "unsafe" rather than guessing. (ADRs 0017/0078/0079/0091/0095/0133/0144.)
5. **Honesty as a feature** — honest labels not scores/verdicts (ADR 0004), an honest storage
   surface ("Storage at risk"), an honest hand-off pre-flight, static template frames (never a
   fake finished visual). Automated a11y (axe every commit), three-engine tests, RTL logical-CSS
   lint, typing 5.5× faster in large docs, a real crash-recovery screen. (ADRs 0122–0131.)

**The claim ledger — the lines the site must NOT cross (this protects credibility):**
- **Not** "WCAG compliant" / "fully accessible" (axe covers ~57%, 0% of focus-order/visible/
  non-text-contrast; **no real screen-reader pass done**). Say what is true: "automated
  accessibility checks on every change; a human screen-reader pass is still owed."
- Say **"WebKit engine," never "Safari"** (never tested in the real Safari app).
- **No "Arabic interface."** Only the writer's canvas content and the hand-off packet are
  bilingual; the app **UI chrome is English-only**. Arabic packet strings are **first-pass,
  not native-verified** — market *capability* ("built for Arabic, pending native sign-off").
- **Translation is hand-written, zero AI/MT.** Packaging text is the writer's own words — the
  tool only checks/counts/derives. Never imply AI writing/optimization anywhere.
- Captions are **untimed drafts** (no real timecodes) — never "auto-generated subtitles."
- Shot/short times are `~` estimates (and currently blank in the exported CSV).
- **Mobile is in progress** — never market mobile or show mobile app screenshots as finished;
  the live app URL is a **quiet, `noindex`, phone-walled test channel**, not a public launch.
- Repo is **All-Rights-Reserved** — never imply open source.
- **Colour/visual identity is unsettled** (row 65) — never present a finished palette.
- "Nothing is lost" is true for the Trash; the per-document **Cuts tray drops the oldest past
  50** — scope the claim. Previews are **static template mockups** (be honest even though the
  in-app "this is a drawing" line was removed). Word export **not yet opened in real Word**.
- **"Promise" is a live two-meaning word** (rename unshipped) — use "Setup"/"Payoff"; Promise
  marks **verify nothing**. The teleprompter **reads, never records**. Word export, PWA icon,
  Dependabot, analytics are all provisional/dormant/unbuilt as their ADRs state.

Every string on the site is checked against this ledger **and** the 60-sign AI-writing catalog
(`reference/ai-writing-signs.md`) — page copy, microcopy, error text, alt text, all of it.

---

## Part 2 — The design system (every value grounded)

- **Fonts (fixed):** Newsreader (display/serif) + IBM Plex Sans Arabic (UI/body, covers Latin +
  Arabic), self-hosted from the product, OFL texts shipped. *Honest note:* every real
  software/studio site measured uses a single sans for display+body; Katib's serif-display is an
  editorial-publishing convention, not a software-marketing one — a deliberate identity choice,
  flagged, not a precedent match. **Loading:** per-script `unicode-range` split so an `/en/` page
  never downloads the Arabic face (except the switcher's own short label); **metric-matched
  fallback** faces (`size-adjust`/`ascent-override`, via `fontaine`/`capsize`) to remove
  font-swap CLS; preload only the critical above-the-fold faces; `font-display: swap`.
- **Type scale:** product rungs (`warraq.css`) — meta 13 / body 18 / lead 22 / section-title 28;
  body line-height **1.6** (product + Butterick + four measured external sites, all 1.5–1.6).
  **Hero display:** measured real heroes cluster **38–44px** (Apple 40, Adobe 44, Linear 38) —
  fluid `clamp()` in that band, tightened letter-spacing on display (Linear −0.8px), normal on
  body. Weight carries personality more than size — Katib restrained (500–600, iA/Apple end),
  never Adobe's 800.
- **Spacing:** product scale 4→64px; **section rhythm 96px** now grounded (Apple Final Cut Pro's
  measured section padding = 96px) — cited, not invented.
- **Container:** **1440px** (Adobe's measured outermost tier + the product's own `--w-max-content`
  — two independent groundings). **Measure:** 70ch (product `.ed-column` + Butterick).
- **Radii:** product's real control 6px / card 10px (not a flat invented value).
- **Alignment:** **left-aligned / editorial** (Linear measured `text-align: start`), not Apple's
  centered poster composition — matches Katib's "closer to iA Writer/Linear" register.
- **Motion:** 100–200ms simple property transitions (measured indie band; Apple's 320ms is too
  slow for this register); **every** transition wrapped in `prefers-reduced-motion`;
  **scroll-jacking is a named, forbidden anti-pattern**; multi-page nav only — **no Astro View
  Transitions at launch** (if ever added, they carry a focus/reduced-motion/route-announce
  checklist). Apple/Adobe's video-hero motion is proof-of-craft for a *motion* product — not
  ours.
- **Colour:** **deferred, and that is a decision, not a "we'll see"** — the product palette is
  reopened (row 65) and every direction was rejected; the taste layer forbids a Claude-picked
  colour. Light mode ships **achromatic grayscale** (R=G=B — literally no hue chosen); dark mode
  inherits the product's real `[data-theme='ink']` neutrals; the accent is ink. When row 65
  lands, one token file changes. **No colour value is chosen by me.**

---

## Part 3 — The chrome (nav · footer · language switcher)

- **Primary nav:** Product · Handoff · Help + an **Open Studio** CTA (Standard and About live in
  the footer — 13-site census: About is footer-tier in 10/13, no site makes a manifesto page a
  co-equal tab). **Try iA Writer's no-hamburger approach first** — at 3 links + 1 CTA the bar
  very likely fits to phone width (iA Writer proves a short nav needs no collapse); **verify
  against the real bilingual label widths** before deciding. If a breakpoint is needed, follow
  **Linear**: the CTA stays visible at every width, the link list collapses — never Zed/Obsidian's
  "CTA leaves the bar." **Single sticky bar** (`position: sticky; top:0`, Adobe's measured
  pattern), not Apple's two-tier system. **The CTA is never gated by platform/viewport** — Apple
  and Adobe both keep the CTA identical even when the product can't run on the device; the
  "needs a bigger screen" message lives **inside the app** (already shipped, ADR 0150).
- **Footer:** Product · Company (About, Contact) · Support (Help) · Legal (Privacy, Terms,
  Licenses) — the near-universal small-footer shape. The **language switcher gets its own footer
  slot**, separate from the Legal list (Apple + Adobe both keep region/language distinct from
  Legal).
- **Language switcher:** native-name labels **العربية · English**, never flags (Apple's
  "اللغة العربية", Adobe, UN, iA Writer, Obsidian all confirm native-name-no-flags); its **own
  always-visible control** (Obsidian keeps the language icon out of the hamburger at every
  width); routing `un.org`-style `/en/` `/ar/` prefixes. **No "Arabic coming" tease** during the
  English-first period (owner ruling) — the control appears when Arabic is live.
  **Correction, 2026-08-30 (evening):** the "own always-visible control" line conflated two
  different precedents — Obsidian's is an always-visible HEADER icon, while what ships is a
  FOOTER slot, whose honest 2-for-2 precedent is Adobe's "Change region" footer link and
  Apple's country link, both kept apart from the legal row (spec §2.3/§3.2). The audit named
  the conflation (launcher §4.5); the component now cites the footer precedent, and Obsidian's
  header-icon precedent is reserved for a future header control if the Arabic release wants
  one (ADR 0151 addendum 10d).

---

## Part 4 — Per-page anatomy (buildable, grounded)

- **Home.** Hero-split (text + a real hand-off-packet screenshot; iA Writer/Linear side-by-side),
  **CTA kept in the hero** (a zero-install one-action product benefits from stating it — Adobe's
  hero-with-buttons pattern; Apple's CTA-deferred hero is noted as a legitimate alternative, not
  chosen) → journey overview (four frames) → "your work stays on your device" plain principles →
  "who it's for" + CTA. **Real screenshots are evidence, keep them** (Home is where screenshot
  density is precedented); restraint means no *invented spectacle* (no autoplay video hero), not
  fewer real screenshots. Optional later: an Apple-style thumbnail "overview strip" as a table of
  contents.
- **Product (the key page).** The eight stations in the writer's-work order (brief → page →
  structure/timing → marks → versions/takes/cuts → packaging → hand-off → your work is
  protected) — this ordering is the one **triply-precedented** finding (Apple, Adobe, Descript
  all organize by the creator's real stages, never by feature). **Fix the mechanism:** drop the
  left/right alternating zigzag — **none** of the three real precedents alternates (Descript is a
  fixed text-left/screenshot-right carousel; Adobe is a non-alternating centered vertical stack;
  Apple is a tile grid). Default to **Adobe's shape**: one stage per section, consistent
  placement (screenshot in the same position every time), no mirroring — a small CSS change. Keep
  the `01/02…` step index (Descript). No trailing feature-catalog as the primary shape (Basecamp
  counter-example); a small secondary grid after the staged sequence is legitimate if ever
  needed (Adobe hybrid). Screenshot convention applied **consistently** across all eight.
- **Handoff (least precedent — budget design time).** Hero (plain statement of what's received)
  → a **browsable real instance** (GitHub's mechanic: file tree + content rendered in place, not
  a screenshot) with a **provenance line adjacent to the file list** (what it is, when made,
  that it's a real sanitized project) → the honest limit (a downloaded folder, not a hosted
  review link, until that exists). Real sample = a **neutral, non-identifying** project (D14
  direction); until it lands, the page shows the labelled file list as the placeholder state
  (defined, not left open).
- **Standard.** **Single column, no sidebar** (Keep a Changelog measured) — version masthead →
  framing → numbered rules (12factor) → named sourcing → the document's own changelog. Gets
  **print styles** (it's a documentary page people save/print).
  **REMOVED — owner ruling, 2026-08-30 (late):** "an internal leak by definition" — and a
  YouTube-project-type document that must not speak as the studio (D2). The page, its styles
  and its footer link are gone; the compiled content stays in
  `reference/website-standard-content-2026-08-30.md` (ADR 0151 addendum 10h).
- **About.** Product-led (D10/D12), the **least visual weight** on the site — single column, **no
  product screenshot, no founder portrait** (Zed/iA Writer/BBEdit all keep About near image-free;
  if any image, a place or a small credibility mark, never the product or a face). The maker's
  name appears only as a plain fact.
- **Help.** Category grid, **no sales language** (Bear/Obsidian/Things/Apple/Adobe) — Get started
  · Storage & safety · Languages · If something goes wrong (data-loss recovery, a real
  improvement over the precedents) → a plain contact line. Items become task-titled links when
  real articles exist.
- **Privacy / Terms / Licenses.** Honest labelled drafts pending legal review; Privacy states the
  **true** analytics state (none running yet; if added, cookieless Cloudflare, disclosed).
- **New: Accessibility Statement** page (voluntary, GitHub/Linear precedent) — states the WCAG
  2.2 AA target, the known gaps (no screen-reader pass yet), and a contact route. Honest, and it
  keeps the a11y claims scoped.
  **REMOVED — owner ruling, 2026-08-30 (late).** Measurement had already found neither GitHub's
  nor Linear's homepage footer links one (corpus, third pass). The ledger's scoping discipline
  stands internally; the site claims no conformance anywhere (ADR 0151 addendum 10h).
- **Bilingual 404** (language-aware) + a static bilingual fallback for the language-gate Worker's
  own failure. Offline is N/A (no service worker for the site) — stated, not silently absent.

---

## Part 5 — The completeness dimensions (each decided, grounded)

- **Performance/CWV:** LCP ≤ 2.5s · INP ≤ 200ms · CLS ≤ 0.1, **budgeted per language tree**,
  gated in CI (local Lighthouse, `numberOfRuns: 3`). Astro `<Image>`/`<Picture>` (AVIF + WebP,
  explicit `width`/`height`, `loading="lazy"` below the fold, `fetchpriority="high"` on the hero
  shot). Font-swap CLS killed by metric-matched fallbacks (Part 2). Site JS budget mirrored from
  the app's `size-limit` discipline. Any future YouTube embed uses a click-to-load facade.
- **Accessibility (WCAG 2.2 AA):** one `<h1>`/page, `<nav>`/`<main>`/`<footer>` landmarks, skip
  link, no skipped heading levels; real `:focus-visible` ring at 3:1; **keyboard-walk E2E per
  page** (focus order/visible are 0% automatable — a named manual/E2E check, not just axe);
  alt text authored **per page language**; axe-core in CI with a **site-specific config** (full
  pages → landmark/heading rules stay ON). 2.4.11 focus-not-obscured, 2.5.8 target size (24px
  floor, 44px aimed), 3.2.6 consistent help. Auth/form criteria are N/A (no forms) — stated.
- **SEO:** during English-first, emit **only** self + `x-default` hreflang (never an `ar` tag at
  a non-existent page — the parity gate asserts this); sitemap lists `/en/…`, **not the bare
  root**; self-canonical. Structured data: `Organization` (+ `sameAs` to the @katibstudio
  handles, `logo` when the mark lands) and **`WebApplication`** (`operatingSystem: "Web"`,
  `offers` price 0) — **no `Person`/`founder`, ever** (leaks identity, violates D12), **no fake
  `aggregateRating`**. One domain-level Search Console property.
- **Security/privacy:** the OWASP header set (CSP built from verified behavior, HSTS post-stable,
  nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors). **The load-bearing seam:** on
  Cloudflare Workers-assets, `_headers` does **not** apply to the language-gate Worker's own
  responses — the Worker must set the same headers on its redirect via a **shared header helper**
  so the two can't drift. Hashed `_astro/*` opted into `immutable, max-age=31536000` explicitly
  (Workers-assets defaults to revalidate-always). `security.txt` (RFC 9116). Analytics: cookieless
  Cloudflare Web Analytics, public site only, disclosed (no cookie banner needed) — **when
  implemented**; not before.
- **Responsive:** a **site-specific** breakpoint set (not the app's 600px compact bound), stated
  once; fluid `clamp()` type; container queries where a component needs its own box; touch
  targets 24/44; the Handoff page checked in phone landscape (wide content).
- **i18n/RTL:** Stylelint `property-layout-mappings` on `apps/web` from commit 1; per-script
  conditional font loading; an `ar` Playwright locale project; the numeral/date family decided
  once and applied consistently; `calendar: 'gregory'` pinned (Hijri-default gotcha).
- **Theming:** the site gets its **own** first-paint no-flash inline script (CSP-hashed — the
  app's can't be imported), `<meta name="color-scheme">`, and a **manual light/dark toggle**
  (most comparable marketing sites ship one; a marketing site is viewed in different light than
  the app). Built now against the grayscale placeholder; palette swaps in later.
  **Correction, 2026-08-30 (evening):** the parenthetical premise was never measured — the audit
  traced it to an uncited line in the completeness pass. Measured against all six comparable
  sites (corpus, third pass): ZERO ship a manual appearance control. The toggle and the
  first-paint script were removed; the site follows `prefers-color-scheme` alone and the CSP
  carries no inline-script hash (ADR 0151 addendum 10b).
- **States:** bilingual/language-aware 404; the Worker's own failure serves a static bilingual
  page; component states (link/hover/focus/active/disabled) guarded like the app's
  `patterns.test.ts`.
- **Identity assets:** the site's own favicon set (SVG dark-aware, `apple-touch-icon` 180,
  192/512 PNG) + `theme-color`; **no full web manifest** (the app is the installable surface);
  ships with the **provisional letterform now** (consistent with the app, documented as
  provisional) rather than blocking on the brand mark.
- **Asset pipeline (real engineering, not a requirement left hanging):** screenshots captured
  with **Playwright** at a fixed viewport/zoom from a **seeded neutral, non-identifying project**
  (ties to D14), in **both** English and Arabic states including the mixed-direction shots, with
  a dated "captured against commit X" re-capture policy. OG images generated at build with
  **Satori** from each page's own title/description, with a **bilingual RTL template** (Arabic
  font embedded, `direction: rtl`, mirrored layout) — per language; OFL obligation reused for the
  embedded font.
- **Testing/CI:** the parity gate (readiness → parity), axe, keyboard-walk, **link-checker**,
  local Lighthouse/CWV budget, **Playwright visual regression** (`toHaveScreenshot`, no paid
  tool), three engines (WebKit ≠ Safari, stated), and a **site `precedents.test.ts`-style
  census** (each page/section cites the real site it transcribes — the ADR 0046 discipline,
  executable, not just written).
- **Content:** the AI-writing-signs gate over **all** visible text (page copy, microcopy, errors,
  alt text). Arabic half runs when the owner authors it.
- **Cross-surface CTA:** on a narrow viewport, a **plain inline note beside "Open Studio"**
  ("best on a larger screen"), width-gated (not UA-sniffed), no modal/QR — the app's own wall
  handles the arrival.
- **Print:** `/standard` (and lightly `/handoff`) get `@media print`; marketing pages don't.
- **Browser matrix:** stated in **Baseline** terms ("every feature Baseline Widely Available as
  of build date") + the site's own device list; WebKit≠Safari honesty in the site's own record.

---

## Part 6 — The implementation plan

**Discard first.** Remove the current `apps/web` wholesale (an honest "discard the improvised
skeleton" commit, ADR 0045's record-the-false-start precedent); keep the grounding corpus. Then
build from this plan — never patch the old.

**Build order — each a committed, gated unit (its own gate: `astro build` · parity ·
logical-CSS · `astro check` · axe · link-check · Lighthouse budget; plus `pnpm -r typecheck`
and the repo gate stay green):**
1. **Foundation** — the `apps/web` package; Astro i18n (`/en/` + `/ar/` prefixed, no bare root,
   `/` = language-gate); the **grounded design tokens** (Part 2); fonts (conditional load +
   metric-matched fallbacks); the first-paint theme script + toggle; the parity gate; the
   logical-CSS + a11y + link + Lighthouse gate scaffolding; the precedents census.
2. **Chrome** — Base layout (head: lang/dir/canonical/hreflang-staged/OG/`WebApplication`+
   `Organization`-no-founder/theme-color/favicon), nav (iA-first, Linear-fallback), footer,
   language switcher (own slot), skip link.
3. **Pages** — Home, Product (non-alternating), Handoff, Standard, About, Help, Accessibility
   Statement, Privacy/Terms/Licenses, bilingual 404 — from Part 4, with the copy deck's scaffold
   copy for the owner's rewrite.
4. **Assets** — the Playwright screenshot pipeline (seeded neutral project, en + ar), Satori
   bilingual OG generation.
5. **Deploy surface** — the `katib-web` Worker + the language-gate Worker (with the shared header
   helper), `_headers` (immutable hashed assets), sitemap, `security.txt`, robots.

**Records (the house way, in the same commits):** an ADR revising/superseding ADR 0151's
implementation; roadmap; NOW; the grounding files promoted to `docs/studio/research/` corpus
entries. The claim ledger (Part 1) governs every string; the precedents census governs every
surface.

**What still needs the owner (stated with its resolution — nothing left to chance):**
- **The English copy pass** — the owner is the copywriter; the build ships scaffold copy from
  the deck, held to the AI-writing catalog, for the owner's rewrite.
- **Real screenshots** — captured from the seeded neutral project once D14's sample is chosen;
  the pipeline is built so this is a capture step, not a redesign.
- **D14 neutral sample** — direction set (non-identifying); the owner picks/creates it; the page
  ships with the labelled-list placeholder until then.
- **Palette** — deferred to row 65; grayscale placeholder until; a one-file swap.
- **Arabic release (D3/D11)** — deferred; the structure is equality-ready; `ARABIC_LIVE` is the
  only flip. D6 (Arabic display face) stays swappable.
- **Theming toggle** — recommended yes (comparable-site norm); owner confirms.
