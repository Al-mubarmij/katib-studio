# Katib Studio marketing site — grounding + implementation audit (2026-08-30)

Scope: `apps/web/`. **Test applied throughout, per the coordinator's correction:** every implementation decision must trace to a real, cited, external source (official docs; a NAMED real site's actual implementation, measured/transcribed, with a date; an established design system/standard) **or** to the product's own tokens (`packages/ui/src/tokens/warraq.css`, `packages/ui/src/fonts*.css`, `packages/ui/src/base.css`). Appearance is not the criterion. A decision traceable only to the builder's taste is UNGROUNDED regardless of how it looks — and that is the defect, independent of the technical MATCH/DIVERGE findings kept from the original brief (Part B).

Method: read every file in scope; read the product's own token/font/base CSS and diffed it byte-for-byte against the site's copies where a verbatim-inheritance claim was made; read the full pre-build planning corpus (`KATIB-STUDIO-360/00`–`16`, `docs/studio/research/website-marketing-site.md`, `docs/studio/research/INDEX.md`); fetched Astro's current docs, Google Search Central, and the OGP spec directly; live-rendered the site in a temporary dev-server preview to measure real behavior. Nothing was edited.

---

# Part A — Grounding-coverage map

Legend: **G** = grounded, source cited. **G (partial)** = the underlying choice/technique is grounded but the specific value/detail is not, or the match is close-but-inexact. **UNGROUNDED** = no citation exists anywhere in the repo or the planning corpus for this specific value; a real source to ground it to is named where one exists.

## 1. Routing / i18n config — every option value

| Decision | Verdict | Source |
|---|---|---|
| `locales: ['en','ar']` | **G** | `KATIB-STUDIO-360/02-LANGUAGE-EQUALITY-STANDARD.md` (the equality law) + Astro i18n docs (mechanism) + UN.org's confirmed `/en/`, `/ar/`, … path-prefix structure for all six official languages, fetched directly and dated **2026-08-28** in `11-GROUNDING.md` Part 2 Topic 1. |
| `defaultLocale: 'en'` | **G** | Owner decision, dated 2026-08-28, recorded in `03-WEB-AND-DEPLOYMENT.md` §2 ("the staged launch") — English ships first as a sequencing decision, not a hierarchy; Astro requires the field regardless. |
| `routing.prefixDefaultLocale: true` | **G** | Astro's current Internationalization guide (docs.astro.build, fetched this pass) — this is the documented option that produces "every locale under a prefix, no unprefixed default." |
| `routing.redirectToDefaultLocale: false` | **G** | Same Astro doc (fetched this pass) confirms: with this set to `false`, Astro still requires and serves a hand-written `src/pages/index.astro` at `/` rather than auto-redirecting — exactly the "our own chooser page" mechanism `03-WEB-AND-DEPLOYMENT.md` §2 specifies. |
| `output: 'static'` | **G** | `03-WEB-AND-DEPLOYMENT.md` §2: "Framework: Astro, static output." |
| `site: 'https://katibstudio.com'` | **G** | `03-WEB-AND-DEPLOYMENT.md` §1 names this exact domain for the public surface. |
| `trailingSlash: 'always'` | **UNGROUNDED** | No citation anywhere in the repo, the config's own comments, or the planning corpus for why `'always'` specifically (Astro's own default is `'ignore'`; a real site could equally justify `'never'`). Nothing is broken by the current choice (verified empirically against the built `dist/`), but the value itself is asserted, not sourced. **Ground it to:** Astro's own trailing-slash guide (docs.astro.build/en/reference/configuration-reference/#trailingslash), citing the specific reason `'always'` was picked (e.g. matching the `route/index.html` shape most static hosts/CDNs expect) — currently absent. |

## 2. hreflang / canonical / OG shape

