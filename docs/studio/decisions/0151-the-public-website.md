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

## Addendum, same day — implementation-grounding pass and the fixes it drove

The skeleton above was built code-first: the page STRUCTURE was grounded (the two research passes), but the IMPLEMENTATION (Astro config, CSS values, mechanics) was written from knowledge and verified only green. The owner caught this ("have you grounded the implementation, or are you inventing?") and set the bar: **everything traces to a real cited source; a value that traces only to taste is the defect regardless of how it looks; judging "does it look AI" is circular — provenance is the test, and it covers everything (content, style, colour), not the examples named.** A provenance-audit pass (`reference/website-implementation-grounding-2026-08-30.md`) mapped every decision to its source: routing/i18n, hreflang, font mechanics, and page IA are genuinely grounded (Astro 5.18.2 docs, Google, MDN, the corpus) — but the TOKEN VALUES were substantially invented while the comments claimed product-inheritance. Corrected this commit:

- **Tokens regrounded** (`tokens.css` rewritten): space = the product's real scale (warraq.css, 4–64px; the invented 96px rung removed — it was the direct cause of the hero overflowing 1.7× the viewport); type = product rungs (meta 13 / body 18 / lead 22 / title 28) with the marketing hero display grounded to a documented major-third modular scale (the app has no display rung); radii = the product's real control (6) / card (10) instead of a flat invented 8; measure = the product's 70ch (Butterick, as base.css cites); container = the product's `--w-max-content` (1440); aspect = the product's 16/9 (was 16/10). Dark mode = the product's `[data-theme='ink']` neutrals verbatim; light mode = honest ACHROMATIC grayscale — no hue chosen, the literal form of the deferred palette (row 65), never the rejected warm paper.
- **Measured must-fixes fixed and LIVE-VERIFIED (Chromium pane):** the hero fits a 720px viewport (594px, was 1157px) via a text+figure side-by-side (iA Writer/Linear pattern); the mobile nav no longer overflows (375=375, was 568) — a real WAI-ARIA disclosure collapsing at the product's own 600px compact bound (ADR 0110); `--site-ink-faint` no longer carries real sub-18px text (WCAG AA — reassigned to ink-soft, 7.3:1); the `.footer-col`-on-a-`<ul>` bug + duplicated inline styles replaced with real `.list-plain`/`.measure`/`.section-note` utilities; the hardcoded domain in the chooser replaced with `SITE_ORIGIN`; the CTA's 500-weight face preloaded; dead tokens removed.
- **One honesty fix:** the Privacy page asserted Cloudflare Web Analytics was running — no such code exists; reworded to the true state (no analytics runs; if added it will be cookieless and disclosed). Analytics is D7's DIRECTION, not yet implemented.
- **Owner override (2026-08-30):** the language control shows NO "Arabic coming" status during the English-first period — the Arabic release is announced when it is almost ready, never teased (supersedes the equality standard's "show العربية with status" line for this launch).
- **Deferred, tracked (not faked):** `og:image` (needs a real capture — the deploy/asset unit; a placeholder card would be slop); the Product page's 8-way zigzag repetition count (verify against Descript's real page when real screenshots land); the container could later be reground to a measured real marketing site rather than the app's shell; the Astro 6.x upgrade (no functional need).

**Standing method correction for every future web unit:** ground the implementation against real sources and write the committed spec BEFORE coding — never code-first.

## Addendum 2, 2026-08-30 — the implementation above is DISCARDED WHOLESALE, and the rebuild's method

**Owner directive, 2026-08-30, after reading the addendum-1 pass.** The fixes in addendum 1
were real, but they were fixes to a body that was assembled the wrong way round: the layout
was composed first and precedent names were attached to it afterwards. The owner named that
plainly — lazy, and the kind of thing that costs credibility on a site whose whole job is to
BE the craft proof — and ruled that the skeleton is **discarded wholesale, not patched**.
Patching keeps the invented spine; only a rebuild removes it.

**What that means concretely.** The `apps/web` package is removed in this commit — source and
its `pnpm-lock.yaml` importer entry together, so no phantom package remains — and the
DECISIONS recorded above (the stack, the routing, `ARABIC_LIVE`, the parity gate, logical-CSS,
the two-tier nav, About product-led, Handoff as the novel page, colour deferred) **stand
unchanged**: they were grounded and they survive into the rebuild. It is the IMPLEMENTATION
that goes. Nothing is lost by the removal: the four grounding files and the corpus entry are
committed, and the fonts re-derive from `apps/studio/public/fonts`, which is where this ADR
already says they come from.

**The rebuild's authority is the committed plan** —
`reference/website-build-plan-2026-08-30.md`, approved by the owner 2026-08-30 — which stands
on four committed grounding files (`website-spec-system-*`, `website-spec-pages-*`,
`website-completeness-gaps-*`, `website-implementation-grounding-*`) and the corpus entry
`research/website-marketing-site.md`. It is built in the order the plan's Part 6 sets:
Foundation · Chrome · Pages · Assets · Deploy surface, each a committed, gated unit.

**The method, binding on every rebuild unit:**

1. **Provenance is the acceptance test, not appearance.** Every value, layout, section and
   string traces to a cited real source or the product's own tokens/records. A value that
   traces only to taste does not ship regardless of how it looks. Judging "does this look AI"
   is circular and is NOT the test — the owner said so in those words.
2. **Transcribe, then build.** The form comes from the named precedent in the spec. Building
   first and citing afterwards is what produced the discarded skeleton.
3. **A value the plan does not carry is a STOP, not a judgement call.** Report it and get it
   grounded; do not fill the gap from knowledge. This is the rule that separates the rebuild
   from the thing being discarded, and it binds delegated agents as hard as the main session.
4. **The claim ledger (plan Part 1) governs every string**, and every string also passes the
   60-sign catalog `reference/ai-writing-signs.md`. The ledger's lines are credibility
   protections, not stylistic preferences: no "WCAG compliant", no "Arabic interface",
   "WebKit engine" never "Safari", translation is hand-written with zero AI, captions are
   untimed drafts, mobile is in progress, the repo is not open source, colour is unsettled,
   "Promise" is a two-meaning word so the site says Setup/Payoff.

**Known corrections the rebuild carries in from the specs** (each a real finding, not a
restyle): the Product page does **not** alternate left/right — none of Apple, Adobe or
Descript alternates, and the zigzag was invented; the section rhythm is 96px because Final Cut
Pro measures 96px, not because 96 looked right; the container is 1440px on two independent
groundings; About carries the least visual weight on the site and no founder portrait; the
`Organization` structured data never carries `founder` or a `Person` (it leaks identity and
violates D12); and the language switcher shows no "Arabic coming" tease (owner override,
addendum 1).
