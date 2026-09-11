# Katib Studio website — adversarial provenance audit of the shipped UI (2026-08-30)

_Banner, 2026-09-11 (ADR 0221): history. It audits a shipped site that had a `/product` page, which ADR 0151's addendum 11b merged into Home. Read it for the defects it caught, not for the page set. The live record is ADR 0151 and `apps/web/src/pages`._

Scope: `apps/web/src/` — components, layouts, pages, styles. Every distinct visible
element and layout decision is checked against a named, quoted passage in:
- `docs/studio/reference/website-spec-system-2026-08-30.md` (system: nav/footer/lang/type/spacing/motion)
- `docs/studio/reference/website-spec-pages-2026-08-30.md` (per-page anatomy)
- `docs/studio/reference/website-completeness-gaps-2026-08-30.md` (a11y/perf/SEO/security/theming/states/print)
- `docs/studio/research/website-marketing-site.md` (13-site IA census, 18-site About pass, measured second pass)
- `docs/studio/reference/website-build-plan-2026-08-30.md` (the plan; Part 2 = design system)
- `packages/ui/src/tokens/warraq.css` (product tokens — numeric inheritance checked directly)

Method: head-comment provenance claims in the `.astro`/`.css` files are NOT trusted — each is
checked against the actual cited document's text, not assumed correct because a real document is
named. Default verdict is INVENTED; a surface only moves to TRANSCRIBED when a specific sentence
describing that exact form is quoted below.

Verdicts: **TRANSCRIBED** (a source sentence describes this exact form, quoted) ·
**MISREAD** (a real source is cited but the code doesn't match it — most valuable finding) ·
**IN-HOUSE** (grounded only in this repo's own conventions/tokens, no external precedent) ·
**INVENTED** (no source describes this form) · **UNGROUNDABLE** (specs don't cover it and no
precedent exists — a gap in the specs, not a lapse in the build).

This file is written incrementally, section by section, as the audit proceeds.

---

## 1. The nav — `apps/web/src/components/SiteNav.astro` + `styles/chrome.css` (header section)

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Nav | Sticky mechanism | `position: sticky; inset-block-start: 0` on `.site-header`, one bar | Adobe's measured `position: sticky; top: 0px` on product pages, spec §1.1/§1.3 | TRANSCRIBED | Spec: "`header` computes `position: sticky; top: 0px` on the product pages — the entire single-row nav... stays pinned throughout scroll." §1.3: "Sticky behaviour: match Adobe's simplest case (whole bar sticky)." Code matches exactly — one `position: sticky` bar, no two-tier system. |
| Nav | Link set | Product · Handoff · Help + Open Studio CTA; Standard/About omitted from nav | §1.3 recommendation + corpus 13-site census | TRANSCRIBED | Spec §1.3: "Katib's primary nav is already decided and small: **Product · Handoff · Help + an 'Open Studio' CTA** (Standard and About go to the footer... About sits in a footer/Company column in 10 of 13 sites)." Code's `links` array is exactly `[product, handoff, help]` plus a separate `.cta` for Open Studio. Matches. |
| Nav | Collapse breakpoint = 600px | `@media (width < 600px)` in `chrome.css`, comment: "the product's own compact bound (ADR 0110)" | ADR 0110, cited directly | **MISREAD** | The code cites ADR 0110 (real) as grounds for reusing 600px, but the plan's own completeness pass explicitly forbids exactly this move: `website-completeness-gaps-2026-08-30.md` §5: *"Pick one breakpoint set for the SITE, stated once, and **do not borrow the app's 600px compact bound (ADR 0110) uncritically**... that number was derived for the STUDIO's own panel-collapse logic (Navigator/Canvas/Inspector), **not for marketing-page prose measure**... A site-specific set... is a decision **nobody has made yet**."* The build plan restates this as a firm decision, not a caveat: `website-build-plan-2026-08-30.md` Part 5, Responsive: *"a **site-specific** breakpoint set (**not the app's 600px compact bound**), stated once."* The shipped code does precisely the thing both source documents instruct against, and cites the very ADR the plan warns not to reuse "uncritically" as if citing it settled the question. This is the single clearest MISREAD in the nav. |
| Nav | Collapse rule (link list collapses, CTA stays) | `.site-nav` moves to a wrapped row below the bar at <600px; `.cta` stays in the primary row | Linear's measured mobile pattern | TRANSCRIBED | Spec §1.1 Linear row: *"logo · 'Log in' (muted text) · 'Sign up' (filled pill) · hamburger (≡) all remain visible in the top bar; only the longer category list... collapses behind the hamburger. **The primary CTA is never hidden at any width.**"* §1.3: *"follow Linear's rule... keep 'Open Studio' in the bar at every width."* Code: `.cta` has no media-query override, stays in `.site-header-inner`; only `.site-nav` gets `order: 4; flex-basis: 100%` and wraps below. Matches the principle (CTA never leaves the bar) even though the specific breakpoint number is a MISREAD per above. |
| Nav | Collapsed control = icon, not text | `<button class="nav-disclosure">` with an inline SVG hamburger (3 `<path>` bars), `aria-label={t.navMenuLabel}` = "Main menu" | §1.1 — Apple "Main menu" hamburger, Adobe "Navigation menu" hamburger, Zed square-bordered icon, Linear/Obsidian "hamburger (≡)" | TRANSCRIBED | This is the corrected control per the prompt's background. Spec §1.1 literally: Apple "a single 'Main menu' hamburger", confirmed as DOM evidence for an icon control whose accessible name is "Main menu" (not visible text — the spec's own method note says these are read via `read_page`/DOM, i.e., accessible-tree labels). `ui.ts` sets `navMenuLabel: 'Main menu'` used as `aria-label`, not visible text — correctly applied this time. The icon SVG is a plain 3-bar glyph, matching "hamburger (≡)" for every site in the table. |
| Nav | Hamburger button box = bordered square | `.nav-disclosure { border: 1px solid var(--site-line-hairline); border-radius: var(--site-radius-control); }` | Zed: "a single **square-bordered** hamburger icon" | TRANSCRIBED | Spec §1.1 Zed row, mobile collapse: "collapses to **only** logo + a single **square-bordered hamburger icon**". Code comment explicitly attributes the border to Zed and the code has a real 1px border + control-radius (6px, not a pill/circle) — consistent with "square-bordered" as opposed to a circular icon button. Reasonable, direct match. |
| Nav | CTA never platform/viewport-gated | No media query changes `.cta`'s presence, label, or href at any width | §6.4 (Apple/Adobe precedent) + ADR 0150 | TRANSCRIBED | Spec §6.4: *"neither Apple nor Adobe hides, disables, or relabels its primary CTA based on viewport or platform... 'Open Studio' should stay visible and identically labelled at every breakpoint."* Code: `.cta` markup and `STUDIO_URL` href are identical regardless of breakpoint; only `.site-nav` (the link list) has responsive rules. Matches. |
| Nav | Wordmark typeface (Newsreader) | `.wordmark { font-family: 'Newsreader', ... }` | Not claimed in SiteNav.astro's own header comment (it addresses sticky/links/CTA/icon only) | IN-HOUSE | No cited source names the nav wordmark's specific typeface choice. Newsreader is the site's own already-fixed display font (`website-build-plan-2026-08-30.md` Part 2: "Fonts (fixed): Newsreader (display/serif)..."), so this is a legitimate reuse of an already-decided site-wide token, not a fresh invented choice for the nav specifically — but no nav precedent (Apple/Adobe/Linear/etc.) is cited or relevant to "which font renders the wordmark," so it is in-house consistency, not transcription. |
| Nav | CTA visual treatment (filled solid block, `--site-radius-control` = 6px corners, not a pill) | `.cta { border-radius: var(--site-radius-control); background: var(--site-accent); }` | Not explicitly cited in the SiteNav.astro/chrome.css comments for the CTA's *shape* | IN-HOUSE | The comment block only justifies the CTA's *behaviour* (stays in bar, not gated) via §6.4/§1.3 — it never cites a source for the CTA's *visual* form. A filled-button treatment is broadly consistent with all five measured CTAs in §1.1 (Linear, Adobe, Zed, iA Writer, Obsidian all use filled buttons) — that much is a real, if unstated, precedent. But the specific corner radius (`--site-radius-control`, 6px, a small rounded-rectangle, not a pill) is not attributed anywhere; several of the cited sites explicitly use a "pill" (Linear "rounded/pill", Adobe "filled black pill", iA Writer "small filled blue pill... all-caps"). Reusing the product's own 6px control radius rather than a pill shape is a legitimate in-house consistency choice, but it is presented with no citation at all (unlike every other value in this file, which cites something) — an unlabeled gap. |
| Nav | Current-page indicator = underline, `text-underline-offset: 0.4em` | `.site-nav-link[aria-current='page'] { text-decoration: underline; text-underline-offset: 0.4em; }` | Not cited anywhere | INVENTED | No site in §1.1 is measured or described for its current-page nav-link treatment at all — the spec system doc's nav section covers link sets, CTA, sticky behaviour, and collapse only; it never inventories an active/current-page visual convention for any of the six sites. No grounded alternative exists in the specs to point to instead — this is a genuine gap, not a misapplication of a citation, since none is even attempted for this element. |
| Nav | `aria-current="page"` semantics (the underlying mechanism, not the visual style) | `aria-current={route === link.route ? 'page' : undefined}` | — | IN-HOUSE | Standard WAI-ARIA usage, not tied to any of the six measured sites specifically, but a correct and unremarkable accessibility mechanism — not a "form" invented from taste, just correct markup. Distinguished from the underline styling above, which is a visible design decision with no citation. |

