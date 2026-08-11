# Deewan — Feature Cull Decision Sheet

Prepared 2026-08-09 for the owner, ahead of grafting one `/studio` area into
`/Users/monzirbashir/Downloads/deewan-local`. Read-only audit; no code changed.
No episode, research, draft or comment content is quoted anywhere in this file.

---

## 1 · How to use this sheet

Read the table area by area; every row is a decision you make, not one already made — a
recommendation is a default you can overturn in one word, and the ten OWNER-CALL rows are
pulled out as a numbered list in §7 so you can answer them in one sitting.
The frame is permanent-personal-system, not lean-MVP: ambition is never the target here —
only abandoned ceremony, empty shells with no writer, surfaces the Studio genuinely
supersedes, and plan items your actual working method has already invalidated.
Where cut and keep-as-optional were close, the row says KEEP-BEHIND (still yours, just not
in the drafting surface) — that hedge was taken deliberately 21 times.

**Summary counts** (146 rows, every inventory feature exactly once):

| Disposition | Count | What it means |
|---|---:|---|
| **KEEP** (as-is) | 72 | Working, load-bearing, or a binding ruling. Untouched by the graft. |
| **KEEP-BEHIND** | 21 | Keep entirely — move out of the drafting surface, mostly under **Finish**. |
| **ABSORB** | 7 | The Studio tab genuinely supersedes it; the named replacement is in the row. |
| **REWORK** | 13 | Concept survives, form changes; the row says into what. |
| **CUT** | 23 | Dead weight. Every one names why it is safe and what data (if any) is lost. |
| **OWNER-CALL** | 10 | Genuine taste. Stated as a question in §7 with a default. |

Anchor tags: **[E-014]** owner's observed workflow · **[09-addendum]** the external-Studio
investigation (borrow/reject lists, the Audition-record/interaction-ladder rule) ·
**[inventory]** Deewan feature inventory · **[studio-inventory]** incoming Studio source
inventory · **[source]** settled directly against deewan-local files during this pass.

Note on scope: primitives Deewan never planned at all (Focus, Split View, Auditions,
Context Basket, Beat Inbox, Vision Layers) are **not** table rows — they are pure additions
and live in §4. The table carries only things Deewan built, planned, or abandoned.

---

## 2 · The decision table