| Decision | Verdict | Source |
|---|---|---|
| Self-referencing + reciprocal hreflang, `x-default` → the chooser | **G** | Google Search Central, "Localized versions of your pages," fetched directly this pass and independently already fetched and dated **2026-08-28** in `11-GROUNDING.md` Topic 2 (same source, same quotes). |
| `LIVE_LOCALES`-gated hreflang (emit only for locales that exist yet) | **G** | Google's own bidirectional-linking carve-out ("you can omit some languages on some pages... Google will still process the ones that point to each other") — quoted directly from the fetched page — licenses exactly this staged mechanism. |
| `og:title`, `og:type`, `og:description`, `og:url`, `og:locale` present | **G** | Open Graph Protocol, ogp.me (fetched this pass): title/type/url are 3 of the 4 required properties; description/locale are standard optional OGP fields. |
| `og:image` | **UNGROUNDED (missing)** | ogp.me lists `og:image` as the 4th **required** OGP property. Nothing in `03`/`04`/`15` says to omit it; `03-WEB-AND-DEPLOYMENT.md` §8 even lists "OG images per language" as a pre-launch verification item, implying one was expected to exist. **Ground the fix to:** ogp.me's basic-metadata section (already cited above) — add the tag, sized 1200×630 per the same page's convention. |
| `twitter:card` | **UNGROUNDED (missing)**, low severity | Not required by any source found; a should-fix, not a defect against a stated rule. |

## 3. Font loading mechanics

| Decision | Verdict | Source |
|---|---|---|
| Newsreader `@font-face` block (both files, both subsets) | **G — verified byte-identical** | Diffed directly: `apps/web/src/styles/fonts.css` lines 1–37 are a **zero-diff, exact copy** of `packages/ui/src/fonts-serif.css`. |
| IBM Plex Sans Arabic `@font-face` blocks (400/500/600, arabic/latin/cyrillic-ext subsets) | **G — verified byte-identical** | Diffed directly against `packages/ui/src/fonts.css`: the site's blocks match the product's exactly; the product's IBM Plex Mono and Noto Naskh Arabic blocks are correctly *not* copied (unneeded — no mono UI, no Arabic tree live yet). |
| `crossorigin` / `as="font"` / `type="font/woff2"` on preloads | **G** | MDN `<link rel="preload">` reference (fetched this pass): `crossorigin` is required for font fetches regardless of same-origin status. |
| Selective preload of only the critical above-the-fold files | **G** | web.dev "Preload critical assets" / "Best practices for fonts" (fetched/searched this pass): preloading is a scarce resource, reserve it for what's actually critical. |
| The specific files chosen to preload (`newsreader-latin.woff2`, `plex-sans-arabic-27d30306.woff2` for `en`) | **G (partial)** | Correctly the two files needed for above-the-fold `<h1>`/body text — but the selection misses the 500-weight file the hero CTA button actually renders in (`.btn { font-weight: 500 }`, `global.css:127`); see Part B for the exact fix. |
| `font-display: swap` on every face | **G** | web.dev's decision guide (fetched this pass): `swap` is the standard default to avoid invisible text (FOIT). |

## 4. CSS decisions

### 4.1 Spacing scale

| Token | Value | Verdict | Source |
|---|---|---|---|
| `--site-space-1` … `--site-space-16` | 4/8/12/16/24/32/48/64px | **G — exact match** | `packages/ui/src/tokens/warraq.css` `--w-space-1` … `--w-space-16` (identical set, identical values). |
| `--site-space-24` | 96px | **UNGROUNDED** | The product's own scale **stops at `--w-space-16` (64px)** — there is no 96px rung anywhere in `warraq.css`. `tokens.css`'s own header comment claims "space... is inherited from the product's own tokens... not invented," which is **false for this specific value**. This is not academic: `.hero` and `.section` both use `padding-block: var(--site-space-24)`, and this is the direct, traceable cause of the hero-overflow defect measured in Part B (1157.9px hero on a 720px viewport). **Ground it to:** either the product's real top rung (`--w-space-16`, 64px — half the current padding), or, if a larger section rhythm is a genuine, separate design choice, cite a specific real site's measured section padding (not done here) rather than presenting it as inherited. |

### 4.2 Type scale + line-heights

