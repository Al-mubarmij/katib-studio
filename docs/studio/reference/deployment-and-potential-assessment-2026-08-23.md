# Katib Studio — deployment, cost, and potential: a 360° assessment (2026-08-23)

_Status: evidence and opinion, not authority. Written at the owner's request ("full 360 answer, no hype, brutal honesty, fill the gaps I didn't ask about"). Facts are measured from the repo at HEAD `65e482f` or cited from the three research files in [`assessment-research-2026-08-23/`](assessment-research-2026-08-23/) (market, deployment costs, AI-written-code reception — every number there carries a URL and an access date). Opinions are labelled as opinions._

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
13. **Single bundle, no code-splitting, desktop-width.** Fine today; a ceiling later on mobile and on slow connections in the region you're targeting.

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

1. **Make data safe** (PWA manifest + service worker + `storage.persist()`, automatic `.ktb` backups). One week. Nothing public before this.
2. **Clean the house**: own repo for the studio, LICENSE + OFL texts, zips out, Dependabot on. Two days.
3. **Resolve the name.** Trademark search; probably rename.
4. **Put it in front of ten Arabic-speaking creators** who write scripts, for one real video each. Watch, don't pitch. This is the whole game for the next two months.
5. Decide Tier B vs open-core **only after step 4 says someone cares**.
6. Keep both jobs until one of the §6 triggers fires.

Everything else — subscription plumbing, sync, pentests, company formation — is cheap and well-mapped (§4), and none of it matters until step 4 has an answer.
