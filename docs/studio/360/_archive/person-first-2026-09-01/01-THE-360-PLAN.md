# The 360 — one plan for taking Katib Studio public

**Written:** 2026-08-28, by Claude, for Monzir.
**What it stands on:** the one plan (`~/Downloads/KATIB-STUDIO-THE-ONE-PLAN.md`, 2026-08-23), the ChatGPT web draft (2026-08-28), the repo's own records at HEAD `5c644c4`, and one research pass whose sources are in [11-GROUNDING.md](11-GROUNDING.md).
**What it is:** the complete picture — website, deployment, brand, copy, articles, social campaign, YouTube, and the portfolio story — as one sequenced plan. The one plan said *why* and *in what order your life runs*. This folder says *how the public part gets built*, and it holds the drafts.

---

## 1. The law over everything in this folder

**Arabic and English are equals. Structurally, not decoratively.**

Not "Arabic support." Not "also available in Arabic." Equals. If English has a page, Arabic has that page. If English has a readable URL, Arabic has a readable URL. If the English page was written with care, the Arabic page was *written* — not translated — with the same care. No bare root for one language while the other lives in a subfolder. No screenshots where the interface happens to always be showing English.

**The launch shape, per your decision (2026-08-28):** English content ships first; Arabic follows in the next release, authored properly rather than rushed. But the *structure* is equality-ready from the first commit — English launches at `/en/`, never at `/`, the routing/typography/pairing machinery is bilingual from day one, and the readiness test is mechanical: **when Arabic lands, zero URLs change, zero redirects get added, zero layouts get reworked.** Arabic slots in; it is never patched in. And from the bilingual release onward, the standing rule binds every release forever:

> **Ships in both, or ships in neither.**

This is not a cost. It is the product promise made visible. Katib Studio exists because every serious writing tool treats Arabic as an afterthought — Final Draft's own knowledge base says RTL is *not supported*. A website that puts English at the root and Arabic at `/ar/` would be the studio contradicting itself on its own front door. The site's structure is itself a demo: the first thing a visitor learns about Katib Studio, before reading a word, is that here Arabic is not a feature.

The full standard — URLs, fonts, copy authorship, the parity checklist, the release gate — is [02-LANGUAGE-EQUALITY-STANDARD.md](02-LANGUAGE-EQUALITY-STANDARD.md). Every other document defers to it.

---

## 2. The thesis, carried forward

From the one plan, unchanged, because it is still true:

> **The packet is the distribution, the bulletin is the engine, the person is the product, and the studio is the proof.**

This folder adds the launch corollary:

> **The launch must pass the same bar the studio passes.** Nothing invented, nothing unequal, nothing that lies. Real screenshots only. Every public claim maps to a shipped, tested feature. Honest labels instead of superlatives. The website, the posts, the brand, the videos — all of it is held to the studio's own ADR-grade honesty, because the launch *is* a portfolio piece, and the portfolio it demonstrates is yours.

And one more thing the one plan said that this folder is built to serve: **the enemy is "publish last."** Every workstream below has small, finishable units with dates that do not wait for perfection. The bar stays; the date moves up.

---

## 3. What this launch actually showcases — the five crafts

You asked: *this studio is a showcase for my agentic development, UI/UX, UX writing, scriptwriting, and marketing — right?* Yes. Exactly right. And the 360 is organized so each craft gets a named, clickable proof:

