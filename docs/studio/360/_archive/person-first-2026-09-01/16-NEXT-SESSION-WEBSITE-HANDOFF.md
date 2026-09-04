# Handoff — build the Katib Studio website (the next session's prompt)

_Written 2026-08-30. This is the prompt to hand the next session. It builds the public website — a NEW surface, `katibstudio.com`, separate from the shipped app. The plan already exists in this folder; the job is to build it the disciplined way, not to re-plan it._

---

## The one thing to understand first

Build the website the way the app itself was built: **research how real, comparable software builds its website, then reuse those familiar patterns — never invent design or implementation.** Every page structure, every section, every component, every content shape is transcribed from a named, real precedent site, not composed from taste. This is the web version of the app's own law (ADR 0046: one pattern, one implementation; every surface cites a real precedent; research-first, never invent a UI). AI slop is invented layout, invented sections, invented copy rhythm, and generic "SaaS landing page" filler. The defense is the same as the app's: a real precedent for every choice, and the AI-writing catalog over every word.

If you find yourself designing a page from imagination, stop — go find how three real sites in the same category do that page, and follow them.

## Read first, in this order

1. `00-READ-THIS-FIRST.md` — the folder map and the one law.
2. `02-LANGUAGE-EQUALITY-STANDARD.md` — the constitution: `/en/` + `/ar/`, no bare root, the parity gate, typography rules. **Non-negotiable.**
3. `03-WEB-AND-DEPLOYMENT.md` — the build spec: Astro static, two Cloudflare Workers, the six-page IA, the parity-gate CI, DNS/security/verification/rollback, phases with exit gates. **This is the most build-ready file; follow it.**
4. `05-COPY-DECK.md` — draft copy for every page, both languages. Scaffolding only — the owner rewrites it, and every line goes through the AI-writing catalog.
5. `04-BRAND.md` — voice, typography system, visual register.
6. `09-PORTFOLIO.md` — the About-page copy and the "no separate portfolio page — the site is the portfolio" structure decision.
7. `10-OWNER-DECISIONS.md` — the open decisions; some block specific pages (below).
8. `11-GROUNDING.md` — the citations behind the slug and font decisions; reuse it, don't re-research what it already settled.
9. `15-TASTE-LAYER.md` — the Katib-specific overrides on a generic anti-slop frontend skill, scoped to public web surfaces.

Lower priority for a first build: `06-CONTENT-AND-ARTICLES.md` (informs `/notes` and `/standard` later; no articles exist yet), `07`, `08`, `13`.

## The hard rules (these govern every step)

1. **Research before designing any page.** Before building the home page, the product page, the pricing/access line, the footer — study how real comparable sites build that exact page. Comparable = serious writing/creative tools and local-first apps (for example the marketing sites of tools like Bear, iA Writer, Obsidian, Scrivener, Ulysses, Linear, and genuinely bilingual RTL/LTR sites). Cite the sites you follow, with the date checked, as corpus entries — the same "research once, keep it" rule the repo uses (`docs/studio/research/`). Never search the web for something `11-GROUNDING.md` already answered.

2. **Never invent design or implementation.** Reuse familiar, established page structures, section orders, navigation shapes, hero patterns, feature-section patterns, and footers from the sites you researched. If no precedent ships a pattern, that pattern does not ship. Adapt to Katib (bilingual, serious/premium, real-interface-only) — but the shape is borrowed, not designed from scratch.

3. **Every public string is measured against the AI-writing catalog** — `docs/studio/reference/ai-writing-signs.md` in the repo (pointer in `14-AI-WRITING-SIGNS.md`). The owner is the copywriter; `05` is scaffolding so no page starts blank. Say the one thing, once, plainly. Arabic gets the same eye for its own calques.

4. **Ground each phase with one batched Sonnet subagent before building it** (the repo's standing rule), drafting research/content to scratchpad, never the tree. The main session builds. One unit, one gated commit.

5. **The equality law is structural, not decorative.** English content ships first, but the structure is equality-ready from the first commit: English lives at `/en/`, never the bare root, so when the Arabic release lands, zero URLs change, zero redirects appear, zero layouts get reworked. If adding Arabic would require touching anything structural, the structure was unequal — fix it before shipping.

6. **Real interfaces only, serious/premium register.** Screenshots of the actual product doing real work — no mockups-as-product, no stock photography, no illustration system, no invented states. The packet (a real hand-off folder open on a phone) is the hero image. The palette is deferred — it inherits the product's own reopened colour pass (register row 65); do not lock a marketing palette while the product's is in flight.

## What the build actually is (from `03`)

- **Astro, static output**, bilingual i18n with both languages under their prefix (`/en/`, `/ar/`), no unprefixed default. Verify Astro's current option name at build time.
- **Six routes** (the IA in `03` §3): product · handoff · standard · about · help · open-studio (the last points at `app.katibstudio.com`). A language gate at `/` (edge Worker) 302s to the right prefix. `hreflang` + `x-default` on every page.
- **The parity gate in CI** — a build-time check that every page exists in both languages, carries `lang`/`dir`/canonical/hreflang/title/description/OG, and that no physical CSS properties are hardcoded (logical properties only, so `dir="rtl"` mirrors the whole site). "Ships in both or ships in neither," made mechanical.
- **Self-hosted fonts, both scripts preloaded equally.** Newsreader for English editorial; the Arabic display face is decision D6 (build it trivially swappable — do not block on it).
- **Fully responsive** — the site meets people on phones (the app is the surface that gates small screens, not the site).
- **Two separate Cloudflare Workers** (`katib-web`, `katib-studio-app`) so a site deploy can never break the app.

## Open owner-decisions that block specific pages — raise these EARLY

- **D4 (Arabic slugs)** — blocks the route structure itself. Cannot finalize routing until answered. Recommendation in `10`/`02` §3: real Arabic slugs.
- **D1 (launch access model)** — blocks the home page's access line, help, terms.
- **D6 (Arabic display face)** — build the type system swappable; don't block.
- **D10 (About: studio-led vs person-led)** — blocks the About copy.
- **D14 (which real project becomes the sanitized proof packet on `/handoff`)** — blocks the handoff page's evidence.
- **D7 (analytics)** — blocks the privacy page and CSP.

Bring these to the owner at the start, with the recommendations already in `10`, rather than guessing.

## Where it lands, and the guardrail

`03` §5 puts the site at `apps/web/` in the production repo (the private `github.com/Al-mubarmij/katib-studio` split, D9, already done). **But this folder is not build authority for the repo (ADR 0006 stands):** confirm with the owner how the site work enters the repo (a new `apps/web/` package, its own gate) and land its operative parts the house way — an ADR, the roadmap, the corpus entries from `11` — in the same commit as the work. The app's own remaining pre-launch checklist (`03` §4) is small and separate; the small-screen gate there is already shipped (ADR 0150).

## The starting move

Confirm the blocking decisions (D4 first) with the owner, then ground phase 2 with one batched Sonnet pass: for each of the six pages, pull how three real comparable sites build it (structure, sections, order), map each to a familiar pattern, and persist it as a committed on-disk spec. Build the site skeleton from that spec with `05`'s scaffolding copy, the parity gate green from the first commit. Then the owner does the copy pass.