### A · Workbench & writing surface

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| Draft pane (RTL textarea over the script doc's latest artifact) | working | **ABSORB** → Studio **Write** mode | Same job exactly; Write must sit on the same `POST /api/artifacts` versioning, not just replace the textarea [inventory §2]. |
| Explicit save / no autosave (D-025) | working (binding ruling) | **KEEP** | Every save is a version; autosave would bury "what did I have before lunch" — Studio's manual "Save Version" maps onto this 1:1 [inventory §3]. |
| localStorage crash backup (`workbench:draft-backup:{ep}`) | working | **KEEP** | It is the safety net that *lets* explicit-save be safe; carry it into Write unchanged [inventory §3]. |
| 409 conflict recovery ("load latest", pre-conflict text retained) | working | **KEEP** | Optimistic concurrency with no force-overwrite is deliberate; the graft must not add one [source: `ArtifactCreate`]. |
| "Start the script" CTA (`episode-edit` / `start-script`) | working | **KEEP** | A research-only episode is a normal state; this avoids growing the decision contract [inventory §3]. |
| Sections rail (read-only jump nav) | working | **REWORK** → Arrange's heading-derived section list | Navigation is a subset of Arrange; the rail becomes the spine, gaining reorder + undo [inventory §2]. |
| Sections-as-a-function, no stored ids (D-024) | working (architectural) | **REWORK** → stable section/block ids | Six features ride one split function, and nothing can attach to a section across edits — the graft's hard prerequisite (§5.1) [inventory §3]. |
| Two-column MAP/DRAFT layout | working | **ABSORB** → Studio shell (panels + Split View + Focus) | The workbench *is* a permanently-on split view; a Studio that also splits makes this redundant, not similar [inventory §9]. |
| Accordion `Panel.tsx` shell | working | **ABSORB** → Studio left/right panels | Six accordions in a fixed column is the arrangement Studio's dockable panels replace [inventory §2]. |
| Research panel + in-panel expandable reader | working | **ABSORB** → Studio **Reference** mode | Same goal; the in-panel reader was a deliberate fix after a walkthrough — Reference must not send you back out to read [inventory §2]. |
| Number-check (research-vs-draft numeric near-miss) | working | **KEEP** | "Typo insurance, not verification bureaucracy" — real logic, per-item dismissable, no Studio analog [inventory §5]. |
| Research-vs-script coverage (carried / research-only / script-only) | working | **REWORK** → the Cut Floor's research-side feed | Its "research-only" bucket already *is* an unused-research miner; wire it to the Floor instead of leaving it a read-out [source: `read_models/corpus.py`]. |
| Concordance (Arabic-normalized corpus search) | working | **KEEP** | This is "said-before"; Arabic-tolerant matching is non-trivial and must survive any UI change [inventory §5]. |
| Pacing (own-corpus words-per-minute) | working | **KEEP** | Deterministic, $0, and the only timing primitive in the product [inventory §4]. |
| Chapters preview (sections+pacing → text block) | working | **KEEP-BEHIND** → Finish | A publishing deliverable, $0 and useful — just not a drafting concern. |
| Audience memory panel (stats + top comments/questions) | working | **OWNER-CALL** | §7.1 — does comment intelligence belong beside the draft, or only on the episode record page? |
| Assists panel (catch-all grid of 9 pass cards) | working | **REWORK** → dissolve; passes reattach per-mode or under Finish | A "catch-all grid" is a wall of machinery in the canvas — the exact keep-out the merge plan names [09-addendum R-5]. |
| Packaging panel (shell for 5 passes + chapters) | working | **KEEP-BEHIND** → Finish | YouTube packaging is downstream of writing; keep every pass, move the surface [inventory §9]. |
| Production panel (shell for 5 passes + downloads) | working | **KEEP-BEHIND** → Finish | Hand-off-to-team deliverables; same reasoning. |
| Current-episode indicator (global `workbench.current_ep`) | working | **KEEP** | Small, cheap, load-bearing for Today's card; re-point it at `/studio` [inventory §2]. |
| Per-episode cost strip in the writing header | working | **OWNER-CALL** | §7.2 — cost detail in the canvas is a named keep-out, but this one is honest and scoped. |
| PassCard (AI chip, Edited chip, per-item dismiss, model/cost/timestamp) | working | **REWORK** → keep the two rigor rules, move the provider chrome out of the canvas | Labeled + editable + dismissable is binding; model id and `cost_usd` on a card in the drafting surface is not [inventory §4]. |
| Pass re-runs supersede prior result (no alternatives history) | working | **OWNER-CALL** | §7.3 — do AI proposals become Audition records beside human alternatives from day one, or later? |

### B · AI passes and the run framework (all 25, plus the machinery)

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| `run_workbench_pass` — the one enforcement point | working | **KEEP** | Prompt → provider → cap → lenient parse → suppression → persist → `cost.recorded`, in one place. Load-bearing (§3). |
| Two rigor rules (AI-labeled + editable + dismissable; no-resurrect) | working (binding) | **KEEP** | The whole epistemology, and only two rules — nothing else was ever agreed [inventory §4]. |
| Button → job → labeled card; no pipelines, no chains | working (binding) | **KEEP** | One pass failing degrades exactly one card; the graft must not chain passes to look smart. |
| Chunked long-output + `degraded`/`output-truncated` marking | working | **KEEP** | Honest truncation beats silent truncation; needed for any per-section AI in Studio. |
| Prompt registry (`/settings/prompts`, `wb_prompts`) | working | **KEEP** | Owner edit wins over shipped default, and it already lives in Settings, not the canvas [inventory §2]. |
| Provider routing + spend caps ($10/provider, token ceiling) | working | **KEEP** | Dormant without keys, never fabricates; lifetime spend ~$0.72 [inventory §4]. |
| `ai-feedback` dismissal via `sha256(normalized text)` | working | **KEEP** | The no-resurrect mechanism; text-keyed, and a block-id model must not break it (§3). |
| Run polling + cooperative cancel + persisted `last_failed` | working | **KEEP** | A failure survives a reload — the thing a fixture demo never has to solve. |
| `digest` — research digest | working | **KEEP** → Reference | Pre-writing comprehension of attached research; belongs where research lives. |
| `register_translate` — fusha ↔ Sudanese dialect | working | **KEEP** → invoked at a span in Write | Register-shift is the observed core move of the transformation [E-014 §2]. |
| `cold_read` — first-time-viewer simulation, per section | working | **KEEP** → invoked per section | A critique, not an alternative; needs the stable section ids of §5.1 to stay attached. |
| `clickbait_gap` — title promise vs. delivery | working | **KEEP-BEHIND** → Finish | Its counterpart (the title) lives under Finish; run them together. |
| `research_gap_audit` | working | **KEEP** → Reference | Reads research + show profile, not the draft. |
| `voice_consistency` — formal/fusha drift flags | working | **KEEP** → invoked on the draft in Write | Directly serves the register-shift move [E-014 §2]. |
| `english_subtitles` (translation) | working | **KEEP-BEHIND** → Finish | It exists to unlock the `?lang=en` transcript export. |
| `sensitivity_read` (against your curated list) | working | **KEEP** → Write | Reads draft + `library_items`; a drafting-time check by nature. |
| `jokes_match` (research × your jokes/catchphrases) | working | **KEEP** → Reference / basket | It is a lookup into standing material, which is basket territory. |
| `jokes_mining` (recurring bits across past scripts) | working | **KEEP** → Reference | Corpus memory; gets substantially better once the back catalogue is filed. |
| `episode_brief` (said-before / unused-research / asks / angles) | working | **KEEP** → Reference | The single most pre-writing pass in the registry; deepest inputs (research+claims+comments+profile). |
| `titles_pack` | working | **KEEP-BEHIND** → Finish | Packaging deliverable [inventory §9]. |
| `thumbnail_words` | working | **KEEP-BEHIND** → Finish | Packaging deliverable. |
| `description_seo` | working | **KEEP-BEHIND** → Finish | Packaging deliverable. |
| `reels` (suggestions from sections+draft) | working | **KEEP-BEHIND** → Finish | Packaging deliverable; reels are declared on the episode record. |
| `pronunciation` (foreign names/places) | working | **KEEP-BEHIND** → Finish | Production sheet content, for the read not the write. |
| `promise_tracker` (on-air commitments) | working | **REWORK** → a Beat Inbox feeder | Unkept promises are literally unplaced material — the closest thing Deewan already has to an inbox [inventory §9]. |
| `quote_cards` (fusha originals as on-screen quotes) | working | **KEEP-BEHIND** → Finish | On-screen graphics instruction. |
| `asset_list` (per-section b-roll/chart/map) | working | **KEEP-BEHIND** → Finish | Also the pass most damaged by unstable section ids (§5.1). |
| `end_screen_notes` | working | **KEEP-BEHIND** → Finish | Packaging deliverable. |
| `comment_themes` | working | **KEEP-BEHIND** → audience surface | Audience intelligence, orthogonal to the canvas [inventory §9]. |
| `mailbag` (best unanswered questions) | working | **KEEP-BEHIND** → audience surface | Same. |
| `audience_corner` (comments to answer on air) | working | **KEEP-BEHIND** → audience surface | Same. |
| `misunderstanding_detector` | working | **KEEP-BEHIND** → audience surface | Same. |
| `debate_map` (real argument positions) | working | **KEEP-BEHIND** → audience surface | Same. |
| Which passes may run *inside* Studio at all | working (policy) | **OWNER-CALL** | §7.4 — the line between "invoked at a span" and "run from Finish". |
| `wb_suppressions` (dismissed items, text-hash keyed) | working | **OWNER-CALL** | §7.5 — stay an invisible suppression, or also surface as Cut Floor memory? |
| Semantic Ask (`engine/semantic.py`, `?mode=semantic`) | stubby — CLI-only indexing, no UI mode | **REWORK** → owner-triggered index + expose in Reference "said before" | Real embeddings seam, honestly degrading, but reachable only from a terminal and absent from the Search UI [source: `SearchPage.tsx` has objects/ask only]. |

### C · Research, claims, corpus, audience memory

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| Claims ledger (`/library/claims` + claim detail + "Why") | working | **KEEP** | 177 real claims carrying `ep`/`doc_id`/`doc_role`; the corpus index the graft reads [inventory §5]. |
| Deterministic claim passes NLP-05 (dates) / NLP-06 (statistics) | working | **KEEP** | $0, no model, the only thing that actually fills the ledger. |
| Verification-state epistemology (truth taxonomy, correction propagation, evidence ledger) | abandoned — schema columns permanently unrendered | **CUT** | Explicitly ruled dead; all claims are `unverified` by design. No data lost — the columns were never written [inventory §5]. |
| Why panel + receipt chain (`/api/why`, `/api/segments/{ref}/trace`) | working, but its mandate is moot | **REWORK** → claim/document provenance only | Its invariant was "every rendered score, verdict, confidence reaches a Why panel" — scores are dead, so keep the provenance half and retire the score half [source: `routers/why.py`; 09-addendum R-2]. |
| Jokes & bits (`/library/bits`, `library_items`, 6 kinds) | working | **KEEP** | Your actual standing-material store; fast single-line capture; feeds two passes [inventory §5]. |
| Ask mode (deterministic corpus Q&A with citations) | working | **KEEP** | Returns a cited answer or an honest miss, never a fake [source: `SearchPage.tsx`]. |
| Object search (episodes/documents/claims/entities by name or id) | working | **KEEP** | The retrieval the ⌘K palette should call rather than reimplement (§4). |
| The Reader (`/library/doc/$docId`, any version by number, `?v=` links, diff) | working | **KEEP** | Complete version history, not a diff log — this is what "Versions" in Studio must point at [inventory §3]. |
| `/library/scripts` and `/library/research` collections | working | **KEEP** | The two-document model your work actually uses [E-014]. |
| `/library/about` ("what is Deewan / why not just ChatGPT") | working | **KEEP** | Cheap, honest, and the only place the product explains itself. |
| Library front page tiles + health-hook sub-counts | working | **REWORK** → stop advertising sub-counts for writerless collections | A sub-count that names a chore over a table nothing writes to is a number answering falsely [source: `read_models/library.py` `_OVERLAY_KEYS`]. |
| Audience: `/audience`, `/audience/videos`, video detail (stats trend, change-points, packaging considered) | working | **KEEP** | 375 real comments across 5 linked videos; genuinely Deewan-specific [inventory §5]. |
| Comments table reachable at both `/library/comments` and `/audience/comments` | working | **REWORK** → one canonical entry point | One object, two doors, no added capability — collapse and keep a redirect. |
| Peer radar (`/audience/sources`) + approve-before-harvest gate | working | **KEEP** | Nothing harvests without two explicit presses; a real, deliberate consent design [inventory §2]. |
| Velocity tracking (views-over-time from repeated harvests) | working, wired in `main.py` | **KEEP** | Real data, gap-filler, no overlap with anything in the graft [source: `main.py` includes `velocity.router`]. |
| Scheduled / cron harvest | planned-never-built | **CUT** | D-026 already ruled manual harvest + a staleness note is the answer; build only if clicking becomes the bottleneck. No data lost. |

### D · Library / catalog and the empty-table shells

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| `/library/floor` — Cutting-room Floor page | empty-shell (real page, zero rows, no writer) | **ABSORB** → Studio **Cut Floor** becomes its writer; this page becomes the cross-episode archive view | Same name, same idea, currently non-functional — nothing is lost by deferring the mechanism to Studio [inventory §5; 09-addendum B-1]. |
| `floor_items` schema (`why_cut`, `cut_from_version`→`cut_to_version`, `state`, `tags`, `resurfaced_into_ep`) | empty-shell | **KEEP** (reserve — it is the landing zone) | An almost-exact fit for what Studio's Cut Floor needs to persist; do not invent a second table [source: `read_models/library.py`]. |
| `/library/entities` Entity Canon + entity detail | empty-shell — real UI, no extraction writer | **OWNER-CALL** | §7.6 — retire the shell, or keep it reserved for a future extraction pass? |
| `/library/timeline` + event detail (precision/era/disputed filters) | empty-shell — no writer | **OWNER-CALL** | §7.7 — genuine ambition for a history show, or residue of the cut product? |
| `/library/registry` Jokes & Motifs + motif-fields + entry detail | empty-shell — superseded | **CUT** | You already replaced it with `/library/bits` under "prefer fresh and simple"; it survives only as an honest-empty placeholder. No data lost [inventory §5]. |
| `/library/snapshots` + snapshot detail + `?capture_state=failed` "receipt-repair queue" | empty-shell — **no `INSERT INTO snapshots` exists anywhere** | **CUT** | Confirmed writerless this pass; the repair queue is ceremony inherited from the cut editorial layer. No data lost [source: repo-wide grep]. |
| `bible_*` (9 tables) | abandoned | **CUT** | The Bible area was ruled a "curation shrine"; only `/bible/ledger` ever existed, as an alias. No data lost [inventory §8]. |
| `treatments`, `canon`, `personas` tables | abandoned | **CUT** | Backing objects for the composer/treatment model that was ruled dead — no composer exists. No data lost. |
| `segments`, `claim_usages` tables | empty-shell | **REWORK** → reserve as the home for the anchor model | These are the natural place for stable block ids + research→spoken lineage the graft needs (§5.1–§5.2) [09-addendum §4.1]. |
| The remaining ~90 zero-row `catalog.sqlite` tables + the schema contract that declares them | empty-shell | **CUT** (declare reserved; stop treating the contract as a promise) | ~105 of ~110 tables have zero rows and no writer anywhere in the repo; the file stays, the claim goes. No data lost [inventory §7]. |
| `fixtures/generate.py` deterministic fixture generator | working (dev/test) | **KEEP** | 100 episodes / ~5k claims / ~50k comments, seeded — the only way the read surfaces get exercised at scale. |
| `fixtures/passes_data.py` naming "104 analysis units" | abandoned | **CUT** | 25 passes exist; a fixture asserting 104 misleads every future reader. No data lost [inventory §8]. |
| `/dev/stories` component story harness | working | **KEEP** | Visual-regression and axe surface; the graft needs it more, not less. |

### E · Episodes, intake, filing

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| `/episodes` list (table) | working | **KEEP** | The default index of the archive. |
| `/episodes/board` — kanban by stage | working | **OWNER-CALL** | §7.8 — does a stage board earn its place for one owner once Today shows current and Studio owns the work? |
| `/episodes/new` — the one declaration form | working | **KEEP** | Title + optional season/aired/video URL + research/script slots; the single intake door. |
| `/episodes/bootstrap` — bulk back-catalogue declaration | working, never used | **KEEP** — and do it **before** the graft | 7 episodes filed of ~40–45; every corpus feature is thin until this runs, and it is fully independent of Studio [inventory §2]. |
| `/episodes/$ep` — episode record page (metadata, documents, audience, reels) | working | **KEEP** | The precedent from last era holds: record page stays separate from the writing screen [inventory §8]. |
| Reels declared per-episode from the record page | working | **KEEP** | Small, real, outside the canvas. |
| `/import`, `/intake`, `/intake/batches`, `/intake/batches/$batchId` — dead redirects | abandoned | **CUT** | Four routes that only redirect to `/episodes`; the bulk-import/pairing-bench UI behind them is already gone. No data lost [source: `router.tsx`]. |
| `episode-intake` per-row failure isolation + server-computed file auto-grouping | working | **KEEP** | One bad row cannot poison a 45-row bootstrap, and the UI never guesses the grouping. |
| `var/data/uploads/` — 24 raw source blobs | working | **KEEP** | Your actual attached originals, pre-ingestion. Back them up (§5.5). |
| `/today` — operational front page | working | **KEEP** (re-point the workbench card at `/studio`) | One request, six sections, attention rendered only when non-empty [source: `TodayPage.tsx`]. |
| Attention list | working | **KEEP** | An empty alarm lane is deliberately not rendered — good discipline, keep it. |
| Pulse tiles | working | **KEEP** | Definition-backed figures, not vibes. |
| "Last week" card | working, wired in `main.py` | **KEEP** | A digest you open, not a message pushed at you — the right shape [source: `lastweek.py`]. |
| `/activity` — human-readable journal projection | working | **KEEP** | "What happened while I slept"; 231+ real events. |
| The 18-type decision contract + one write door (`/api/decisions`, `/api/artifacts`, `/api/actions/{verb}`) | working (binding) | **KEEP** | Studio's writes must go through it; a bespoke Studio write path would break the whole audit story (§3). |
| The ~54 pruned decision types | abandoned | **CUT** (stay pruned) | No verb, no UI, no effect; already reduced 76 → 13 → 18. No data lost [inventory §8]. |
| Multi-user editorial ceremony layer (two-key + 300s cooldowns, authority matrix, `/settings/people`, blast-radius previews, gate override with typed justification) | abandoned | **CUT** | Mathematically unusable with one owner — first key waits forever; zero of 37 lifetime decisions ever had a second signer. No data lost [inventory §8]. |
| Decision Queue (`/decisions`) | abandoned | **CUT** | Cut alongside the ceremony layer it fed; Today's attention lane covers the real need. No data lost. |
| Episode Workspace (`/episodes/:ep/workspace` + `/draft`, 10 tabs) | abandoned | **CUT** (stay cut) | Every tab empty for every real episode; the Workbench was its lean replacement and Studio is the next one. This is the precedent for the whole sheet [inventory §8]. |
| Episode Gate Board (`/episodes/:ep/gates`) | abandoned | **CUT** | Override ceremonies fully wired server-side with zero findings ever written — "a cathedral with no congregation." No data lost. |
| Planning area (`/planning`, `/pool`, `/coverage`, `/signals`) | planned-never-built | **CUT** | A topic-scoring recommendation engine; explicitly refused going forward ("no recommendation engines that commission topics"). Never routed, no data. |
| Bible area (`/bible*`, 9 routes) | planned-never-built | **CUT** | Curation shrine with proposal reviews; ruled dead. Never routed, no data. |
| `/audience/insights` (miner / canon / what-works matrix, 6 tabs) | abandoned | **CUT** | 6 empty tables and no producer while 375 real comments sat one URL away — replaced by the comment-driven passes. No data lost. |
| `/audience/requests`, `/audience/canon`, `/audience/performance` | planned-never-built | **CUT** | Spec'd, never built, no writer, superseded by the audience passes. No data. |

### F · Exports, packaging, production

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| Production sheet (`production-sheet.docx`, python-docx) | working | **KEEP-BEHIND** → Finish | The real hand-off-to-team artifact; assembled from pass results with honest empty defaults [inventory §6]. |
| Transcript export (`transcript.txt`) | working | **KEEP-BEHIND** → Finish | The script as-is; your script doubles as the transcript [E-014]. |
| English transcript (`transcript.txt?lang=en`) | working | **KEEP-BEHIND** → Finish | Link appears only once the subtitles pass has an `ok` result — no dangling 404. |
| Copy-to-clipboard on every pass item, the draft, and chapters | working | **KEEP** | "Word is the escape hatch, never required" — a stated principle worth carrying into Studio [inventory §6]. |
| Export of nothing is refused (404 problem+json, never silently empty) | working | **KEEP** | Honest failure over fake success; the same rule should govern Studio's Finish. |
| Reel file rendering, thumbnail image generation | refused, permanently | **CUT** (confirm the refusal) | Only "thumbnail words" text guidance was ever agreed. No data, nothing built. |
| The permanent refusal list (script→article, podcast, sponsor/money, X API, ChatGPT-as-engine, A/V inspection, auto-posting, channel OAuth/Analytics, community tab, playlist/end-screen control, publish timing) | refused, permanently | **CUT** (confirm) | The show does not own its channel; the app is read-only toward YouTube by binding rule. No data, nothing built [inventory §8]. |

### G · Ops, health, backups, settings

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| `/ops` overview (runs · providers · spend · backups) | working | **KEEP** | Four honest panels over real endpoints. |
| The "crons & timers" and "quality" placeholder panels | planned-never-built | **CUT** | No endpoint behind either; they render as honest placeholders, but two of six panels declining to answer is worse than four panels that do. No data lost [source: `OpsOverviewPage.tsx`]. |
| `/ops/runs` + run detail (SSE-live progress, cooperative cancel) | working | **KEEP** | Where a Studio-triggered pass goes to be watched. |
| `/ops/journal` — raw append-only event log | working | **KEEP** | 340 KB of real history; the audit floor under everything. |
| `/ops/health` — provider/worker health with consequence sentences | working | **KEEP** | Plain-language consequences, not status lights. |
| `/ops/costs` — daily spend from `cost.recorded` events | working | **KEEP** | Real events, and the right home for spend if §7.2 moves it out of the canvas. |
| `/ops/backups` — list / create / verify (re-hash against manifest) | working | **KEEP** | Real API, real verification; run one before the graft (§5.5). |
| Backup **restore** (CLI only, no UI) | planned-never-built | **OWNER-CALL** | §7.9 — build the restore UI, or keep restore deliberately hard? |
| `/ops/runbook` — operator runbook | working | **KEEP** | LAN-safe detail; the thing you read at 2am. |
| `/settings/connections` — credential vault (enter/rotate/test/revoke) | working | **KEEP** | Test-connection makes one real cheapest-possible call and records it as a run with true cost [source: `engine/registry.py`]. |
| `/settings/show` — show profile (name, language, authority holders) | working | **KEEP** | Read by several passes as `profile`. |
| `/settings/profile` — session identity + sign-out | working | **KEEP** | Minimal and real. |
| `/settings/appearance` — theme / density / digit format | working | **KEEP** | Arabic-Indic digits opt-in for content, never for IDs — a real accessibility choice. |
| `/settings` index (5 genuinely real surfaces) | working | **KEEP** | Already pruned of the theater surfaces in the 2026-07-30 pass [source: `SettingsIndexPage.tsx`]. |
| Generic config-file settings surfaces (gates, schedule, recommendation, routing, notifications, people, feeds) | abandoned | **CUT** (stay cut) | Read-only forms over `config_fields` rows with no write path ever built; cut with `GET /api/settings/config`. No data lost. |
| `stubs.py` honest-501 registry (currently empty) | working | **KEEP** | The single home a future honest 501 registers in, asserted by a test. Cheap discipline. |
| `/login` + `/setup` first-run wizard | working | **KEEP** | How the first account comes to exist on an empty store. |
| `/help` — in-app help, reachable from anywhere | working | **KEEP** | Update it for Studio rather than replacing it. |

### H · Navigation and misc

| Feature | Status | Recommendation | Reason |
|---|---|---|---|
| Command palette (⌘K) | planned-never-built (spec 03 §1; listed in the app's own shortcuts sheet under "Specified, not built") | **ABSORB** → Studio's ⌘K palette, wired app-wide | The clearest pure win: Deewan promised it, never built it, Studio ships the shell [inventory §8; source: `KeyboardSheet.tsx`]. |
| `n`/`p` and `[`/`]` navigation shortcuts | planned-never-built | **ABSORB** → fold into the palette | Both were blocked on the same missing omnisearch the palette now brings. |
| Keyboard shortcuts sheet (`?`) with its "Specified, not built" section | working | **REWORK** → shrink that section as the palette lands | An honest list of unkept promises is good; leaving it stale after they are kept is not. |
| SSE event stream (one connection, event-filtered) | working | **KEEP** | Cache invalidation for the whole app; Studio must ride it, not open a second. |
| Bidi rule: content direction follows content, not chrome | working (binding) | **KEEP** | An Arabic draft stays RTL inside English chrome; IDs/numbers stay LTR-isolated. Studio must obey it. |
| `refs.py` canonical-URL map (every object has one linkable URL) | working | **KEEP** | Includes `floor-item → /library/floor#{id}` — already reserved for the Cut Floor [source: `refs.py`]. |
| `vocabulary.gen` frozen enums (~55 controlled vocabularies) | working | **REWORK** → prune the enums belonging to cut areas | Generated from `contracts/vocabulary.json`; keeping gate/planning/bible enums frozen preserves dead vocabulary in a "frozen" file. |
| Telegram quick-capture (P4, deferred) | planned-never-built | **OWNER-CALL** | §7.10 — with a Beat Inbox arriving, capture-from-phone finally has somewhere to land. |
| Hermes/Grok external-agent connector, thumbnail vision pass, reels external tracking (P4) | planned-never-built | **CUT** | Feasibility-gated, needing owner input that was never given, and none touches the writing surface. No data, nothing built. |

---

## 3 · What the Studio graft must sit on

Four subsystems are load-bearing. The graft is a new surface over them, never a
replacement for them.

**1 · The versioned save model, and its explicit-save ruling.**
Every episode has up to two documents (research, script). A document's body lives in
`artifacts.body_ar`, **one row per saved version**, with `current_version` on the doc.
`POST /api/artifacts` takes `{doc_id, base_version, body_ar, nonce}`; a stale
`base_version` 409s with the version that actually landed, and **no force-overwrite field
exists, by design**. Studio's Write mode and its "Save Version" must be exactly this call.
D-025 (no autosave) is a binding ruling, not a missing feature — a version per keystroke
would make "what did I have before lunch" unanswerable. Studio's version *note* field is a
genuine addition and the only one needed. Note the asymmetry worth exploiting: Deewan's
Reader can open **any** past version by number and `?v=` makes it a link, whereas the
Studio prototype's restore only moved a badge [studio-inventory §9] — Deewan is ahead here
and Studio's Versions panel should point at the Reader rather than reimplement it.

**2 · The AI-run framework and its two rigor rules.**
One enforcement point (`run_workbench_pass`): build input from read models → resolve prompt
(your edit beats the shipped default) → route provider (pass preference first) → call under
spend caps → parse leniently, storing raw always → **drop items whose text hash is
suppressed for `(pass_id, ep)`** → persist, superseding the prior row for that pair → emit
`cost.recorded`. The two rules — every AI output is labeled, editable and dismissable; a
re-run never resurrects what you dismissed — are the entire epistemology and must survive
the graft intact. Everything reaches the surface as *button → job → labeled card*; no
chains.

**3 · Claims, corpus and the said-before index.**
177 claims carrying `ep`/`doc_id`/`doc_role` provenance, filled by two deterministic regex
passes; Arabic-normalized full-text concordance across every document; research-vs-script
coverage (with a live-draft variant for the current episode); number-check fact-key
extraction; and the `wb_embeddings` semantic seam. Reference mode and the Context Basket
should read these — not new indexes.

**4 · The one write door and the 18-type decision contract.**
`POST /api/decisions`, `POST /api/artifacts`, `POST /api/actions/{verb}` and nothing else.
Studio actions (reorder, cut, stage an audition, pin to basket) are decisions or artifact
writes, never bespoke endpoints.

**Constraints the graft must not break:**

- **No stored section/block ids today (D-024).** Sections are recomputed from text on every
  read; **nothing may attach to a section by index across edits.** Arrange's reorder, the
  Cut Floor's version pair, per-block auditions and `asset_list` all depend on solving this
  *first*. It is flagged as an open design question in the current spec, not a solved
  problem — the prototype never faced it either [09-addendum §4.4].
- **Suppression is text-hash keyed, not id-keyed.** Introducing block ids must not
  accidentally re-open dismissed items.
- **`wb_pass_results` supersedes per `(ep, pass_id)`.** There is no alternatives history
  anywhere in Deewan; Auditions need their own table, never a reuse of this one.
- **One split function feeds six features** (`engine/sections.py` → chapters, pacing, reels,
  quote cards, cold read, asset list). Changing the heading heuristic changes all six at once.
- **Dormant providers never fabricate**, and spend caps are real ($10/provider; lifetime
  spend ~$0.72). A Studio that calls a model must degrade honestly.
- **Arabic-first bidi.** Content direction follows content, not chrome; the current
  workbench frame is `dir="ltr"` around an RTL draft, and IDs stay LTR-isolated.
- **Read-only toward YouTube**, permanently.
- **No autosave without explicit re-litigation** — the merge plan must state its position on
  D-025 rather than inherit a default.

---

## 4 · Pure additions — what Studio brings that Deewan wholly lacks

Each is real new capability. The line after each names the **real Deewan data it must bind
to instead of fixtures** — the prototype is entirely client-local with no persistence, so
every one of these arrives as a shell [studio-inventory §6, §9].

| Addition | Bind it to |
|---|---|
| **⌘K command palette** | The existing `/search` objects+ask retrieval, the route table, the 18 decision verbs and the pass registry — so it is a real command surface, not the prototype's four-row mode jumper (whose ⌘1–⌘4/⌘S shortcuts were never even bound to a listener). |
| **Auditions / alternatives** | A new table — *not* `wb_pass_results`, which supersedes. Origin is `author` or `pass:{pass_id}`; Deewan has no collaborator identity, so do not import the prototype's three-value enum wholesale. Diff must be Arabic-normalized like the concordance, not a naive word split. |
| **Cut Floor (working)** | `floor_items` — the schema already carries `why_cut`, `cut_from_version`→`cut_to_version`, `state`, `tags`, `resurfaced_into_ep`, and `refs.py` already maps `floor-item → /library/floor#{id}`. Feed it from: Arrange deletions, audition losers, and (per §7.5) dismissed AI items. Its research-side twin is the "research-only" bucket of research-vs-script coverage. |
| **Context Basket** | Attached research documents, their claims, concordance hits and pinned `library_items` — a narrowing act over data that already exists. Make it the declared boundary for what a pass's `needs` may see; that is the one thing it buys beyond convenience. |
| **Beat Inbox** | `promise_tracker` output, the `parking-lot` kind in `library_items`, unused-research fact-keys from coverage, and (per §7.10) Telegram capture. Note the prototype kept inbox and cut floor as two disconnected lists and never noticed they are the same object in two tenses — *not yet placed* and *no longer placed* [09-addendum B-1]. |
| **Focus mode** | Nothing — pure chrome, and the cheapest win in the whole graft. The workbench has no single-pane state at all. |
| **Split View** | The Reader's `?v=` past versions and the attached research docs, with the prototype's non-mutating guarantee kept as a real guarantee. |
| **Vision Layers** | Nothing today. Bind to a span-role/tag vocabulary you define — your own colour bands and highlights already mean something [E-014 §3]. **Guards:** no `energy: high/med/low` ordinal, no hook/setup/climax/payoff enum, tags never scores [09-addendum R-2, R-3]. |
| **Versions with a note** | The existing `artifacts` version chain and the Reader. The note field is the borrow; the restore is already better in Deewan than in the prototype. |

**Explicitly not brought:** the Impact Preview confirm-modal on reorder. It blocks a fully
reversible manual move behind Cancel/Confirm — the ceremony you already rejected, applied to
the most reversible operation in the product [09-addendum R-1]. Keep its *sentence* ("prose
is never regenerated automatically") as a stated invariant in help, and show affected state
after the move, non-blocking. Also not brought: the standing ownership-notice banner, and
Reference/Audition as top-level modes-you-navigate-to rather than work you do at a span.

---

## 5 · Keep-forever data notes

These protect the archive, not the process. Each is cheap now and uncorrectable later.

1. **Stable section/block ids.** The single one-way door. Sections are recomputed from text
   today, so nothing can attach to a passage across an edit. Every episode written before
   ids exist can never be annotated at block level retroactively. Decide the id model before
   Arrange, Cut Floor or per-block auditions touch anything.
2. **Links that survive edits.** Anchors must be text-fingerprint or offset based, not
   positional indexes — a link by index dies on the first paste. The reserved `segments` and
   `claim_usages` tables are the natural home. Do not render lineage before you can capture
   it; a provenance display over hand-wired data is the prototype's exact failure
   [09-addendum §4.1, risk 5].
3. **Auditions and cut-floor items as records, from day one.** Text, origin, timestamp,
   where it came from, where it was headed. The *surface* can be deferred by a named
   condition; the *capture* cannot — your transformation drops roughly a third of the
   material between research and script [E-014], and every week without a holding
   collection loses that permanently.
4. **A which-revision-aired marker** on the artifacts version chain. Deewan files aired
   episodes and your script doubles as the transcript [E-014], but nothing records which
   stored version is what actually went out. Once a few more versions accumulate per
   episode, that becomes unrecoverable by inspection.
5. **Back up `var/` now, and verify it.** 3.1 MB real store (7 episodes, 10 documents,
   177 claims, 375 comments, 37 decisions, 231+ events), 24 raw upload blobs, 340 KB
   journal, 90 MB of pre-rewrite snapshots. `/ops/backups` create+verify is real; restore is
   CLI-only. Take one before the graft touches the writing surface — the same
   backup-before-each-rewrite-wave pattern the last three waves used.
6. **Fill the cut-floor version pair.** `cut_from_version`/`cut_to_version` already exist —
   wiring them means the archive says *between which two saved versions* material left, for
   free.
7. **File the back catalogue first.** 7 of ~40–45 episodes are filed. Concordance,
   said-before, jokes mining and research-vs-script coverage are all thin until bootstrap
   runs, and it is completely independent of the graft.

---

## 6 · Sequencing consequence

Given the dispositions, the wiring order falls out on its own:

0. **Backup + verify; run bootstrap on the back catalogue.** Independent of Studio, unblocks
   every corpus feature the graft will surface.
1. **Stable ids + the anchor model.** Nothing that attaches to text may ship before this —
   Arrange, Cut Floor, auditions and `asset_list` all wait here.
2. **Studio shell + Write on the real save model.** Explicit save, version note, crash
   backup, 409 recovery carried across; plus Focus and ⌘K. Nothing new persists yet, so this
   slice is reversible.
3. **Reference on real data.** Research docs + in-panel reader + concordance/said-before +
   number-check + coverage; the Context Basket as pinning over exactly those.
4. **Arrange.** Heading-derived sections, direct reorder, undo, writing through the artifacts
   door. No Accept/Reject, no confirm modal.
5. **Cut Floor wired to `floor_items`**, fed by Arrange deletions and coverage's
   research-only bucket, filling the version pair.
6. **Auditions, human-authored first** — duplicate → edit → compare in Split View → commit
   or cut floor. AI-origin auditions only once the record shape has survived real use
   [09-addendum §6.4].
7. **Finish.** Move packaging, production, exports and cost out of the drafting surface.
8. **Beat Inbox last** — it needs `promise_tracker`, parking-lot items and unused research to
   already have somewhere to land.

---

## 7 · The 10 owner calls

1. **Audience memory beside the draft?** Does comment intelligence (stats, top comments,
   the 5 comment-driven passes) belong inside the drafting surface, or only on the episode
   record page? — *Default: keep it out of Studio; it is orthogonal to writing.*
2. **Cost strip in the canvas?** Should per-episode AI spend be visible while you draft, or
   only under Finish and `/ops/costs`? — *Default: move it out; the merge plan names cost
   detail in the canvas as a keep-out, and the honest version of a smell is still the smell.*
3. **AI auditions from day one?** Should AI proposals become Audition records beside your own
   alternatives immediately, or should pass results keep superseding until the human-authored
   shape has survived real use? — *Default: human-only first.*
4. **Which passes may run inside Studio at all?** Where is your line between "invoked at a
   span while writing" and "run from Finish"? — *Default: register-shift, voice, sensitivity,
   cold read inside; all packaging, production and audience passes behind Finish.*
5. **Do dismissed AI items reach the Cut Floor?** Stay an invisible suppression, or also
   appear as cut-floor memory you can revisit? — *Default: also surface them — a dismissal
   you can no longer see is not memory.*
6. **Entity Canon: retire or reserve?** The page is real, the table is empty, no extraction
   writer exists and none is scheduled. — *Default: keep-as-optional, moved off the Library
   front tiles until something writes to it.*
7. **Timeline explorer: retire or reserve?** Same situation — real UI, no writer. — *Default:
   keep-as-optional; a date-sorted event explorer has genuine future value for a history show
   in a way the registry and snapshots do not.*
8. **Episodes board (kanban by stage):** does a stage board earn its place for one owner,
   now that Today shows the current episode and Studio owns the work? — *Default: keep it —
   it is cheap, it is the only place ~45 episodes are visible by state, and cutting it saves
   nothing real.*
9. **Backup restore UI:** build one, or keep restore deliberately CLI-only? — *Default: build
   a minimal one — restore-with-no-UI is the one place the safety net has a hole, and it
   matters more once real episodes accumulate.*
10. **Telegram quick-capture → Beat Inbox:** build the capture path now that the inbox will
    exist to receive it, or keep the inbox in-app only? — *Default: defer, but note it as the
    inbox's natural second slice — this is the first time the deferred feature has a
    destination.*
