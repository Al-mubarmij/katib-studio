# Grounding — where every claim in this folder comes from

_The rule this folder follows (from the studio's own working rules): research once, keep it; cite sources with dates; say plainly what is verified, what is judgment, and what is still a guess. Findings land on disk as they arrive, never batched._

## Part 1 — from the repo itself (read directly, 2026-08-28)

- The studio self-hosts its fonts today: `apps/studio/public/fonts/` holds **Newsreader (latin-ext)**, **Noto Naskh Arabic** (two weights), **IBM Plex Sans Arabic** (two weights), and **IBM Plex Mono** (three weights). The ChatGPT draft's "self-host Fraunces" is stale — Fraunces is not the studio's face.
- `apps/studio/index.html` still carries `preconnect` hints to `fonts.googleapis.com` / `fonts.gstatic.com` — a leftover to remove before a strict CSP, but the fonts themselves are local.
- The app's chrome is English/LTR by design today: `index.html` says plainly "no dir/lang preference; only CONTENT goes RTL." First-pass Arabic catalogs exist for writer-facing pack/chrome strings and are flagged for native verification (HANDOFF, ADRs 0101/0102).
- Deploy config already exists: `apps/studio/public/_headers` and `_redirects` (ADR 0120, launch-hygiene phase complete). PWA icons and manifest ship. A `LICENSE` file exists at the repo root (§A15 — decided from research, open to owner override).
- The inline first-paint theme script in `index.html` is a **pinned contract** (`firstPaintTheme.test.ts`, ADR 0034 addendum). Any CSP work must hash it, not casually move it.
- The corpus (`docs/studio/research/INDEX.md`) already holds the RTL groundwork the equality plan builds on: `rtl-and-localization.md` (UI mirrors with display language, never content direction — Microsoft, Google, Material agree), `rtl-chrome-hardening-and-logical-css.md` (Stylelint's built-in `property-layout-mappings` rule is already available in the pinned version; Playwright `desktop-ar` project pattern), and ADR 0107 (bilingual Arabic hand-off filenames).
- The corpus holds **nothing** on marketing sites, bilingual URL standards, web launch, or brand — which is why the one research pass below was run.

## Part 2 — web research pass (one Sonnet agent, 2026-08-28)

_Findings appear below as they land. Each names its source and date, and carries an honest confidence. Budget was capped at ~10 web fetches/searches total; this pass used 8._

### Topic 1 — Discovery: how real bilingual sites structure Arabic/English equality

- **UN.org** (fetched directly, https://www.un.org/en/, checked 2026-08-28, **confirmed**): uses a language-code path prefix for ALL six official languages, Arabic included — `un.org/en/`, `un.org/ar/`, `un.org/fr/`, `un.org/es/`, `un.org/ru/`, `un.org/zh/`. No language gets a bare/prefix-free root; English is `/en`, not the root. This is a genuine "no default language" structure — exactly the pattern the owner wants, from a real institution that treats Arabic as one of several co-equal official languages, not a translation afterthought. What the root domain itself (`un.org` with no path) actually does — redirect, detect, or show a selector — was **not confirmed**: the page fetch summarized visible nav links, not the HTTP behavior of the bare root, so treat that specific point as unverified, not confirmed.
- General pattern from search (multiple SEO/localization guides, checked 2026-08-28, **likely, not a primary/authoritative source**): the three broad URL strategies documented across the industry are (a) subdirectory per language (`/en/`, `/ar/`) on one domain, (b) subdomain per language (`en.example.com`, `ar.example.com`), (c) separate ccTLD/domain per language. Subdirectory-on-one-domain is described as the most common recommendation for manageability and consolidated domain authority — but note this is generic marketing/SEO advice, not a bilingual-equality-specific source, and it doesn't itself rule for or against a bare root for one language.
- Guidance repeated across the same sources: the language switcher should link real crawlable URLs between equivalent pages (not JS-only), list languages in their own native name (not the viewer's current language), and NOT rely solely on automatic IP/Accept-Language redirects to route users — i.e., auto-detection as a *default* is treated as acceptable, auto-detection as the *only* mechanism is treated as a known anti-pattern (traps users, breaks crawling/sharing).
- **Found along the way, not independently verified this session (recalled/general knowledge, confidence: likely, flagged honestly as unfetched):** Wikipedia's well-documented pattern is a full subdomain per language (`ar.wikipedia.org`, `en.wikipedia.org`) with completely independent content, editorial bodies, and article sets per language — i.e., the Arabic edition is not a translation of the English one at all, it's a first-class independent original. This is arguably the strongest real-world example of "Arabic as first-class original, not thinned translation" but was not re-fetched this session to confirm current behavior — treat as background, not a checked citation.
- Did not reach, within budget: a second concrete institutional example (BBC Arabic / Al Jazeera / a Gulf government portal) to compare against UN.org. Recommend a follow-up fetch of `bbc.com/arabic` or `aljazeera.net` specifically to check whether Arabic sits on a separate domain (both are commonly believed to split Arabic onto a distinct domain — `aljazeera.net` for Arabic vs `aljazeera.com` for English — but this was **not verified this session** and should not be cited as fact until checked directly.

### Topic 2 — Verify: Google's hreflang guidance for no-single-default-language sites

Source: Google Search Central, "Tell Google about localized versions of your page" — https://developers.google.com/search/docs/specialty/international/localized-versions — fetched 2026-08-28, **confirmed**.

- Google's own wording: *"The reserved `x-default` value is used when no other language/region matches the user's browser setting."*
- Google explicitly recommends it for exactly this shape of site: *"Consider adding a fallback page for unmatched languages, especially on language/country selectors or auto-redirecting home pages."*
- Google states `x-default` "was designed for language selector pages and so it will work best with those" — i.e., a language-selector root page is an **explicitly named, supported, recommended** pattern for a site with no single default language, and pairing it with `x-default` is the documented way to do it.
- Auto-redirecting home pages are mentioned in the same breath as selector pages — both are named as legitimate contexts for `x-default` — but the page does not go further into separately weighing selector-vs-auto-redirect against each other; it treats them as siblings, not one as preferred over the other. So: both patterns are supported by Google, the choice between them is not adjudicated by this source.

### Topic 3 — Discovery-lite: Arabic-script slugs in URLs

Sources: aggregated from search, checked 2026-08-28, including Yoast's "Bad slug for Arabic URLs" (https://yoast.com/video/ask-yoast-slug-for-arabic-urls/) and general SEO/slug-practice articles — **likely** (consistent advice across multiple independent sources, but no single canonical authority fetched directly).

- Real, repeatedly-documented problem: an Arabic-script URL slug renders fine as Arabic text in a modern browser's address bar, but the underlying URL is percent-encoded UTF-8 bytes. The moment it's copy-pasted into email, chat, older analytics tools, server logs, or any non-decoding context, it shows up as a long unreadable string of `%D8%A7%D9%84...` characters — described consistently as breaking in some email clients, looking unprofessional when shared, and giving search engines/log tools no readable signal.
- The consistent recommendation across sources (Yoast among them): **do not use Arabic-script slugs**; use an English (Latin, transliterated-meaning, not phonetic-transliteration) slug based on the page's meaning instead — described as more reliable for sharing, logging, and legacy tooling, at the cost of the slug itself not being in Arabic.
- This is a real tension against the "true equality" goal: content, UI, and URL *structure* (prefixes, paths) can be fully symmetric between `/ar/...` and `/en/...`, but the *slug segment itself* is where real publications compromise — none of the sources found describe a large, credible Arabic publication running fully Arabic-script slugs as standard practice; the documented norm is Latin slugs even on Arabic-first sites.
- Did not verify: no major Arabic news/publication site's actual live slugs were fetched directly this session to confirm this holds today (e.g., checking `aljazeera.net` or `bbc.com/arabic` article URLs) — flagged as a gap, recommend a quick direct check before finalizing the URL-slug decision.

### Topic 4 — Discovery-lite: Arabic typefaces for a premium editorial brand register (openly licensed)

Checked 2026-08-28, **likely** (multiple type-focused sources, no single authority fetched directly; font quality claims are inherently a matter of professional judgment, not a fact to "confirm").

- Open-source / self-hostable options that repeatedly come up as genuinely display/editorial-grade (not just body-text utility faces), beyond the Noto Naskh Arabic already in the product:
  - **Amiri** — a scholarly revival of classical Naskh (Amiri Press / Khaled Hosny), widely cited as the reference-quality open-source Arabic book/display face; strong for a literary, editorial register.
  - **Aref Ruqaa** — an open-source Ruqaa-calligraphic-style face (Google Fonts, also on GitHub under `aliftype/aref-ruqaa`), distinctive display character rather than a workhorse text face.
  - **Markazi Text** — described by multiple sources as a "contemporary Naskh with a modern feel," explicitly called out as working well in editorial layouts; positioned as a serif-equivalent, headline-friendly Naskh.
  - **Reem Kufi** — a modernized Kufi, open-source, cited for an "artistic but readable" display register — a genuinely different register from Naskh (more geometric/architectural) worth having as a contrast option.
  - **Cairo** and **Tajawal** — both open-source geometric sans faces, cited repeatedly as strong for interface/branding use rather than long-form editorial; useful as a UI-chrome pairing candidate distinct from the product's current IBM Plex Sans Arabic.
- On pairing Arabic with a Latin editorial serif specifically: sources note a real, active design trend of **purpose-built bilingual type families** — Arabic and Latin scripts designed together by the same foundry for visual harmony (named examples found: Tarif from Zetafonts — a slab-serif-influenced Arabic/Latin family explicitly framed around Arabic-Latin coexistence; PF DIN Serif Arabic from Parachute — a serif Arabic explicitly recommended for "newspapers, magazines and other printed matter," pairing logic with Latin DIN Serif). These are **commercial/proprietary foundry faces**, not open-source — flagged clearly: they answer "what does premium-brand pairing look like" as reference/inspiration, not as an option compatible with the self-hosting requirement.
- Honest gap: no source found in this budget that directly addresses "does an open-source Arabic display face + Newsreader (the product's existing Latin serif) actually pair well visually" — that is a design judgment call, not something web research resolves. Recommend a visual side-by-side test (Amiri or Markazi Text against Newsreader) rather than treating any source's opinion as settling it.

### Topic 5 — Verify: Cloudflare Workers static assets and root-URL language negotiation

Source: Cloudflare Developers docs, https://developers.cloudflare.com/workers/static-assets/ — fetched 2026-08-28, **confirmed**.

- This is a documented, supported, first-class pattern. Cloudflare's static-assets model has a `run_worker_first` configuration option specifically for this: set it to `true` to run the Worker script for **every** request before any static asset is served, or set it to an array of route patterns (e.g. `["/api/*", "!/api/docs/*"]`) for selective Worker-first routing on specific paths.
- Practical implication for Katib Studio's plan: reading `Accept-Language`, issuing a redirect from `/` to `/ar/` or `/en/`, and reading/setting a language-preference cookie at the root is exactly the shape of logic `run_worker_first` is documented to support — the Worker runs before the static-asset router, so it can inspect the request and issue a redirect/response itself instead of falling through to a static file.
- Not independently checked this session: exact current pricing/request-limit implications of routing every request through a Worker (vs. letting static assets serve directly), and whether `run_worker_first: true` (all routes) vs. a scoped array (root only) is Cloudflare's own recommended default — the fetched page confirms the mechanism exists and is supported, not which configuration shape Cloudflare recommends as best practice. A root-only route pattern (e.g. `["/"]`) is the obviously cheaper option since it avoids invoking the Worker for every asset request, but this specific recommendation is this agent's inference, not a quoted piece of Cloudflare guidance — flag it as inference, not as fetched fact, when writing the plan.

## Part 3 — judgment calls and unverified precedents (the honest ledger)

Claims in this folder that are professional judgment or well-known-but-unfetched patterns, named so nobody later mistakes them for verified research:

- **The small-screen gate precedents** (Webflow Designer's minimum-width notice; Figma's historical "designed for larger screens" message): well-known industry patterns, **not fetched this session**. Verify both current implementations during the build and record the citations then — the plan says so at the point of use ([03](03-WEB-AND-DEPLOYMENT.md) §4.7).
- **UN.org's bare-root behavior** (redirect vs. selector) — unverified; only its per-language prefix structure was confirmed. Check before citing the root behavior specifically.
- **Wikipedia's per-language model** — recalled background, unfetched this session.
- **The Arabic hero drafts, name-form readings (استديو الكاتب vs استوديو كاتب), and all Arabic copy** — Claude's first-pass professional MSA, explicitly awaiting the owner's native authorship. Not research; drafting.
- **The Newsreader–Amiri/Markazi pairing** — a design judgment awaiting a visual side-by-side; research confirmed no source settles it (topic 4).
- **The campaign calendar, cadence, and metrics choices** — strategy judgment built on the one plan's measured archive facts, not new measurement.
- **Root-scoped `run_worker_first`** — our inference, as topic 5 flags.

When the site work lands in the repo, Parts 1–2 of this file become corpus entries under `docs/studio/research/` in the same commit, per the house rules; Part 3's unverified items either get verified then or stay flagged.