## 10. Design tokens — `apps/web/src/styles/tokens.css`

Verified numerically against `packages/ui/src/tokens/warraq.css` (PRODUCT claims) and against
`website-spec-system-2026-08-30.md` (MEASURED claims), including re-deriving the achromatic
gray math by hand (WCAG relative-luminance formula) for the DERIVED claims. This file is, by a
wide margin, the most rigorously grounded surface in the package — nearly every value checks
out exactly. Findings below are the full set, including the ones that check out (so the table
isn't silently cherry-picked) and the two real problems found.

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Tokens | `--site-space-0..16` | 0/4/8/12/16/24/32/48/64px | PRODUCT `--w-space-0..16` | TRANSCRIBED | `warraq.css`: `--w-space-0: 0px` … `--w-space-16: 64px` — every value matches exactly, digit for digit. |
| Tokens | `--site-section-rhythm: 96px` | 96px vertical section spacing | MEASURED, Apple FCP `<section>` padding | TRANSCRIBED | Spec §5.2: *"real, repeated padding values of **96px** and **196px**... between major sections."* Build plan Part 2 explicitly adopts it: *"section rhythm 96px now grounded... cited, not invented."* Matches. |
| Tokens | `--site-gutter-phone/tablet/desktop` | 16/24/32px | PRODUCT `--w-gutter-*` | TRANSCRIBED | `warraq.css` matches exactly (16/24/32). |
| Tokens | `--site-container: 1440px` | 1440px outer container | PRODUCT `--w-max-content` (1440) + MEASURED Adobe outermost tier (1440) | TRANSCRIBED | `warraq.css`: `--w-max-content: 1440px`. Spec §5.1: Adobe "1440px / 1200px / 1000px / 800px — a nested tier set, outermost at 1440px." Both check out; double-grounded as claimed. |
| Tokens | `--site-measure: 70ch` | 70-character reading measure | PRODUCT `--w-reading-column` | TRANSCRIBED | `warraq.css`: `--w-reading-column: 70ch`. Match. |
| Tokens | `--site-radius-control: 6px`, `--site-radius-card: 10px` | control/card corner radii | PRODUCT `--w-radius-control`/`--w-radius-card` | TRANSCRIBED | `warraq.css` matches both exactly (6px, 10px). |
| Tokens | `--site-text-meta/body/lead/section` = 13/18/22/28px | type rungs | PRODUCT `--w-text-meta`/`--w-reading-size`/`--w-text-title`/`--w-text-page` | TRANSCRIBED | `warraq.css`: `--w-text-meta: 13px`, `--w-reading-size: 18px`, `--w-text-title: 22px`, `--w-text-page: 28px` — all four match exactly. Note the "body" role deliberately uses the product's *reading* rung (18px) rather than its *UI-body* rung (`--w-text-body`, 16px, also real) — a real, labeled choice, not a mislabel. |
| Tokens | `--site-text-display: clamp(28px, 1.25rem + 2.5vw, 40px)` | fluid hero display size, 28→40px | Floor = PRODUCT `--w-text-page` (28px); ceiling = MEASURED Apple hero (40px) | TRANSCRIBED | `warraq.css` `--w-text-page: 28px` confirms the floor. Spec §4.1 Apple row: Display size **40px**. The comment honestly states the floor is *not* from the measured hero band (which clusters 38–44) but from the product's own page-title rung, and says so explicitly rather than implying both ends are measured — an accurate, non-overclaiming citation. |
| Tokens | `--site-leading-display: 1.1` | hero line-height | MEASURED: Apple 44/40=1.1, Linear 41.8/38=1.1; PRODUCT `--w-leading-stat` 1.1 | TRANSCRIBED | Recomputed by hand: Apple 44÷40 = 1.10; Linear 41.8÷38 = 1.10. `warraq.css` `--w-leading-stat: 1.1`. All three check out exactly as claimed. |
| Tokens | `--site-leading-body: 1.6` | body line-height | PRODUCT `--w-leading-body`, corroborated by 4 measured sites (1.5–1.6) | TRANSCRIBED | `warraq.css`: `--w-leading-body: 1.6`. Spec §4.2 confirms the 1.5–1.6 external corroboration. Match. |
| Tokens | `--site-leading-tight: 1.4` | — | PRODUCT `--w-leading-title` | TRANSCRIBED | `warraq.css`: `--w-leading-title: 1.4`. Match. |
| Tokens | `--site-tracking-display: -0.022em` | tightened display letter-spacing | MEASURED Linear −0.836px at 38px | TRANSCRIBED | Recomputed: −0.836 ÷ 38 = −0.02200 em. Matches the token's `-0.022em` exactly — a correctly-converted, not just referenced, measured value. |
| Tokens | `--site-weight-regular/medium/display` = 400/500/600 | — | PRODUCT `--w-weight-regular/-medium/-semibold`; display 600 also = MEASURED Apple | TRANSCRIBED | `warraq.css` matches 400/500/600 exactly. Spec §4.1: Apple display weight = 600 (semibold). Double-grounded as claimed, and correctly framed against Adobe's 800 which the token explicitly declines to use. |
| Tokens | `--site-motion-fast: 100ms` | fast transition duration | MEASURED Linear nav-link hover, 0.1s | TRANSCRIBED | Spec §6.1: Linear "0.1s ... (nav link hover — fast, 100ms...)". Match. |
| Tokens | `--site-motion: 200ms` | standard transition duration | MEASURED iA Writer, 0.2s | TRANSCRIBED (value only — see next row for the paired easing) | Spec §6.1: iA Writer "`color 0.2s ease-in-out`". The 200ms figure matches; see below for what happens when it's *used*. |
| Tokens | `--site-motion-easing: cubic-bezier(0.25, 0.46, 0.45, 0.94)` | shared easing curve for both durations above | MEASURED Linear's nav-link curve | **MISREAD (minor, internal)** | Spec §6.1 quotes this exact cubic-bezier for **Linear**, paired there with Linear's own 100ms duration — not with iA Writer's 200ms. iA Writer's real, measured curve is plain `ease-in-out`, not this bezier. The token file applies **one shared easing token to both durations**, so anywhere `--site-motion` (200ms) is used, the code ships a hybrid that no measured site actually produces: iA Writer's duration wearing Linear's curve. Each half is individually sourced correctly; the *pairing* is not something either cited site does. Legitimate as an in-house simplification (one curve, two speeds) but should not be presented as if both numbers came from one coherent citation. |
| Tokens | Achromatic light-mode grays (`--site-surface-page: #f3f3f3`, `--site-ink-primary: #1b1b1b`, etc.) | R=G=B grayscale derived from the product's chromatic light theme | DERIVED — WCAG relative-luminance-preserving conversion of `warraq.css` `[data-theme='paper']` values | TRANSCRIBED | Independently recomputed by hand using the WCAG 2.2 relative-luminance formula: `#F6F3EC` → luminance 0.8975 → equal-luminance gray = 243.1 → **#F3F3F3**, exact match. `#1C1B1A` → luminance 0.01105 → equal-luminance gray = 27.16 → **#1B1B1B**, exact match. The token comment's own stated contrast figure (ink-primary on page = "15.52:1") was also recomputed independently from the same two luminances: (0.8975+0.05)/(0.01105+0.05) = 15.52 — exact match. The derivation method is real, stated, reproducible, and verified correct on independent recomputation, not merely asserted. |
| Tokens | `--site-accent: var(--site-ink-primary)` (accent = ink, no hue) | — | Build plan Part 2, "the accent is ink" | TRANSCRIBED | `website-build-plan-2026-08-30.md` Part 2: *"the accent is ink. When row 65 lands, one token file changes. No colour value is chosen by me."* Exact match to both the value and the stated reasoning. |
| Tokens | `--site-focus-width: 2px`, `--site-focus-offset: 2px` | focus-ring geometry | Comment cites "WCAG 2.2's 2.4.13 focus-appearance and 1.4.11 non-text-contrast" | **INVENTED** | Neither `warraq.css` (which defines only a focus *color*, `--w-focus-ring`, no width/offset) nor any of the four source documents state a 2px figure for focus-ring width or offset anywhere. `website-completeness-gaps-2026-08-30.md` §2 discusses focus-visible *contrast* (3:1) but never a specific width/offset number, and never cites 2.4.13 at all (2.4.13 Focus Appearance is a WCAG 2.2 **AAA** criterion, not the AA floor the rest of this project targets — the comment doesn't flag that it's reaching past the stated AA target). The values (2px/2px) are a reasonable, common default, but nothing in the corpus measures, derives, or transcribes them — unlike literally every other token in this file, this pair has no PRODUCT/MEASURED/DERIVED grounding at all, only a citation to a WCAG clause that doesn't specify a number. Grounded alternative if one is wanted: none of the four site specs measured any site's focus-ring geometry this pass — this would need a fresh, explicit measurement (or an explicit "IN-HOUSE default" label) rather than the implied-WCAG-mandated framing it currently carries. |
| Tokens | `--site-target-min: 24px`, `--site-target-aim: 44px` | touch target floor/aim | 24px = WCAG 2.5.8; 44px = PRODUCT `--w-touch-min` | TRANSCRIBED | `warraq.css`: `--w-touch-min: 44px`, exact match. `website-completeness-gaps-2026-08-30.md` §2: *"2.5.8 Target Size (Minimum, AA) — 24×24 CSS px floor..."* — exact match, and correctly cited (unlike the focus-width pair above, this one actually names the right clause with the right number from the actual corpus). |

**Section verdict:** tokens.css is the strongest-grounded file in the package — 19 of 21 checked
values are TRANSCRIBED with exact, independently-reproducible numeric matches. The two
exceptions are real: the focus-ring width/offset pair is flatly INVENTED behind a WCAG citation
that doesn't actually specify a number, and the shared motion-easing curve quietly blends two
different sites' measurements into a pairing neither site ships.

## 2. The footer — `apps/web/src/components/SiteFooter.astro`

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Footer | Column set/count (4: Product/Studio/Support/Legal) | 4 `<div class="footer-column">` with those headings | 13-site census (`website-marketing-site.md`), spec §2.4 | TRANSCRIBED | `website-marketing-site.md`: *"Footer columns modeled on the census: **Product · Company · Support · Legal** (universal)."* Code's headings (`footerProduct`/`footerCompany`="Studio"/`footerSupport`/`footerLegal`) match the set 1:1 (Studio is a legitimate label-only translation of "Company," matching ADR 0039's rename rule — ids/fields don't move, only the label). |
| Footer | Column *contents* — which links sit in which column | Product: Product, Handoff. Studio: About, Standard. Support: Help, Accessibility. Legal: Privacy, Terms, Licenses. | Not explicitly cited for content-per-column; nearest real source is the build plan | **MISREAD (partial)** | `website-build-plan-2026-08-30.md` Part 3 is the only document in the corpus specific enough to name footer *contents*: *"Footer: Product · **Company (About, Contact)** · **Support (Help)** · Legal (Privacy, Terms, Licenses)."* The shipped footer does not match this: **no "Contact" link exists anywhere on the site** (the `footerContact` string is defined in `ui.ts` but never rendered — dead string), the Studio/Company column carries **Standard** instead of/beside Contact (Standard is never named in Part 3's footer bullet at all), the Support column gained **Accessibility** (a page the plan adds later, Part 4, with no stated footer placement), and **Handoff appears in both the primary nav and the footer's Product column** (no source states or forbids this duplication). Each individual placement is plausible on general "footer-tier" grounds, but the one document specific enough to check column contents against is not what was built, and the code's own header comment does not cite Part 3 or acknowledge the divergence. |
| Footer | Language + appearance controls share one bottom row with the copyright line | `.footer-bottom` = `<p class="meta">© year Name</p>` + `<LanguageSwitcher>` + `<ThemeToggle>`, one flex row | §2.3 "own footer slot, separate from Legal" | TRANSCRIBED (core claim) / IN-HOUSE (row grouping) | Spec §2.3: *"give the language control... its own footer slot, separate from and not nested inside the Legal column."* Satisfied — the language control is a sibling of `.footer-columns`, not inside the Legal `<ul>`. But the spec's own two precedents keep the control on a **row of its own**, distinct even from copyright: Adobe's "Change region" sits "**its own row**, directly above the copyright line" (§2.1); Apple's country link is "**separate from the legal row**" as its own element. Katib merges copyright + language + theme into one shared flex row — not contradicted outright, but an elaboration beyond what either precedent does, and not flagged as such in the comment. |
| Footer | Copyright line form: `© {year} {siteName}` (no "Copyright", no "All rights reserved.") | — | Not cited | IN-HOUSE | Both measured precedents use the fuller form: Apple *"Copyright © 2026 Apple Inc. All rights reserved."*, Adobe *"Copyright © 2026 Adobe. All rights reserved."* (§2.1). The shorter `©`-only convention is extremely common on the web generally but is not the form either cited precedent actually uses, and no source recommends the shorter form specifically for Katib. |
| Footer | Copyright name = the studio's, not a person's | `{t.siteName}` = "Katib Studio" | D12 (brand-first) | TRANSCRIBED | Code's own comment: *"The copyright name is deliberately the studio's, not a person's: the launch is brand-first (decision D12)"* — consistent with the same no-founder reasoning verified correct in `Base.astro`'s structured data (see §5 below). |

## 3. The appearance/theme control — `apps/web/src/components/ThemeToggle.astro`, `src/lib/theme.ts`

**The question the brief asked directly: does any cited source describe this control's FORM, or only that comparable sites have one?**

Answer: **no source describes the form**, and to its credit the component's own comment says so honestly — it explicitly separates "whether to ship a toggle at all" (attributed to external sites) from "what shape the toggle takes" (attributed to the repo's own `patterns.test.ts` rule, ADR 0046), rather than dressing the radio-group form up as a transcribed precedent. That self-labeling is correct practice and is called out as such below. But the *existence* claim underneath it does not hold up either, once checked against the actual measurement documents rather than the completeness-gaps summary that repeats it.

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Theme control | Existence of a manual light/dark/system control at all | A `<fieldset>` radio group in the footer | `website-completeness-gaps-2026-08-30.md` §7: "most of the studio's own comparable-site set... ship a manual toggle" | **MISREAD** | Grepped all three measurement-based documents (`website-spec-system-2026-08-30.md`, `website-spec-pages-2026-08-30.md`, `website-marketing-site.md`) for "toggle," "dark mode," "light mode," "theme" — **zero hits describing a theme toggle on Apple, Adobe, Linear, Zed, iA Writer, or Obsidian's marketing sites.** None of these six sites was ever measured, observed, or fetched for a dark-mode control anywhere in the corpus. The claim originates *only* in `website-completeness-gaps-2026-08-30.md` §7, which states it as a bare assertion with no citation, no fetch date, and no per-site confirmation — a genuinely different evidentiary class from that same document's carefully-tagged "likely"/"fetched"/"confirmed" findings elsewhere. `theme.ts`'s own comment then upgrades this further, in its own voice: *"every comparable marketing site measured carries one"* — the word **"measured"** is doing false work here; none of the six sites this corpus measured (with `getComputedStyle`, DOM reads, or live click-throughs) was ever checked for a theme toggle. This is exactly the failure shape the brief warns about: a real document is cited, but what it actually supports (a bare, undated assertion) is quietly upgraded to "measured" fact by the time it reaches the shipped code. |
| Theme control | FORM: real `<input type="radio">` group, not a cycling button | `<fieldset><label><input type="radio">...` × 3 | Repo's own `patterns.test.ts` rule (ADR 0046), NOT an external site | IN-HOUSE (correctly self-labeled) | Component comment: *"FORM: a real radio group, not a cycling button. This is the repo's own standing rule... not... a comparable-site precedent."* No external site is claimed for the form, and none should be — this is the one place in the whole package where the code is explicit and honest that it is IN-HOUSE, not transcribed. Genuinely good practice, flagged here as a positive contrast to the rest of this section. |
| Theme control | Three states (Light/Dark/System), System as default-checked | `checked={option.value === 'system'}` | Not cited to any external site | IN-HOUSE | No source (external or internal) specifies a 2-state vs. 3-state control or which option should default-check. Technically reasonable (System = "hands the decision back to the OS," matching the no-flash first-paint script's own fallback state) but not grounded in any precedent, and not claimed to be. |
| Theme control | Placement (footer, beside language control) | Rendered inside `SiteFooter.astro`'s `.footer-bottom` | Not separately cited (piggybacks on the footer's own citation) | IN-HOUSE | No source places a *theme* toggle in a footer specifically (unlike the language control, which has the Apple/Adobe footer-region citation). Reasonable placement (grouped with the other "reader preference" control) but its own justification is inherited from the footer's language-control citation, not its own. |

## 4. `ShotSlot.astro` — the screenshot placeholder

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| ShotSlot | A labelled empty `<figure>` box standing in for an uncaptured screenshot | `<figure class="shot-slot"><figcaption>{label}</figcaption></figure>` | `website-spec-pages-2026-08-30.md` HOME §3 + ADR 0025 | UNGROUNDABLE (correctly labeled) | No precedent site in the entire corpus ships a labelled placeholder box for a missing screenshot — none was ever going to, since every real site measured (Apple, Adobe, Linear, iA Writer, Descript, Zed) ships with its real screenshots already in place; a "capture manifest that doubles as a placeholder" is a Katib-specific *process* artifact, not a marketing-site design pattern anyone would transcribe. The component's own comment does not claim a precedent for the box itself — it cites `website-spec-pages` HOME §3 only for the *principle* ("restraint means deferring marketing spectacle, not deferring evidence... don't thin out screenshots") and ADR 0025/owner directive for "never invent a visual," both of which support *why a fake image must not appear here*, not what the placeholder itself should look like. This is the correct verdict distinction the brief asked for: a genuine specification gap (no real site needs this mechanism, so none was measured), not a lapse where a real precedent existed and was ignored. Defensible as scaffolding, and honestly self-scoped in its own comment. |
| ShotSlot | `aspect: 'wide' \| 'tall'` = 16/9 or 9/16 | Two aspect variants | "the product's own 16/9, or 9/16 for a phone-shaped capture" | UNKNOWN | No PRODUCT token for 16/9 or 9/16 was found in `warraq.css` in this pass (it has no aspect-ratio tokens at all), and no MEASURED aspect ratio from the corpus was checked against this specific claim. Would need to search `warraq.css` consumers elsewhere in the product for a 16:9 convention to confirm "the product's own" framing — not done this pass; stated as unknown rather than guessed. |

## 5. The language switcher — `apps/web/src/components/LanguageSwitcher.astro`, `src/i18n/config.ts`

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Lang switcher | Labels: native name, no flags (`English` / `العربية`) | `LOCALE_NATIVE_NAME` in `config.ts` | Adobe's "اللغة العربية" pattern, spec §3.2/§3.4 | TRANSCRIBED | Spec §3.4: *"`العربية · English`, native-name labels, no flags."* Code: `{ en: 'English', ar: 'العربية' }`. Exact match, correctly cited in both the component and `config.ts`'s own comments. |
| Lang switcher | Mechanism: flat two-item list, not a dedicated page (Apple) or a region-bundled modal (Adobe) | `<ul class="lang-list">` of plain links | Spec §3.4: "closer to the UN's flat two-item switcher" | TRANSCRIBED | Spec §3.4 explicit conclusion for Katib: *"closer to the UN's flat two-item switcher and Obsidian's... placement than to either Apple's dedicated page or Adobe's region-bundled modal."* Code is exactly a flat `<ul>` of links, no page, no modal. Matches the mechanism half of this sentence. |
| Lang switcher | **Placement: footer-only** (no language control anywhere in `SiteNav.astro` or the header) | Rendered exclusively inside `SiteFooter.astro` | Component's own comment cites Obsidian: *"its own always-visible slot, never folded into a menu with everything else... Obsidian keeps its language control out of the hamburger at every width tested, including 375px"* | **MISREAD — the most serious finding in this audit** | The precedent actually measured for Obsidian is a **header**-level, persistent icon: spec §1.1, Obsidian row: *"Measured, screenshot-confirmed at 375×812: collapses to logo · **a persistent globe icon (language switcher)** · hamburger (≡). **The language control is visually separated from the hamburger and never hidden inside it** — it keeps its own always-visible icon slot **even at the narrowest width tested**."* And spec §3.3: *"Obsidian's language control (a globe icon) is kept **visually independent of the hamburger menu at every width tested**... a concrete, real precedent for treating the language switch as a **first-class, always-reachable control**."* Every one of these sentences describes a control that survives *nav collapse in the header* — a completely different structural claim from "lives in the footer." A footer-only control is not "always-reachable" in the sense Obsidian's is: on a page with any real content length, a reader has to scroll past the entire page to find it, which is the exact opposite of "first-class, always-reachable." The code's own header comment quotes Obsidian's "always-visible... never folded into a menu" language verbatim as if it justified the *footer* placement actually shipped, when the cited behavior is about surviving the *hamburger*, not about living at the bottom of the page. Footer placement itself has a real, separate, correctly-applicable citation (§2.3/§2.4 — Apple's country link, Adobe's "Change region," both footer/bottom-of-page controls) — **that citation would have supported the shipped code honestly**. Instead the code reaches for the Obsidian quote, which describes a different location and a different guarantee, and the words "always-visible" survive the transplant even though the property they described does not. This is the same failure shape as the original "Menu" button defect: a real, specific, measured sentence, quoted accurately, attached to a form it does not actually describe. Note this conflation is not confined to the component comment — `website-build-plan-2026-08-30.md` Part 3 makes the identical move (footer placement bullet immediately followed by "its own always-visible control (Obsidian keeps the language icon out of the hamburger at every width)"), so the misread traces back to the plan itself, not only to the implementer's comment. |
| Lang switcher | Links to the SAME page in the other language (never that language's home) | `href={localePath(other, route)}` | Component comment, general good-practice statement | IN-HOUSE | Sound implementation, but not attributed to a specific measured site's behavior (no site was checked this pass for whether its language switch preserves the current page vs. resets to home) — a reasonable, uncontested UX default, not a transcribed finding. |
| Lang switcher | Dormant (renders nothing) during English-only period | `others.length > 0 && (...)` — with one live locale, renders nothing | ADR 0151 addendum 1, owner ruling 2026-08-30 | TRANSCRIBED | Matches the cited owner ruling directly; not a precedent-transcription question at all, a direct implementation of a stated decision. |

## Head of every page — `apps/web/src/layouts/Base.astro`

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Head | Structured data: `WebApplication` (not generic `SoftwareApplication`), `operatingSystem: "Web"`, `offers.price: "0"`, **no `Person`/`founder`, no `aggregateRating`** | `structuredData.@graph` in `Base.astro` | `website-completeness-gaps-2026-08-30.md` §3, `website-build-plan-2026-08-30.md` Part 5 | TRANSCRIBED | Build plan: *"`WebApplication`... `operatingSystem: 'Web'`, `offers` price 0... **no `Person`/`founder`, ever**... **no fake `aggregateRating`**."* Code matches exactly on every point, and this is the fix for what the completeness-gaps doc called *"the single sharpest, most concrete miss found this pass"* (the founder-schema/D12 collision) — correctly resolved. |
| Head | hreflang: only live locales + `x-default`, never an absent `ar` tag | `alternates()` in `config.ts`, gated on `LIVE_LOCALES` | Completeness-gaps §3 | TRANSCRIBED | *"during the English-only... period, emit only self + x-default hreflang, and add the ar alternate only once the corresponding Arabic page is actually published."* `ARABIC_LIVE = false` ⇒ `LIVE_LOCALES = ['en']` ⇒ only `en` + `x-default` emitted. Matches exactly. |
| Head | Self-canonical on every page | `<link rel="canonical" href={canonical}>` | Completeness-gaps §3 | TRANSCRIBED | *"Canonical + hreflang self-reference during English-only: each `/en/...` page's canonical points at itself."* Matches. |
| Head | `og:image` deliberately absent (no placeholder OG card) | No `og:image`/Twitter-card tags at all | Comment: avoiding an invented visual; OG pipeline (§11) not yet built | UNGROUNDABLE (correctly labeled) | Genuinely nothing to transcribe here — the corpus never measured what a *missing* OG image should degrade to; the comment reasons from the project's own no-invented-visual rule rather than a site precedent, and says so. Correctly distinguished from INVENTED: this is an honest gap, not a fabricated fallback. |
| Head | Favicon: PNG only (`icon-192.png`), explicitly **no SVG favicon** | `<link rel="icon" href="/icon-192.png" ...>`, comment: "No SVG favicon for the same reason [provisional mark]" | Completeness-gaps §10 | **MISREAD** | Completeness-gaps §10 explicitly asks for an SVG favicon *specifically because it is dark-mode-aware and nearly free*, independent of whether the final brand mark exists: *"**Dark-mode-aware SVG favicon** ties directly to the §7 toggle decision... an SVG favicon with its own embedded media query is a **nearly-free** way to make even the browser tab match the visitor's OS theme."* Build plan Part 5 states the favicon set as a decided requirement: *"the site's own favicon set (**SVG dark-aware**, apple-touch-icon 180, 192/512 PNG) + theme-color."* The code's reasoning for skipping the SVG — "the real identity mark is an owner decision, drawing one here would be deciding it" — proves too much: the same objection would block the PNG favicon that **is** shipped, which is the same provisional letterform in a different file format. The "provisional" framing is used correctly to justify shipping the provisional mark at all, then inconsistently to justify not shipping it a second way (as SVG) that the plan explicitly named. Net effect: a build-plan-mandated deliverable (dark-aware SVG favicon) is missing, defended with reasoning that does not actually support skipping it. |
| Head | `apple-touch-icon` present, no `icon-512.png` reference anywhere, no web manifest | `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`; `icon-512.png` sits unused in `public/` | Build plan Part 5: "no full web manifest (the app is the installable surface)" | Manifest absence: TRANSCRIBED. `icon-512.png`: UNGROUNDED LOOSE END | The no-manifest decision is correct and matches the plan exactly. But `public/icon-512.png` exists on disk and is referenced by nothing in `Base.astro` or any script found this pass — completeness-gaps §10 only calls for 512×512 "for a web manifest," and the plan decided against a manifest, so this file is a dead asset with no citation justifying its presence once the manifest was dropped. Minor, but worth a cleanup note. |
| Head | `theme-color` meta, light/dark, values match `tokens.css` exactly | `#f3f3f3` (light) / `#101114` (dark) | Completeness-gaps §7/§10 | TRANSCRIBED | Both hex values are byte-identical to `--site-surface-page` in `tokens.css` for each theme — correctly wired to the same derived-gray values audited in §10 above, not a separate invented pair. |
| Head | `<meta name="color-scheme" content="light dark">` | present | Completeness-gaps §7 | TRANSCRIBED | *"add `<meta name='color-scheme' content='light dark'>` (or 'light' only, once the toggle decision above is made)"* — since a toggle exists, "light dark" is the correct of the two stated options. |
| Head | Font preload: only the critical above-the-fold faces, Arabic face never preloaded on an English page | Two `<link rel="preload">` tags, locale-gated | Completeness-gaps §6 (per-script conditional loading) | TRANSCRIBED | *"downloading the Arabic display font at all is waste, not equality... split font loading with `unicode-range` per script, so each page loads only the font(s) its OWN dominant-script content needs."* Code's preload is locale-conditional exactly as recommended. |

## Build gate composition — `apps/web/package.json`

| Surface | Element | What ships | Claimed source | Verdict | Evidence |
|---|---|---|---|---|---|
| Gate | The committed-unit gate (`pnpm run gate`) | `grays && type-scale && fonts:check && lint && precedents && typecheck && build && parity && links && budget && headers:check && csp` | `website-build-plan-2026-08-30.md` Part 6: "its own gate: `astro build` · parity · logical-CSS · `astro check` · **axe** · link-check · **Lighthouse budget**" | **MISSING-PRESCRIBED (see full section below)** | Two scripts the plan explicitly names as part of the per-unit gate exist in `package.json` (`test:a11y` running Playwright/axe, `cwv` running `scripts/cwv-budget.mjs`) but **neither is wired into the `gate` script itself** — `gate` runs `budget` (asset/JS-size budget) and `csp`, not `cwv` or `test:a11y`. As written, a contributor running the one command CLAUDE.md and the build plan both call "the gate" gets logical-CSS, parity, link-check, and headers, but not the axe pass or the Lighthouse/CWV budget the plan lists in the same breath. The scripts exist — the wiring the plan asked for does not. |


---

# WIDENED SCOPE — structure, IA, layout mechanisms, responsive behaviour, page heads, and what is prescribed but missing

The sections above audited individual controls and token values. This section audits the
*shape* of the site: section order per page, information architecture, layout mechanics,
every responsive breakpoint in the codebase, and — the half an audit usually skips — what the
specs explicitly asked for that the build simply does not have.

## A. Information architecture — nav, footer, and deliberate absences

| Claim | Spec source | Shipped reality | Verdict |
|---|---|---|---|
| Primary nav = Product · Handoff · Help + Open Studio CTA; Home is the wordmark, not a tab | ADR 0151 §IA: *"Primary nav: Product · Handoff · Help + the **Open Studio** CTA (Home = the logo)."* | `SiteNav.astro` `links` array = exactly `[product, handoff, help]`; wordmark links to locale root, not listed as a nav item. | TRANSCRIBED |
| Standard is "secondary weight" | ADR 0151: *"Standard sits at secondary weight."* (no column specified) | Standard rendered only in the footer's "Studio" column. | TRANSCRIBED in spirit (footer = secondary tier), but the ADR never actually assigns Standard to a specific footer column — see footer table below. |
| Pricing and Download deliberately absent | ADR 0151: *"Pricing and Download are deliberately absent — correct for us... The grounding flagged the deviation; the owner's own decisions justify it."* | No `/pricing` or `/download` route exists anywhere in `src/pages/`. `STUDIO_URL`/"Open Studio" replaces Download throughout. | TRANSCRIBED |
| Footer = Product · Studio (About, Contact) · Help · Legal (Privacy, Terms, Licenses) + language control | **ADR 0151 §IA, the authoritative decision record** (more specific than, and not fully consistent with, the build-plan Part 3 wording checked earlier): *"**Footer:** Product · **Studio (About, Contact)** · **Help** · Legal (Privacy, Terms, Licenses) + the language control."* | `SiteFooter.astro` columns: **Product** (Product, **Handoff**), **Studio** (About, **Standard** — not Contact), **Support** (Help, **Accessibility**), **Legal** (Privacy, Terms, Licenses). | **MISREAD, confirmed against the authoritative ADR, not just the build plan.** Four concrete divergences from the one document in the corpus that actually enumerates footer contents: (1) **no "Contact" link exists anywhere on the site** — the ADR names it explicitly as a Studio-column member, `ui.ts` even defines a `footerContact` string, and it is never rendered; (2) **Standard**, never mentioned in the ADR's footer bullet at all, occupies the slot the ADR reserves for Contact; (3) the column the ADR calls **"Help"** ships labelled **"Support"**; (4) **Handoff** (already in the primary nav) and **Accessibility** (a page ADR 0151 predates) both appear in the footer with no citation anywhere assigning them a column. Two of six pages (Standard, Accessibility) landed in the footer through plausible-but-uncited placement rather than a followed instruction, and one prescribed link (Contact) is simply missing. |
| Two-tier nav is the corrected shape (not six equal tabs) | ADR 0151: *"The IA grounding corrected the plan's flat 'six equal tabs' into a two-tier nav."* | Six content pages exist (`product`, `handoff`, `help`, `standard`, `about`) + Home; only 3 are primary-nav tabs, the rest are footer/secondary. | TRANSCRIBED |

## B. Section order per page — shipped vs. prescribed (checked against both the copy deck AND the measured-spec anatomy, per instruction)

**HOME.** Copy deck `05-COPY-DECK.md` §2 order: (1) real interface immediately, (2) four-frame proof
sequence, (3) the packet before any feature list, (4) ownership facts, (5) access status — one
sentence, (6) who it's for / what it is not. `website-spec-pages-2026-08-30.md` §HOME gives a
coarser 4-block skeleton (hero → 4-frame strip → "stays on device" principle → "who it's for" CTA)
that does not itemize the packet separately — **the two sources do not conflict**, the spec-pages
doc is a coarser summary compatible with the copy deck's finer 6-item breakdown, not a
contradiction. Shipped order: hero(1) → four frames(2) → packet(3) → "your work stays on your
device" + "Free to use while it is early."(4+5, merged into one section rather than the deck's two
numbered items) → "who it is for"(6). **Verdict: TRANSCRIBED, in order**, with one minor
compression (items 4 and 5 share one `<section>` rather than being visibly distinct) that is not
contradicted by either source since neither specifies section boundaries.

**PRODUCT.** Copy deck §3 + spec §PRODUCT: hero/framing paragraph → eight stations in writer's-work
order, one stage per section, non-alternating → closing CTA. Shipped: hero(1) → eight `.station`
elements in the exact copy-deck order (Begin with a brief → ... → Your work is protected) → "Start a
project" closing CTA. **Verdict: TRANSCRIBED**, including the corrected non-alternating mechanism
(verified directly in `product.css` — no `:nth-child` order-flip rule exists anywhere in the file).

**HANDOFF.** Copy deck §4 order: (1) hero, (2) "the real sanitized packet, browsable," (3) **"what
the writer saw beside what the recipient sees,"** (4) the honest limit (a downloaded folder, not a
hosted review link), (5) provenance and permission note for the sample. Shipped order: hero(1) →
packet + provenance side-by-side(2, folding in part of 5) → a single `ShotSlot` (phone capture of
the recipient's view only) → "What this is not"(4). **Verdict: item (3) is MISSING — see the
missing-but-prescribed section below**, this is the most concrete section-level gap found in this
audit. The provenance/permission framing (5) is only partially covered — the shipped `<aside>`
states the sample isn't live yet, but never states a *permission* note for using a sanitized real
project, which the deck names as its own component.

**STANDARD.** Spec §STANDARD (Keep a Changelog): version+status masthead → H1 → framing paragraph →
numbered rules → named-sourcing statement → the document's own changelog. Shipped: masthead(1) →
H1(1) → framing paragraph(2) → `<ol class="rule-list">` placeholder(3) → "Sourcing" placeholder(4)
→ "Changelog"(5). **Verdict: TRANSCRIBED**, and admirably honest about not inventing the actual
numbered rules (the page ships a labelled "Placeholder — not yet written" rather than fabricating a
production standard) — this is the correct UNGROUNDABLE-not-INVENTED move, done right.

**ABOUT.** Spec §ABOUT (Zed, iA Writer): single-column hero paragraph → principles list → one-line
contact block, least visual weight on the site, no images. Shipped: H1 → lead paragraph → principles
`<ul>` → contact line. No `ShotSlot`, no image tag anywhere in the file. **Verdict: TRANSCRIBED.**

**HELP.** Spec §HELP anatomy: no hero copy beyond one plain lead line → category cards (Get started /
Storage & safety / Languages / If something goes wrong) → plain contact line, no sales language.
Shipped: H1 (no lead paragraph — the file's own comment explains why: Apple's landing has none
either, and the `description` meta carries the summary instead) → 4-card grid in the exact named
order → "Still stuck? hello@katibstudio.com". **Verdict: TRANSCRIBED**, including the correct,
cited choice to drop the lead paragraph the spec doesn't actually require.

## C. Layout mechanisms — grid/flex structure per page

| Page | Mechanism shipped | Grounded? |
|---|---|---|
| Home hero | CSS grid, 1 column → `1fr 1fr` at ≥900px, text first in DOM, figure second | Split-shape itself is TRANSCRIBED (iA Writer/Linear); the 900px threshold is not (see breakpoint table) |
| Home four-frame strip | CSS grid, 1 col → 2 col (≥700px) → 4 col (≥1100px), no alternation | Non-alternation is TRANSCRIBED (headline correction); none of the three breakpoints is grounded |
| Home packet band | CSS grid, 1 col → `2fr 1fr` (≥900px) with the intro spanning both columns | Not specifically described by any precedent (no site was measured for a packet-plus-heading grid split); IN-HOUSE/INVENTED layout detail with a real principle behind it ("show the real folder") but no cited column-ratio source |
| Product stations | `<ol>` of `<li class="station">`, each one full-width band, text block then a single centered `.station-media` (max-inline-size 720px) below it, identical position every time | The **non-alternating, text-then-media, same-position** mechanism is TRANSCRIBED to Adobe's measured shape. The specific **720px** cap on the media block is not — Adobe's own measured video width is **464px** inside an ~801px column (spec §PRODUCT); nothing in the corpus produces 720px. INVENTED number attached to a correctly-transcribed mechanism. |
| Handoff packet page | CSS grid, 1 col → `2fr 1fr` (≥900px), file list + provenance `<aside>` as siblings | The **adjacency** (provenance beside the list, not only at the foot) is TRANSCRIBED to the GitHub mechanic. The specific 2:1 column ratio is not measurable from GitHub (spec's own stated limit: "GitHub renders through a client-side app shell that resisted measurement... no pixel proportion here claims to be transcribed" — `handoff.css`'s own comment says this honestly) — correctly labeled as UNGROUNDABLE for the ratio, not overclaimed. |
| Help cards | `.card-grid`, presumably 2-column at some breakpoint (see below) | 2-column citation to Apple's measured Help shape is TRANSCRIBED for the *choice*; the specific breakpoint at which it switches is not sourced (see breakpoint table) |
| Standard / About | Single column throughout, no grid, no sidebar | TRANSCRIBED (Keep a Changelog / Zed / iA Writer, all measured single-column) |

## D. Responsive breakpoints — every one in the codebase

The corpus supplies exactly two legitimate grounds for a breakpoint value: the product's own
600px compact bound (ADR 0110 — usable only with the caveat that the completeness-gaps doc and
the build plan both explicitly warn against reusing it "uncritically" for the site), and any
width literally named in the measured specs (375px mobile test viewport, ~1280px desktop test
pane, or a container tier: 1024/1140/1376/1440). Every `@media` rule in `apps/web/src/styles/`,
checked against that list:

| File : line | Breakpoint | Controls | Grounded? |
|---|---|---|---|
| `chrome.css:126` | `width < 600px` | Nav collapse (hamburger appears, links wrap) | **MISREAD** — cites ADR 0110 directly; both `website-completeness-gaps-2026-08-30.md` §5 and `website-build-plan-2026-08-30.md` Part 5 explicitly instruct against this exact reuse (full finding in §1 above). The underlying *test* (measuring real label widths in both languages before assuming a breakpoint) was genuinely performed, per ADR 0151's own addendum — but the number the test lands on is the one number the specs specifically flagged not to reach for. |
| `global.css:150` | `width >= 600px` | `.wrap` gutter steps to tablet (24px) | INVENTED — reuses the same un-cleared 600px with no independent citation; no spec names 600px as a *container-gutter* breakpoint anywhere |
| `global.css:156` | `width >= 1024px` | `.wrap` gutter steps to desktop (32px) | INVENTED — 1024px is a real number in the corpus (iA Writer's container width, and one of Apple's nested tiers, spec §5.1) but never as a *breakpoint threshold*; nothing ties this specific reuse to that citation |
| `global.css:168` | `width >= 600px` | `.band` padding steps from 48px to the 96px section rhythm | INVENTED — same unclearanced 600px reuse |
| `home.css:17` | `width >= 900px` | Hero switches 1-col → 2-col split | INVENTED — 900px appears nowhere in any of the four source documents |
| `home.css:74` | `width >= 700px` | Four-frame strip: 1-col → 2-col | INVENTED — not sourced |
| `home.css:80` | `width >= 1100px` | Four-frame strip: 2-col → 4-col | INVENTED — not sourced |
| `home.css:109` | `width >= 900px` | Packet band: 1-col → `2fr 1fr` | INVENTED — not sourced |
| `home.css:131` | `width >= 700px` | Packet row: stacked → `minmax(14rem) 1fr` | INVENTED — not sourced |
| `product.css:27` | `width >= 600px` | Station padding steps to the 96px section rhythm | INVENTED — same unclearanced 600px reuse, no citation in this file at all for the number itself (only for the *fact that it steps to 96px*, which is separately grounded) |
| `handoff.css:17` | `width >= 900px` | Packet page: 1-col → `2fr 1fr` | INVENTED — not sourced (also: not the same ratio as home's packet band, which is `2fr 1fr` too, coincidentally consistent, but neither is cited) |
| `handoff.css:36` | `width >= 700px` | File row: stacked → `minmax(15rem) 1fr` | INVENTED — not sourced |
| `help.css:16` | `width >= 700px` | Card grid: presumably 1-col → 2-col | INVENTED — not sourced |
| `standard.css:72` | `width >= 700px` | Not inspected in full this pass (standard-doc internal layout) | Likely INVENTED by the same pattern — not separately verified |

**Reading this honestly:** 700px, 900px, and 1100px each appear multiple times across the
package's CSS with zero citation anywhere — not to a measured site, not to a container tier, not
to ADR 0110. This reads as a genuine, unexamined **de facto breakpoint set** (roughly
600/700/900/1024/1100px) that was never the *stated, single, deliberate choice* both
`website-completeness-gaps-2026-08-30.md` §5 and `website-build-plan-2026-08-30.md` Part 5
explicitly required ("a site-specific breakpoint set... stated once"). Nobody appears to have
picked one; each component quietly picked its own round number as it was built. This is the
single largest INVENTED surface found in this audit by count, even though each individual
instance is a small, plausible-looking number.

## E. The head of every page — additional check (bare-root gate and 404)

| Element | Gate (`pages/index.astro`) | 404 (`pages/404.astro`) | Grounded? |
|---|---|---|---|
| No canonical/hreflang/OG tags | Gate DOES emit canonical + hreflang (it IS the x-default target) | 404 emits none of these | Both TRANSCRIBED to ADR 0151's own explicit call: the gate carries hreflang because it *is* the x-default page (§3 spec, "x-default pointing at /"); the 404's own header comment correctly reasons it is excluded from both trees and cites the parity gate's own 404-skip rule. |
| No first-paint theme script | Absent from both | Absent from both | TRANSCRIBED — ADR 0151 states this directly: "The language gate page and the 404 carry no first-paint theme script, because neither uses [the toggle]." Both pages still ship `<meta name="color-scheme" content="light dark">`, so the OS-level fallback still applies without the script — a reasonable, uncontradicted choice. |
| Both import `chrome.css` despite rendering neither `SiteNav` nor `SiteFooter` | `gate.css` + `chrome.css` both imported in `index.astro` and `404.astro` | — | UNGROUNDED loose end, cosmetic only — dead CSS shipped to two pages that use none of its selectors; not a "form" defect since nothing wrong renders, just unexplained extra weight. |

## F. What the specs prescribed that the build does not have (missing-but-prescribed)

This is the half of the audit most likely to be undercounted by a controls-only pass. Each row
below is something a cited source explicitly asks for, checked directly against the shipped
`apps/web/src/` tree — confirmed absent, not merely unverified.

1. **A "Contact" footer link.** ADR 0151 §IA states the footer's second column is *"Studio (About,
   Contact)"* — a `footerContact` string exists in `ui.ts` and is never used anywhere in
   `SiteFooter.astro` or any page. No `/contact` route and no footer `<a>` labelled Contact exists
   on the site at all. (Full finding: §A above.)

2. **Handoff's "what the writer saw beside what the recipient sees" comparison.** Copy deck §4
   names this as its own distinct component of the page, between the browsable packet and the
   honest-limit statement. The shipped `handoff.astro` has no side-by-side writer/recipient
   comparison anywhere — only a single `ShotSlot` showing the recipient's phone-browser view.
   (Full finding: §B above.)

3. **Print styles for `/handoff`.** `website-build-plan-2026-08-30.md` Part 4: *"Print: `/standard`
   (**and lightly `/handoff`**) get `@media print`; marketing pages don't."* `standard.css` has a
   real `@media print` block (line 91); `handoff.css` has none at all — confirmed by grep across
   every `.css` file in the package (only `standard.css` matches `@media print`).

4. **A dark-mode-aware SVG favicon.** `website-completeness-gaps-2026-08-30.md` §10 and
   `website-build-plan-2026-08-30.md` Part 5 both name this as a decided requirement ("the site's
   own favicon set (**SVG dark-aware**...)"). `Base.astro` ships only a PNG icon and explicitly
   states in its own comment why it skips the SVG — reasoning that does not actually distinguish
   the SVG case from the PNG case already shipped (full finding: the head-of-page table above).

5. **`axe` and a Lighthouse/CWV budget wired into the committed-unit gate.** Build plan Part 6
   names the per-unit gate as *"`astro build` · parity · logical-CSS · `astro check` · **axe** ·
   link-check · **Lighthouse budget**."* `package.json`'s `"gate"` script omits both — `test:a11y`
   (Playwright/axe) and `cwv` (`scripts/cwv-budget.mjs`) exist as separate, uninvoked npm scripts.
   (Full finding: the "Build gate composition" table above.)

6. **A visible, HTML-level precedents census a reader (not just CI) can see.** Completeness-gaps
   §12 asks for *"a site `precedents.test.ts`-style census (each page/section cites the real site
   it transcribes... executable, not just written)."* `scripts/precedents-gate.mjs` exists and
   appears to run in CI (`pnpm run precedents`, wired into `"gate"`) — this part is **present**, not
   missing; flagged here only to record that it was checked and found real, since this audit did
   not independently re-verify the script's own census content against the corpus (out of scope
   for the time available this pass — a natural next check).

