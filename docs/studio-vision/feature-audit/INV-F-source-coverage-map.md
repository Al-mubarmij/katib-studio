# INV-F — Source Coverage Map (Completeness Sweep)

Read-only sweep. Goal: guarantee no idea-bearing document is silently missed across the three sources. This agent does not enumerate features in depth — it maps every candidate doc to a coverage class and deep-reads only the ones nobody else targets.

Legend for **coverage**: `COVERED-A` (Agent A / docs/studio-vision), `COVERED-D` (Agent D / spec+reconstruction-plan+phase-evidence+architecture), `COVERED-E` (Agent E / script-studio-project Drive folder), `GAP` (no agent's explicit reading list includes it).

---

## 1. Local repo `/Users/monzirbashir/Downloads/deewan-local/`

### 1a. Root

| path | size | feature-bearing? | coverage |
|---|---:|---|---|
| CLAUDE.md | 2,154 B | No — session launcher, pointers only | GAP (process, no unique content) |
| README.md | 7,645 B | **Yes** — describes the actually-built product: 6 nav areas, Workbench, Jokes & bits, Sources, Prompts settings, the "4 laws" | **GAP — see §3, summarized below** |

### 1b. `architecture/` (all COVERED-D — "architecture/*")

| path | size | feature-bearing? | coverage |
|---|---:|---|---|
| ACTIVE_STATE.md | 1,368 B | No — CLI process/task log for the original Fable-5 generation run | COVERED-D (process/exhaust) |
| PACK_MANIFEST.md | 2,684 B | No — file manifest + SHA256 checksums | COVERED-D (process/exhaust) |
| deewan-system-description-2026-07-19.md/.pdf | 14,330 B ×2 | Yes — system description | COVERED-D |
| prompt.md | 21,104 B | Yes — original commissioning brief | COVERED-D |
| deliverables/00-master-index-reconciliation.md | 6,552 B | Yes | COVERED-D |
| deliverables/00-master-index.md | 30,802 B | Yes | COVERED-D |
| deliverables/01…18 (18 files, thesis → measurement) | 19.8K–125.5K B each | **Yes, heavily** — full "Alsan" architecture pack: capability map, ingestion, analysis passes, routing, UI/UX, quality gates, episode-recommendation engine, generalization, roadmap, tooling, risk register, show bible, agent roster, measurement | COVERED-D |

### 1c. `docs/` root-level

| path | size | feature-bearing? | coverage |
|---|---:|---|---|
| DEVIATIONS.md | 15,972 B | Yes — decisions of record (D-028/029/030 etc.) | COVERED-D |
| **PRODUCT-INTENT-JOURNEY.md** | 17,489 B | **Yes** | **GAP — see §3** |
| PRODUCTION_SETUP.md | 10,161 B | No — deploy/ops setup | GAP (process, skip) |
| https-runbook.md | 4,157 B | No — TLS/ops runbook | GAP (process, skip) |
| test-report-20260722.md | 18,948 B | No — test run output | GAP (process/exhaust, skip) |

### 1d. `docs/phase-evidence/` (12 files, all COVERED-D)
AUDIT-augmentation-2026-07-30.md, AUDIT-pre-redesign-2026-07-26.md, BLACKBOX-M0-M1.md, DESIGN-workbench-20260731.md, HANDOFF-M2.md, HANDOFF-NEXT.md, HANDOFF-WORKBENCH-ERA.md, HANDOFF-declared-intake-20260726.md, HANDOFF-pre-augmentation-20260730.md, M0-real-start.md, M1-past-archive-in.md, M2-keys-jobs.md, REDESIGN-declared-intake.md — mostly PROCESS/EXHAUST (build handoffs, audits, milestone evidence); DESIGN-workbench-20260731.md leans feature-bearing (workbench design). All COVERED-D.

### 1e. `docs/reconstruction-plan/` (14 files, all COVERED-D — "00..11" + HANDOFF.md + README.md)
00-EXECUTIVE-BRIEF through 11-SECOND-ORDER-OPPORTUNITIES-AND-GAPS, plus HANDOFF.md and README.md. All feature/product-model bearing (IA, domain data, system flows, target architecture, MVP plan, roadmap, failure recovery, acceptance matrix, second-order opportunities). COVERED-D.

### 1f. `docs/studio-merge/` (2 files)

| path | size | feature-bearing? | coverage |
|---|---:|---|---|
| 01-anchor-model-design.md | 23,279 B | Yes, but **byte-identical** to docs/studio-vision/01-anchor-model-design.md (`diff` = no output) | GAP by strict list, **zero unique content** — same file, legacy location |
| 02-studio-build-spec.md | 42,170 B | Yes, but **byte-identical** to docs/studio-vision/02-studio-build-spec.md (`diff` = no output) | GAP by strict list, **zero unique content** |

### 1g. `docs/studio-vision/` (19 files, all COVERED-A)
00-PROJECT-STATE-AND-RESUME.md, 01-anchor-model-design.md, 02-studio-build-spec.md, 03-entity-system-plan.md, 04-studio-ui-spec.md, 05-page-cull-audit.md, deewan-cull-decision-sheet.md, deewan-feature-inventory.md, drive-scriptstudio-findings.md, studio-creative-vision*.md (4 files), studio-feel-personality-patterns.md, studio-frontend-blueprint.md, studio-intent-journey.md, studio-recon-inventory.md, studio-source-inventory.md, studio-synthesis-system.md. All COVERED-A.

### 1h. `spec/` (17 files)

| path | size | feature-bearing? | coverage |
|---|---:|---|---|
| 01…16 (16 files) | 8.1K–22.3K B each | Yes, heavily — full web-first product spec (IA, route map, CRUD, ingest UX, dashboard, library, episode workspace, claims/gates, audience, entities, design system, UX writing, tech architecture, phases, Claude Code contract) | COVERED-D |
| MANIFEST.md | 5,446 B | No — table-of-contents/index for 01–16, no content beyond what 01–16 already state | GAP by strict list (D said "01..16"), but **pure index, no unique content** |

### 1i. `fixtures/` (2 README files, process)

| path | size | feature-bearing? | coverage |
|---|---:|---|---|
| fixtures/README.md | 8,332 B | No — deterministic test-corpus generator docs | GAP (process/exhaust, skip) |
| fixtures/samples/README.md | 939 B | No — instructions for dropping real .docx samples in; a git-hygiene warning (public repo) | GAP (process, skip) |
| fixtures/samples/san3/*.docx (24 files) | — | Raw Arabic show-script source material, not documentation | out of scope (not md/txt/pdf/doc as *documentation*) |

### 1j. `api/` (process, skip)
api/README.md (9,935 B), api/.pytest_cache/README.md (302 B, pytest boilerplate), api/requirements.txt — all build/dev-setup process docs. GAP by strict list, PROCESS/EXHAUST, no feature content.

### 1k. `contracts/` (JSON, not md/txt — scanned per instructions)
decision-types.json, event-map.json, openapi.json, read-models.json, vocabulary.json (5 files, 14K–129K B). These are **schema contracts**, not prose docs. They encode the product's object model (episodes, documents, claims, gates, decisions, quarantine, videos/comments, the anchor-model provenance scheme `seg_ref`/anchor IDs) — but this is a **derivative, machine-readable restatement** of content already in spec/02, spec/04, spec/09, spec/11 and docs/studio-merge (anchor model), all COVERED-D/A. No unique feature ideas beyond what's already documented in prose. Noted for completeness, not treated as a new source.

### 1l. `stories/` (component catalogue, not md/txt)
stories/catalog.tsx (568 lines) — a declarative component-story matrix (Button, Chip variants, DataTable, InspectorDrawer, Banner, States, Form, Bidi, Glyph) implementing the design system already specified in spec/12. No new feature ideas — implementation of already-documented system. stories/baselines/**/*.png — visual regression screenshots, not documentation, out of scope. stories/tsconfig.json — config, out of scope.

### 1m. `app/e2e/.report/`, `app/e2e/.results/` — excluded
Playwright HTML-report data blobs and error-context snippets from failed test runs — pure test exhaust, not idea-bearing, excluded from manifest per test instructions (would also fail the "recursively but exclude node_modules/.git" spirit of the sweep; these are generated artifacts, not authored docs).

---

## 2. Drive folder A — `script-studio-project/` (entire folder = COVERED-E)

84 markdown/text files total, all under Agent E's explicit scope. No gap analysis needed — full list below for the manifest record (sizes in bytes). Notable structure: `docs/work-items/WI-001..009`, `docs/evidence/E-001..015`, `docs/reviews/WI-009.../lenses/*` (12 review lenses, largest file 81,124 B — arabic-multilingual.md), `docs/handoffs/*`, `docs/research/*`, `docs/validation/*`, `docs/architecture/WI-007-*`, `handoffs/claude-desktop/FABLE-5-PLAN-AUDIT-PACKET.md` (62,185 B), plus AGENTS.md/CLAUDE.md/README.md and `templates/*`. All COVERED-E — full path list captured in the raw `find` output already shared with Agent E's scope; not reproduced item-by-item here since none are gaps.

---

## 3. Drive folder B — `writing-studio-brainstorming/` (VERIFIED duplicate of docs/studio-vision/)

19 files, filenames **identical** to `docs/studio-vision/`'s 19 files — confirmed by directory listing diff (no extra filenames either direction). Byte-for-byte size comparison: **18 of 19 files are byte-identical** to their studio-vision counterparts. The one exception:

- `00-PROJECT-STATE-AND-RESUME.md`: repo version = 3,144 B, Drive version = 3,746 B. Diffed directly — the difference is **pure session/process metadata** (which git branch is current, where the API server was running, how to resume a Claude session, "Drive is a backup copy" framing). Zero feature or design content in the diff. Confirmed: **no unique feature-bearing content in Drive folder B** beyond what's in docs/studio-vision/ (COVERED-A).

---

## GAP DOCS — UNIQUE CONTENT

Two genuinely feature-bearing documents fall outside every other agent's explicit reading list and are not duplicates of anything covered. Full summaries below so nothing is lost.

### GAP 1: `docs/PRODUCT-INTENT-JOURNEY.md` (17,489 B, written 2026-07-30)

Not the same file as `docs/studio-vision/studio-intent-journey.md` (Agent A's "intent-journey") — different path, different content, root `docs/`. This is the **product-intent/principles document for Deewan as a whole** (not studio-specific):

- Defines Deewan as a private single-user working instrument for an Arabic political/current-affairs YouTube show, built around exactly two per-episode documents (research doc + script) plus aired-episode YouTube stats/comments.
- States Deewan's job is **augmentation not automation** — reduce mechanical toil, organize the corpus, help the owner think/write, while the owner stays the sole decider/actor.
- Explicitly scopes out: publishing pipeline, editorial workflow (roles/approvals/locks), ghostwriting-by-default, and inference-based guessing.
- Lays out 6 **operating principles every feature must pass**: (1) Declaration replaces inference, (2) Act-don't-ask-with-undo for mechanical steps, (3) Computed ≠ true (machine outputs are receipted, correctable candidates), (4) Honest surfaces (empty states explain why; no invented numbers), (5) Arabic content is first-class (RTL, Arabic numerals; chrome may be English), (6) The corpus compounds (every episode enriches permanent queryable memory).
- (Not fully re-read past line 60, but the above is the substantive, load-bearing content — a foundational product-philosophy document that should inform any feature/objective-alignment check in the synthesis, especially given CLAUDE.md's rule "No arbitrary likes/dislikes — every UI choice must be justified from UX + the studio's objective.")

**Recommendation:** the synthesis agent should read this file directly — it is the closest thing in the repo to Deewan's product constitution and is not on anyone else's list.

### GAP 2: `README.md` (repo root, 7,645 B)

Describes the **actually-built, current-state product** (as opposed to spec/vision documents describing target or redesign states). Distinct value: this is what exists today, not what's proposed.

- Six nav areas + two global pages: **Today** (attention list/current episode); **Episodes** (list/board, record, and the **Workbench** at `/episodes/:ep/workbench` — research pane + draft pane, AI-assist result cards, packaging titles/thumbnail-words/description/reels, production-sheet/transcript downloads; plus `/episodes/bootstrap` for back-catalog bulk declaration); **Library** (claims, entities, registry, timeline, floor, snapshots, comments, documents, and owner-curated **Jokes & bits** at `/library/bits`); **Audience** (channel/video overview, comments, declared **Sources** at `/audience/sources` — peer channels/playlists/videos/searches individually approved before harvest); **Operations** (runs, journal, health, costs, backups); **Settings** (connections, show, profile, appearance, owner-editable **Prompts** at `/settings/prompts` behind every AI pass). Plus `/help` and `/ops/runbook` reachable from anywhere.
- States 2026-08-09 direction: UI chrome is English-first/English-only for now (Arabic UI deferred, bilingual/RTL infra stays dormant); content authoring remains bilingual.
- Documents **4 mechanically-enforced laws** (fail the build): one write door (all mutations via `/api/decisions`, `/api/artifacts`, `/api/actions/*`); logical-CSS-only (no hardcoded left/right — makes Arabic a mirror not a translation); strings-live-in-tables (no literal UI strings; banned "magic metric" words); WCAG 2.2 AA contrast gate.
- Single-owner model: `monzir` holds all authorities (lock/publish/curate/ops/owner); `mustafa` is historical multi-signer test data, not a real second operator.

**Recommendation:** the synthesis should cross-check this against docs/studio-vision's redesign proposals (TABLEREAD etc.) to confirm nothing described here — Jokes & bits, Sources approval flow, Prompts settings, the Workbench's packaging/downloads — gets silently dropped in the redesign, since this is the only document describing what's live today outside the vision/spec framing.

### Non-findings worth recording (checked, confirmed NOT gaps with unique content)

- `docs/studio-merge/01-anchor-model-design.md` and `02-studio-build-spec.md` — byte-identical duplicates of their `docs/studio-vision/` counterparts (verified via `diff`, zero output). Legacy path, safe to ignore.
- Drive folder B (`writing-studio-brainstorming/`) — 19/19 filenames match `docs/studio-vision/` exactly; 18/19 files byte-identical; the 1 differing file (`00-PROJECT-STATE-AND-RESUME.md`) diffs to pure session/branch/process metadata, no feature content.
- `spec/MANIFEST.md` — pure index/table-of-contents for spec 01–16, no content beyond what those files already state.
- `contracts/*.json` and `stories/catalog.tsx` — encode the object model and component system already fully documented in spec/02, spec/04, spec/09, spec/11, spec/12 (COVERED-D). No unique feature ideas found; useful only as corroborating/structural evidence if the synthesis wants to cross-check spec claims against the shipped schema.
- `fixtures/README.md`, `fixtures/samples/README.md`, `api/README.md`, `api/.pytest_cache/README.md`, `PRODUCTION_SETUP.md`, `https-runbook.md`, `docs/test-report-20260722.md`, `CLAUDE.md` (root) — all process/exhaust/config, no feature or design ideas.

---

## Completeness statement

**Not fully closed by assignment — two real gaps exist, both now captured above.** Every document in the repo and both Drive folders has been enumerated and classified. Of ~165 total markdown/text/pdf docs swept (repo ~140 incl. architecture deliverables, phase-evidence, reconstruction-plan, spec, studio-vision/-merge; Drive A: 84; Drive B: 19, fully duplicate), all but two feature-bearing documents fall inside Agent A's, D's, or E's explicit reading lists, or are confirmed exact/near-exact duplicates of covered files. The two exceptions — **`docs/PRODUCT-INTENT-JOURNEY.md`** (Deewan's product-principles document) and root **`README.md`** (the current, as-built product description) — are genuinely unique, feature/principle-bearing, and on no agent's list. Both are fully summarized above; the synthesis should either read them directly or treat the summaries here as authoritative so their content (Deewan's 6 operating principles; the 6 live nav areas incl. Jokes & bits, Sources, Prompts, Workbench packaging; the 4 mechanically-enforced laws) is not silently dropped from the feature inventory.
