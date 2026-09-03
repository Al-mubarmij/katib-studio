# Katib Studio — deployment, cost, and potential: a 360° assessment (2026-08-23)

_Status: evidence and opinion, not authority. Written at the owner's request ("full 360 answer, no hype, brutal honesty, fill the gaps I didn't ask about"). Facts are measured from the repo at HEAD `65e482f` or cited from the research files in [`assessment-research-2026-08-23/`](assessment-research-2026-08-23/) ([market comparables](assessment-research-2026-08-23/market-comparables.md), [deployment and subscription costs](assessment-research-2026-08-23/deployment-and-subscription-costs.md), [AI-written code reception](assessment-research-2026-08-23/ai-written-code-reception.md), and Part 3's [UAE setup and the copywriting gap](assessment-research-2026-08-23/uae-setup-and-copywriting-gap.md)) (market, deployment costs, AI-written-code reception — every number there carries a URL and an access date). Opinions are labelled as opinions._

---

## 0. What this thing actually is — measured, not described

| Fact | Value | How measured |
|---|---|---|
| Kind of software | Browser single-page app, React 19 + ProseMirror, TypeScript | `apps/studio/package.json` |
| Network calls at runtime | **Zero.** No backend, no accounts, no telemetry | `grep fetch/WebSocket/XMLHttpRequest` over `src` (non-test): no hits |
| Where a user's writing lives | Their own browser's IndexedDB (localStorage fallback); `.ktb` file export for backup/transfer | `src/shared/persistence/` |
| Product code | ~38.8k lines (studio) + ~16.5k (`@katib/core`) + ~2.2k (`packs`) ≈ **57k lines TS/TSX**, + ~10k lines CSS | `find … \| wc -l` |
| Test code | ~31.3k (studio) + ~11.8k (core) ≈ **43k lines**, 149 test files, **2,277 test cases**; studio suite 1,456 tests green in 25 s | `vitest run` |
| Records | 78 ADRs, 51 research-corpus entries, ~775k words of `docs/studio` | `ls`, `wc -w` |
| Production bundle | **1.06 MB JS (319 KB gzipped) + 168 KB CSS (24 KB gz)**, 1.7 MB on disk, one chunk, no code-splitting | `vite build` |
| Runtime footprint on the user's machine | ~22 MB JS heap on the tutorial project; page ready in ~1.2 s (dev server, uncached) | `performance.memory`, navigation timing in a fresh tab |
| Browser storage quota it gets | ~1.5 GB on Chromium before any prompt | `navigator.storage.estimate()` |
| Dependencies | `pnpm audit --prod`: no known vulnerabilities. Dev tooling 1–2 majors behind (Vite 6→8, TS 5→7, Vitest 3→4, ESLint 9→10) | `pnpm audit`, `pnpm outdated` |
| Fonts shipped | Newsreader, Noto Naskh Arabic, IBM Plex Mono / Plex Sans Arabic — all SIL OFL (commercial use fine) but **no OFL license text ships with them** (OFL requires it) | `public/fonts`, no `*.txt` |
| License | **No LICENSE file anywhere** — legally "all rights reserved" by default | `ls LICENSE*` |
| Git | 259 commits, one author, 235 co-authored by Claude; clean tree at HEAD | `git log` |
| Repo hygiene | Legacy Deewan `app/` (331 files) + Python `api/` (202 files) + `stories/` still in the same repo; two recovery `.zip`s (85 MB + 29 MB) in the root; **seven Playwright report zips (~50 MB) tracked in git** | `git ls-files` |
| Test integrity (Kent Beck's "agent deletes failing tests" check) | 6 test files ever deleted — each went out with the component it tested, under its own ADR; **zero** `.skip`/`.todo` ever added; 18 per-site `eslint-disable` lines with reasons | `git log --diff-filter=D`, grep |

**Plain reading:** it is a mid-sized, well-tested, local-first desktop-style writing app that happens to run in a browser. It is *not* a SaaS. Nothing about it is "per user" on a server, because there is no server.

---

## 1. "What will it be doing per user?"

Nothing on your side. Every keystroke, word count, concordance, derived short, caption, teleprompter scroll and version diff runs on the **writer's own CPU** inside their browser tab, and every byte they write is stored on **their** disk. The only thing that ever touches your infrastructure is the one-time download of ~345 KB (compressed) of JS+CSS, then cached.

Per user, on their machine: ~20–60 MB of memory depending on project size (measured 22 MB on the tutorial), CPU spikes while typing (ProseMirror re-render + the studio's derived counts), and storage equal to the size of their writing — kilobytes per script.

This is the single most important fact for everything that follows: **your marginal cost per user is effectively zero, and so is your visibility into them.** You cannot see who uses it, how much, or whether it broke for them, unless you add something that phones home.

## 2. "How do I estimate hardware for 1,000 simultaneous users?"

First, translate "1,000 simultaneous" into a product size, because it's bigger than it sounds:

- Peak-concurrent users are typically **~10–15 % of daily active users** for a non-live-event app → 1,000 concurrent ≈ **7,000–10,000 DAU**.
- DAU/MAU ("stickiness") for productivity tools runs **13–40 %** → **~25,000–75,000 monthly active users**.

So "1,000 simultaneous users" is a product with tens of thousands of monthly users — a scale most indie tools never reach. Good news: it still needs no hardware of yours.

**The math for this app, as it is today (static, no backend):**

- Fresh load ≈ 345 KB compressed; assume 5 uncached loads/user/month (conservative; the browser caches aggressively).
- 50,000 MAU × 5 × 0.345 MB ≈ **86 GB/month of egress**.
- Cloudflare Pages: unlimited static bandwidth, **$0**. AWS CloudFront: 1 TB/month permanently free → **$0**. Bunny CDN: ~**$1–5/month**. Vercel Pro: $20/month flat (Hobby tier forbids commercial use).
- If you insisted on self-hosting: a **$5/month VPS with nginx or Caddy** (there's already a `Caddyfile` in the repo) serves a 1.3 MB static bundle to thousands of requests per second. The "hardware" is a fraction of one small virtual machine.

**What changes the math:** only adding a backend. Accounts + cloud sync at 10,000 users is still roughly **$50–150/month** of managed database (Supabase Pro, or Neon + ElectricSQL) — infrastructure is never the cost driver here at any realistic scale (see §4).

## 3. "Is it heavy or large software, relative to other software?"

Honest placement, with my own approximate yardsticks:

- **By bundle size**: 319 KB gzipped JS is *moderate*. A marketing page is 50–100 KB; editor-class web apps (Notion, Google Docs, Figma) are multiple megabytes. Users will not feel it as heavy. It ships as one chunk — trivially fixable with code-splitting, but not a problem yet.
- **By runtime**: ~22 MB heap is light. An Electron app (Slack, VS Code) starts at 100–200 MB. It is lighter than the browser tab it runs in.
- **By code size**: ~57k product lines + 43k test lines. For scale: ProseMirror's core libraries together are on the order of 20–30k lines; a typical indie SaaS MVP is 10–30k; VS Code is in the millions. This is **large for a two-week, one-person effort, medium as a commercial editor, small as an "enterprise" product**. Its test-to-code ratio (~0.75) is unusually high for indie software.
- **By complexity**: the genuinely hard parts are real — a bidi-correct ProseMirror editor (ProseMirror has *no native RTL/bidi support*; Remirror ships a separate bidi extension to patch that), formatting marks stored beside the text rather than in it, derived outputs from one source-of-truth string, version comparison. These are not trivial CRUD.

So: **not heavy, not large, but not a toy.** It is roughly the scale of Obsidian's early releases or a serious open-source editor, minus their years of user-hardening.

## 4. "What would making it public or subscription-based take or cost?"

Three honest tiers. Full itemized tables with sources are in [`assessment-research-2026-08-23/deployment-and-subscription-costs.md`](assessment-research-2026-08-23/deployment-and-subscription-costs.md) §Task 4.

### Tier A — public, free, as-is (static app, no accounts)

- **Money:** ~$12–15/year (domain). Hosting $0 on Cloudflare Pages/CloudFront. Sentry/PostHog free tiers if you want crash reports (then you need a privacy notice; today with zero network calls you arguably don't).
- **Engineering:** 2–5 days: CSP + SRI headers (free, config), Dependabot (free), **a PWA manifest + service worker** (see §8 — this is a data-safety fix, not a feature), split the studio out of the legacy repo, add a LICENSE and the OFL texts.
- **Security:** there is nothing to breach. No server, no data of anyone's on your side. A pentest would be wasted money at this tier.

### Tier B — paid, local-first, no sync (license key)

This is the **best-precedented path for this architecture**: Typora, Sublime Text, and a documented solo Obsidian-plugin developer all sell offline licenses validated by a signed key (Ed25519) with no server at all. Checkout runs through a **merchant of record** (Paddle / Lemon Squeezy / Polar: 5 % + $0.50 per transaction) which handles global VAT/sales tax, refunds, and chargebacks — so you need **no company at all to start selling**.

- **Money at 0 users:** ~$1–20/month. At 1,000 subscribers @ $8/month: ~$760/month, almost all of it the payment fee. At 10,000: ~$7,600/month in fees against ~$80k revenue. Infrastructure stays $0.
- **Engineering:** 1–3 weeks to bolt on (key generation, embedded public key, checkout→email→key flow, the in-app gate and its UI).
- **Company:** optional with an MoR. If you want direct Stripe later: **Stripe is NOT available to founders in Sudan, Egypt or Saudi Arabia** (it is in the UAE). The cheap workaround is a **UK Ltd (~£100–150/year all-in)** or Stripe Atlas Delaware ($500 + ~$500–700/year). A UAE free zone is $3.5–12k in year one — only if you want to *be* there.
- **Legal:** privacy policy + terms via Termly/Iubenda ($0–20/month). A lawyer pass ($1–4.5k) when revenue or EU/Saudi marketing is real, not day one.

### Tier C — paid, with cloud sync and collaboration

- **Money:** Tier B + ~$25–150/month database/sync + $25–100 realtime (Liveblocks) + Sentry Team. Plus a **first pentest ($4–8k)** once real user data sits on your server, and a breach-notification runbook (GDPR and Saudi PDPL both give you **72 hours**).
- **Engineering:** **2–4 months of focused solo work** — a sync protocol over ProseMirror's document model (CRDT), conflict resolution, auth, collaboration UI. This is the one tier that is genuinely hard, and it is where vibe-coded products die (see §7).
- **Precedent for pricing:** Obsidian Sync $4–5, Logseq Sync $5, Excalidraw+ $6–7 per month. All three keep the local editor free forever and charge only for the cloud layer. That is the model this architecture naturally fits.

**What none of these tables show — the real cost of "subscription":** support email at 2 a.m., refund disputes, a writer whose Safari silently deleted a script (§8), a ProseMirror major version that breaks the editor, and the fact that with two jobs *your time* is the scarce resource, not money. Money at this scale is nearly irrelevant; attention is everything.

## 5. Does it have potential? — the honest market read

**What is true in its favour (sourced):**

1. **There is a real gap.** No product found treats a hand-written script as the source of truth and *mechanically* derives shorts, captions, shot lists and packaging from it. Everything in the "YouTube script tool" category (ytZolo, OverseerOS, Scripti, RivetAI, Kapwing) is AI-generation-first; repurposers (Repurpose.io, OpusClip, Vizard) work from the *finished video*. YouTube Studio itself has no script/planning feature.
2. **The Arabic angle is the sharpest wedge, and it is verifiably underserved.** Final Draft's own knowledge base says RTL is *not supported*. Notion has no RTL. Scrivener's RTL is partial with open complaints. Adobe Illustrator/Premiere have open Arabic bugs bad enough that a paid third-party "RTL Fixer" exists. No Arabic-native scriptwriting tool was found; Arabic-language roundups recommend the same Western tools that can't do Arabic. Meanwhile seven-figure-revenue channels grew **40 % YoY in Saudi, 60 % in Egypt** (YouTube's figures), and Saudi's Ignite program put **$1.1 B** behind content creation.
3. **The peer group that wins here is bootstrapped, not VC.** Obsidian (local-first, no funding, 7–18 people, estimates $2–25 M ARR), Scrivener, Bear (3 people), TubeBuddy (bootstrapped → acquired), Repurpose.io (~$5 M, 11 people), Hypefury, Typefully. Nobody in this group needed investors.

**What is true against it (sourced):**

1. **It has no users.** Not one outside the owner, as far as the record shows. Simon Willison's bar — "something you've used every day for two weeks" beats anything "just spat out" — is the one that matters, and it has not been met. Tests, ADRs and a research corpus are *necessary* signals of seriousness; they are **no longer sufficient**, because an agent can generate plausible versions of all of them.
2. **The gap is contrarian.** 86 % of creators use generative AI (Adobe, 2025). A deliberately non-AI tool is swimming against what buyers search for. The gap may exist because nobody wants it, not because nobody noticed it. Only users can tell you which.
3. **Creators are price-sensitive.** Half earn under $15k/year. Freemium converts 2–5 %. The serious pool (10k+ subs) is ~8 % of channels — low millions globally, ~600k at 100k+. Real, but you need a large free base to get a small paid one.
4. **Solo-founder base rates are brutal.** 50–70 % of indie SaaS never clear $1,000 MRR; median time to $1k is 12–18 months; ~15 % reach $10k+; ~5 % exceed $100k. And small SaaS sells for **3–5× annual *profit* (SDE)**, not a revenue multiple — the "2–4× ARR" figure is for much larger companies.
5. **The region is mobile-first** (400 M+ daily Arabic speakers, overwhelmingly on phones). The studio is a desktop-width writing tool. That is the right form for serious script work, and it is also a real ceiling on who will ever open it.
6. **The code is not a moat.** Anyone with the same agents could build a comparable app in weeks. The moat, if one ever exists, is the 78 ADRs of product judgment, the Arabic-correctness work, the conventions research — and, above all, a community that uses it. Today only the first three exist.

**My opinion, as asked for:** the product is technically real and better-built than most things at this stage, the Arabic wedge is the only positioning I would bet on, and the honest probability of commercial success is low in absolute terms — but *not* because of how it was built. It is low for the same reason it is low for every solo tool: distribution. Nothing in the repo answers "who will use this next Tuesday and why".

## 6. "Should I leave one of my two jobs for it?"

**No. Not now, and not on this evidence.** Reasons, in order:

1. Its next step does not need full-time engineering. It needs **ten Arabic-speaking creators writing a real video in it**. That is evenings-and-weekends work, and it costs nothing to run while you wait.
2. The median path to even $1k MRR is 12–18 months *of focused effort* — and $1k MRR does not replace a job.
3. The downside of quitting is asymmetric: you lose income; the product gains nothing it could not gain part-time.

**What would change my answer** (write these down and hold yourself to them): 20+ creators using it weekly without being nudged; or any paying users at all at a price that isn't symbolic; or an institution (an Arabic media house, a creator academy, a Gulf program) asking to pilot it. Any one of those is a signal. Before one of them arrives, quitting is a bet on hope, not evidence.

## 7. "Will it help with influence, connections, visibility, better jobs?"

**Modestly, yes — if presented correctly; it can also hurt, if presented wrongly.**

What the evidence says people actually test in 2026:
- Interviews now routinely do **"explain it and change it live."** Interviewers report spotting someone who can't explain their own AI-generated code "in about 30 seconds". Google formally evaluates "AI fluency": do you validate output, or paste it?
- Buyers' technical due-diligence checklists added an explicit **"AI-code provenance"** category in 2026 — and the question they ask is not "who typed it" but **"can the people I'm paying explain what the AI wrote?"** There is no disqualifying percentage of AI-written code. Two people on a heavily AI-assisted codebase pass *if they can walk through the architecture.*
- YC's Garry Tan: in a quarter of the Winter-2025 batch, 95 % of code was LLM-generated — celebrated, not stigmatised. Base44 (solo, AI-built) sold to Wix for $80 M on revenue, not code provenance. At the money level, AI authorship is not a stigma. At the engineering-peer level, "vibe coder" is.

So the question is not whether AI wrote it. The question is whether **you** can sit in front of an engineer, open `StudioProvider.tsx`, explain why formatting marks are spans beside `Section.body` rather than inside it, and change a behaviour on the spot. If yes, this project is a genuinely unusual credential — *"I directed agents to build a 60k-line product under executable guards, 78 decision records and strict a11y"* is a story very few people can tell, and it maps well onto **AI-native PM / founding-PM / "builder" roles**, and onto the Gulf's current appetite for AI-literate product people. If no, the same project reads as "another vibe coder" and counts against you.

What it does **not** plausibly get you: a Forward-Deployed-Engineer role (those require production LLM systems experience), or a senior engineering role on its own. Also note the two-sided reality in the sources: the same companies celebrating non-coder builders are shrinking entry-level engineering hiring.

Where visibility actually comes from for this kind of tool: **not Product Hunt** (89 % of surveyed founders wouldn't relaunch; rank doesn't predict revenue). A Show HN with an honest technical write-up *can* work (most sink). The best-fit channel is the one the product is for: **Arabic/MENA creator communities**, YouTube's own MENA creator academy, Gulf creator programs. Open-sourcing the core editor (keeping sync/packs paid — the Excalidraw/Obsidian pattern) is the most credible reputation route for a solo builder, because the tldraw/Excalidraw/Novel examples all got their lift from being *adopted by other builders*, which a closed end-user app cannot be.

## 8. Unknown unknowns — things you did not ask about that will bite

Ordered by how much they'd hurt.

1. **Safari silently deletes everything after 7 days of browser use without a visit.** Safari evicts all script-writable storage — IndexedDB included — for any site not interacted with for seven days *of Safari use*. Installed PWAs are exempt. The studio ships **no manifest, no service worker, and never calls `navigator.storage.persist()`**. A writer on a Mac/iPad who leaves a draft for a week can lose it with no warning; the only net is the manual `.ktb` export. This is the highest-leverage, lowest-cost fix in the whole list and it should precede any public link.
2. **The name is taken.** A Mac App Store app literally named **"Katib كاتب"** (Abdullah Arif, Dubai) is a distraction-free RTL/Arabic editor — same name, same category, same platform you'd want to be on. "Katib" is also a generic Arabic noun, hard to own as a mark. Check USPTO and the Gulf registries before spending a dollar on the name; expect to rename.
3. **Clearing site data = permanent loss**, every browser. Users do this casually. A product that stores a writer's only copy in a cache-like place needs a loud, automatic backup story (periodic `.ktb` to a chosen folder via the File System Access API, or sync) before it asks for money.
4. **Copyright is thinner than you think.** Anthropic's terms assign Claude's outputs to you, so *contractually* it is yours. But the US Copyright Office (Jan 2025) holds that purely AI-generated portions are **not copyrightable**; only the human-directed contributions are. Your ADRs, docs, and directed design choices are the defensible layer — keep them clearly human-authored. A competitor copying the code has weaker legal exposure than you'd assume.
5. **No LICENSE file.** Today that means "all rights reserved", which is fine for closed software but blocks any contributor, confuses any evaluator, and the OFL fonts are technically shipped out of compliance (no license text). Five minutes to fix.
6. **The repo would fail a first diligence glance.** The studio shares a repository with the abandoned Deewan app and a Python API, two 85/29 MB recovery zips sit in the root, and ~50 MB of Playwright report zips are tracked in git. None of that is the product; all of it is what a buyer or interviewer sees first. Split the studio into its own clean repo with history.
7. **Payments from where you live.** I do not know your country. If it is Sudan, Egypt or Saudi Arabia, Stripe is unavailable to you directly; Paddle/Lemon Squeezy or a UK Ltd are the paths. Also check your own country's rules on foreign income and the practicality of receiving MoR payouts to a local bank.
8. **One person, one agent, one upstream with a history of breaking changes.** ProseMirror has shipped real API removals between versions, and its React integration has already forked once. When the next break comes, the agent that built the editor has no memory of it; the records are what stand in. "Comprehension debt" is named in the sources as *worse for solo maintainers* — which is you.
9. **The English-only UI** (DEV-D-028) for an Arabic-first wedge. The content is bidi-correct; the chrome is English. Arabic creators will notice; Arabic institutions will ask.
10. **The core bet is unvalidated:** that creators write a script first and treat it as truth. Many improvise on camera; for them, captions "derived from the script" are wrong captions. Only users can confirm the premise.
11. **Analytics flips your legal status.** Zero network calls means arguably no privacy policy needed. The first Sentry or PostHog call makes you a data controller under GDPR/PDPL. Choose deliberately.
12. **Support is the real subscription cost.** Every paid user is a person who can email you. With two jobs, that is the resource you don't have.
13. **Single bundle, no code-splitting, desktop-width.** Fine today; a ceiling later on mobile and on slow connections in the region you're targeting. *(ADDRESSED 2026-08-26, the performance & resilience phase, ADRs 0127–0131: the bundle is split at the editor seam — entry JS 346.66 → 174.58 kB gzip, throttled first-load usable −40% — with a size-limit budget in the per-commit gate; the desktop-width half was separately addressed by the mobile shell, ADR 0110.)*

## 9. Estimates of potential — ranges, with my confidence stated

These are judgments anchored on the base rates above. Treat the numbers as shape, not prophecy.

| Question | Estimate | Basis |
|---|---|---|
| Sale value **as-is** (no users, no revenue) | **≈ $0 to low four figures.** Code without traction sells for almost nothing on marketplaces; an acquirer could regenerate it. | Acquire.com prices on profit; no profit → no multiple |
| Chance of ≥ $1k MRR within 18 months, part-time, Arabic-wedge positioning | **~25–35 %** | Base rate 30–50 % for all indie SaaS; the verified gap and bidi moat push up; contrarian-vs-AI and two jobs push down |
| Chance of ≥ $10k MRR within 3 years | **~5–10 %** | ~15 % of micro-SaaS reach this; solo, part-time, niche |
| Chance of VC investment with current positioning (non-AI, niche, solo, part-time) | **< 3 %** | This category's winners are bootstrapped; investors fund AI-first and full-time |
| Value if it reaches a lifestyle business ($5k MRR, profitable, low founder-dependence) | **~$150–250k** on sale, after years | 3–5× SDE |
| Chance it materially helps your career (interview story, Gulf AI-product roles, connections) | **Well above 50 % — *conditional* on you being able to explain and modify it live; near zero otherwise** | §7 evidence |
| Chance of adoption by an institution (academy, media house, program) without you going to them | **~0 %**; with a deliberate pilot pitch to 5–10 of them | **~10–20 %** | No inbound channel exists for an unlaunched private app |

## 10. "Does being AI-written strip it from me?"

Three separate questions hide in this one.

- **Ownership:** no. Anthropic assigns outputs to you. It is yours to sell, license or open-source.
- **Protection:** partly. The AI-generated code is weakly copyrightable; your directed design, records and brand are the protectable part. Plan as if the code can be copied, because legally and practically it can.
- **Credit:** depends entirely on *you*. The serious people in the sources — Karpathy (who now disowns "vibe coding" as a throwaway joke and says "agentic engineering"), Willison, Beck, the Pragmatic Engineer survey (95 % of engineers use AI weekly; 56 % do 70 %+ of their work with it) — do not score who typed. They score whether review was real, whether tests were allowed to be gamed (this repo's history passes that check), and whether anyone uses it. "Everyone can do it" is true of the typing and false of the judgment: most people who point an agent at a product do not end up with 78 decision records, a vocabulary table that fails the build on a second meaning, or a precedent census. That discipline is the thing to show — and the thing you must be able to defend without the agent in the room.

## 11. What I would do next, in order

1. **Make data safe** (PWA manifest + service worker + `storage.persist()`, automatic `.ktb` backups). One week. Nothing public before this. — **DONE, 2026-08-26 (ADRs 0111–0115):** `persist()` requested on the first explicit Save and surfaced honestly; installable PWA with a working offline service worker (live-verified, including an offline reload and the update path); an automatic rotating `.ktb` safety copy to a writer-chosen folder (Scrivener's own model on the File System Access API, live-verified) with an honest reminder fallback on Safari/Firefox; the storage-status surface; `QuotaExceededError` named and answered. One residual is owner-only: the app icon is a provisional letterform (OPEN-QUESTIONS §A14).
2. **Clean the house**: own repo for the studio, LICENSE + OFL texts, zips out, Dependabot on. Two days. — **DONE except the repo split, 2026-08-26 (ADRs 0116–0121):** explicit All-Rights-Reserved LICENSE + `UNLICENSED` manifests + the four families' verbatim OFL texts shipped beside the fonts (guarded); the ~98 MB of tracked Playwright junk untracked and ignored (the root recovery zips were already untracked; history rewrite deliberately not done); the root README now describes the studio (legacy README preserved at `app/README.md`); `_headers`/`_redirects` deploy config live-verified from the built bundle; `.github/dependabot.yml` dormant-but-ready with a clean `pnpm audit`. The repo SPLIT remains open — a bigger, owner-scoped move recorded out of scope in ADR 0116.
3. **Resolve the name.** Trademark search; probably rename.
4. **Put it in front of ten Arabic-speaking creators** who write scripts, for one real video each. Watch, don't pitch. This is the whole game for the next two months.
5. Decide Tier B vs open-core **only after step 4 says someone cares**.
6. Keep both jobs until one of the §6 triggers fires.

Everything else — subscription plumbing, sync, pentests, company formation — is cheap and well-mapped (§4), and none of it matters until step 4 has an answer.

---

# Part 2 — the corrected read (same day)

_The owner's objection, paraphrased: Part 1 judged the studio as a thing to deploy at HEAD — bundle, repo hygiene, a missing manifest — and let that leak into the verdict on potential. It read the 10 % that could be fixed and not the 90 % that does the work. It also treated "no users yet" as a gap when the plan has always been: finish, use it locally with the owner (a creator and a demanding customer), the team and friends, and deploy last. The objection is correct. Part 1's measured facts and cost tables stand; its §5 and §9 were written against the wrong object. This part re-answers from the functionality, then takes the owner's new question: should this stay browser/local-first, or become "a normal platform with a server"?_

## 12. What the studio actually does — walked through, not grepped

One YouTube project, idea to hand-off, nothing re-typed:

- **Brief** (project-level): the one idea, target, outline, sponsor read, used-vs-unused research.
- **Script** on one continuous page, sections with roles (Hook / Context / Payoff beat / CTA), **English and Arabic in the same page with no setup** — verified: a mixed-direction tutorial page reads correctly, numbers stay LTR, the comment bar appears on the correct side.
- **While writing:** two honest clocks (reading vs speaking at *your* measured pace, labelled "estimate"); durable range comments that say so when they come loose; takes (alternate lines) and comping; a Cuts tray (nothing is ever deleted); a versions graph you can branch from; held beats; keyword lanes; materials *beside* the script with exact passage links and a Coverage lens ("which parts rest on a source — presence, not a verdict"); an Arabic-correct "have I said this before?" concordance and Find/Replace (alef variants, diacritics, digits, bidi controls folded); a Findings check (filler, echoes, clichés, bidi hygiene); an inline pronunciation guide at first mention that also shows in the prompter.
- **Marks** on ranges: Short, shot, on-screen text, quote card, delivery cue — set by selecting words, via Insert or right-click; a Short's length is the same clock scoped to that section so the parts add to the whole.
- **Read lenses:** Focus, Skim, Shorts, Coverage, **Teleprompter** (48/60/72 pt), and the **script-timed Preview** — a mockup player with frame kinds (talking head / B-roll by section), caption overlay, seek bar, a `~` on every time because it is an estimate.
- **Packaging:** three title candidates with "Chosen", thumbnail text, description with derived chapters, sources and a sponsorship line appended on request, tags, pinned comment — each counted against the destination's real published limits, with a Search / Suggested / Mobile / Thumbnail-only / Home-feed preview frame.
- **Deliverables, all derived from the same sections:** shot list (CSV + readable page), on-screen text, quote cards (three labelled text states), **captions** (42 chars × 2 lines, 67 lines from the tutorial, honestly labelled UNTIMED DRAFT, per language), **translations** per section with staleness flags when the source changes, Arabic register, numeral profile, do-not-translate marks, translator notes, marks preserved read-only; pronunciation sheet; shorts export (hook + the three upload words); a read-only editor hand-off page.
- **File ▸ Hand off:** one `.zip` of everything above, brief/research/comments held back unless ticked, with a "before you hand off" list of empty-but-ticked items. **File ▸ New from Script:** a newsletter, thread or article seeded from the script's own words, stamped with its source version and flagged when that source is saved again.

Everything after the writing is derived — that is the product's one idea, and it holds end to end. The Preview is a mockup, captions are untimed, the transcript is cut: all by design, because the studio stops at hand-off.

## 13. What it is worth — judged on the 90 %

**What it replaces, for a scripted creator:** a Google Doc (script) + a Notion board (brief, research) + a spreadsheet (shot list) + a caption tool + a teleprompter app + a translation spreadsheet + the re-typing and version confusion between all of them. No single product found in the market pass does this from a hand-written script; the ones that exist generate the script for you and stop at "titles + thumbnail ideas".

**Where the value is highest (opinion, grounded in the walkthrough):**
1. **Bilingual Arabic/English producers** — the only tool in the pass where an Arabic script, its English translation, per-language captions, register and numeral conventions, and a hand-off live in one record. Final Draft and Notion cannot do the first step.
2. **Scripted channels** — explainer, commentary, education, documentary, news-style — where the script *is* the truth and the edit follows it.
3. **Small teams and media houses** producing many videos — packaging limits, translation staleness, the hand-off packet and the "nothing lost" versions are team features more than solo features. This is also where willingness to pay is highest and where Part 1 under-weighted the institutional path.

**Where it is weaker:** vloggers, streamers and improvisers (captions derived from a script they do not follow); mobile-only creators (desktop-width); and the craft row that is still unfinished by the roadmap's own ledger (read-aloud cold read, DOCX round-trip, Spark / Worry Ledger, teleprompter mirror/speed).

**What is rare about it, independent of who typed the code:** the design discipline — no fake scores, every number labelled an estimate with its basis, nothing ever deleted, every surface transcribed from a named precedent, one word = one meaning enforced by the build. Creators notice when a tool lies to them; this one is built not to.

**Revised estimates (Part 1 §9 corrected):**

| Question | Part 1 | Corrected | Why |
|---|---|---|---|
| ≥ $1k MRR within 18 months after public launch, part-time | 25–35 % | **30–40 %** | It is a complete pipeline, not an editor; the bilingual and team wedges are real buyers |
| Institutional pilot if pitched to 5–10 Arabic media houses / academies | 10–20 % | **20–30 %** | The translation + caption + hand-off stack is exactly what a Gulf house with AR+EN output lacks |
| ≥ $10k MRR within 3 years | 5–10 % | **8–15 %**, conditional on a team/seat tier existing | Teams pay; individuals churn |
| Sale value as-is | ≈ $0 | unchanged | Buyers price traction, not features — this is not a judgment of quality |
| Helps career if you can explain and modify it live | > 50 % | **unchanged, higher confidence** | The functional depth makes the story better; the condition is the same |

And one correction of tone: "it has no users" was the wrong frame. The owner is the first user, and the dogfood plan (owner → team → friends → deploy last) is the right order. What stays true is narrower: the *outside world* cannot yet see any of this, which matters only for investors, buyers and hiring — not for whether it is good.

## 14. Browser/local-first or "a normal platform with a server"?

First, untangle two things the question runs together. Google Docs, Notion and Celtx are **browser apps too**. The difference is not browser-vs-server; it is **where the truth lives**:

| Model | Truth lives | Examples |
|---|---|---|
| **Local-only** (today) | On the writer's device | Scrivener, Final Draft, Typora, the studio at HEAD |
| **Server-authoritative** | In your database; the browser is a view (with or without an offline cache) | Google Docs, Notion, Celtx, WriterDuet |
| **Local-first with sync** | On every device *and* the server, merged | Obsidian Sync, Linear, Figma, Apple Notes |

**What each buys and costs — for this studio specifically:**

*Local-only.* Instant, offline, private, $0, no accounts, no legal exposure, no ops. But: one device; data dies with cleared site data or Safari's 7-day eviction; no team; hand-off is a zip sent by some other channel; the phone cannot be the prompter; you cannot see usage; the only paid model is a licence key (weak reason to recur, trivial to pirate); institutions cannot buy seats; nothing an investor or acquirer can read.

*Server-authoritative.* Any device; the team opens the same project; **hand-off becomes a link** an editor opens, not a zip; versions live centrally; the phone is a first-class prompter and shot-list viewer on set; seats/admin/billing are natural; trial gating and usage are visible; piracy is moot; SaaS metrics exist for anyone evaluating it. Costs: ~$25–150/month at thousands of users (Part 1 §4), **2–4 months of engineering**, an online requirement unless you build an offline cache, a pentest, a privacy policy, GDPR/PDPL duties (72-hour breach notice; Saudi cross-border rules), backups — and you become the custodian of other people's unpublished scripts, with two jobs.

*Local-first with sync.* The best experience and the hardest build. The *text* is solved — Yjs + y-prosemirror is battle-tested — but the studio keeps **nine separate stores** (documents through the port; takes, cuts, versions, saved lines, trash, projects, crash backup, verified store directly in IndexedDB), plus anchors that re-pin on every open. Every one of those would need merge semantics. Months, and easy to get subtly wrong.

**What the code already allows (checked):** `@katib/core` has zero runtime dependencies and no browser APIs — the whole derivation engine runs on a server unchanged. The `DocumentRepository` port (ADR 0011) was designed so a server adapter is "a drop-in replacement for `localStorageRepo.ts`". So the architecture is **not a dead end**; it is the proven starting position — Obsidian, Logseq and Excalidraw all started local and added the server layer later. The reverse journey (server → local) is rare and painful.

**What to weigh (the list the owner asked for):**
1. **Who else touches a project?** Writer alone → local is enough. Writer + editor + translator + producer → the server earns its keep the first week.
2. **How many devices?** Desk + laptop + phone-as-prompter → sync or server.
3. **How will you charge?** Recurring money needs a recurring reason. Sync, seats, shared projects are that reason; a local licence is a one-off.
4. **Who do you sell to?** Individuals: local + licence key works. Teams and media houses: they need seats, admin, audit, and a link to send — server, non-negotiable.
5. **Do you want to hold other people's unpublished scripts?** That is a breach risk, a legal duty and a backup duty. It is also what makes the product trustworthy to a team.
6. **Ops appetite with two jobs.** A server is a pager.
7. **Region.** The audience is mobile-first; PDPL restricts Saudi residents' data leaving the Kingdom — choose a hosting region deliberately.
8. **Legibility to others.** A platform with accounts has numbers; a local app has downloads at best.
9. **Reversibility.** Local → server is the well-trodden road; do the cheap, reversible step first.

**Recommendation (opinion, stated plainly):**

Keep local-first as the engine. Add the server as a second layer, **designed now, built after the dogfood** — and make it server-authoritative *per shared project* with a local cache, not CRDT-everything.

1. **Now:** dogfood locally, exactly as planned. While doing it, **unify the nine stores behind one project-store port** so a server adapter is one implementation, not nine. This is the one change worth making *before* the server exists; it is internal and nobody sees it.
2. **First server feature: hand-off by link, and project backup.** Upload the packet or the `.ktb`; an editor opens a read-only page; the writer's project is safe off-device. No collaboration semantics, no conflicts; 3–6 weeks; it removes the biggest usability hole in local-only (data loss, zip-by-email) and gives a team its first shared surface.
3. **Then accounts + whole-project sync** with document-level last-writer-wins and the studio's existing versions graph as the conflict story ("two versions, pick one" is honest and already built).
4. **Real-time co-editing (Yjs) only if the team actually edits simultaneously.** Most script teams hand off in turns; build it when the dogfood proves otherwise.
5. A **desktop wrapper (Tauri)** is a separate axis — installed-app feel and local files, the Scrivener model. It does not answer the team question; it answers "feels like real software on my Mac".

**What changes from Part 1 once a server exists:**

| | Local-only (Part 1) | Server platform |
|---|---|---|
| Running cost at 1k–10k users | ~$0–20/month | ~$25–150/month + first pentest $4–8k |
| Engineering to get there | 0 (1–3 weeks for licence key) | 3–6 weeks (link hand-off + backup) → 2–4 months (full sync/collab) |
| Company, payments, legal | optional (MoR) | needed early — you hold data and take money |
| Security/compliance duties | none | real: privacy policy, GDPR/PDPL, 72-hour breach notice, backups |
| Monetization | licence key, weak recurrence | subscription with a reason; seat pricing; institutions can buy |
| Investable / sellable | no metrics → hard | metrics exist → possible |
| Data-loss risk (Safari, cleared data) | the top unknown-unknown | solved by backup/sync |
| Mobile / on-set use | desktop only | phone as prompter and shot list |
| Your risk | nearly zero | you are responsible for other people's scripts, with two jobs |
| "Quit a job?" | not yet | **still not yet** — a server raises the time cost, which strengthens the answer |
| Name collision, LICENSE, repo hygiene, copyright thinness | unchanged | unchanged |

---

# Part 3 — name, UAE setup, and the copywriting wedge (same day)

_Owner facts that changed Part 1–2: the domain **katibstudio.com** is bought; the name is the two-word mark "Katib Studio"; the owner is Dubai-based on an employment visa; the studio is still in development and will be used by the owner, team and friends before any deployment; copywriting project types are the planned second wedge, with further writer clusters after. Sources: [`assessment-research-2026-08-23/uae-setup-and-copywriting-gap.md`](assessment-research-2026-08-23/uae-setup-and-copywriting-gap.md) and the local corpus (the 2026-08-12 market research, `the-studio-tomorrow/`)._

## 15. The name — "Katib Studio" vs the existing "Katib" app

- Trademark examiners compare the **dominant** element; "Studio" is descriptive for software and is usually discounted, so the two-word form does not by itself remove a conflict with "Katib" in class 9/42 — **if** that party holds a UAE registration or provable prior use (unconfirmed).
- But "Katib" is the generic Arabic word for *writer*: a weak mark, narrow in scope even if registered. The UAE is first-to-file. Owning the domain confers no trademark right; it is the right name to register.
- Action: the free MOET Trademark Inquiry for "Katib"/"كاتب" in classes 9 and 42; if clear, file "Katib Studio" as an individual (~AED 6,500 per class: 750 + 750 + 5,000; 4–6 months; no company or NOC needed). Only if "Katib" alone is registered for software is a AED 500–1,500 agent opinion worth buying first.
- As a product the existing app is a general RTL text editor, not a studio and not a competitor; the question was only ever the mark.

## 16. UAE setup while employed — the numbers (AED, 2026)

| Route | Cost | Notes |
|---|---|---|
| Trademark, personal filing | ~6,500/class | No NOC, no company |
| Freelance permit (SHAMS, RAKEZ, GoFreelance) | 5,750–7,500/yr | Stripe accepts it; licenses *services*, not a software company; needs employer NOC while on an employment visa |
| Company licence, 0 visas | RAKEZ ~6,000/yr · SHAMS ~6,900/yr · Meydan ~12,500/yr · IFZA ~12,900/yr | Can own the mark, sign SaaS terms, invoice, open business banking/Stripe; needs NOC |
| in5 (TECOM incubator) | 1,000–3,000/month + 1,000/yr licence for up to 3 yrs, cloud credits | The only program sized for this stage; states a full-time commitment — check |
| Hub71 / MBRIF / DFDF | AED 750k package · up to AED 2M loans · AED 1B fund | Growth-stage; Hub71 ~1.1 % acceptance; not now |
| Corporate tax | 0 % under AED 3M revenue (small-business relief, periods starting ≤ 2026-12-31) | Elect on filing |
| VAT | mandatory from AED 375k | voluntary from 187.5k |

**The two facts that decide feasibility, both outside web research:** (1) the employment contract's non-compete / exclusivity / IP-assignment wording — Decree-Law 33/2021 Art. 10 limits non-competes to client/trade-secret access, narrowly scoped, but a contract can broaden IP assignment; (2) Decree-Law 38/2021 Art. 28 — work unrelated to the employer's business and made without employer time, tools, accounts or materials belongs to the employee; otherwise the employer has a claim. Keep the build on personal hardware and accounts and document it. Any permit or licence while on an employment visa requires the employer's NOC, so the employer will know.

## 17. The copywriting wedge — checked against the outside

- What copywriters use: Word/Google Docs copy decks, still, with documented version chaos ("is it the final version", "who wrote it"). Figma for layout, with Arabic RTL only natively supported since ~2024.
- What exists: UX/product-copy tools (Ditto, Frontitude — component strings, not campaign copy); review/approval tools (Ziflow, Filestage 530k users — sign-off on finished assets, not drafting); enterprise AI (Writer.com, ~$84M ARR, $1.9B valuation).
- The strongest signal in the pass: **raw AI copy-generation collapsed** — Jasper $120M → ~$55M with four rounds of layoffs; Copy.ai $12M → $2.4M ARR, sold into a RevOps platform — while **workflow/review tools held**. The studio's "writer writes, studio derives and keeps it coherent" stance is on the side that survived.
- Honest scope of the gap: a structured, non-generation-first copy-deck/workflow tool for campaign and video copy, bilingual Arabic/English, does not appear to exist as a named product. The bilingual *tooling* pain is a well-supported hypothesis, not an independently proven complaint — the dogfood with the owner's own agency contacts is the test.
- The project's own 2026-08-12 plan (deliverable taxonomy over a Client/Brand object; the cross-asset coherence graph named as the moat and deliberately deferred until one atomic pack proves the model) is consistent with this evidence. `packages/packs/src/projectTypes.ts` shows a project type is ~30 lines of declarations pointing at profiles — designed as data, but the YouTube type is still the only one registered, so "a new type is data, not code" is designed, not yet proven.

## 18. Precedents for a writer who builds

Scrivener (Keith Blount — a teacher who learned to code for his own novel; 500k+ copies) and Highland (John August — a working screenwriter, distributed through his own podcast Scriptnotes) are the direct precedents: the tool solves the builder's own craft problem, and distribution rides a channel the builder already owns. Regional venues that exist today: the 1 Billion Followers Summit's "Creators Market" pavilion (100 tool startups, Jan 2026 edition) and Creators HQ Dubai (AED 150M creator fund; NMC licence ~AED 15k/yr for monetised content).