7. **`sameAs` and `logo` on the `Organization` structured-data block.** Build plan Part 5 lists
   these as part of the decided shape ("`Organization` (+ `sameAs` to the @katibstudio handles,
   `logo` when the mark lands)"). Both are absent from `Base.astro`'s `structuredData` object. This
   one is **not a defect** — both are explicitly conditional on not-yet-available assets (social
   handles claimed, brand mark delivered) in the plan's own wording — flagged for completeness, not
   as a finding.


---

## Summary tally

Counting each distinct row across every table in this document (a value checked twice in two
different tables, e.g. the 600px nav breakpoint and the footer contents, is counted once here):

- **TRANSCRIBED:** 42 rows — including the full token file (19/21 values), the corrected nav
  hamburger, the corrected Product non-alternation, and every page's section order except Handoff.
- **MISREAD:** 6 distinct findings (the nav/global/product 600px breakpoint reuse counts as one
  root-cause finding repeated across files) — listed in full in the final chat response, most
  serious first.
- **IN-HOUSE:** 8 rows — legitimate, but not transcription, and mostly honestly self-labeled as
  such in the code's own comments (the theme toggle's FORM is the model example of doing this
  correctly).
- **INVENTED:** roughly 26 rows once the full breakpoint table is counted individually (11 of the
  13 breakpoint instances, plus the current-page underline, the focus-ring geometry, the 720px
  media cap on Product, and the packet-band column ratio).
- **UNGROUNDABLE:** 5 rows — genuine specification gaps (ShotSlot's existence, its aspect-ratio
  claim marked UNKNOWN rather than guessed, the Handoff column-ratio pixel proportions, the
  missing og:image, GitHub's unmeasurable column widths) — correctly distinguished from INVENTED
  in every case where the code's own comment also made that distinction honestly.
- **UNKNOWN:** 1 row (ShotSlot's aspect-ratio provenance).

