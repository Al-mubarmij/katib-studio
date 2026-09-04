# Katib Studio 360 — read this first

**For:** Monzir. **Written:** 2026-08-28, by Claude.
**What this folder is:** the complete plan for taking Katib Studio public — website, deployment, brand, copy, articles, social campaign, YouTube, and your portfolio across five crafts — as one coherent thing, in the studio's own spirit.

---

## Where it came from

Three sources, honestly weighed:

1. **The one plan** (`~/Downloads/KATIB-STUDIO-THE-ONE-PLAN.md`, 2026-08-23) — still the strategy: the packet is the distribution, the bulletin is the engine, the person is the product, the studio is the proof. This folder builds the public machinery *under* that strategy. Where the one plan's facts went stale (the studio has since shipped its PWA, data-safety, deploy config, LICENSE, performance work), this folder carries the current truth.
2. **The ChatGPT web draft** (2026-08-28) — treated as a draft, as you asked. Its infrastructure engineering was largely sound and is kept. Its treatment of Arabic was the standard industry hierarchy — English at the root, Arabic "if feasible" — which is the one thing this folder exists to refuse. The full list of what it missed: [01](01-THE-360-PLAN.md) §4.
3. **The repo's own records and corpus** at HEAD `5c644c4`, plus one lean research pass (sources and honest confidence levels: [11-GROUNDING.md](11-GROUNDING.md)).

## The law over everything here

**العربية والإنجليزية سواء — بنيةً لا زينة.** Arabic and English are equals — structurally, not decoratively.

With your two rulings from today built in:

- **Staged launch, equal structure.** English content ships first; Arabic follows as its own authored release. But the structure is equality-ready from the first commit — English lives at `/en/` and never at the bare root, so when Arabic lands: **zero URLs change, zero redirects appear, zero layouts get reworked.** Arabic slots in; it is never patched in. From the bilingual release onward: *ships in both, or ships in neither.*
- **The app gates small screens** with an honest "needs a larger screen" notice (the Webflow/Figma pattern) instead of shipping a half-studio — and the *site* stays fully responsive, because that's where phones actually arrive. Cutting that scope is how this ships; it is the anti-perfectionism move, formalized.

## The files, in reading order

| File | What it holds |
|---|---|
| [01-THE-360-PLAN.md](01-THE-360-PLAN.md) | The master plan: the thesis, the five crafts, what ChatGPT missed, the six workstreams, the sequence, the costs |
| [02-LANGUAGE-EQUALITY-STANDARD.md](02-LANGUAGE-EQUALITY-STANDARD.md) | The constitution: URLs, the root gate, slugs (the one honest tension), typography, the parity inventory, the CI gate, the staged-launch rules |
| [03-WEB-AND-DEPLOYMENT.md](03-WEB-AND-DEPLOYMENT.md) | The corrected engineering: architecture, repo split, Cloudflare, DNS, security, the small-screen gate, phases with exit gates |
| [04-BRAND.md](04-BRAND.md) | Name in both scripts, the bilingual mark (§A14), typography system, voice, visual register |
| [05-COPY-DECK.md](05-COPY-DECK.md) | The actual words, page by page, both languages — drafts for your rewrite, honestly flagged |
| [06-CONTENT-AND-ARTICLES.md](06-CONTENT-AND-ARTICLES.md) | The twelve field notes, the Standard in parts, the making-of series, the cadence |
| [07-SOCIAL-CAMPAIGN.md](07-SOCIAL-CAMPAIGN.md) | The three rooms, the four movements, the load-bearing post drafts, the merged 12-week calendar |
| [08-YOUTUBE.md](08-YOUTUBE.md) | The bulletin as engine, the channel decision, the dogfood loop |
| [09-PORTFOLIO.md](09-PORTFOLIO.md) | Five crafts → five clickable proofs; the repo as artifact; the CV/LinkedIn lines |
| [10-OWNER-DECISIONS.md](10-OWNER-DECISIONS.md) | Everything waiting on you — D1–D14, each with a recommendation — plus the two free things to do **tonight** |
| [11-GROUNDING.md](11-GROUNDING.md) | Where every claim comes from: repo facts, the research pass, and the honest ledger of judgment calls |
| [12-EMAIL.md](12-EMAIL.md) | Superseded marker only — the abandoned Microsoft-365 research, removed; its live content is in 13 |
| [13-EMAIL-GOOGLE-WORKSPACE.md](13-EMAIL-GOOGLE-WORKSPACE.md) | The chosen, executed email runbook: Google Workspace, DNS records, hardening, the real Cloudflare-cutover findings |
| [14-AI-WRITING-SIGNS.md](14-AI-WRITING-SIGNS.md) | The AI-writing review gate — a pointer to the repo's full 60-sign catalog, plus how Katib applies it |
| [15-TASTE-LAYER.md](15-TASTE-LAYER.md) | The public-web taste layer: Katib-specific overrides on a generic anti-slop frontend skill, web surfaces only |
| [16-NEXT-SESSION-WEBSITE-HANDOFF.md](16-NEXT-SESSION-WEBSITE-HANDOFF.md) | The prompt for the session that builds the website: research real comparable sites, reuse familiar patterns, never invent, no AI slop |

## Three working rules for this folder

1. **Order is not rank.** Where two languages must appear in sequence in these documents, Arabic leads or the order alternates; the standard (02 §1) is the authority.
2. **All Arabic here is first-pass MSA** carrying the same flag as the app's catalogs: nothing ships without your native pass. You are the copywriter; these are scaffolding so no page starts blank.
3. **This folder is not build authority for the repo** (ADR 0006 stands). When you adopt a workstream, its operative parts land in the repo the house way — an ADR, the roadmap, the corpus entries from [11](11-GROUNDING.md) — in the same commit as the work. Until then, this folder is the plan and the drafts, in one place, ready.

## If you only do one thing this week

Take **@katibstudio** everywhere — the one tonight-sized thing that gets harder every week. Everything else in this folder survives waiting a few days. (The MOET trademark search that used to sit beside it is waived — [10](10-OWNER-DECISIONS.md).)