| Token | Value | Verdict | Source / ground-to |
|---|---|---|---|
| `--site-text-meta` | 13px | **G — exact match** | `--w-text-meta: 13px`. |
| `--site-leading-body` | 1.6 | **G — exact match** | `--w-leading-body: 1.6`. |
| `--site-text-body` | 17px | **UNGROUNDED** | Matches none of the product's real body sizes: `--w-text-body-sm` (14), `--w-text-body` (16), `--w-text-subtitle` (18). Sits invented between two of them. **Ground to:** `--w-text-body` (16px) or `--w-text-subtitle` (18px) — pick one, don't split the difference. |
| `--site-text-lead` | 20px | **UNGROUNDED** | No product rung between `--w-text-subtitle` (18) and `--w-text-title` (22). **Ground to:** one of those two. |
| `--site-text-title` | 28px | **UNGROUNDED as named — the number is borrowed, mislabeled** | 28px is not the product's own `--w-text-title` (which is **22px**) — it's the product's `--w-text-page` value (28px), reused under a different semantic name. A real value, wrong citation. |
| `--site-text-page` | 40px | **UNGROUNDED as named, and dead code** | Matches the product's `--w-text-stat` (40px), again under a different name — and it is **never referenced anywhere** in the site's `.astro`/`.css` files (confirmed by grep). Same mislabeling problem as above, compounded by being unused. |
| `--site-text-hero` | `clamp(2.4rem, 1.4rem + 3.2vw, 4rem)` | **G (partial) — technique grounded, values invented** | Fluid `clamp()` type sizing **is** an established product pattern — used three times in `apps/studio/src/pages/editor/preview.css` (e.g. `clamp(1.25rem, 3.2vw, 2rem)`). The *mechanism* is grounded to real product precedent; the specific bound numbers (2.4rem/1.4rem/3.2vw/4rem) match none of the product's three clamp declarations and have no external citation either — a fresh, uncited range. |
| `--site-leading-tight` | 1.2 | **UNGROUNDED** | Matches none of the product's headline leadings: `--w-leading-title` (1.4), `--w-leading-page` (1.3), `--w-leading-stat` (1.1). Invented between two of them. |
| Arabic per-script override (`18px` / `1.85` leading) | **G (partial) — principle cited, values invented** | `tokens.css` cites "standard §4"; `02-LANGUAGE-EQUALITY-STANDARD.md` line 44 does establish the *principle* ("Both scripts get a deliberate face... Arabic set slightly larger with more line-height") but names no specific numbers. The product's own analogous value is `--w-reading-size: 18px` / `--w-reading-leading: 1.95` — the site's 18px matches exactly, but 1.85 vs 1.95 is a real, uncited difference. Currently moot in practice (`/ar/` isn't built yet), but the value should still be sourced precisely before it ships. |

### 4.3 Measure (`--site-measure: 68ch`)

**G (partial).** Doesn't equal either real product number — `packages/ui/src/base.css` (lines ~330–360) carries two real, explicitly-cited measure values: the editor's `.ed-column` container at **70ch**, and a tightened reading-paragraph override at **64ch**, with the product's own code comment naming its source explicitly: *"Butterick... cap the reading PARAGRAPH measure to 64ch (45–90, ideal ~66)."* 68ch is not a copy of either number, but it **does** sit inside that same real, already-cited range (Butterick's Practical Typography, a genuine, named typography reference already invoked by the product itself for this exact purpose). **Fix:** either literally reuse 70ch (the product's real container measure) or cite Butterick by name in `tokens.css` the way `base.css` already does — right now `tokens.css` names no source at all for this number.

### 4.4 Container width (`--site-container: 72rem` = 1152px)

**UNGROUNDED.** The product's real, named container token is `--w-max-content: 1440px` (`warraq.css`) — the site's 1152px matches nothing in the product. No external site was cited for this number either (a general "1100–1200px is common for B2B sites" range came up in web search performed *during this audit*, not from the original build — it wasn't the builder's citation). **Ground to:** the product's own 1440px, or a specific, dated, directly-fetched real comparable site's measured container width (not a generic recollection).

### 4.5 Radii (`--site-radius: 8px`, used for everything)

**UNGROUNDED.** The product defines three distinct, real radii for three distinct purposes: `--w-radius-control: 6px`, `--w-radius-card: 10px`, `--w-radius-sheet: 14px` (`warraq.css`). The site collapses all of this to one flat, invented 8px that matches none of the three and erases the product's own control-vs-card distinction. **Ground to:** `--w-radius-control` (6px) for buttons/skip-link, `--w-radius-card` (10px) for cards/figure-frames — reuse the real distinction instead of inventing a fourth number.

### 4.6 The hero clamp

Covered in 4.2 above — technique grounded, values invented.

### 4.7 Aspect ratios

| Usage | Value | Verdict | Source |
|---|---|---|---|
| `.shot-slot` (default, most placeholders) | `16 / 10` | **UNGROUNDED** | The product uses `16 / 9` everywhere it declares a frame/video aspect ratio (`apps/studio/src/pages/editor/preview.css:33`, `packaging.css:386,545`) — which is also the real YouTube standard the product's own first project type targets. `16/10` appears nowhere in the codebase and is uncited. **Ground to:** `16 / 9`. |
| `.shot-slot.tall` | `9 / 16` | **G — exact match** | Matches `--dl-sframe-aspect, 9 / 16` in `apps/studio/src/pages/editor/deliverables/deliverables.css:439` (the product's own Shorts-frame ratio), which is also the real YouTube Shorts/vertical-video standard. |

### 4.8 Component patterns

| Component | Verdict | Source |
|---|---|---|
| Hero (one-line thesis + real screenshot) | **G** | `docs/studio/research/website-marketing-site.md` (dated 2026-08-30, method: direct page fetch, transcribed not invented) names **iA Writer, Linear** specifically for this exact shape. |
| Staged/zigzag steps section | **G (shape) — repetition count unverified** | Same corpus entry names **Linear's "Intake→Build→Ship rhythm"** and, for the Product page specifically, **Descript (descript.com)**'s stage-ordered Record→Edit→Refine→Share→Multiply page as "the standout precedent... exactly the shape Katib's brief asks." The alternating-sides *mechanism* is grounded. What was **not verified this pass**: whether Descript's real page actually alternates left/right across all of its stages, or how many times — so the specific choice to run 8 uninterrupted alternations on `product.astro` is not itself confirmed against the named precedent, only the general "stage-ordered, not feature-tiled" shape is. |
| Cards grid (Help page) | **G** | Same corpus: "search/category grid, no sales language (**Bear, Obsidian, Things** all keep Help purely functional)," with the same four category names Katib uses. |
| Nav — small primary set + visually distinct CTA | **G** | Same corpus: "small primary set + a visually-distinct CTA (**Linear/Zed** set 'Open app'/'Download' apart from plain nav)." |
| **Nav — responsive/collapse behavior below ~768px** | **UNGROUNDED — a real, confirmed gap in the citation itself, not just execution** | The corpus documents what the desktop nav *contains*; it says nothing anywhere about what happens to it under a narrow viewport, and neither does `03`, `04`, or `15`. This is a genuine blind spot in the research pass this project already did, not merely a missed implementation detail. **Ground it to:** the product's **own already-shipped** breakpoint — `useCompactShell`, 600px, ADR 0110, cited explicitly in `03-WEB-AND-DEPLOYMENT.md` §4 point 7 ("the studio's own shipped compact bound") — which is sitting right there, unused by the site, as the obvious real number to reuse. (An external check of Linear's actual live mobile breakpoint would be the other legitimate option, but wasn't done by the original build either.) |
| Footer columns (Product / Company / Support / Legal) | **G** | Same corpus: "Footer columns modeled on the census: Product · Company · Support · Legal (**universal**)" — the 13-site census names this explicitly. |
| Buttons (filled primary + ghost secondary) | **G (established convention)**, no specific named-site transcription | Not called out by name in the corpus or product, but this is as close to a universal, standards-level UI convention as exists; treated as grounded-to-established-practice rather than flagged as invented. |
| Skip-link | **G** | WCAG 2.4.1 "Bypass Blocks" — an official, named accessibility standard; no site-specific citation needed. |

## 5. Colour approach

| Decision | Verdict | Source |
|---|---|---|
| **The policy of deferring** to a neutral placeholder rather than picking/locking a marketing palette | **G** | This is not an external-site pattern, but it is explicitly, traceably grounded to a real, dated, recorded decision chain: owner rejection of three palette directions (memory: `owner-color-thrice-rejected`), `ADR 0148 addendum 3`, and `15-TASTE-LAYER.md` §2 point 5 ("Inherit the product identity... Do NOT lock a marketing palette or pick marketing fonts while the product's are in flight"). A directed decision is a legitimate provenance, distinct from unlabeled taste. |
| The specific **light-mode** gray values (`#ffffff` / `#f6f6f7` / `#ededef` / `#17181b` / `#55565c` / `#83848b`) | **UNGROUNDED, but for a stated, defensible reason** | These match **none** of the product's real light theme (`[data-theme='paper']`: `#F6F3EC` / `#FDFBF6` / `#EBE4D5` / `#1C1B1A` / `#5C574E` / `#6D685F`) — correctly, since that warm-paper palette is the one the owner rejected three times, and `15-TASTE-LAYER.md` §3 independently notes tasteskill flags exactly that warm-cream-+-espresso combination as "the most-recurring AI-tell." So reusing paper verbatim would have been the wrong move — but the specific cool-neutral values chosen instead are freshly invented, not drawn from any cited palette (product or external). This is the one clearly *justified* invention in the whole map — flagged for completeness, not as a mistake. |
| The specific **dark-mode** values | **G (partial) — several exact/near-exact matches to the product's real `[data-theme='ink']` tokens, some diverge** | `--site-bg: #101114` = `--w-surface-page: #101114` **(exact)**. `--site-ink-soft: #a9abb4` = `--w-ink-secondary: #A9ABB4` **(exact)**. `--site-ink: #ececf0` vs `--w-ink-primary: #ECEDF0` — **one hex digit off** (D→C), effectively a near-exact match. `--site-surface`/`--site-surface-sunken` are close to but not identical to `--w-surface-card`/`--w-surface-sunken`. `--site-ink-faint: #83848b` diverges more from `--w-ink-faint: #8A8680` (cooler vs warmer gray). `--site-border: #2a2b31` uses a flat hex where the product uses a translucent white overlay (`--w-line-hairline: rgb(255 255 255 / 0.14)`) — a different technique, not just a different number. |
| Accent deferred to plain ink/gray (no color at all, light or dark) | **G — explicitly self-declared** | `tokens.css`'s own comment states this directly ("Accent deferred → resolves to ink, so nothing coloured is 'chosen' yet"), consistent with the deferral policy above; the product's real accent is a teal (`--w-accent-nile: #0E5F63` light / `#4FB3B8` dark) which the site correctly does not borrow, since borrowing it would itself have been an uncited, premature colour choice. |

## 6. Content / section composition, page by page

| Page | Verdict | Source |
|---|---|---|
| Home | **G** | Corpus: hero (iA Writer, Linear) → staged strip (Linear rhythm) → short principle lines (**Obsidian**'s manifesto shape) → closing CTA — matches `en/index.astro`'s actual section order exactly. |
| Product | **G** | Corpus: "stage-ordered... **Descript** (descript.com)... exactly the shape Katib's brief asks," named counter-example to avoid (Basecamp's feature-tiled page) correctly avoided. |
| Handoff | **G** | Corpus: "browsable real instance (**GitHub** mechanic) → provenance strip → optional multiple sample links (**StudioBinder**)" — matches the page's own header comment and structure. |
| Standard | **G** | Corpus: "version-first masthead + self-changelog (**Keep a Changelog**) → numbered rules (**12factor.net**) → explicit sourcing statement... footer-tier placement (**Basecamp's Shape Up**)" — matches exactly, including the page's own citing comment. |
| About | **G** | Corpus: product-led framing drawing on **iA Writer/Panic/Zed/BBEdit**, tied to owner decision D10 — matches the page's own comment and content. |
| Help | **G** | Corpus: "no sales language (**Bear, Obsidian, Things**)," same four categories named — matches exactly. |
| Privacy / Terms / Licenses (footer tier) | **G to exist, mostly honest** — **one claim is UNGROUNDED and false as shipped** | `03-WEB-AND-DEPLOYMENT.md` §3 specifies these as footer pages; Terms and Licenses are honestly labeled drafts with no invented legal content. **Privacy is the exception:** it states as unconditional present-tense fact, *"This site uses cookieless, privacy-first analytics (Cloudflare Web Analytics) to count visits"* — but (a) no analytics script, beacon, or reference to Cloudflare Web Analytics exists anywhere in `apps/web/` (confirmed by grep across the whole source tree), and (b) `16-NEXT-SESSION-WEBSITE-HANDOFF.md` explicitly lists **"D7 (analytics) — blocks the privacy page and CSP"** under *open owner-decisions that block specific pages, to be raised early* — i.e., this was flagged as an unresolved, must-ask decision, and the page was built as though it had already been decided "yes." This is a claim-ledger violation in the strictest sense (the taste layer's own rule: "every claim maps to a shipped, tested feature") — a privacy page asserting a specific, named third-party data-collection mechanism that isn't implemented is a real trust problem, not a cosmetic one. **Ground the fix:** either implement Cloudflare Web Analytics per Cloudflare's own docs and D7's resolution, or rewrite the line to state truthfully that no analytics currently runs, until D7 is actually decided. |

## 7. Parity-gate approach

**G.** Not tied to a named external tool (researched in Part B — no standard package does this exact staged-parity job), but the mechanism itself is directly specified in `03-WEB-AND-DEPLOYMENT.md` §2 ("The parity gate — CI, not discipline... every page has lang, dir, self-canonical, both hreflang alternates, title, description, and an OG image reference... 'ships in both or ships in neither' made mechanical"). The shipped script implements exactly this specified mechanism (minus the OG-image check, consistent with the missing `og:image` tag found in §2 above). Grounded to the project's own build spec, which is itself the intended authority here.

---

# Part B — Technical MATCH/DIVERGE findings (official-doc checks)

These are kept from the original brief — they test correctness against docs/standards, which still matters independently of provenance.

## B1. Astro i18n / routing config

**MATCH.** `locales`/`defaultLocale`/`prefixDefaultLocale: true`/`redirectToDefaultLocale: false` is the current, documented Astro shape for "both locales prefixed, no unprefixed default, `/` is our own page" (Astro Internationalization guide, docs.astro.build, fetched this pass). Installed Astro is **5.18.2** (`node_modules/astro/package.json`); current stable is the 6.x line (**Astro 6.0 shipped March 10, 2026**, confirmed via the official `astro.build/blog/astro-6/` announcement, fetched directly — no i18n-routing breaking changes found in it). `trailingSlash: 'always'` was verified empirically against the actual `dist/` build: every route produced `route/index.html` with no missing pages — no interaction bug (the known GitHub issues in this area, e.g. withastro/astro#17034/#9919/#9325, are all in SSR/dynamic-route/server-island contexts that don't apply to this fully static site).

## B2. hreflang / canonical / OG

**MATCH** on hreflang/canonical shape (see Part A §2 — fully cited). **DIVERGE — missing `og:image`**, one of OGP's four required properties; every social share currently has no/broken preview image. Fix: add `<meta property="og:image" content={...} />` (1200×630) to `Base.astro`'s `<head>`.

## B3. Font loading mechanics

**MATCH** on every mechanic checked (crossorigin, as, type, selective preload, unicode-range subsetting, font-display: swap), **except** one precise gap: the hero's primary CTA button renders at `font-weight: 500` (Plex Sans Arabic, `global.css:127`) but only the 400-weight Latin file is preloaded. Fix: add `/fonts/plex-sans-arabic-6174d9e2.woff2` to the `en` preload array in `Base.astro` line 29.

## B4. CSS craft — live-measured defects

Measured directly in a temporary dev-server preview (`.claude/launch.json` entry `katib-web`, port 4322 — left in place, non-destructive):

- **Hero doesn't fit the initial viewport.** At 1280×720, `.hero` on `en/index.astro` measures **1157.9px tall** (86px→1244px), ~1.7× the viewport height — only headline/subhead/buttons are visible on load; the entire product-screenshot centerpiece sits below the fold. Root cause traced in Part A §4.1: `padding-block: var(--site-space-24)` (96px), an ungrounded value one full rung above the product's real spacing scale.
- **Confirmed horizontal scroll on mobile.** At 375×812, `document.documentElement.scrollWidth` = **568px vs. clientWidth 375px** — real overflow, caused by `.nav` having no `flex-wrap` and no collapse breakpoint anywhere in `global.css`. Visually confirmed: "Standard," the language control, and the "Open Studio" CTA are clipped off-screen. No overflow at 768px (tablet) — the failure is specific to sub-~750px widths, exactly the zone the corpus's own citations (Linear/Zed) and the product's own 600px `useCompactShell` breakpoint already address, unused.
- **Dead/misapplied CSS class patched over with duplicated inline styles.** `global.css` only defines `.footer-col h4`, `.footer-col ul`, `.footer-col a` (descendant selectors expecting a wrapping `<div class="footer-col">`). `help.astro:39` and `handoff.astro:38` instead put `class="footer-col"` directly on a `<ul>`, which matches none of those selectors and does nothing — then hand-duplicate the exact same list-reset properties inline, with two different, arbitrary gap values across the two files. Fix: either wrap in a real `<div class="footer-col">`, or add one real `.list-plain` utility class and use it in both places, deleting the four inline `style=` attributes.
- **Hardcoded domain string.** `index.astro` (lines 18–19) hardcodes `https://katibstudio.com/...` as literal strings while every other file derives URLs from `Astro.site`/`SITE_ORIGIN`. Fix: use `Astro.site` or the existing `SITE_ORIGIN` export instead.

## B5. WCAG-AA contrast — computed from `tokens.css`'s actual hex values

| Pair | Ratio | Threshold | Verdict |
|---|---|---|---|
| Light `--site-ink` (#17181b) on `--site-bg` (#fff) | 17.75:1 | 4.5:1 | Pass |
| Light `--site-ink-soft` (#55565c) on `--site-bg` | 7.31:1 | 4.5:1 | Pass |
| **Light `--site-ink-faint` (#83848b) on `--site-bg`** — `.eyebrow`, `.nav-secondary` ("Standard" nav link), footer headers/meta, figcaptions, all at 13px | **3.73:1** | 4.5:1 | **FAIL** — confirmed visually in a live light-mode screenshot: "Standard" renders visibly fainter than its neighboring, passing nav links. |
| Light `--site-ink-faint` on `--site-surface` (#f6f6f7) | 3.45:1 | 4.5:1 | **FAIL**, worse |
| Light `--site-ink-faint` as `.step-index` (28px) | 3.73:1 | 3:1 (large text) | Pass (large-text threshold only) |
| Light button: white on `--site-accent` (#17181b) | 17.75:1 | 4.5:1 | Pass |
| Dark `--site-ink` (#ececf0) on `--site-bg` (#101114) | 16.02:1 | 4.5:1 | Pass |
| Dark `--site-ink-soft` (#a9abb4) on `--site-bg` | 8.25:1 | 4.5:1 | Pass |
| Dark `--site-ink-faint` (#83848b, same hex as light) on `--site-bg` | 5.07:1 | 4.5:1 | Pass — same color, passes here only because it sits against near-black instead of white |
| Dark button | 16.02:1 | 4.5:1 | Pass |

**Fix:** stop using `--site-ink-faint` for real (non-decorative) text under 18–24px in light mode — move `.nav-secondary`, `.footer-col h4`, `.footer-meta` to `--site-ink-soft` (7.31:1, passes) — rather than picking a new faint-gray value unilaterally, since the palette itself is explicitly deferred to the owner (Part A §5).

## B6. Parity-gate approach

Reasonable, not reinventing an existing standard tool. `@astrojs/sitemap`'s i18n mode is the closest ecosystem package, but it targets sitemap generation, not per-page structural/parity assertions, and its documented weak spot ("can produce incorrect output for partial translations") is exactly this project's current staged state — a real bilingual-Astro writeup found in search frames build-time HTML verification (what this script does) as the normal, reliable approach for exactly this concern. No changes needed to the approach itself.

---

# Part C — Prioritized ungrounded / defect summary

## Must-fix

1. **Privacy page states a false, unimplemented claim** ("Cloudflare Web Analytics" is live) against an explicitly open, unresolved owner decision (D7, `16-NEXT-SESSION-WEBSITE-HANDOFF.md`) and no code anywhere implements it. **Ground to:** Cloudflare's own Web Analytics docs if D7 resolves "yes" and it gets implemented; otherwise rewrite the claim to state the true current state.
2. **`--site-space-24` (96px) is invented, one rung above the product's real scale** (`--w-space-16` = 64px is the top of `warraq.css`) — directly causes the measured hero-viewport-overflow defect (1157.9px hero vs. 720px viewport). **Ground to:** `--w-space-16` (64px), or halve the hero's vertical padding.
3. **Mobile nav has zero grounding for its (non-existent) responsive behavior and produces confirmed horizontal scroll at 375px.** **Ground to:** the product's own shipped `useCompactShell` breakpoint (600px, ADR 0110) — already sitting in the same repo, unused by the site.
4. **`og:image` missing** — one of OGP's four required properties (ogp.me). **Ground to:** ogp.me's basic-metadata spec (already the correct citation for the other 3 present tags).
5. **`--site-ink-faint` fails WCAG AA (3.73:1) on light backgrounds for real text**, including an actual nav link. **Ground to:** WCAG 2.1 SC 1.4.3 (4.5:1) — reassign the affected elements to `--site-ink-soft` (7.31:1) rather than inventing a new gray.

## Should-fix

6. **Type-scale values (`17px` body, `20px` lead, `1.2` tight-leading) match no product rung** — ground to the nearest real `--w-text-*`/`--w-leading-*` value instead of splitting differences.
7. **`--site-text-title` (28px) and `--site-text-page` (40px) reuse the product's `--w-text-page`/`--w-text-stat` pixel values under different, colliding names** (the product's *own* `--w-text-title` is 22px). Rename or re-map for consistency; `--site-text-page` is additionally dead code.
8. **`--site-container` (1152px) matches neither the product's `--w-max-content` (1440px) nor any cited external site.** Ground to one or the other explicitly.
9. **`--site-radius` (8px) matches none of the product's three real radii** (6/10/14px) and erases the control-vs-card distinction. Ground to `--w-radius-control`/`--w-radius-card`.
10. **`.shot-slot`'s default aspect-ratio (16/10) matches no product convention** — the product uses 16/9 everywhere (and it's the real YouTube standard). Ground to 16/9; `.shot-slot.tall`'s 9/16 is already correctly grounded.
11. **`--site-measure` (68ch) and clamp() hero bounds are invented numbers inside a real, cited principle** (Butterick's measure range; the product's own clamp() pattern) but aren't sourced explicitly in `tokens.css` the way `base.css` sources its own analogous choices. Add the citation, or reuse the product's literal numbers (70ch; one of the product's three clamp ranges as a starting point).
12. **Preload the 500-weight Plex Sans Arabic Latin file** for the above-the-fold CTA button.
13. **Hardcoded domain strings in `index.astro`** instead of `Astro.site`/`SITE_ORIGIN`.
14. **8-way uninterrupted zigzag on `product.astro`** — the alternating-sides *mechanism* is grounded (Linear/Descript), but the repetition count was never checked against Descript's actual page, so the specific count is an open verification, not a confirmed match.
15. **Dead/misapplied `.footer-col` class + duplicated inline styles** in `help.astro`/`handoff.astro`.

## Fine as-is / no further grounding needed

- Routing config values other than `trailingSlash` — all cited to Astro's current docs and/or the equality standard.
- Font-face declarations — verified byte-identical to the product's own files.
- hreflang/canonical staged shape — matches Google's current guidance exactly, including its own carve-out for partial rollout.
- Page-level information architecture and section order for every content page — traced to a dated, named-source research corpus entry (`website-marketing-site.md`, 2026-08-30) that this project already produced; no re-grounding needed.
- The colour-deferral *policy* — grounded to a recorded owner decision, a legitimate provenance distinct from unlabeled taste, even though the specific placeholder hex values are freshly invented (for a stated, defensible reason: the product's real light palette is the one already rejected three times).
- Dark-mode neutral values — several are exact or near-exact matches to the product's real `[data-theme='ink']` tokens; only a few (ink-faint, border technique) diverge.
- Skip-link, buttons — established, standards-level UI conventions; no site-specific citation required.
- Parity-gate approach — grounded to the project's own build spec (`03-WEB-AND-DEPLOYMENT.md` §2), which is the correct authority here; no external standard tool fits this exact job better.
