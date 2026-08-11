# Deewan — Feature Inventory (raw, for keep/cut decision sheet)

Prepared 2026-08-09 by read-only audit of `/Users/monzirbashir/Downloads/deewan-local`.
No files modified; `var/` contents not queried, only listed. No episode/research/comment
content is quoted anywhere below — names, counts, and structure only.

Context the rest of this doc assumes: the product went through a major
2026-07-26 → 2026-07-31 pivot ("the augmentation redesign" → "the Episode
Workbench era"), documented in `docs/phase-evidence/AUDIT-augmentation-2026-07-30.md`,
`docs/phase-evidence/HANDOFF-NEXT.md` and `docs/phase-evidence/DESIGN-workbench-20260731.md`
(current spec) and `docs/phase-evidence/HANDOFF-WORKBENCH-ERA.md` (current handoff,
2026-07-31, 9 days before today). A large multi-user "editorial ceremony" layer
(spec files 01–16, the original architecture pack) was ruled dead by the owner
and mostly cut; what remains is a single-owner augmentation tool centered on
one new screen, the **Episode Workbench** (`/episodes/$ep/workbench`). That
screen — not the original spec — is the thing a new Writing Studio tab would
sit beside or replace pieces of.

---

## 1. App map — full route table (55 route definitions, `app/src/routes/router.tsx`)

| Route | Purpose (one line) |
|---|---|
| `/login` | Session sign-in (single real owner account `monz`; `mustafa` is historical fixture data). |
| `/setup` | First-run wizard; how the first account comes to exist on an empty store. |
| `/` | Redirects to `/today`. |
| `/today` | Operational front page: current episode card, workbench current-episode card, "last week" card, attention list, recent activity, pulse tiles. |
| `/settings/appearance` | Theme/density/digit-format controls. |
| `/settings/profile` | Read-only session identity + sign-out. |
| `/dev/stories` | Component story harness (visual-regression/axe test surface, not a product page). |
| `/search` | Object search + "Ask" mode (deterministic corpus Q&A with citations). |
| `/activity` | Human-readable journal projection ("what happened while I slept"). |
| `/episodes` | Episode list (table, default). |
| `/episodes/board` | Same episode data, Kanban-by-stage layout. |
| `/episodes/new` | The one declaration form: title + optional season/aired/video URL + research/script file slots. |
| `/import`, `/intake`, `/intake/batches`, `/intake/batches/$batchId` | Dead legacy routes — all redirect to `/episodes` (the old bulk-import/pairing-bench UI was removed). |
| `/episodes/bootstrap` | Bulk back-catalog declaration table (title → research → script → video URL, one row per past episode). |
| `/episodes/$ep/workbench` | **The writing screen** — the weekly Episode Workbench (see §2 below in detail). |
| `/episodes/$ep` | Episode record/identity page: metadata, documents, audience panel, reels. |
| `/library` | Library front page: collection tiles with live counts + health-hook sub-counts. |
| `/library/about` | "What is Deewan? Why not just ChatGPT?" explainer. |
| `/library/claims` | Claim ledger table (filters: state/episode/doc-role). |
| `/library/claims/$claimId` | One claim's detail + provenance ("Why" panel). |
| `/library/entities` | Entity canon table (uncurated / merge-candidate / sensitivity-flagged views). |
| `/library/entities/$slug` | One entity's page + mention list. |
| `/library/registry` | Jokes & Motifs registry browser + motif-fields view (`?view=`). |
| `/library/registry/$entryId` | One registry entry. |
| `/library/timeline` | Date-sorted event explorer (precision/era/entity/disputed filters). |
| `/library/timeline/$eventId` | One timeline event. |
| `/library/floor` | Cutting-room Floor: cut material with why-cut chip, version pair, tags. |
| `/library/snapshots` | Archive-capture list; `?capture_state=failed` is the "receipt-repair queue". |
| `/library/snapshots/$snapshotId` | One capture. |
| `/library/comments` | Cross-video comment table (Library's projection of the Audience store). |
| `/library/bits` | **Jokes & bits** — owner-curated library (jokes/catchphrases/sensitivities/personas/visual-gags/parking-lot), CRUD. |
| `/library/scripts`, `/library/research` | Document collections filtered by role. |
| `/library/doc/$docId` | The Reader — full document body, versions, segment anchors (`#seg_ref`), diff. |
| `/audience` | Channel/video overview. |
| `/audience/videos` | Videos table. |
| `/audience/videos/$videoId` | One video: stats trend + change-points, comments, packaging considered. |
| `/audience/sources` | **Peer radar** — owner-declared external sources (channel/playlist/video/search), approve-before-harvest. |
| `/audience/comments` | Same comment table as `/library/comments` (one object, two entry points). |
| `/ops` | Operations overview (6 panels: runs/providers/crons/spend/backups/quality — 2 of 6 are honest placeholders). |
| `/ops/runs`, `/ops/runs/$runId` | Job-run table + one run's detail (SSE-live). |
| `/ops/journal` | Raw append-only event log. |
| `/ops/health` | Provider/worker health with plain-language consequence sentences. |
| `/ops/costs` | Daily spend, read from real `cost.recorded` journal events. |
| `/ops/backups` | List/create/verify backups (real API); restore has no UI (CLI only). |
| `/ops/runbook` | Operator runbook (LAN-safe detail). |
| `/settings` | Static index of 4 real settings surfaces. |
| `/settings/show` | Show profile (name, content language, authority holders). |
| `/settings/connections` | Credential vault: enter/rotate/test/revoke API keys (YouTube, DeepSeek, Anthropic). |
| `/settings/prompts` | **Owner-editable prompt registry** behind every AI pass (save/reset per prompt). |
| `/help` | In-app help, reachable from anywhere. |

Not in the tree at all (spec-only, never routed): the Planning area (`/planning*`), the Bible area (`/bible*` beyond a dead alias), `/audience/insights`, `/audience/requests`, `/audience/canon`, `/audience/performance`, the Decision Queue, the episode Gate Board, the old Episode Workspace tabs (Brief/Treatments/Draft/Cover Sheet/Pack/Retro), `/settings/people`. See §8.

---

## 2. Feature inventory — the Episode Workbench (the writing screen itself)

This is the single most important surface for the Studio-tab decision: it is
Deewan's current answer to "sit down with research, leave with a script." It
lives at `app/src/routes/workbench/*` (9 files) + `api/deewan_api/routers/workbench.py`,
`workbench_ai.py`, `corpus.py`, `velocity.py`, `exports.py` + `engine/workbench_passes.py`
(1160 lines) + `engine/prompts_default.py` (718 lines) + `engine/sections.py`.

Layout (fixed, English chrome, `dir="ltr"` outer frame): a **two-column split**
— left column "the MAP" (six accordion panels), right column "the DRAFT PANE"
— on `lg:grid-cols-[380px_minmax(0,1fr)]`.

| Feature | Where | Status | What it does | Coupling | Keep/cut signals |
|---|---|---|---|---|---|
| **Draft pane** | `DraftPane.tsx` | Implemented, working | RTL textarea over the script doc's latest artifact; explicit Save (button/Ctrl-S), live word count, dirty flag, copy-all, section-jump rail, localStorage crash backup restored on reopen if newer than last save, 409-conflict recovery ("load latest"). No script yet → "Start the script" CTA (creates doc via `episode-edit` `start-script`). | Every save creates a new `artifacts` version (existing versioning system); no autosave by design (D-025) — a version-per-keystroke would bury real checkpoints. | **Directly duplicated by a Studio "Write" mode.** Carries real data (the versioned doc body) — a graft must reuse the same `POST /api/artifacts` versioning underneath, not just the UI. |
| **Sections rail** | `SectionsRail.tsx`, `engine/sections.py` | Implemented, working | Read-only jump-to-section nav, sections computed live by splitting the draft text on heading/blank-line heuristics — never stored. Six features ride this one function (chapters, pacing, reels, quote-cards, cold-read, asset-list) — D-024. | Feeds `PacingSection[]` into DraftPane, PackagingPanel (chapters), ProductionPanel passes (asset_list, quote_cards, reels, cold_read). | Overlaps a Studio **"Arrange" mode** only partially — this is navigation, not reordering. Losing it loses zero data (it's a pure function of text); reimplementing is cheap. |
| **Research panel** | `ResearchPanel.tsx` | Implemented, working | Lists the episode's research docs; each row has an in-panel expandable reader (added after a walkthrough finding that clicking out of the workbench broke flow) plus a link to the full Reader; hosts the `digest` AI pass card; empty state opens the attach-document form inline. | Reads `GET /docs?ep&role=research`; digest pass reads the same docs. | Directly duplicated by a Studio **"Reference" mode**. The in-panel reader was a deliberate UX fix (see docstring) — a graft that sends the writer OUT of the writing screen to read research repeats a bug this era already fixed once. |
| **Corpus memory panel** | `CorpusMemoryPanel.tsx`, `routers/corpus.py`, `routers/workbench.py` | Implemented, working | Three independent reads: (1) **number-check** — research-vs-draft numeric near-miss detector (per-item dismissable); (2) **research-vs-script coverage** — carried/research-only/script-only claim counts (aired episodes only; current episode gets a live-draft variant); (3) **concordance search** — on-submit full-text search across the whole corpus, results grouped by episode. | number-check reuses claim fact-key extraction (`engine/passes.py`); coverage reads the claims ledger; concordance reads Arabic-normalized full-text index. | This IS "said-before" / corpus memory — directly duplicated by a Studio **Reference mode / corpus-search** feature. Carries real, non-trivial logic (near-miss numeric matching, Arabic-tolerant search) — worth preserving even if the UI shell is replaced. |
| **Audience memory panel** | `AudienceMemoryPanel.tsx` | Implemented, working | Compact stats (views/likes/comments) + top-comments/questions preview for the current episode's linked video (unlinked = normal, not an error); below it, 5 comment-driven AI pass cards (see §4). | Reads same `GET /episodes/{ep}/audience` EpisodePage uses. | Not something a generic Writing Studio would provide — **complementary**, Deewan-specific (audience/comment intelligence has no Studio analog named in the brief). |
| **Assists panel** | `AssistsPanel.tsx` | Implemented, working | Catch-all grid of 9 AI pass cards not claimed by another panel (register translator, cold read, clickbait-gap, research-gap audit, voice consistency, English subtitles, sensitivity read, jokes match, jokes mining). | Shares the one passes feed (`GET /episodes/{ep}/passes`) every panel reads. | Mixed — some (cold read = "Audition"-adjacent) may overlap a Studio's Audition mode conceptually; most are Deewan-specific craft assists. |
| **Packaging panel** | `PackagingPanel.tsx` | Implemented, working | 5 AI pass cards (titles+hooks, thumbnail words, description SEO, reels suggestions, episode brief) + a deterministic, $0 **chapters preview** (sections+pacing → "00:00 heading" text block, copy button). | Chapters derives from SectionsRail's function; passes read draft/research/profile. | Publishing-adjacent, not writing-canvas — likely **unrelated** to a Studio tab (YouTube packaging is a Deewan-specific deliverable). |
| **Production panel** | `ProductionPanel.tsx` | Implemented, working | 5 AI pass cards (asset list, quote cards, pronunciation guide, end-screen notes, promise tracker) + two/three file downloads: production-sheet.docx, transcript.txt, transcript.txt?lang=en (only shown once `english_subtitles` pass has an ok result). | Reads sections/pacing; exports hit `routers/exports.py` → `docx_export.py` (python-docx). | **Unrelated** to a Studio tab — these are hand-off-to-team deliverables, downstream of writing. |
| **Current-episode indicator** | `WorkbenchPage.tsx` (`CurrentEpisodeIndicator`) | Implemented, working | Set/clear "current episode" (single global state, `engine_config.workbench.current_ep`), shown as a header chip + button; drives Today's "Current episode" card. | `workbench-current` decision type; read by `GET /api/workbench`. | Small, cheap, load-bearing for Today — likely keep regardless of Studio graft. |
| **Cost strip** | `WorkbenchPage.tsx` header | Implemented, working | Sums `cost_usd` across this episode's stored pass results; separate from `/ops/costs` (session-wide). | Reads the same passes feed. | "Machinery visible in the canvas" — the brief flags AI cost/provider chrome in the writing canvas as a smell. This is a small, honest, per-episode-scoped cost strip (not a provider-status widget), but it is exactly the kind of thing to scrutinize if the Studio wants a cleaner canvas. |
| **Bootstrap page** | `BootstrapPage.tsx` (+ `.Row.tsx`) | Implemented, working, but **not yet used** (the 40–45-episode back-catalog import was still the owner's un-done "standing next step" as of the last handoff, 2026-07-31) | Bulk declaration table for past episodes; each row files as its own `episode-intake` decision (per-row failure isolation by design); optional auto-grouping of dropped files by filename convention (server-computed, never a guess the UI makes). | Same intake machinery as `/episodes/new`, N times. | Foundational — unblocks every corpus/density feature (formula card, hook taxonomy, prediction ranges, etc. in the "not yet built" P3 list). Independent of the Studio tab; do first regardless. |
| **Peer/reels sources** | `audience/SourcesPage.tsx` | Implemented, working | Owner declares external sources (channel/playlist/video/search); nothing harvests until explicit "approve", and even an approved row needs its own "Run harvest" press. Reels are declared per-episode from EpisodePage instead. | `source-declare` decision type; `source-harvest` job kind (refuses unapproved sources server-side). | Outside the writing canvas — **unrelated** to a Studio tab; a separate research/growth feature. |
| **Prompt registry** | `settings/PromptsPage.tsx` | Implemented, working | Lists all `wb_prompts` (one per AI pass), lets the owner edit body / reset to default; shipped defaults live in `engine/prompts_default.py`. | Every pass resolves its prompt through this table first. | Provider/prompt configuration chrome — the brief explicitly flags "provider status, cost detail" as canvas smells; this correctly lives in Settings, not the canvas, already. Likely keep as-is regardless of graft. |
| **Jokes & bits library** | `library/BitsPage.tsx` | Implemented, working | CRUD over `library_items` (6 kinds: joke/catchphrase/sensitivity/persona/visual-gag/parking-lot); single flat table, tabbed by kind; fast single-line capture for jokes/catchphrases. | Read by `sensitivity_read` and `jokes_match`/`jokes_mining` passes. | This is Deewan's version of a writer's "reference material" collection — **complementary** to a Studio's Context Basket/Reference mode, not a duplicate (it's curated standing material, not per-draft working context). |

---

## 3. Draft/persistence model (what the Studio graft sits on)

- **Documents & artifacts.** Every episode has up to two "documents" (research,
  script — `docs.py`/`artifacts.py`). A document's body lives in
  `artifacts.body_ar`, one row per saved version (`current_version` on the
  doc points at the latest). `POST /api/artifacts` takes `{doc_id,
  base_version, body_ar, nonce}` — optimistic-concurrency: a stale
  `base_version` 409s with the version that actually landed
  (`ArtifactCreate` schema; no force-overwrite field exists, by design).
- **Versioning is real and complete history, not a diff log** — the Reader
  (`/library/doc/$docId?v=`) can open any past version by number; `?v=` makes
  a specific version a shareable link.
- **No autosave (D-025, binding owner ruling).** The workbench draft pane
  saves explicitly (button / Ctrl-S) precisely because every save is a new
  version — autosave would flood the doc's history and make "what did I have
  before lunch" unanswerable. This is a **deliberate product decision**, not
  a missing feature; a Studio graft that reintroduces autosave needs an
  explicit re-litigation, not a silent default.
- **Crash backup, not autosave.** A `localStorage` copy keyed
  `workbench:draft-backup:{ep}` is written on every keystroke and offered on
  reopen only if newer than the last server save; discarding it is one click.
  This is the crash-safety net autosave would otherwise provide.
- **Conflict recovery.** A 409 on save shows the version that actually landed
  and a "load latest" action; the pre-conflict text stays in the textarea
  (not silently discarded) until the owner acts.
- **A research-only episode is normal.** Starting the script for the first
  time goes through a distinct `episode-edit` `start-script` option (creates
  the doc + its v1 artifact) rather than a new decision type — chosen
  specifically to avoid growing the contract.
- **No stored outline/section model (D-024).** Sections are recomputed from
  text on every read; nothing persists a per-section id, so **nothing may
  attach to a section by index across edits** — this is flagged as an
  explicitly OPEN design question (stable section keys for future
  per-section annotations, asset list, directions) in
  `DESIGN-workbench-20260731.md §7`. **This is directly relevant to a Studio's
  Cut Floor / per-block metadata**: if the Studio wants to attach anything to
  a paragraph/block across edits, Deewan has not solved that problem yet —
  it's a known gap, not a solved-and-duplicated one.
- **Backup/restore (whole-store level).** `/ops/backups` lists real backups,
  creates one, verifies one by re-hashing against its manifest (`GET`/`POST
  /api/backups`, `POST /api/backups/{name}/verify}` — all real). Restore has
  **no UI** — CLI only, "needs a design pass the owner hasn't made."

---

## 4. AI-run machinery + full pass list

**The one enforcement point** (`engine/workbench_passes.py`, `run_workbench_pass`):
build input from read models → resolve prompt (owner edit wins over shipped
default) → route provider (pass's stated preference honored first, global
`select_model_provider()` is fallback only) → call under existing spend caps
($10/provider default + token ceiling) → parse leniently (stores raw always)
→ drop items whose `sha256(normalized text)` is in `wb_suppressions` for
`(pass_id, ep)` (**no-resurrect rule**) → persist `wb_pass_results` (supersedes
prior row for the same `(ep, pass_id)`) → emit `cost.recorded`.

**Two rigor rules, and only two** (binding, DESIGN §1 rule 2): every AI
output is labeled AI and is editable + dismissable end-to-end (owner edits
win over raw output); a re-run never resurrects what the owner dismissed.
Nothing else — no truth-state taxonomy, no verification epistemology (ruled
dead, `HANDOFF-NEXT.md §2`).

**Long-output passes are chunked per-section** (digest, register_translate,
english_subtitles) because provider output is clamped to ~16k tokens; a
truncated-looking chunk marks the whole result `status=degraded,
reason="output-truncated"` rather than silently truncating.

**Every AI feature is a button → a job → a labeled result card. No pipelines,
no chains** (DESIGN §1 rule 1) — one pass failing degrades exactly one card.
Run state is tracked two ways: in-session polling of `GET /api/runs/{run_id}`
(live progress + cooperative cancel), and a persisted `last_failed` on the
passes feed so a failure survives a page reload.

**Cost/model/tier chip** on every "ok" card: model id, `cost_usd`, timestamp,
an "AI" chip, and an "Edited" chip when the owner's edit is what's showing.

### Full pass registry (25 passes, `WB_PASSES` in `engine/workbench_passes.py`)

| pass_id | Title | Tier | Provider pref | Panel | Inputs (`needs`) |
|---|---|---|---|---|---|
| `digest` | Research digest | standard | deepseek | Research | research |
| `register_translate` | Register translator (fusha↔Sudanese dialect) | standard | anthropic | Assists | draft, research |
| `cold_read` | Cold read (first-time-viewer simulation, per section) | deep | anthropic | Assists | sections |
| `clickbait_gap` | Clickbait-gap check (title promise vs. delivery) | standard | anthropic | Assists | draft |
| `research_gap_audit` | Research gap audit | standard | anthropic | Assists | research, profile |
| `voice_consistency` | Voice consistency (formal/fusha drift flags) | standard | anthropic | Assists | draft |
| `titles_pack` | Titles & hooks | standard | anthropic | Packaging | draft, research, profile |
| `thumbnail_words` | Thumbnail words | fast | anthropic | Packaging | draft |
| `description_seo` | Description SEO | fast | deepseek | Packaging | draft |
| `comment_themes` | Comment themes | fast | deepseek | Audience | comments |
| `english_subtitles` | English subtitles (translation pass) | standard | deepseek | Assists | draft |
| `sensitivity_read` | Sensitivity read (against owner-curated list) | standard | anthropic | Assists | draft, library |
| `jokes_match` | Jokes match (keyword/ar_norm v1) | standard | anthropic | Assists | library, research |
| `episode_brief` | Episode brief (said-before/unused-research/asks/angles) | deep | anthropic | Packaging | research, claims, comments, profile |
| `pronunciation` | Pronunciation guide (foreign names/places) | fast | deepseek | Production | draft, research |
| `promise_tracker` | Promise tracker (on-air commitments) | fast | deepseek | Production | draft, claims, profile |
| `quote_cards` | Quote cards (fusha originals as on-screen quotes) | fast | deepseek | Production | research, sections |
| `mailbag` | Mailbag (best unanswered questions) | fast | deepseek | Audience | comments |
| `asset_list` | Asset list (per-section b-roll/chart/map notes) | standard | anthropic | Production | sections, research |
| `reels` | Reels suggestions | standard | anthropic | Packaging | sections, draft |
| `end_screen_notes` | End-screen/playlist notes | standard | anthropic | Production | claims, profile |
| `audience_corner` | Audience corner (best comments to answer on air) | standard | anthropic | Audience | comments |
| `misunderstanding_detector` | Misunderstanding detector | standard | anthropic | Audience | draft, comments |
| `debate_map` | Debate map (real argument positions) | deep | anthropic | Audience | comments |
| `jokes_mining` | Jokes mining (recurring bits over past scripts) | deep | anthropic | Assists | draft, claims, profile, comments |

**Deterministic ($0, no model, no job) assists** — plain GETs, still individually
dismissable through the same suppression mechanism: `sections` (the shared
split function), `pacing` (own-corpus words-per-minute), `number-check`
(research-vs-draft numeric near-miss), `chapters` (sections+pacing → text block).

**Model provider layer** (`engine/models.py`): dormant with no
`ANTHROPIC_API_KEY`/`DEEPSEEK` config — never fabricates. Providers: DeepSeek
(bulk/cheap: digest, themes) and Anthropic (nuanced Arabic craft: register
translation, cold-read). As of the last handoff, real spend across the whole
walkthrough was **~$0.72 total**, against a **$10/provider** cap — the engine
was essentially idle before that session (lifetime prior spend
$0.000023). This machinery is real, tested (`test_weekly_loop.py` proves the
whole loop end-to-end through the real API), and cheap at current corpus size.

**Semantic layer** (`engine/semantic.py`): embeddings via
`OpenAICompatProvider.embed()`, powers `GET /api/ask?mode=semantic`. Indexing
is a **manual CLI command**, not a job/button yet
(`python -m deewan_api.engine.semantic --index`) — explicitly flagged as a
"one-line follow-up" not yet done.

---

## 5. Corpus/memory features

- **Claims ledger** (`/library/claims`, `claims.py`): factual statements
  extracted from documents by two **deterministic** regex passes (`NLP-05`
  dates, `NLP-06` statistics — `engine/passes.py`), each carrying
  `ep`/`doc_id`/`doc_role` provenance since the Phase-2 fix. 177 claims in the
  live store as of the last audit (post-dedup from 227). All claims are
  `unverified` — the "MIT research" verification-state epistemology (truth
  taxonomy, correction-propagation, evidence ledger) was **explicitly ruled
  dead** and the schema's verification columns stay permanently unrendered
  (binding, `HANDOFF-NEXT.md §2`).
- **Research-vs-script coverage** (`GET /api/episodes/{ep}/research-vs-script`):
  what fact-keys are carried from research into the aired script vs.
  research-only (the "cutting-room floor" of facts) vs. script-only. Renders
  inside the workbench's Corpus panel for aired episodes; the current episode
  gets a live-draft variant instead of reading the last saved artifact.
- **Concordance** (`GET /api/corpus/concordance`): Arabic-normalized ("said
  this before, even with spelling variance") full-text search across every
  document, grouped by episode. On-submit, inside the workbench Corpus panel.
- **Number-check**: research-vs-draft numeric near-miss detector (e.g.
  6,870 vs 6,780) — "typo insurance, not verification bureaucracy," per-item
  dismissable.
- **Entities** (`/library/entities`): canon table + one-click merge (planned,
  §11 spec); currently a **flat index only** (relations/timelines explicitly
  refused). Real endpoint, real UI — but the underlying extraction has **no
  writer built**; the live store's entity tables are empty (per the
  augmentation audit, this was one of ~100 zero-row catalog tables). Not
  filled by the workbench era either.
- **Jokes & bits** (`/library/bits`, `library_items` table): the *actual*
  current jokes/recurring-material store — owner-curated, flat, 6 kinds,
  fast single-line capture. This superseded a much heavier planned "Jokes &
  Motifs Registry" (`/library/registry`, spec 11 §3) that still exists as a
  separate, mostly-empty page (owner ruling: "prefer fresh and simple," old
  registry pages left as honest-empty placeholders, not merged).
- **Jokes matching/mining** (AI passes `jokes_match`, `jokes_mining`):
  match research against the `library_items` jokes/catchphrases, and mine
  past scripts for recurring bits/callbacks — cross-checked (per plan,
  `jokes_mining`'s `needs` includes `comments`) against comments quoting them
  back.
- **Audience memory** (comment_themes/debate_map/misunderstanding_detector/
  mailbag/audience_corner passes + the compact stats/top-comments/questions
  block): "what viewers asked/said on this topic," on-demand, model-backed.
  375 comments in the live store as of the last audit (5 linked videos).
- **Cutting-room Floor** (`/library/floor`): "material cut, with why-cut
  chip" — the concept exists and the page is real, but (like Entities) the
  underlying data is one of the empty catalog tables; nothing currently
  writes to it. It is the literal namesake of a Studio "Cut Floor," but
  **currently non-functional in Deewan** rather than a working duplicate.
- **Timeline / Snapshots / Registry** (`/library/timeline`,
  `/library/snapshots`, `/library/registry`): real, well-built read
  surfaces over tables that are populated by the fixture generator for
  dev/test but **empty in the live production store** (no real writer for
  entities/timeline/registry — confirmed by the 2026-07-30 audit; the
  workbench era did not change this).

---

## 6. Exports / production deliverables

Everything Deewan can currently hand off as a file or downstream artifact:

- **Production sheet** (`GET /api/episodes/{ep}/export/production-sheet.docx`,
  `docx_export.py`, python-docx): sections + directions, fusha quote cards,
  pronunciation guide, editor's asset list, chapters text, end-screen/playlist
  notes, titles/thumbnail/description — assembled from the corresponding pass
  results (empty extras default to `[]`/`""` per key, never omitted/errored).
- **Transcript** (`GET /api/episodes/{ep}/export/transcript.txt`): the script
  as-is; `?lang=en` variant serves the stored `english_subtitles` pass result
  once it exists (the Production panel only shows this link once that pass
  has an `ok` result — no dangling 404 link).
- **Chapters text block** (copy-only, in Packaging panel): "00:00 heading"
  lines derived from sections+pacing, $0, no model call.
- **Copy-to-clipboard everywhere**: every AI pass item, the whole draft, and
  chapters all have a copy affordance — "Word is the escape hatch, never
  required" is a stated design principle (DESIGN §1 rule 4).
- **Backups** (`/ops/backups`): whole-store `.tar.gz`-style backups,
  create/list/verify are real; restore is CLI-only.
- Both exports are **read-only, no ceremony** — a missing script is a 404
  problem+json (an export of nothing is refused, not silently emptied).

Nothing exists for: reel file rendering, thumbnail image generation
(explicitly refused — only "thumbnail words" text guidance), or any
YouTube-facing publish/upload action (the app is read-only toward YouTube by
binding rule).

---

## 7. Data on disk (locations + counts)

Per project instructions this was assessed by **listing only** — no database
was opened or queried; counts below are the most recent **documented**
figures from the phase-evidence handoffs (2026-07-30/31), not a fresh live
count, and may have drifted by 2026-08-09.

- `var/data/bus_state.sqlite` (**3.1 MB**) — **the real product's data**:
  episodes, documents/artifacts (with full Arabic body text), claims,
  comments, videos/stats, runs, decisions, and the new workbench-era overlay
  tables (`wb_pass_results`, `wb_prompts`, `library_items`,
  `declared_sources`, `wb_suppressions`, `wb_embeddings`).
  Last-documented counts: **7 episodes filed** (of an owner-stated **40–45
  existing** past episodes not yet bulk-declared — the bootstrap step was
  still pending as of the 2026-07-31 handoff), **10 real documents (~157 KB
  of Arabic text)**, **177 claims** (post-dedup, all carrying
  `ep`/`doc_id`/`doc_role`), **375 comments** across 5 linked videos, plus
  **15 additional unlinked channel-sibling videos** kept as a labeled
  benchmark set, **37 decisions** recorded lifetime (under the old 76-type
  contract; now 18 types), **231+ journal events**, real AI-pass spend
  **~$0.72 total** against a $10/provider cap.
- `var/data/catalog.sqlite` (**2.1 MB**) — the read-model "shadow" store: in
  dev/test this is filled by the deterministic fixture generator
  (`fixtures/generate.py` — 100 episodes, ~5k claims, ~50k comments, seeded);
  in the **live** store, per the 2026-07-30 audit, **~105 of ~110 tables have
  zero rows and no writer anywhere in the repo** (entities, timeline,
  registry, segments, claim_usages, bible_* (9 tables), personas,
  treatments, canon, snapshots-beyond-what-intake-fills, etc.) — this is the
  data-shaped residue of the cut multi-role editorial product.
- `var/data/journal.jsonl` (**340 KB**) — append-only event log backing
  `/ops/journal` and `/activity`.
- `var/data/uploads/` — **24 raw upload blobs** (the owner's actually-attached
  research/script source files, pre-ingestion).
- `var/backups/` (**90 MB**) — pre-redesign/pre-augmentation/pre-workbench
  sqlite + code snapshots taken before each major rewrite wave (a real,
  used safety-net pattern this session followed too).

---

## 8. Planned-vs-built delta

### Planned (spec 01–16 and/or the original architecture pack) and never shipped, or shipped then explicitly cut

- **The full multi-user "editorial ceremony" layer**: two-key ceremonies +
  300s cooldowns, an authority/roles matrix (editor/reviewer/viewer),
  `/settings/people`, a "decisions waiting on you" queue, blast-radius
  previews, gate-override with a typed ≥12-char justification + "red
  statement." Mathematically unusable with one owner (first key →
  awaiting-second-key forever); zero of 37 lifetime decisions ever had a
  second signer.
- **Planning area** (`/planning`, `/planning/pool`, `/planning/coverage`,
  `/planning/signals` — a topic-scoring recommendation engine) — never
  routed; 100% theater per the audit; explicitly refused going forward
  ("no recommendation engines that commission topics").
- **Bible area** (`/bible*`, 9 routes: overview, asset pages, bundles/
  baselines, audience personas) — a "curation shrine with proposal
  reviews," ruled dead; only `/bible/ledger` ever existed and was just an
  alias of the Claims page.
- **Episode Workspace** (`/episodes/:ep/workspace` + `/draft`, 10 tabs:
  Overview, Brief, Treatments, Draft loop, Cover Sheet, Research, Jokes
  room, Pack, Audience, Files/Activity/Retro) — every tab empty for every
  real episode ("Generating a treatment… belongs to the composer" — no such
  composer exists); deleted in the 2026-07-30 pass. **The Episode Workbench
  is its intentional, much leaner replacement** — this is the single most
  important precedent for how the team resolves "old plan vs. new screen"
  conflicts: delete the old page outright, keep the record page
  (`EpisodePage`) separate from the writing screen.
- **Episode Gate Board** (`/episodes/:ep/gates`) — override ceremonies fully
  wired server-side, but zero findings ever written (no pass produces
  them) — "a fully-built cathedral with no congregation." Cut.
- **`/audience/insights`** (miner/canon/what-works matrix, 6 tabs) — 6 empty
  tables, no producer, while 375 real comments sat one URL away unmined.
  Cut; replaced by the workbench's comment-driven AI passes instead.
- **`/audience/requests`, `/audience/canon`, `/audience/performance`** — spec'd,
  never built.
- **Decision Queue** (`/decisions`) — cut alongside the ceremony layer.
- **Command palette (⌘K)** — spec'd (03 §1), explicitly listed in the app's
  own keyboard-shortcuts sheet under "Specified, not built."
- **~54 of the original 76 decision types** — dead (no verb, no UI, no
  effect); the contract was pruned to 13, then grown deliberately to 18 for
  the workbench era (5 new, reachable types only).
- **~100 of ~110 `catalog.sqlite` tables** — no writer exists; schema
  contract still declares them (entities/timeline/registry population is
  future work per the plan, not yet done).
- **script→article generation, podcast feature, sponsor/money features, a
  direct X API integration, ChatGPT-Plus-as-app-engine, video/audio
  inspection, auto-posting anywhere, channel OAuth/Analytics (the show does
  not own its channel), community-tab/reply/pin, playlist/end-screen
  *control*, publish-timing control** — all explicitly refused, permanently.
- **Scheduled/cron harvest** — spec'd (even as opt-in default-off), still
  not built; manual "Harvest now" + a staleness note is the shipped answer
  by deliberate ruling (D-026): "gets built only if the owner reports that
  clicking is the actual bottleneck."
- **Hermes/Grok external-agent connector, thumbnail vision pass, reels
  external tracking, Telegram quick-capture** — explicitly deferred,
  "feasibility-gated, needs owner input" (P4).
- **Stable per-section keys for annotations** (asset list, directions
  attaching to a specific section across edits) — explicitly left an open,
  undecided design question.

### Built but never in the original plan (added during the pivot, `HANDOFF-NEXT §6` "gap-fillers")

- **The entire Episode Workbench screen** and its two-column
  map/draft-pane layout — net new information architecture, not in spec 03's
  original route map at all.
- **The 25-pass `WB_PASSES` framework + prompt registry + pass-runner rigor
  rules** — a completely different, much simpler mechanism than the
  originally-planned "104-unit pass catalog" (`fixtures/passes_data.py`
  still names that number; only the 2 deterministic claim passes plus these
  25 workbench passes were actually built).
- **Bootstrap bulk-declaration page** (`/episodes/bootstrap`).
- **Peer/reels source declarations + approve-before-harvest gate**
  (`/audience/sources`).
- **Velocity tracking** (`velocity.py`, views-over-time from harvest
  snapshots) and the **"last week" card** on Today (`lastweek.py`) — not in
  the original spec at all.
- **`library_items` "Jokes & bits"** as a simpler, deliberate replacement for
  the spec's heavier Jokes & Motifs Registry / Bible curation model.
- **Sections-as-a-function model** (`engine/sections.py`) — an explicit,
  documented architectural choice (D-024) not present in the original spec.
- **Inline per-episode cost strip**, **`.docx`/`.txt` export pair**,
  **English-subtitles deliverable**, **chapters-as-text-block**,
  **current-episode global state** — all gap-fillers.
- **Semantic Ask** (`engine/semantic.py`) — a CLI-triggered embeddings layer,
  built ahead of its originally-planned phase.

---

## 9. Overlap map — Deewan area vs. the incoming Writing Studio tab

(Studio primitives per the brief: modes **Write/Arrange/Reference/Audition**,
**Focus**, **Split View**, **Auditions/alternatives**, **Cut Floor**,
**Context Basket**, **beat inbox**, **command palette**.)

| Deewan area | Verdict | Notes |
|---|---|---|
| Draft pane (Write mode) | **Replaced** | Same job exactly; Studio's Write mode should assume the doc-versioning API underneath, not just replace the textarea. |
| Two-column workbench layout | **Replaced** (by Split View) | The workbench IS already a fixed split view; a Studio Split View makes this layout redundant, not merely similar. |
| Sections rail (navigation) | **Complementary** | Read-only jump nav today; a Studio Arrange mode (reordering) is a superset, not a duplicate — Deewan never supported rearranging. |
| Research panel + in-panel reader | **Replaced** (by Reference mode) | Deliberately built to keep the writer inside the writing screen — same goal a Reference mode serves; carries real doc data underneath that must transfer. |
| Corpus memory panel (number-check, coverage, concordance) | **Replaced/Complementary** | The "said-before" search is core Reference-mode territory; the near-miss numeric checker and research-vs-script coverage are Deewan-specific logic worth keeping even if the shell changes. |
| Cutting-room Floor (`/library/floor`) | **Replaced conceptually, but currently non-functional** | Same name, same idea as a Studio Cut Floor — but Deewan's version has no real data behind it today (empty catalog table, no writer). Nothing of value is lost by deferring to the Studio's implementation. |
| Context Basket | **New — no Deewan equivalent** | Closest analog is the static Jokes & Bits library plus digest/corpus-memory results, but nothing resembles a per-draft curated working set. |
| Auditions/alternatives | **New — no Deewan equivalent** | PassCard re-runs *supersede* the prior result rather than keeping alternates side by side; only `titles_pack`-style passes produce multiple options within one result. No version-branching UI exists. |
| Focus mode | **New — no Deewan equivalent** | The workbench is always two-column; there is no distraction-free single-pane state. |
| Beat inbox | **New — no Deewan equivalent** | Closest analogs (`promise_tracker`, "parking lot" library-item kind) are differently-shaped and don't function as an inbox of unplaced beats. |
| Command palette | **New — no Deewan equivalent** | Explicitly spec'd, explicitly never built (confirmed in the app's own shortcuts sheet). |
| Audience memory panel + 5 comment-driven passes | **Unrelated** | No Studio primitive covers audience/comment intelligence — Deewan-specific, orthogonal to the writing canvas question. |
| Packaging panel (titles/thumbnail/description/reels/brief) | **Unrelated** | YouTube-packaging deliverables, downstream of writing, not a canvas concern. |
| Production panel (asset list/quote cards/pronunciation/end-screen/promise tracker + exports) | **Unrelated** | Hand-off-to-team deliverables; orthogonal to the writing surface itself. |
| Prompt registry, per-episode cost strip, model routing | **Unrelated / already isolated** | Already kept out of the canvas (Settings, or a quiet header strip) — the codebase already enforces "no provider status/cost detail in the canvas" as a design principle (DESIGN §1). Worth confirming the Studio holds the same line rather than reintroducing it. |
| Bootstrap, peer/reels sources, velocity, exports, Ops/Settings areas generally | **Unrelated** | Outside the writing flow entirely; no overlap either direction. |

---

## 10. Coverage note

**Read closely, in full or near-full:** `docs/PRODUCT-INTENT-JOURNEY.md`,
`README.md`, `docs/DEVIATIONS.md`, `docs/phase-evidence/HANDOFF-WORKBENCH-ERA.md`,
`docs/phase-evidence/DESIGN-workbench-20260731.md`, `docs/phase-evidence/HANDOFF-NEXT.md`,
`docs/phase-evidence/AUDIT-augmentation-2026-07-30.md`, `spec/MANIFEST.md`,
`app/src/routes/router.tsx` (full route tree), all 9 files under
`app/src/routes/workbench/` (WorkbenchPage, DraftPane, ResearchPanel,
CorpusMemoryPanel, AudienceMemoryPanel, AssistsPanel, PackagingPanel,
ProductionPanel, PassCard, types.ts), `api/deewan_api/engine/workbench_passes.py`
(registry + framework docstring), module docstrings for `engine/sections.py`,
`engine/semantic.py`, `engine/passes.py`, `engine/harvester.py`,
`engine/models.py`, `api/deewan_api/routers/exports.py` (header),
`api/deewan_api/main.py` (router wiring), `contracts/decision-types.json`
(all 18 types, programmatically listed), docstring headers of every route
file not otherwise fully read (EpisodePage, TodayPage, BootstrapPage,
SourcesPage, BitsPage, PromptsPage, all Library pages, all Ops pages, all
Settings pages, Audience pages, Search/Activity/AddEpisode/Episodes pages),
`KeyboardSheet.tsx` (to confirm command-palette status).

**Skimmed (headers/structure only, not full text):** the original spec set
`spec/01`–`spec/16` (read section-header tables for 07/08/10/11 plus the
manifest; did not read full prose — the augmentation audit already
characterizes what of this shipped vs. was cut, and cross-checking against
that document was judged more reliable than re-deriving it from the original
plan). `contracts/openapi.json`, `contracts/vocabulary.json`,
`contracts/event-map.json`, `contracts/read-models.json` — sizes noted, not
read line-by-line (route/pass inventories above were built from source code
and DESIGN/HANDOFF docs, which name the same surface more legibly).
`fixtures/` — README read, individual `build_*.py` generators not opened.
`api/deewan_api/read_models/*.py`, `busclient/*.py` — not opened individually;
their existence and role inferred from router imports and the audit/handoff
docs, which already characterize each at the level this inventory needed.

**Not read at all:** `stories/catalog.tsx` internals, `tools/*` scripts
(beyond `ls`), `docs/phase-evidence/BLACKBOX-M0-M1.md`,
`docs/phase-evidence/M0-real-start.md`, `M1-past-archive-in.md`,
`M2-keys-jobs.md`, `HANDOFF-M2.md`, `HANDOFF-declared-intake-20260726.md`,
`AUDIT-pre-redesign-2026-07-26.md`, `REDESIGN-declared-intake.md` (earlier,
superseded milestones — the current-state docs already summarize what they
established), `docs/reconstruction-plan/*` (the original 12-file
reconstruction plan predating even the spec set — superseded twice over by
the augmentation pass and the workbench era; not needed for a "what exists
now" inventory), `docs/PRODUCTION_SETUP.md`, `docs/https-runbook.md`,
`docs/test-report-20260722.md`, `architecture/*` (the original architecture
pack the spec set superseded), test files (`*.test.tsx`, `api/tests/`) —
not read, though their existence/naming was used as a secondary signal (e.g.
`test_new_pass_routing_pinned_exactly` confirming pass routing is
test-pinned). **`var/` database contents were never queried** — only
`find`/`du` listings — per instructions; all data counts in §7 are pulled
from the phase-evidence handoffs' own stated figures, not a fresh count.
