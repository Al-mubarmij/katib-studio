# Deewan — Exhaustive Feature Enumeration (full app + full spec + all planning phases)

Prepared for the project-wide union. Read-only audit; no repo files modified. This mines every
distinct feature Deewan ever **built (workbench era)**, **specced (spec 01–16 + system
description)**, **reserved (D-029/030)**, or **cut**. Status legend:

- **BUILT** — working in the current app / workbench era (confirmed by inventory + cull "working" rows + router/API structure).
- **SPECCED** — designed in spec 01–16, the system description, or the reconstruction roadmap, but never shipped (or shipped then deleted — noted).
- **RESERVED** — designed and explicitly kept as a named future build (D-029 #6/#7, reserved schema tables, compatibility tests).
- **CUT** — explicitly killed or permanently refused (DEVIATIONS, cull sheet, HANDOFF-NEXT).

Primary sources: `docs/studio-vision/deewan-feature-inventory.md`, `docs/studio-vision/deewan-cull-decision-sheet.md`,
`architecture/deewan-system-description-2026-07-19.md`, `spec/02,04,05,06,07,09,10,11`,
`docs/reconstruction-plan/08` + `11`, `docs/DEVIATIONS.md`, `app/src/routes/router.tsx` + `api/deewan_api/routers/`.

---

## 1. Deewan feature master table

### Intake, filing & episode lifecycle

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 1 | Declared intake form (`/episodes/new`) | Single declaration door: title + optional season/aired/video URL + research/script file slots | Intake | BUILT | inventory §1; router.tsx |
| 2 | Bulk back-catalogue bootstrap (`/episodes/bootstrap`) | One-row-per-past-episode declaration table (title→research→script→video URL), per-row failure isolation | Intake | BUILT | inventory §2 |
| 3 | Server-computed file auto-grouping | Drop-file grouping by filename convention, computed server-side (never a UI guess) | Intake | BUILT | inventory §2 |
| 4 | Two-document episode model (research + script) | Every episode = up to two role-typed documents; research-only is a normal state | Intake | BUILT | GAP-1/2; inventory §3 |
| 5 | Episode list (`/episodes`) | Table index of the archive | Intake | BUILT | inventory §1 |
| 6 | Episode kanban board (`/episodes/board`) | Same episode data laid out by stage/status | Intake | BUILT | inventory §1 |
| 7 | Episode record page (`/episodes/$ep`) | Metadata, documents, audience panel, reels — separate from the writing screen | Intake | BUILT | inventory §1 |
| 8 | Per-episode reels declaration | Declare reels on the episode record page | Production | BUILT | cull §E |
| 9 | Episode lifecycle state machine | `in-development → scripted → aired/linked` (spec: 10-stage intake→…→archived) | Intake | BUILT(min)/SPECCED(full) | spec 02 §3.5; GAP-1 |
| 10 | Current-episode global indicator | Set/clear one "current episode"; drives Today's card | Intake | BUILT | inventory §2 |
| 11 | Bulk upload + drag-anywhere ingest | Multi-select/folder drops, DOCX primary, pre-flight duplicate-hash check | Intake | SPECCED (removed) | spec 05 §2 |
| 12 | Pairing Bench (two-pane match doc↔episode) | Candidate lines with confidence+method, drag-to-slot, evidence panel, keyboard-driven | Intake | SPECCED (removed) | spec 05 §5 |
| 13 | File classification with evidence | Role guess + episode guess with confidence bands and an evidence line | Intake | SPECCED | spec 05 §3 |
| 14 | Title-similarity pairing suggestions | Match real Arabic filenames to the playlist episode spine by title similarity | Intake | SPECCED | GAP-3 |
| 15 | Quarantine queue (`/intake/quarantine`) | Unreadable/unplaceable files held with plain-language reason + retry/assign/reject | Intake/Safety | SPECCED (route redirects) | spec 05 §6 |
| 16 | Batch manifest & audit trail | Per-upload receipt: per-file IDs/roles/hashes, derived runs, inventory-diff check, CSV/MD export | Intake | SPECCED | spec 05 §7 |
| 17 | Steady-state weekly intake collapse | One-file weekly packet auto-pairs; Today shows "corpus-ready" freshness | Intake | SPECCED | spec 05 §8 |
| 18 | Pairing alarms (anomalous overlap) | Post-hoc red rows when a pair barely shares content vs typical overlap | Intake | SPECCED | spec 05 §5 |
| 19 | "Source lost" / script-only episode flag | Mark an episode slot as source-lost; excluded from utilization stats | Intake | SPECCED | spec 05 §5 |
| 20 | Uploads blob store (`var/data/uploads/`) | Raw attached originals kept pre-ingestion (24 blobs) | Data | BUILT | inventory §7 |

### Writing / drafting surface

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 21 | Episode Workbench (two-column MAP/DRAFT) | The weekly writing screen: 6 accordion panels + draft pane | Writing | BUILT | inventory §2 |
| 22 | Draft pane (versioned editor) | RTL textarea over the script doc's latest artifact; word count, dirty flag, copy-all | Writing | BUILT | inventory §2 |
| 23 | Explicit save / no-autosave ruling (D-025) | Save button / Ctrl-S; every save is a new artifact version | Writing/Data | BUILT | D-025 |
| 24 | localStorage crash backup | Per-keystroke local copy offered on reopen if newer than last save | Writing/Safety | BUILT | inventory §3 |
| 25 | 409 optimistic-concurrency recovery | Stale base_version 409s with the version that landed; "load latest", pre-conflict text retained | Writing/Data | BUILT | inventory §3 |
| 26 | Full version history + Reader (`?v=`) | Any past version openable by number; `?v=` a shareable link; diff view | Writing | BUILT | inventory §3 |
| 27 | "Start the script" CTA | Distinct start-script edit that creates doc + v1 without a new decision type | Writing | BUILT | inventory §3 |
| 28 | Sections-as-a-function (D-024) | Sections recomputed live from heading/blank-line heuristics; feeds 6 features | Writing | BUILT | D-024 |
| 29 | Sections jump rail | Read-only jump-to-section navigation | Writing | BUILT | inventory §2 |
| 30 | Anchor model / stable block IDs (`#b<K>`) | Every block anchored by text-fingerprint; re-attach on heavy edits with review chip | Writing/Data | RESERVED | D-030; studio-merge 01 |
| 31 | Arrange mode (reorder + undo) | Heading-derived section reordering through the artifacts door, no confirm modal | Writing | RESERVED | cull §4; D-029 seq |
| 32 | Cut Floor (working writer) | Deletions/audition-losers/dismissed-AI persisted with why-cut, version pair, tags, resurface | Writing | RESERVED (page BUILT-empty) | D-029 #5; cull §D |
| 33 | Auditions / alternatives | Human-first alternative versions of a span; compare in split view; AI-origin later | Writing | RESERVED | D-029 #3; cull §4 |
| 34 | Context Basket | Per-draft curated working set (docs, claims, concordance hits, pinned bits) bounding a pass's `needs` | Writing | RESERVED | cull §4 |
| 35 | Beat Inbox | Inbox of unplaced beats fed by promise_tracker, parking-lot, unused research | Writing | RESERVED | cull §4 |
| 36 | Focus mode | Distraction-free single-pane writing state | Writing | RESERVED | cull §4 |
| 37 | Split View | Side-by-side draft vs past version / research, non-mutating | Writing | RESERVED | cull §4 |
| 38 | Vision Layers | Span-role/tag color bands & highlights over the draft (no ordinal energy/scores) | Writing | RESERVED | cull §4 |
| 39 | Version note field | A note attached to each saved version | Writing | RESERVED | cull §3 |
| 40 | Which-revision-aired marker | Marks which stored version actually went to air | Writing/Data | RESERVED | cull §5.4 |
| 41 | Register-shift at a span | Invoke register_translate on a selected span while writing | Writing/AI | BUILT(pass)/RESERVED(span) | D-029 #4 |
| 42 | Composer / draft generation | AI writes draft sections from brief/treatment | Writing | CUT | inventory §8 (Episode Workspace) |
| 43 | Structural treatments + treatment tournament | Generate several structures, compare, pick a winner | Writing | CUT | sys-desc L3; inventory §8 |
| 44 | Writer's brief generator | Compose a research brief with sections from the packet | Writing | CUT(as brief)/BUILT(episode_brief pass) | sys-desc; inventory §4 |
| 45 | Cover Sheet (vFinal) | Assembled pre-lock summary with scores that open Why panels | Writing | CUT | spec 09 §8 |
| 46 | Episode Workspace 10-tab flow | Overview/Brief/Treatments/Draft/Cover/Research/Jokes/Pack/Audience/Retro tabs | Writing | CUT (deleted) | inventory §8 |

### AI passes & the run framework

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 47 | `run_workbench_pass` single enforcement point | Build inputs→resolve prompt→route provider→spend cap→lenient parse→suppress→persist→cost.recorded | AI/Ops | BUILT | inventory §4 |
| 48 | Two rigor rules (labeled+editable+dismissable; no-resurrect) | The entire AI epistemology; owner edits win, re-runs never resurrect dismissed items | AI | BUILT | inventory §4 |
| 49 | Button→job→labeled card (no chains) | One pass per card; one failure degrades exactly one card | AI/Ops | BUILT | inventory §4 |
| 50 | Chunked long-output + honest degradation | Per-section chunking; `degraded/output-truncated` marking | AI | BUILT | inventory §4 |
| 51 | Owner-editable prompt registry (`/settings/prompts`) | One editable prompt per pass; owner edit beats shipped default; save/reset | AI | BUILT | inventory §2 |
| 52 | Provider routing + spend caps | Pass-preference-first routing; $10/provider + token ceiling; dormant without keys, never fabricates | AI/Ops | BUILT | inventory §4 |
| 53 | Suppression (`sha256(normalized text)`) | Dismissed items text-hash keyed per (pass_id, ep) — the no-resurrect mechanism | AI | BUILT | inventory §4 |
| 54 | Run polling + cooperative cancel + persisted last_failed | Live progress, cancel, and a failure that survives page reload | AI/Ops | BUILT | inventory §4 |
| 55 | Per-item / per-card cost+model+timestamp chip | Model id, cost_usd, "AI" chip, "Edited" chip on every ok card | AI/Ops | BUILT | inventory §4 |
| 56 | Deterministic $0 assists (sections/pacing/number-check/chapters) | Plain GETs, no model, still individually dismissable | AI | BUILT | inventory §4 |
| 57 | `digest` — research digest | Pre-writing comprehension of attached research | AI/Research | BUILT | inventory §4 |
| 58 | `register_translate` — fusha↔Sudanese | Register-shift translator | AI/Voice | BUILT | inventory §4 |
| 59 | `cold_read` — first-time-viewer sim (per section) | Simulates a cold viewer's read, section by section | AI/Craft | BUILT | inventory §4 |
| 60 | `clickbait_gap` — title promise vs delivery | Checks whether the title over-promises vs the script | AI/Packaging | BUILT | inventory §4 |
| 61 | `research_gap_audit` | Flags gaps between research + profile and the draft | AI/Research | BUILT | inventory §4 |
| 62 | `voice_consistency` — fusha/formal drift flags | Flags voice/register drift in the draft | AI/Voice | BUILT | inventory §4 |
| 63 | `titles_pack` — titles & hooks | Generates title + hook options | AI/Packaging | BUILT | inventory §4 |
| 64 | `thumbnail_words` | Thumbnail text guidance | AI/Packaging | BUILT | inventory §4 |
| 65 | `description_seo` | YouTube description SEO draft | AI/Packaging | BUILT | inventory §4 |
| 66 | `comment_themes` | Clusters comment themes | AI/Audience | BUILT | inventory §4 |
| 67 | `english_subtitles` — translation pass | English translation unlocking the `?lang=en` transcript | AI/Production | BUILT | inventory §4 |
| 68 | `sensitivity_read` — against curated list | Reads draft against owner-curated sensitivity items | AI/Craft | BUILT | inventory §4 |
| 69 | `jokes_match` — research × jokes/catchphrases | Matches research to the standing jokes/catchphrases library | AI/Registry | BUILT | inventory §4 |
| 70 | `episode_brief` — said-before/unused/asks/angles | Deepest-input pre-writing pass (research+claims+comments+profile) | AI/Research | BUILT | inventory §4 |
| 71 | `pronunciation` — foreign names/places | Pronunciation guide for the read | AI/Production | BUILT | inventory §4 |
| 72 | `promise_tracker` — on-air commitments | Tracks promises the draft makes to keep | AI/Production | BUILT | inventory §4 |
| 73 | `quote_cards` — fusha on-screen quotes | Extracts fusha originals as on-screen quote graphics | AI/Production | BUILT | inventory §4 |
| 74 | `mailbag` — best unanswered questions | Surfaces top unanswered audience questions | AI/Audience | BUILT | inventory §4 |
| 75 | `asset_list` — per-section b-roll/chart/map | Editor's asset notes per section | AI/Production | BUILT | inventory §4 |
| 76 | `reels` — reel suggestions | Reel candidates from sections+draft | AI/Packaging | BUILT | inventory §4 |
| 77 | `end_screen_notes` — end-screen/playlist notes | End-screen and playlist guidance | AI/Packaging | BUILT | inventory §4 |
| 78 | `audience_corner` — comments to answer on air | Best comments to address on air | AI/Audience | BUILT | inventory §4 |
| 79 | `misunderstanding_detector` | Detects audience misunderstandings from comments | AI/Audience | BUILT | inventory §4 |
| 80 | `debate_map` — real argument positions | Maps the real argument positions in comments | AI/Audience | BUILT | inventory §4 |
| 81 | `jokes_mining` — recurring bits across scripts | Mines past scripts for recurring bits/callbacks | AI/Registry | BUILT | inventory §4 |
| 82 | Full 86/104-unit pass catalog (7 families) | The maximal analysis/generation/production pass catalog (COR/NLP/LNG/STY/LOG/RES/GEN/AUD/PRD/PRT/REC) | AI | SPECCED (25 built) | sys-desc L2; spec 02 §3.1 |
| 83 | Source↔script alignment map (COR-01) | Aligns research passages to specific script lines | Research | SPECCED | sys-desc; spec 02 |
| 84 | Episode DNA (COR-02/B1) | Per-episode structural/comedy/voice/utilization fingerprint + compare view | Registry | SPECCED | spec 11 §6.2 |
| 85 | Voice fidelity / dialect drift scoring (LNG-04) | Numeric voice-fit and dialect-integrity scoring vs the fingerprint | Voice | SPECCED | sys-desc; spec 02 |
| 86 | Argument-skeleton / chronology-causality mapping (LOG) | Maps a script's argument structure and checks causal/chronological logic | Craft | SPECCED | sys-desc |

### Claims, provenance & trust machinery

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 87 | Claim ledger (`/library/claims`) | Factual statements with type/state/sources/volatility/used-in, filters, problem views | Claims | BUILT | inventory §5 |
| 88 | Deterministic claim passes NLP-05/06 | Regex extraction of dates + statistics, each carrying ep/doc_id/doc_role provenance | Claims | BUILT | inventory §5 |
| 89 | Claim detail + "Why" provenance | One claim's evidence, usage, history and provenance panel | Claims | BUILT | inventory §1 |
| 90 | Claim→source→line receipt chain | Line→claim(s)→source segment→snapshot, every hop a link, broken hops shown honestly | Claims | SPECCED | spec 09 §3 |
| 91 | Universal Why panel | One provenance drawer on every computed value (producer/inputs/evidence/degradations/history) | Claims/Ops | BUILT(partial)/SPECCED(full) | spec 09 §4; cull §C |
| 92 | Evidence-state vocabulary (7 chip states) | established/probable/contested/unverified/unsourced/stale/do-not-assert seals | Claims | CUT (columns unrendered) | spec 09 §2; inventory §5 |
| 93 | Source grading (primary/academic/journalistic/weak) | Per-source grade chips separate from claim state | Claims | SPECCED | spec 09 §2 |
| 94 | Volatility clock + re-check scheduling | Stable/slow-180d/volatile-30d with next-check date and re-verify action | Claims | SPECCED | spec 09 §1 |
| 95 | Snapshot capture & sandboxed viewer | Cite-time URL captures, hashes, sandboxed no-outbound viewer, cited-by backrefs | Claims/Data | SPECCED (writerless) | spec 07 §4; cull §D |
| 96 | Receipt-repair queue (failed captures) | `?capture_state=failed` view for retrying broken snapshots | Claims/Ops | CUT (no writer) | inventory §1; cull §D |
| 97 | Gate Board — 12 stations (`/episodes/:ep/gates`) | FACT·SRC·HALL·OVER·NEUT·DIA·VOX·SENS·REP·CRAFT·PACK·FINAL tiles with verdicts | Claims/Governance | CUT (wired, no findings) | spec 09 §5; inventory §8 |
| 98 | Hard-set strip ("why can't I lock?") | Flat list of blocking conditions with detecting instrument + resolution paths | Governance | CUT | spec 09 §5 |
| 99 | Warn-disposition flow + bulk-accept | Group warns, accept/order-fix, one decision event for N | Governance | CUT | spec 09 §7 |
| 100 | Override ceremony + red statement | Reasoned, signed, permanently-visible per-finding override | Governance | CUT | spec 09 §8 |
| 101 | Lock ceremony + Final-Approval Packet | Assembled packet stack, Mustafa-signed Lock button | Governance | CUT | spec 09 §8 |
| 102 | Two-key ceremony + cool-down | Second signer required with mandated pause; both signatures on record | Governance | CUT | spec 09 §8; inventory §8 |
| 103 | Unlock ceremony (re-gate preview) | Reason + which-spans-re-gate preview before returning to drafting | Governance | CUT | spec 09 §8 |
| 104 | Gate Report artifact (versioned, PDF) | Bound per-version report with verdicts/overrides/threshold config chip | Governance | CUT | spec 09 §9 |
| 105 | Correction protocol L1–L4 | Post-publish correction ladder (pinned comment → on-air bit → two-key council) | Claims/Audience | CUT | spec 09 §10 |
| 106 | Verification-state epistemology | Truth taxonomy, correction propagation, evidence ledger | Claims | CUT (ruled dead) | inventory §5; HANDOFF-NEXT |

### Corpus memory & search

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 107 | Concordance (Arabic-normalized corpus search) | "Said-before" full-text search across every doc, hamza/alef/tashkeel-tolerant, grouped by episode | Corpus | BUILT | inventory §5 |
| 108 | Research-vs-script coverage | carried / research-only / script-only fact-keys per episode; live-draft variant | Corpus | BUILT | inventory §5 |
| 109 | Number-check (numeric near-miss) | research-vs-draft numeric near-miss detector, per-item dismissable | Corpus | BUILT | inventory §5 |
| 110 | Corpus memory panel (3 reads in canvas) | number-check + coverage + concordance surfaced beside the draft | Corpus | BUILT | inventory §2 |
| 111 | Semantic Ask (`?mode=semantic`) | Embeddings-backed retrieval; CLI-indexed today, no UI mode yet | Corpus | BUILT (stubby) | inventory §4; cull §B |
| 112 | Object search (`/search`) | Search episodes/documents/claims/entities by name or id | Corpus | BUILT | inventory §1 |
| 113 | Ask mode (deterministic corpus Q&A w/ citations) | Cited answer or an honest "not in the corpus" miss | Corpus | BUILT | inventory §1; spec 07 §8 |
| 114 | Omnisearch (⌘K, typed/grouped, token filters) | One box across all object types with tappable filter tokens and modes | Corpus/Nav | SPECCED | spec 07 §7 |
| 115 | "Not in the corpus" first-class answer | Neutral honest-miss answer with nearest-related neighbors | Corpus | BUILT | spec 07 §8 |
| 116 | Ask scope selector | Whole corpus / this episode / comments / signals retrieval scopes | Corpus | SPECCED | spec 07 §8 |
| 117 | Two-scope grounded retrieval (GEN-01) | Episode research (primary) vs whole archive (secondary), cited separately | Corpus | SPECCED | GAP-8 |
| 118 | The Reader (layered document view) | Arabic-first reader with claim/finding/entity/annotation layer toggles + version compare | Corpus | BUILT(core)/SPECCED(layers) | spec 07 §3; inventory §1 |
| 119 | Tracked-changes / margin-comment recovery | Renders original DOCX tracked-changes & comments as margin cards ("from original file") | Corpus | SPECCED | spec 07 §3 |
| 120 | Unused-source-passage filter | "What we never used" — one-tap filter over alignment icons in a source packet | Corpus | SPECCED | spec 07 §3 |
| 121 | Document collections (`/library/scripts`, `/library/research`) | Role-filtered document collections | Corpus | BUILT | inventory §1 |
| 122 | Library front tiles + health-hook sub-counts | Collection tiles with live counts + problem-view sub-counts | Corpus | BUILT | inventory §1 |
| 123 | "Why not just ChatGPT" explainer (`/library/about`) | Short page explaining IDs/receipts/versioning/memory | Corpus | BUILT | inventory §1 |
| 124 | Recently-viewed / recent-additions strips | Per-user recent reads and last ingests | Corpus | SPECCED | spec 07 §1 |
| 125 | Saved views + shareable filter URLs | Typed filter chips, visual builder, per-user saved views, URL-encoded state | Corpus | SPECCED | spec 07 §2 |
| 126 | Universal export (CSV/MD) with tier-lint | Every table exportable, gated by an export-release decision when cloud-tier | Corpus | SPECCED | spec 07 §2 |

### Entities, timeline, registries & the Bible

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 127 | Entity Canon table (`/library/entities`) | Canon table (type/mentions/episodes/sensitivity/curated), uncurated/merge/sensitivity views | Entities | BUILT (empty)/RESERVED | inventory §1; D-029 #6 |
| 128 | Entity dossier + contradiction strip (RES-10) | Per-episode "what the show has said" + `contradicts_ep` conflict strip on the current draft | Entities | RESERVED | D-029 #6; spec 11 §1.2 |
| 129 | Entity mentions / claims / relations / timeline tabs | Mention list, scoped claims, machine-proposed relation graph, entity-scoped events | Entities | RESERVED | spec 11 §1.2 |
| 130 | Entity merge bench (blast radius, reversible) | Side-by-side compare, keep/pick fields, confirm-merge with re-point + reversal record | Entities | RESERVED | spec 11 §1.3 |
| 131 | Entity split / deprecate-redirect / set-sensitivity | Curation verbs on the canon | Entities | RESERVED | spec 04 §3 |
| 132 | Timeline explorer (`/library/timeline`) | All dated events merged into one chronology; precision/era/entity/disputed filters | Timeline | BUILT (empty)/RESERVED | inventory §1; D-029 #7 |
| 133 | Timeline event inspector + date-normalization trace | Merged sources, "١٩٦٤→1964-10 · precision:month" trace, conflicts panel, anachronism hook | Timeline | RESERVED | spec 11 §2 |
| 134 | Era band / Hijri-secondary views | Horizontal era swimlanes; optional Hijri display | Timeline | SPECCED | spec 11 §2 |
| 135 | Jokes & bits library (`/library/bits`) | Owner-curated flat store, 6 kinds (joke/catchphrase/sensitivity/persona/visual-gag/parking-lot), fast capture | Registry | BUILT | inventory §1 |
| 136 | Jokes & Motifs Registry (`/library/registry`) | Heavier registry: state machine (fresh/active/resting/retired/protected), cooldown ruler, audience sparkline | Registry | CUT (superseded by bits) | spec 11 §3; cull §D |
| 137 | Motif-fields view | Image families (maps/borders/papers/receipts…) as clusters with freshness + collision findings | Registry | CUT (empty) | spec 11 §4 |
| 138 | Cooldown / rest rules for repetition | Per-episode cap, per-entry cap, N-episode cooldown ("repetition is a chosen device") | Registry | SPECCED | spec 11 §3.2 |
| 139 | Cutting-room Floor page (`/library/floor`) | Cross-episode archive of cut material with why-cut chip, version pair, tags | Registry | BUILT (empty) | inventory §1 |
| 140 | The 12 compounding Bible assets (B1–B12) | DNA, Voice Fingerprint, Jokes&Motifs, Lexicon, Claim Ledger, Coverage Map, Audience Model, Avoidance, Floor, Craft Priors, Preference Rules, Entity Canon | Registry | CUT (curation shrine) | spec 11 §6; inventory §8 |
| 141 | Voice Fingerprint (B2) with negative signature | Lexical/syntax/rhetoric layers + "what he never does" strike-to-confirm + exemplar bank | Voice | CUT | spec 11 §6.2 |
| 142 | Dialect Lexicon (B4) + taboo list | Seven sections, corpus-vs-AI-draft intrusion counts, Owner-locked taboo list | Voice | CUT | spec 11 §6.2 |
| 143 | Avoidance Register (B8) | Territory entries (hard-avoid/handle-with-care/requires-format); opening territory = two-key | Safety | CUT | spec 11 §6.2 |
| 144 | Craft Priors / Preference Rules (B10/B11) | Evidence-linked weights with half-life/decay ("not reinforced in 26 weeks — inactive") | Registry | CUT | spec 11 §6.2 |
| 145 | Quarterly Bible bundles + frozen baseline | Versioned bundle diffs and a pinned pre-AI `bible-v1` reference | Registry | CUT | spec 11 §6.3 |
| 146 | Curation rituals with time budgets | Monthly entity / lexicon / registry / ledger stacks as finishable ritual decisions | Governance | CUT | spec 11 §7 |

### Audience & planning

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 147 | Audience overview (`/audience`) | Channel tiles, latest-episode reaction, harvest freshness | Audience | BUILT | inventory §1 |
| 148 | Videos table + video page (`/audience/videos`) | Stats trend with change-points, packaging-considered record, comments tab | Audience | BUILT | inventory §1 |
| 149 | Stats change-point annotations + honest gaps | publish/correction/short markers; "no data captured — unrecoverable" gap markers | Audience | BUILT | spec 10 §2 |
| 150 | Velocity tracking (views-over-time) | Views-over-time computed from repeated harvest snapshots | Audience | BUILT | inventory §8 |
| 151 | YouTube comment ingestion / harvester | Harvest videos, stats and comments via the Data API | Audience | BUILT | inventory §4 |
| 152 | Comment Explorer (`/library|/audience/comments`) | Cross-video comment table with filters, thread expander, deleted-upstream handling | Audience | BUILT | inventory §1 |
| 153 | Comment row taste telemetry (star/strike/nominate) | Star/strike, nominate-for-canon, copy-as-quote (disabled for deleted), hide-from-quotable | Audience | SPECCED | spec 10 §3 |
| 154 | Peer radar / declared external sources (`/audience/sources`) | Owner declares channel/playlist/video/search sources; approve-before-harvest gate | Audience | BUILT | inventory §2 |
| 155 | Approve-then-run harvest consent gate | Two explicit presses before anything harvests; server refuses unapproved | Audience/Safety | BUILT | inventory §2 |
| 156 | Audience memory panel (in-canvas) | Compact stats + top comments/questions + 5 comment-driven pass cards | Audience | BUILT | inventory §2 |
| 157 | Audience insights library (`/audience/insights`) | Dated reports per miner: themes/reactions/confusion/quotes with N + confidence | Audience | CUT (6 empty tabs) | spec 10 §4; inventory §8 |
| 158 | Reaction sentiment with honest-N + confidence | praise/criticism mix always adjacent to N and calibration floor; no bare gauge | Audience | CUT | spec 10 §4 |
| 159 | Confusion miner + predicted-vs-actual | Typed misreads with comment evidence; joins predicted misreads post-publish | Audience | CUT | spec 10 §4 |
| 160 | Quotes & fan-language miner | Quoted-back lines ranked, script line + registry chip ("this catchphrase landed") | Audience | CUT | spec 10 §4 |
| 161 | Audience requests / demand backlog (`/audience/requests`) | Ask table with evidence count, status, merge/answer/decline | Audience | CUT (never built) | spec 10 §5 |
| 162 | Comment-to-canon admission (`/audience/canon`) | Candidate queue → verification brief → tiered Admit; audience comment becomes citable | Audience | CUT (never built) | spec 10 §6 |
| 163 | Performance-&-packaging matrix (`/audience/performance`) | Outcomes by topic/format/hook/packaging with effect direction, N, confidence | Audience | CUT (never built) | spec 10 §7 |
| 164 | Audience personas + red-team archetypes (B7) | Persona cards with evidence blocks + fixed adversarial archetypes (offended partisan, clipper…) | Audience | CUT | spec 11 §5 |
| 165 | Planning "this cycle" shortlist (`/planning`) | Top-5 topic candidates with TOS score/confidence/risk, mini-brief, pick/bank/decline | Planning | CUT (theater) | spec 10 §8; inventory §8 |
| 166 | Topic pool + TOS factor table (`/planning/pool`) | Candidate table with score history; D/G/T/P/F/S/V factor table with provenance links | Planning | CUT | spec 10 §8.2 |
| 167 | Coverage Map (`/planning/coverage`) | Treemap of domain×era; covered/thin/uncovered/avoided node classes; "score this gap" | Planning | CUT | spec 10 §8.3 |
| 168 | Signals window (`/planning/signals`) | Feed-health + hot-window signals; "promote to candidate" through snapshot+grading | Planning | CUT | spec 10 §8.4 |
| 169 | Demand-aware planning (comments→what next) | Comment clusters × coverage gaps = "audience keeps asking X, no episode covers it" | Planning | SPECCED (roadmap P3) | roadmap 08 P3; OPP-5 |
| 170 | Claim↔audience-reaction join (OPP-1) | Per-statement audience response ("when we said X, audience said Y") | Audience | SPECCED (roadmap P1) | OPP-1 |
| 171 | Performance-by-topic map (OPP-2) | Which subjects/people/segments correlate with views/likes/comments | Audience | SPECCED | OPP-2 |
| 172 | YouTube Analytics OAuth + retention (P5) | Second credential class for watch-time/retention curves via OAuth consent | Audience | SPECCED (roadmap P5) | roadmap 08 P5; GAP-7 |

### Corpus intelligence upgrades (roadmap)

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 173 | Research-vs-script diff — full semantic (P1) | Semantic alignment of research points to paraphrased script passages | Corpus | SPECCED | roadmap 08 P1; OPP-3 |
| 174 | Unused-research miner (P2) | Corpus-wide ranked backlog of research never used in any script, with receipts | Corpus | SPECCED | roadmap 08 P2; OPP-4 |
| 175 | Continuity / contradiction guard (P4) | Draft checked against aired statements across seasons; near-dup claim detection | Corpus | SPECCED | roadmap 08 P4; OPP-6 |
| 176 | Correction-trained matching (OPP-7) | Journaled pairing corrections become training data for title-match/role-classify | Corpus | SPECCED | OPP-7 |
| 177 | Flywheel: predict→retro→calibrate (P8) | Pre-publish predictions vs harvested actuals, calibration priors with provenance | Ops/Audience | SPECCED | roadmap 08 P8 |
| 178 | Bible revival from real corpus (P7) | Registry/fingerprint entries with occurrence counts whose Why panels resolve to real segments | Registry | SPECCED | roadmap 08 P7 |

### Ops, observability & data safety

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 179 | Ops overview (`/ops`) | Runs/providers/spend/backups panels over real endpoints | Ops | BUILT | inventory §1 |
| 180 | Runs table + run detail (SSE-live) | Job-run table + one run's live progress, inputs/outputs, cooperative cancel | Ops | BUILT | inventory §1 |
| 181 | Append-only journal (`/ops/journal`) | Raw event log, 340 KB real history, the audit floor | Ops/Data | BUILT | inventory §1 |
| 182 | Activity feed (`/activity`) | Human-readable "what happened while I slept" projection of journal events | Ops | BUILT | inventory §1 |
| 183 | Provider/worker health (`/ops/health`) | Health with plain-language consequence sentences, not status lights | Ops | BUILT | inventory §1 |
| 184 | Cost/spend meter (`/ops/costs`) | Daily spend read from real cost.recorded events; per-family/episode tables | Ops | BUILT | inventory §1 |
| 185 | Per-episode cost strip (in header) | Sums pass cost_usd for one episode, separate from session-wide costs | Ops | BUILT | inventory §2 |
| 186 | Backups list/create/verify (`/ops/backups`) | Whole-store backups; verify by re-hashing against manifest | Data/Safety | BUILT | inventory §1 |
| 187 | Backup restore UI (one-click confirm) | Minimal restore UI closing the CLI-only safety-net hole | Data/Safety | RESERVED | D-029 #9; cull §7.9 |
| 188 | Operator runbook (`/ops/runbook`) | LAN-safe operational detail | Ops | BUILT | inventory §1 |
| 189 | Honest-501 stub registry (`stubs.py`) | Single home where a future honest 501 registers, test-asserted | Ops | BUILT | cull §G |
| 190 | Today operational front page (`/today`) | Current-episode card, workbench card, last-week card, attention list, activity, pulse tiles | Ops | BUILT | inventory §1 |
| 191 | Attention lane (rendered only when non-empty) | Failed runs/quarantine/degraded providers/missed backup surfaced with consequence+action | Ops | BUILT | inventory §1 |
| 192 | Pulse tiles (definition-backed) | Spend/corpus-size/escapes/voice-fidelity/audience-freshness tiles, each with click-through | Ops | BUILT | spec 06 §2 |
| 193 | "Last week" digest card | A digest you open (not pushed) of the prior week | Ops | BUILT | inventory §8 |
| 194 | Campaigns board (`/ops/campaigns`) | Waves W0–W5 + Lane C with ledger progress, quota windows, phase-gate checklist | Ops | CUT (never built) | spec 06 §6 |
| 195 | Metrics catalog (`/ops/metrics`) | 8 metric families, sparklines, change-point-annotated series, KPI headline strip | Ops | CUT (never built) | spec 06 §8 |
| 196 | Quality dashboard (`/ops/quality`) | Escapes/catches ledgers, taint marks, per-gate override rates, goldens, calibration debt | Ops | CUT (placeholder) | spec 06 §9 |
| 197 | Crons & timers panel / scheduled harvest | Next-fires, dead-man cron alarms; scheduled/cron harvesting | Ops | CUT (placeholder) | cull §G; D-026 |
| 198 | Blast-radius preview contract (UC-6) | Destructive-of-downstream actions preview affected artifacts + cost + reversal before confirm | Ops/Governance | CUT | spec 04 §6 |
| 199 | Fixture generator (`fixtures/generate.py`) | Deterministic 100-episode / ~5k-claim / ~50k-comment seeded corpus (test-only) | Data | BUILT (test-only) | inventory §7 |

### Model/provider, platform & governance plumbing

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 200 | Credential vault (`/settings/connections`) | Enter/rotate/test/revoke API keys (YouTube, DeepSeek, Anthropic); test = one real cheapest call | Ops/Safety | BUILT | inventory §1 |
| 201 | Provider registry + model routing layer | Registered providers; DeepSeek (bulk) vs Anthropic (nuanced craft); embeddings provider | AI/Ops | BUILT | inventory §4 |
| 202 | Show profile (`/settings/show`) | Show name, content language, authority holders — read by passes as `profile` | Settings | BUILT | inventory §1 |
| 203 | Appearance settings | Theme / density / Arabic-Indic digit format (opt-in for content, never IDs) | Settings | BUILT | inventory §1 |
| 204 | First-run setup wizard (`/setup`) | How the first account comes to exist on an empty store | Platform | BUILT | inventory §1 |
| 205 | In-app help (`/help`) | Help reachable from anywhere | Platform | BUILT | inventory §1 |
| 206 | Component story harness (`/dev/stories`) | Visual-regression + axe test surface | Platform | BUILT | inventory §1 |
| 207 | 18-type decision contract + single write door | `POST /api/decisions|artifacts|actions/{verb}` — every state change is one auditable record | Data/Governance | BUILT | inventory §3; cull §3 |
| 208 | Uniform decision record schema | `{type, subject_refs, options_shown, chosen, note, who, surface, latency_s, evidence_refs, blast_preview}` | Governance | BUILT(min)/SPECCED(full) | spec 04 §7 |
| 209 | SSE event stream (single connection) | One event-filtered stream driving cache invalidation, run chips, badges, banners | Platform | BUILT | cull §H |
| 210 | Canonical refs map (`refs.py`) | Every object has exactly one linkable canonical URL | Platform | BUILT | cull §H |
| 211 | Frozen controlled vocabularies (~55 enums) | Generated enums from `contracts/vocabulary.json` | Platform | BUILT | cull §H |
| 212 | Bidi / RTL directionality engine | Content direction follows content not chrome; IDs/numbers LTR-isolated; icon-mirroring manifest | Platform | BUILT (dormant-capable) | D-028; cull §H |
| 213 | Bilingual i18n plumbing (en/ar string tables) | English-first chrome with Arabic-capable tables held in reserve | Platform | BUILT (en shipped) | D-027/028 |
| 214 | Bilingual chrome parity restoration (P6) | Translate every new key, restore full ar/en parity, re-tighten the string-parity gate | Platform | SPECCED (roadmap P6) | roadmap 08 P6 |
| 215 | Command palette (⌘K) | App-wide command surface over search + routes + decision verbs + pass registry | Nav | CUT-then-RESERVED | inventory §8; cull §4 |
| 216 | `n`/`p` and `[`/`]` nav shortcuts | Object-to-object keyboard navigation | Nav | SPECCED (never built) | cull §H |
| 217 | Keyboard shortcuts sheet (`?`) | Shortcuts help with an honest "Specified, not built" section | Nav | BUILT | cull §H |
| 218 | Multi-user roles & authority map | Owner/Editor/Reviewer/Viewer + per-user signing authorities (`/settings/people`) | Governance | CUT | spec 04 §8; inventory §8 |
| 219 | Decision Queue (`/decisions`) | Single "waiting on you" inbox with typed decision cards, ritual stacks | Governance | CUT | spec 06 §3; inventory §8 |
| 220 | Config-as-objects settings surfaces | gates/schedule/routing/recommendation/notifications/feeds/people rendered as forms with change history | Settings | CUT (read-only, no writer) | spec 04 §9; cull §G |
| 221 | Telegram integration (capture/notify/approve/file-drop) | Quick-capture into Beat Inbox, approvals, notifications, file-drop intake | Platform | CUT (capture)/OPEN | D-029 #10; cull §H |
| 222 | Web push (PWA) interrupt notifications | Interrupt-class push deep-linking to the exact screen, quiet hours respected | Platform | SPECCED | spec 06 §11 |
| 223 | Multi-show tenancy (dormant) | Disjoint store per show, show-switcher, profile-driven id-prefix/refs | Platform | SPECCED (roadmap P10) | spec 02 §8; roadmap 08 P10 |
| 224 | WebAuthn ownership auth + read-side gating (P11) | Real passkey auth, read-route 401s, required session secret (closes D-004/010/SEC1) | Safety | SPECCED (roadmap P11) | roadmap 08 P11 |
| 225 | Public / multi-user exposure (P12) | Public HTTPS behind Caddy, rate limiting, invite flow | Platform | SPECCED (roadmap P12) | roadmap 08 P12 |

### Exports & deliverables

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 226 | Production sheet export (`.docx`) | python-docx sheet: sections+directions, quote cards, pronunciation, asset list, chapters, packaging | Production | BUILT | inventory §6 |
| 227 | Transcript export (`.txt`) | Script as-is | Production | BUILT | inventory §6 |
| 228 | English transcript export (`?lang=en`) | Serves the english_subtitles result once it exists (no dangling 404) | Production | BUILT | inventory §6 |
| 229 | Chapters text block (copy-only, $0) | "00:00 heading" lines from sections+pacing | Production | BUILT | inventory §6 |
| 230 | Copy-to-clipboard everywhere | Every pass item, whole draft, and chapters have a copy affordance | Production | BUILT | inventory §6 |
| 231 | Export-of-nothing refused | A missing script 404s (problem+json), never silently empty | Production/Safety | BUILT | inventory §6 |
| 232 | Style guide / portfolio / show-bible bundle outputs | Living style guides, portfolio case studies, quarterly bundles | Production | SPECCED | sys-desc "what it produces" |
| 233 | Versioned exportable receipt schema (F-β) | The Why-panel receipt JSON frozen as a versioned, validation-tested schema | Data | SPECCED (compat test) | roadmap 08 §7 |
| 234 | Replayable journal / portable brain (F-κ) | Export + replay parity kept a permanently-green test | Data | SPECCED (compat test) | roadmap 08 §7 |
| 235 | Minimal MCP "ask the corpus" tool (P9) | One local tool returning answer + provenance refs in the receipt schema | Platform | SPECCED (roadmap P9) | roadmap 08 P9 |
| 236 | Telegram egress delivery (P9) | Gate-passed artifacts + approval prompts delivered to Telegram | Platform | SPECCED (roadmap P9) | roadmap 08 P9 |

### Permanently-refused scope (recorded as anti-features)

| # | Feature | One-line description | Category | Status | Source doc |
|---|---|---|---|---|---|
| 237 | Reel file rendering / thumbnail image generation | Only "thumbnail words" text guidance was ever agreed | Production | CUT (refused) | inventory §6; cull §F |
| 238 | Channel write scope (publish/upload/OAuth-analytics-write) | App is read-only toward YouTube by binding rule | Audience | CUT (refused) | inventory §8 |
| 239 | ASR / transcript-vs-video verification | The script is assumed to be what was said; no A/V inspection | Corpus | CUT (refused) | GAP-4; OPP non-opps |
| 240 | script→article / podcast / sponsor-money / X-API / ChatGPT-as-engine | Assorted permanently-refused product extensions | Platform | CUT (refused) | inventory §8; cull §F |

---

## 2. The distinctive moat (genuinely unusual vs generic writing/content tools)

These are the features that make Deewan an *institution*, not a scriptwriting chatbot:

1. **Claim provenance receipt chain** — line → claim → source segment → archived snapshot, every hop a live link, broken hops shown honestly (#87–91).
2. **Entity Canon dossier with cross-episode contradiction strip** (RES-10) — on new research, surface what the show already said about an entity and flag where the draft contradicts a past episode (#127–131). Reserved as a named high-value build.
3. **Corpus-wide "said-before" concordance, Arabic-normalized** — hamza/alef/tashkeel-tolerant search that a naive `LIKE` misses (#107).
4. **Research-vs-script coverage + unused-research miner** — which research points survived into air vs the "cutting-room floor of facts," becoming a ready-made ideas backlog (#108, #173–174).
5. **Number-check numeric near-miss detector** — "typo insurance, not verification bureaucracy" (6,870 vs 6,780) (#109).
6. **Timeline / date registry with normalization trace** — every dated event across the show merged into one chronology with precision chips and «١٩٦٤→1964-10» traces; high-ROI for a history show (#132–134).
7. **Jokes/motifs registry with cooldown + audience quoted-back signal** — repetition as a *chosen device* with rest rules and "this catchphrase landed" evidence (#135–138, #160).
8. **Comment-driven audience-memory passes** — debate map, misunderstanding detector, mailbag, audience-corner, themes; claim↔audience-reaction join (#66,74,78–81, #170).
9. **The two-rigor-rule AI framework** — every AI output labeled + editable + dismissable, and a re-run never resurrects a dismissal, enforced at one point with real spend caps and honest dormancy (#47–55).
10. **Full auditability: single write door + append-only journal + replayable "portable brain"** — every state change is one decision/artifact record; wipe the overlay and re-project identically (#181, #207, #234).
11. **Anchor model / stable block IDs** — text-fingerprint anchors that survive heavy edits, the prerequisite for attaching anything to a passage across versions (#30).
12. **Approve-before-harvest peer radar + read-only-toward-YouTube posture** — deliberate consent design and a hard "never touches the channel" rule (#154–155, #238).

---

## 3. Count summary

**Total distinct features enumerated: 240.**

| Status | Count | Notes |
|---|---:|---|
| **BUILT** | ~112 | Working in the current app / workbench era (25 AI passes, corpus memory, claims, audience, ops, exports, platform plumbing). |
| **SPECCED** | ~63 | Designed in spec 01–16 / system description / roadmap, never shipped (pairing bench, full receipt chain, Why panel, omnisearch, roadmap P1–P12 corpus/audience upgrades, WebAuthn, multi-show). |
| **RESERVED** | ~14 | Named future builds: Entity Canon/RES-10 dossier & merge, Timeline explorer, anchor model, Arrange, Cut Floor (writer), Auditions, Context Basket, Beat Inbox, Focus, Split View, Vision Layers, version note, backup-restore UI. |
| **CUT** | ~51 | Multi-user editorial ceremony (Gate Board, two-key, override, lock, decision queue, roles), Planning area, Bible area (B1–B12 curation), Episode Workspace, audience insights/canon/requests/performance, verification epistemology, campaigns/metrics/quality ops, Jokes&Motifs registry (superseded), scheduled harvest, and the permanent-refusal list. |

(Counts are approximate at the margins because ~8 features are hybrid — e.g. Entity Canon page is BUILT-but-empty yet the dossier is RESERVED; the pass catalog is 25 BUILT of an 86/104 SPECCED set. Each is tagged with its dominant status in the table.)

**Biggest concentrations of features:**
- **AI passes** — 25 built (#57–81) inside an 86/104-unit specced catalog (#82) across 7 families: the single densest area.
- **Claims/provenance/gates** — ~20 features (#87–106), most cut with the editorial-ceremony layer but the ledger + provenance survive.
- **Audience/planning** — ~26 features (#147–172), split between a built comment/velocity core and a large cut insights/planning ambition.
- **Entities/timeline/registries/Bible** — ~20 features (#127–146), mostly reserved or cut, the "institution" layer.
- **Ops/observability/data-safety** — ~21 features (#179–199).

---

## 4. Evidence on the "20x / 100+" claim

**The "100+ unique features" claim is SUPPORTED — comfortably.** A conservative enumeration lands at **240 distinct capabilities**, and even restricting to *only currently-working* features gives **~112 BUILT** — already past 100 on its own. The spec set (16 files) plus the system description plus the 12-lane post-MVP roadmap describe an ambition far larger than what shipped: an 86–104-unit pass catalog, a 12-station gate board, a 12-asset compounding Bible, a full Planning recommendation engine, a comment-to-canon audience pipeline, and a P1–P12 corpus/audience/flywheel roadmap — most of which is SPECCED or CUT rather than built.

**On the "20x more than the current writing-studio plan":** this enumeration cannot measure the writing-studio plan's size directly (that lives in `docs/studio-vision/studio-synthesis-system.md` and the Katib project), but the structural evidence is strongly consistent with a large multiple. The approved TABLEREAD studio is deliberately a *lean writing surface* — its net-new primitives are roughly the ~14 RESERVED items (Write/Arrange/Reference/Cut Floor/Auditions/Context Basket/Beat Inbox/Focus/Split View/Vision Layers/palette/anchor model/version note/restore UI, per the cull §4). Deewan's built-plus-specced surface is **an order of magnitude wider** than that primitive set: the studio is essentially *one* of Deewan's ~13 subsystems (the writing/drafting surface) reworked, while Deewan additionally carries intake/pairing, claims/provenance, entities, timeline, registries, the Bible, audience analytics, planning, ops/observability, the pass catalog, governance/ceremony, and the platform plumbing. So "20x" is a fair order-of-magnitude characterization of *Deewan's total specified surface vs. the studio's writing-primitive set*, even though the studio, by design, supersedes or absorbs the single subsystem it overlaps.

**Honest caveat for the union:** the raw 240 includes ~51 CUT features (the editorial-ceremony product the owner explicitly killed) and ~63 SPECCED-never-built. If the union should count only *live-or-committed* capability, the defensible number is **~112 BUILT + ~14 RESERVED = ~126 features** — still comfortably "100+", and the honest figure to carry forward.