| Craft | The proof | Where it lives |
|---|---|---|
| Agentic development | The clean public-ready repo story, the records system (140+ ADRs, executable guards, a research corpus), the making-of articles | [09-PORTFOLIO.md](09-PORTFOLIO.md), [06-CONTENT-AND-ARTICLES.md](06-CONTENT-AND-ARTICLES.md) |
| UI/UX | The studio itself, plus the precedent-driven method (a build that *fails* if a surface can't cite a real-world precedent) | The product; case studies in 06 and 09 |
| UX writing | The app's vocabulary discipline (one word, one thing — enforced by tests), the bilingual site copy | [05-COPY-DECK.md](05-COPY-DECK.md), 09 |
| Scriptwriting | The bulletin (FM 96.1), real packets, sample scripts | [08-YOUTUBE.md](08-YOUTUBE.md), the handoff page |
| Marketing | This campaign itself, run in public and then documented with honest numbers | [07-SOCIAL-CAMPAIGN.md](07-SOCIAL-CAMPAIGN.md), 09 |

The rule from the one plan applies to the person as much as the product: **no claim without a clickable artifact.**

---

## 4. What the ChatGPT draft got right, and what it missed

The draft is kept where it is sound. Its infrastructure choices are good and are adopted: two separate surfaces (public site + app subdomain), Cloudflare Workers static assets, a clean private repo split before any deploy, the DNS cutover sequence, the security-header posture, the claim-ledger idea, the evidence-before-placeholders rule, and the rollback design. That work is preserved inside [03-WEB-AND-DEPLOYMENT.md](03-WEB-AND-DEPLOYMENT.md).

What it missed — and this list is why this folder exists:

1. **It broke the one law.** English at `/`, Arabic at `/ar/...` — "recommended for launch **if feasible**," with a fallback to "launch fewer bilingual pages." That is the standard industry pattern, and it is precisely the hierarchy this studio exists to refuse. Fixed at the root of the architecture: `/en/` and `/ar/` symmetric, a language gate at `/`, and the ships-in-both-or-neither gate. (Section 7 of the draft even called stable *English* paths a way to "reduce launch complexity" — complexity reduced by making Arabic the complication.)
2. **It never noticed the flagship font question.** The draft says "self-host Fraunces" — the studio's faces are actually Newsreader, Noto Naskh Arabic, and IBM Plex Sans Arabic, already self-hosted. More importantly, it planned typography for a bilingual site without once asking what the *Arabic* face is. A Latin-only font plan for a bilingual brand is the inequality in miniature.
3. **No brand.** It lists "final wordmark, icon, favicon" as a content-inventory line item, as if those exist. They don't — the app icon is a provisional letterform and the identity is an open owner decision (§A14). The 360 gives brand its own workstream: [04-BRAND.md](04-BRAND.md), including the bilingual wordmark question no one had asked.
4. **No distribution.** A website with no campaign, no content engine, no social plan, no YouTube, no launch narrative — a site nobody arrives at. The one plan's whole thesis is that distribution is the hard part. The 360 restores it: 06, 07, 08.
5. **It set the one plan aside.** "Its personal, market, and business conclusions are not treated as owner decisions" — polite, and wrong. The one plan *is* the strategy: the packet as landing page, the person as the product, the rooms, the twelve weeks. The 360 builds the web plan under that strategy, not beside it.
6. **No portfolio dimension.** Nothing in the draft knows the launch is also *your* proof of work across five crafts. That framing changes real decisions — what the About page is, whether the making-of gets written, what the repo split must look like publicly.
7. **Stale facts about the repo.** The draft asks for things that already shipped: the PWA and storage persistence (data-safety phase, ADRs 0111–0115), the `_headers`/`_redirects` deploy config (ADR 0120), a LICENSE file (§A15), an error boundary and performance budgets (ADRs 0127–0131), a three-engine Playwright suite (ADR 0126). The studio is much closer to deployable than the draft believes. What genuinely remains on the app side is small and listed in 03.
8. **Nothing on Arabic engineering for the *site*.** Mirrored layout via logical CSS properties, per-script type sizing, Arabic font loading, RTL email templates, bilingual OG images, Arabic search behavior — none of it appears. The repo's own research corpus already staged half of this for the app (`rtl-chrome-hardening-and-logical-css.md`); the site plan now uses it.
9. **The "app stays English" assumption.** The draft says "the app's English interface policy remains a product decision separate from the marketing site's language" — quietly accepting a permanently English product chrome. The truth: content is fully bilingual today, chrome is English-first *for now*, first-pass Arabic catalogs already exist awaiting your native pass (§A12), and the corpus has already grounded how chrome RTL will be done. The site must say this honestly (no overpromising), and the plan schedules the app-chrome work instead of shrugging it off.
10. **No empathy for the operator.** The draft reads like a launch checklist for a company. You are one person with a job, a war behind your audience, and a King-of-Drafts reflex. The 360's sequencing (section 6) is built on the one plan's cadence — small things leaving the room weekly — not on a big-bang launch that would sit unshipped for months.

The draft also deserves one defense: its caution about legal/name clearance, its refusal of placeholder content, and its "private staging may proceed while name review is underway" are all correct and kept.

---

## 5. The six workstreams

Everything in the 360 belongs to one of six workstreams. Each has its own document; each document is self-contained.

- **A. The Equality Standard** — [02](02-LANGUAGE-EQUALITY-STANDARD.md). The law: URLs, routing, typography, authorship, the parity checklist, the release gate. Governs everything below.
- **B. Web + deployment** — [03](03-WEB-AND-DEPLOYMENT.md). The corrected architecture: repo split, Astro site, Workers, DNS, security, phases with exit gates.
- **C. Brand** — [04](04-BRAND.md). Name (both scripts), wordmark, icon (§A14), typography system, color posture, voice. What can be decided now vs. what waits on the reopened color theme (register row 65).
- **D. Copy** — [05](05-COPY-DECK.md). The actual words, both languages, page by page — drafts for your rewrite, honestly labeled.
- **E. The content engine** — [06](06-CONTENT-AND-ARTICLES.md) articles + the standard, [07](07-SOCIAL-CAMPAIGN.md) social campaign, [08](08-YOUTUBE.md) YouTube and the bulletin.
- **F. The portfolio** — [09](09-PORTFOLIO.md). The five crafts, their proofs, the public repo story, the CV/LinkedIn lines.

Owner decisions gathered from all six: [10-OWNER-DECISIONS.md](10-OWNER-DECISIONS.md) — including the two items to do **tonight** (take the @katibstudio handles; run the free MOET trademark search).

---

## 6. The sequence — how it actually unfolds

The ChatGPT draft's phases were sound engineering but had no dates and no life around them. The one plan's twelve weeks had life but predate the studio's current state. This merges them. Weeks are relative to "week 1 = the week you adopt this plan." The product work you're doing now (mobile shell, owner-review rows) continues untouched alongside — this plan never interrupts it.

**Now → week 1 — decisions and claims (cost: hours, not days)**
- Take @katibstudio on every platform. Run the free MOET search for كاتب / Katib Studio (classes 9, 42). Both from the one plan; both still undone; both get harder every week you wait.
- Answer the decision list in [10](10-OWNER-DECISIONS.md). The architecture cannot be wrong-proofed until access model, proof project, and analytics posture are chosen.
- Exit gate: no unanswered decision that changes the site's architecture, claims, or legal pages.

**Weeks 1–3 — the production source (workstream B, phase 1)**
- Reach a clean checkpoint on the current owner-review queue; split the Katib-only repo with history; private remote; fresh-clone gate green. Details and the honest complications (the dirty working tree, the legacy app, the evidence zips the one plan flagged) in 03.
- In parallel (workstream C): the identity brief — name forms in both scripts decided, wordmark direction chosen, §A14 resolved or commissioned.
- Exit gate: fresh clone → install → full gate green; identity decided or explicitly deferred with a date.

**Weeks 3–6 — the two surfaces (workstream B, phase 2) + the evidence (phase 3)**
- The Astro site skeleton under the equality standard from day one — the bilingual routing, the language gate at `/`, English at `/en/`, the parity gate in CI (readiness mode). The *structure* is bilingual even though the launch content is English: that is the whole point of the standard's staged-launch rule.
- The evidence inventory: the sanitized proof project, its packet, the claim ledger, the data-flow inventory — and the screenshot set captured for both languages now (the studio doing Arabic work is the product's proof either way; the English pages already show it, and the Arabic pages will reuse the same evidence when they land).
- English copy (05) becomes real pages. The Arabic release is scheduled as its own named unit — authored by you, not translated on a deadline — with its date decided in [10](10-OWNER-DECISIONS.md) D3.
- Exit gate: both surfaces on preview HTTPS; no placeholder anywhere; the parity gate green in readiness mode (no unprefixed route, hreflang/x-default wired, logical CSS clean).

**Weeks 6–8 — release candidate and cutover (workstream B, phases 4–5)**
- The full verification list (03 §8), the DNS cutover exactly as the draft designed it, the immutable release tag.
- Exit gate: independent verification on multiple networks and devices, tested rollback, the parity gate green in readiness mode.

**The Arabic release — its own named unit, on a date you set (decision D3)**
- The `/ar/` tree, authored by you in Arabic as originals; its own verification gate (your native read, the RTL visual pass, Arabic screen-reader smoke, Arabic share cards — 03 §8); the parity gate flips to full parity mode, permanently.
- Exit gate — the proof the structure was ready: zero URL changes, zero new redirects, zero layout rework. And schedule one outside native reader if you can; self-review alone is nearly as blind as machine translation.

**Weeks 1–12 throughout — the engine runs (workstreams D–F)**
- The campaign does not wait for the site. The one plan's calendar stands: the bulletin returns, field notes ship weekly, the standard publishes in parts — in Arabic and English. The site, when it cuts over, lands into an audience that has been watching the work happen, instead of launching into silence.
- Detailed calendar: [07-SOCIAL-CAMPAIGN.md](07-SOCIAL-CAMPAIGN.md) §5, which merges the one plan's twelve weeks with the site milestones above.

**After cutover — operate without ceremony (workstream B, phase 6)**
- The draft's quarterly/monthly review cadence, kept — plus the parity gate on every release, forever.

---

## 7. What "working" looks like

Unchanged from the one plan, because the measures were right:

- **Week 4:** six things have left the room. Nothing else matters yet.
- **Week 8:** one stranger has used a packet; one question you didn't plant.
- **Week 12:** the site is live in both languages, a dozen writers have touched the studio, one institution is talking, one workshop has a date, the station is back.

And one new measure, from this folder's law: **the Arabic release, when it lands, changes not one URL, adds not one redirect, reworks not one layout** — and from that day on, nothing ever again ships in one language only. If adding Arabic requires structural surgery, the structure failed the standard; if anything after it ships single-language, the standard died.

---

## 8. Costs (so nothing surprises you)

| Item | Cost | When |
|---|---|---|
| @katibstudio handles | free | tonight |
| MOET trademark search | free | tonight |
| Trademark filing, if clear and you choose to | ~AED 6,500/class (individual filing, no company needed) | week 2–3 |
| Cloudflare (Workers static assets, both surfaces) | free at this scale | weeks 3+ |
| Domain renewal (GoDaddy, registration stays) | existing | — |
| Mailbox (Google Workspace / Fastmail / Proton) | ~AED 20–70/month | before launch mail |
| Fonts | free (all OFL/open — ship the license texts) | — |
| Identity design, if commissioned rather than self-made | your call — can start as your own letterform study at zero | weeks 1–3 |
| Everything else in this folder | your hours | — |

No server, no paid hosting, no paid analytics, no ads. The launch spends attention, not money — which is also the honest constraint the campaign is designed around.

---

*Every document in this folder is a draft in your studio's sense of the word: real, complete, and yours to rewrite. The Arabic in this folder is first-pass professional MSA and carries the same flag as the app's catalogs — nothing ships without your native pass.*
