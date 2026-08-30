# Next-session launcher — 2026-08-30 (the public website)

_The live session entry point (ADR 0109). Read this, then the two window records
(HANDOFF, NOW), then the build plan below. The whole of this session was the public
website; this launcher hands off that work mid-flight — the full plan is written and
committed, awaiting the owner's review; no rebuild code has been written yet, on purpose._

## The one job

Build the Katib Studio public marketing website (`katibstudio.com`), a NEW surface,
`apps/web`, separate from the app. **The complete, grounded plan already exists** —
[`website-build-plan-2026-08-30.md`](website-build-plan-2026-08-30.md). Do not re-plan it.
The job is to BUILD it, from that plan, the disciplined way — after the owner has approved
the plan.

## The method that is binding here (the owner corrected this HARD this session — do not repeat the mistakes)

1. **Provenance is the acceptance test, not appearance.** Every value, layout, section, and
   string traces to a cited real source (a named real site measured, an official doc, the
   product's own tokens/records) or it does not ship. "Looks fine / doesn't look AI" is
   CIRCULAR and is NOT the test — the owner said so explicitly. (Memory:
   [[owner-website-is-credibility-proof]].)
2. **Transcribe-then-build, never build-then-cite.** This session's first attempt built a
   generic layout and bolted precedent NAMES on afterward, then patched the defects — the
   owner called it lazy and discarded it. The plan is built FROM real transcribed anatomy
   (`website-spec-*` files below). Build FROM the plan; do not improvise UI and cite later.
3. **Do not personalize, do not ask "do you want."** The site is for the PUBLIC, judged by
   the standard, not the owner's preference. When you don't know how something is really
   built: research and ground it (corpus-first, then the web), never improvise. (Memories:
   [[owner-de-personalization-trap]], [[owner-familiar-patterns-no-inventing]],
   [[owner-research-first-design]].)
4. **The claim ledger governs every string** — Part 1 of the plan. Never overclaim (no
   "Arabic interface," no "WCAG compliant," "WebKit not Safari," translation is hand-written
   not AI, mobile in progress, colour unsettled, "Promise" ambiguous → use Setup/Payoff,
   etc.). Every string also passes the 60-sign AI-writing catalog
   ([`ai-writing-signs.md`](ai-writing-signs.md)). (Memory: [[owner-no-ai-sounding-copy]].)
5. **Commit every unit when its gate is green** (CLAUDE.md), each its own commit, records in
   the same commit. Ground the implementation and write the spec BEFORE code — never
   code-first.

## Current state (verify against `git log` — HEAD at handoff: `ff1c73a`)

- **The full plan is committed** (`ff1c73a`) and delivered to the owner for review. **No
  rebuild code exists yet.** The FIRST thing to check next session: **has the owner approved
  the plan, or asked for changes?** If changes — revise the plan first. If approved — execute.
- **The improvised `apps/web` skeleton (commits `5b01ce1`, `76daf01`, `3b540de`) is DISCARDED
  by owner directive — wholesale, not patched.** The rebuild's first step is to remove it
  (an honest "discard the improvised skeleton" commit, ADR 0045's record-the-false-start
  precedent), then build fresh from the plan.
- All website owner-decisions are resolved or deferred with a defined path (see below and the
  launch folder's [`10-OWNER-DECISIONS.md`](../../../KATIB-STUDIO-360/10-OWNER-DECISIONS.md)):
  D1 free early release · D2 general writing studio · D4 no Arabic slugs · D5 استديو الكاتب ·
  **D12 brand-first** (product-led About, private repo, neutral proof project) · D7 Cloudflare
  Web Analytics public-site-only.

## The build queue (execute ONLY after the owner approves the plan) — from the plan's Part 6

1. **Discard `apps/web`** wholesale (its own commit).
2. **Foundation** — the package; Astro i18n (`/en/`+`/ar/`, no bare root, `/`=language gate);
   the grounded design tokens (plan Part 2); fonts (conditional per-script load +
   metric-matched fallbacks); the first-paint theme script + toggle; the parity gate +
   logical-CSS + a11y + link + Lighthouse gates; the precedents census.
3. **Chrome** — Base layout (head: lang/dir/canonical/hreflang-staged/OG/`WebApplication`+
   `Organization`-**no-founder**/theme-color/favicon), nav (iA-Writer no-hamburger first,
   Linear CTA-persistent fallback), footer, language switcher (own slot), skip link.
4. **Pages** — Home, Product (**non-alternating** — the zigzag was invented), Handoff
   (browsable + provenance), Standard (single-column + print), About (product-led, least
   visual weight), Help, Accessibility Statement, Privacy/Terms/Licenses, bilingual 404.
5. **Assets** — Playwright screenshot capture (seeded neutral project, en + ar), Satori
   bilingual OG generation.
6. **Deploy surface** — `katib-web` Worker + language-gate Worker (shared header helper — the
   `_headers`-doesn't-cover-Worker-responses seam), `_headers` (immutable hashed), sitemap,
   `security.txt`.
   Each unit: its own gate green + `pnpm -r typecheck` + the repo gate; records the house way
   (an ADR revising 0151, roadmap, NOW, corpus).

## The durable grounding (all in the repo now — do NOT re-research; "research once, keep it")

- **The plan:** [`website-build-plan-2026-08-30.md`](website-build-plan-2026-08-30.md) — the synthesis; start here.
- **Site system** (nav/footer/switcher/type/spacing/motion, measured): [`website-spec-system-2026-08-30.md`](website-spec-system-2026-08-30.md).
- **Per-page anatomy** (incl. the corrected Product page): [`website-spec-pages-2026-08-30.md`](website-spec-pages-2026-08-30.md).
- **Completeness gaps** (a11y/CWV/SEO/security/theming/assets/testing): [`website-completeness-gaps-2026-08-30.md`](website-completeness-gaps-2026-08-30.md).
- **IA + About + association:** corpus [`research/website-marketing-site.md`](../research/website-marketing-site.md); implementation audit [`website-implementation-grounding-2026-08-30.md`](website-implementation-grounding-2026-08-30.md).
- **Product truth / claim ledger:** plan Part 1 (distilled from 5 ADR clusters + a firsthand
  walk of the running studio this session). The raw cluster detail was this session's research;
  the plan's Part 1 is its durable distillation — re-read the cited ADRs for specifics.
- **Plan/deploy context:** the launch folder `~/Downloads/KATIB-STUDIO-360/` (02 equality
  standard, 03 web/deploy, 04 brand, 05 copy deck, 15 taste layer, 10 decisions).

## Waiting on the owner (each with its resolution — nothing is "we'll see")

- **Plan approval** — the gate for everything below.
- **The English copy pass** — the owner is the copywriter; the build ships the copy deck's
  scaffold (AI-writing-catalog-checked) for their rewrite.
- **D14 neutral proof sample** — direction set (non-identifying); the owner picks/creates it;
  Handoff ships the labelled-list placeholder until then.
- **Palette** — deferred to row 65; grayscale placeholder until; one-file swap.
- **Arabic release (D3/D11)** — deferred; structure equality-ready; `ARABIC_LIVE` the only
  flip; D6 Arabic display face stays swappable.
- **Theming toggle** — recommended yes (comparable-site norm); owner to confirm.

## Not this — a separate, later app initiative (do not fold into the website)

**Apple Pencil (English AND Arabic) + hardware gestures in the browser** — owner-adopted
2026-08-30 as a believed strong selling point; research-heavy, partly unsolved (Arabic-side
pencil input, browser gestures). Needs its own thorough grounding + ADR before any build
(relates to ADR 0110's tablet follow-on). Captured in the roadmap and memory
([[studio-app-pencil-and-gestures]]) so it is not lost. It is APP work, not website work.
