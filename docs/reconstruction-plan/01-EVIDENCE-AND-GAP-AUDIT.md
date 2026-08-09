# 01 — Evidence and Gap Audit

Status: complete · Audit run: 2026-07-25 · Author: reconstruction audit (Claude Code)
Classification vocabulary used throughout: **Verified** (supported by code read, test run, or
runtime observation made during this audit), **Inference** (strongly suggested, not directly
demonstrated), **Proposal** (future design decision — mostly lives in docs 02–10).

---

## 1. Snapshot identity and method

**Verified:**
- The audited copy is `/Users/monzirbashir/Downloads/deewan-local` — a **file export, not a git
  clone**: there is no `.git` directory; every file is dated 2026-07-24. Branch/commit cannot be
  read locally. `CONTINUE_NEXT.md:3` states the source checkout was branch `master` from commit
  `de2acf5` of github.com/Al-mubarmij/deewan.
- Layout: `app/` (React 19 + Vite + TS + TanStack Router SPA), `api/` (FastAPI + SQLite),
  `fixtures/` (deterministic corpus generator, stdlib-only), `contracts/` (5 JSON contracts),
  `spec/01–16`, `architecture/` (2026-07-19 pack), `tools/` (invariant gates), `stories/`,
  `docs/`, `Caddyfile`.
- Method: three parallel static audits (backend/data, frontend/UX, specs/contracts/fixtures) plus
  a runtime track executed in this session: full dependency install, fixture generation, the
  verification suite, both servers booted, browser inspection in Arabic and English, direct API
  probing, and a fresh-install (empty-store) experiment.

### 1.1 What was executed in this audit run (Verified)

| Check | Result |
|---|---|
| `npm run generate` (tokens/vocab/locales/fonts) | ✓ (fonts required `tools/fetch-fonts.sh` first) |
| `lint:logical` / `lint:strings` / `lint:invariants` / `lint:contrast` | all ✓ (102 contrast pairings) |
| `tsc -p tsconfig.app.json --noEmit` | 0 errors |
| Vitest | **295 passed / 295**, 41 files |
| API pytest | **546 passed, 1 skipped** |
| `fixtures/verify.py` | all checks pass (determinism sha; 19,473 provenance values each resolving a Why panel; 110-table schema parity) |
| Playwright (targeted: `wp0-shell` + `wp1-observability`, desktop-ar) | **19 passed, 4 failed** — the 4 failures are cost tiles/definitions, consistent with known defect P2-10 (fixture `NOW=2026-07-20` has aged out of its own 24h/cost windows) |
| App boot + browser tour | Arabic RTL and English LTR both render correctly across Today, Episodes, Workspace, Intake, Library, Search/Ask, Ops, Settings, Connections |
| Fresh-install experiment (empty store, port 8788) | API serves honest degraded payloads on every read; **login is impossible** — see §4.1 |

Environment friction findings (Verified, portability):
- `package-lock.json` was generated on Linux; on macOS-arm64 three native optional deps had to be
  installed by hand (`@rollup/rollup-darwin-arm64`, `lightningcss-darwin-arm64`,
  `@tailwindcss/oxide-darwin-arm64`) before Vitest/Vite would run.
- `npm run verify`'s typecheck step (`npm --workspace app exec tsc -p …`) fails under npm 10 —
  the `-p` flag is not forwarded; CI (older toolchain) presumably passes. The suite is green when
  steps are run individually.
- Full 3-project Playwright + visual baselines were **not** run here: the visual baselines were
  rasterized on Linux; macOS font rendering would produce false diffs. **Inference:** the suite
  passes on its home platform; **Verified:** 19/23 targeted assertions pass here, with the 4
  failures explained by P2-10, not by platform.

---

## 2. API surface inventory

**Verified** (from `api/deewan_api/routers/*.py`, cross-checked against the live server's
`openapi.json` — 119 path templates, 121 operations, 112 GET / 9 POST):

### 2.1 Write surface (the one write door)

| Endpoint | Mechanism | Real? |
|---|---|---|
| `POST /api/decisions` | `routers/decisions.py:55` → `busclient.decisions.submit_decision` | **Real** — persists decision + journal event |
| `POST /api/actions/{verb}` | `routers/actions.py:38` → `busclient.actions.submit_action` | **Real record, effect varies** — see §2.2 |
| `POST /api/artifacts` | `routers/artifacts.py:20` → `submit_artifact` | **Real server-side, orphaned client-side** — zero UI callers (§3.2) |
| `POST /api/uploads` + `/preflight`, `/{id}/chunk`, `/{id}/discard` | `routers/uploads.py:33-105` | **Real staging** (explicitly not the write door — no journal event until `batch-create`) |
| `POST /api/auth/login`, `/logout` | session cookie only | Real (stub credential check — §6) |

Write-door integrity (all Verified, all covered by tests run green in this audit):
- Single writer: `busclient/` only; catalog opened read-only with `PRAGMA query_only`
  (`db.py:24-28`); static + behavioral enforcement in `api/tests/test_one_write_door.py:96,118`.
- Transactionality: `BEGIN IMMEDIATE` (`busclient/store.py:168`); idempotency check-then-act runs
  inside that lock (`busclient/idempotency.py:13-27`); journal lines are staged on the connection
  and flushed **only post-commit**, discarded on rollback (`store.py:137-177`,
  `journal.py:98-106`; both directions tested in `test_p0_data_integrity.py:112-141`).

### 2.2 The action verbs: real effect vs. decision-record-only

**Verified** from `busclient/actions.py:26-54` (verb map) and `_apply_effect` (`:65-219`):

| Verb | Effect on subsequent reads |
|---|---|
| `comment-hide` / unhide | **Real** — overlay `comment_hidden`, merged by `read_models/audience.py:250-264` |
| `pairing-confirm`, `source-lost`, `batch-create`, `re-pair`, `quarantine-resolve` | **Real** — `busclient/intake.py` effects |
| `gate-override`, `warn-disposition` | **Real** — `busclient/gates.py:267,333` |
| `config-change` | **Record only** — no branch in `_apply_effect`; settings read models are catalog-only |
| `residency-change` | **Record only** |
| `merge-entities` | **Record only** — `read_models/entities.py` never merges overlay |
| `pause-scope` | **Record only** |
| `rerun`, `unlock`, `hold`, `resume` | **Record only** — docstring: no job dispatcher exists (`actions.py:21-25`) |

The record-only verbs sign an audited decision and change **nothing**. The docstrings are honest
about this; the UI is not — a user who "reruns" a pass sees a signed decision and no rerun.

### 2.3 Read models

**Verified:** 112 GET routes over ~110 declared tables (`contracts/read-models.json`). Twelve read
models merge the write overlay (decisions, docs, claims, provenance, runs, audience, episodes,
diff, intake, today, misc, workspace); all others are **pure fixture-catalog reads** (entities,
library, settings, bible, planning, snapshots, blast_radius, …). There is **no projector**: the
journal is not canonical; overlay merge is re-implemented per endpoint ("a real projector folds
this back later" — `busclient/artifacts.py:7`, `read_models/journal.py:7`).

---

## 3. UI inventory and UI→API→persistence trace

### 3.1 Route inventory

**Verified:** 87 registered routes in one file (`app/src/routes/router.tsx` — 84 literal paths +
root + 3 config-factory routes), all **eagerly imported** (zero
`React.lazy`/dynamic imports in `app/src`), both locale bundles shipped eagerly
(`lib/i18n.ts:19-28,85-88`). The `vite.config.ts:43` comment promising "initial JS ≤ 350KB gz;
charts and the editor lazy-load" is unenforced (no budget gate in `tools/ci.sh`; no editor exists).

### 3.2 Write call sites

**Verified:** exactly **13** `action.run()` sites behind one hook (`lib/useAction.ts`) and one
chokepoint (`lib/api.ts:162-177`):
ceremony runner (`useCeremonyRunner.tsx:75`, dispatching 16 verbs + all decision types), Gate Board
override + warn-disposition (`GateBoardPage.tsx:89,109`), Pairing Bench ×6 (`PairingPage.tsx`),
Upload `batch-create` (`UploadPage.tsx:172`), Quarantine ×3 (`QuarantinePage.tsx`).

**`submitArtifact` has zero call sites** (`api.ts:219` defines it; grep finds no caller). The
writing room cannot write. The Gate Board's "fix it" affordance links to `/episodes/$ep/draft`,
which renders a **read-only version-history list** (`WorkspacePage.tsx:351-404`) — a control whose
implied verb has no implementation.

### 3.3 Full-journey traces (Verified)

| Journey | Trace | Verdict |
|---|---|---|
| Upload→file | hash in browser → `POST /uploads/preflight` → chunked `POST /uploads/:id/chunk` → `batch-create` action → classify (server) → Pairing Bench → `pairing-confirm` → overlay + journal | **Real end-to-end** (also covered by `e2e/journey-live.spec.ts`) |
| Intake analysis | `busclient/intake.py:609-617,814-851` → `analysis.analyze_document` → deterministic passes NLP-05/06 → real `claims` + `provenance` + `runs` rows; Why panel resolves to the actual run (`test_analysis_intake.py:32-83`) | **Real** (two regex passes only) |
| Decision ceremonies | queue → ceremony dialog → `POST /decisions` → overlay + journal; two-key state machine (`busclient/decisions.py:150`) | **Real** |
| Comment hide | action → overlay → merged read | **Real** |
| Search / Ask | `GET /api/search` (SQL `LIKE`, `read_models/misc.py:205-274`) / `GET /api/ask` (LIKE over claims + citations, `read_models/ask.py:29-73`) | **Real retrieval, not semantic** |
| Draft/compose | — | **Does not exist** (§3.2) |
| Harvest | `engine/harvester.py:50-122` real YouTube Data API calls, dormant without key; docstring names persistence module `busclient.harvest` which **does not exist**; `harvest_channel` has **zero callers** | **Cannot persist; unreachable** |
| Settings change | all settings routes GET-only (`routers/settings.py:1-18`; pinned by `test_settings_config.py`) | **No write path** |
| Backup/export/rebuild | no endpoints, no code; `backups` table is fixture display data | **Does not exist** |
| Jobs | no scheduler/queue/worker anywhere (grep verified); only ambient motion is a **fixture-mode synthetic SSE heartbeat** labeled `evt-fixture-*` (`notify/sse.py:38-52`) | **Does not exist** |

### 3.4 Real / partial / fixture / inert / dead classification (summary)

- **Real (working, keep):** intake vertical (upload→pair→quarantine→file), decisions + ceremonies +
  two-key, gate override/disposition, comment-hide, Reader, Why-panel/provenance resolution,
  search/ask (as exact retrieval), SSE stream, auth session plumbing (stub credential), problem+json
  + degraded-state framework, PWA offline shell (writes never cached, `sw.js:139`).
- **Fixture-display (renders synthetic state as if live):** Today attention rows, `/api/health`
  system banner, Ops overview (runs "24 working", costs "$1,983.51", backups "done"), Connections
  (fake OAuth + masked keys "····0325"), Providers, Audience/videos/comments, Planning, all Bible
  assets, Library registries/timeline/snapshots/floor, performance data. No demo/live indicator
  exists anywhere (grep verified).
- **Inert controls (visible, do nothing real):** the 8 record-only verbs (§2.2) as surfaced through
  the decision queue; SetupPage's 7-step checklist (static links, no state — `SetupPage.tsx:8-12`);
  Config/Routing/Show settings pages (display-only "forms"); Connections (by design, honest about it).
- **Dead/orphaned:** `submitArtifact` write door (server tested, client orphaned); Gate Board
  "fix it" destination; `claim.changed` event (declared in `contracts/event-map.json`, never
  emitted — grep verified); `busclient.harvest` (referenced, nonexistent).
- **Honest placeholders:** 13 inline `NotBuiltYet` blocks (PeoplePage:126, RegistryEntryPage:181,
  TimelineEventPage:207, ClaimPage:253, SnapshotsPage:89, SnapshotPage:209, CommentsPage:174,
  EntityPage:353, HealthPage:138, OpsOverviewPage:122+126, RunPage:202, BackupsPage:67).

---

## 4. The fixture problem (the central finding)

### 4.1 Fixture data is not just masquerading — it is the only possible state

**Verified at runtime** (fresh-install experiment, empty store, port 8788):

```
GET /api/auth/status → {"store_present": false, "seeded": false, "user_count": 0}
POST /api/auth/login → 503 problem+json "This deployment has no accounts yet — its data was
                       never seeded… The owner seeds the archive to create the first account."
GET /api/episodes    → 200 {"items": [], "degraded": true, …honest bilingual reason…}
```

Every read degrades honestly (`degraded.py`, `db.py:31-43` — good pattern), but **the only way to
create an account is to run the fixture generator**, i.e. to fabricate 100 episodes, 5,000 claims,
50,000 comments, 4,000 runs, fake providers, fake OAuth connections, fake costs, and a 23,261-event
synthetic journal. There is no first-run provisioning path. A "clean install demonstration without
fixture data pretending to be live" (MVP requirement 16) is **impossible today**.

### 4.2 Fabricated operational truth

**Verified at runtime:** with the corpus present, `/api/health` serves the fixture `providers`
table — every page in both languages carries the banner "fable/api — degraded since 13:40 …
Drafting work is queued; gates won't open without their checks. It will retry automatically."
None of that is true: there is no provider named fable/api, no queue, no gates waiting, no retry.
The Ops page shows a month-to-date spend of **$US 1,983.51**, "24 running / 0 failed", and
"backup: done" — all synthetic. Meanwhile the **real** health endpoint (`/api/engine/status`,
`routers/engine.py:27`) honestly reports `not-configured`. Two health surfaces exist; the fake one
is the one on every page.

### 4.3 The demo world decays

**Verified:** the corpus bakes `NOW = 2026-07-20` (`fixtures/README.md`); five days later the
dashboard 24h tiles and cost windows read empty while runs show "in flight" (test-report P2-10,
reproduced here as 4 targeted e2e failures). A demo that silently rots is worse than a labeled demo.

---

## 5. Engine, memory, and generation reality

**Verified:**
- `ModelProvider` protocol + `AnthropicProvider` (raw HTTPS) + `NullProvider` (dormant default)
  (`engine/models.py:174-252`). No other provider. Consequence copy hardcodes "Add
  ANTHROPIC_API_KEY" (observed at runtime from `/api/engine/status`).
- Spend cap real and tested: default $10, checked **before network**, `ModelBudgetExceeded`
  degrades passes (`models.py:87,134-142,256-257`; `test_p0_data_integrity.py:149-235`).
- Passes: **NLP-05 (dates) and NLP-06 (statistics) are real regex extractors** wired into intake
  (`engine/passes.py:64-137`). **NLP-01 raises "prompt is not implemented yet" even with a key**
  (`passes.py:141-173`). The "104 passes" of the architecture pack exist only as fixture metadata
  (`fixtures/passes_data.py`; confirmed by `docs/DEVIATIONS.md:43` D-DATA1).
- **No embeddings/vector/semantic code anywhere** in `api/` (grep verified; `misc.py:205` docstring
  says so explicitly).

---

## 6. Auth and trust boundary (current)

**Verified:** stub auth — any active username in the seeded `users` table logs in, no credential
(`auth/credential_provider.py:44-60`; observed at runtime: `POST /api/auth/login
{"username":"monzir"}` → 200 with full owner authorities). Session = HMAC cookie
(`session.py:38-64`) with an insecure default secret warned at startup (`main.py:85-90`, D-SEC1).
**Reads are entirely unauthenticated** (D-010); only writes check user + authority. The login page
says "sign in with passkey" (`سجّل الدخول بمفتاح المرور`) — **the copy overstates the mechanism**.
Authority is symbolic and data-driven (`auth/authority_map.py` — "never a person's name in code").

**Observed once, not root-caused (Inference):** UI login POST returned 200 but the page did not
navigate; direct navigation to `/today` succeeded with the session. Worth a look during M0.

---

## 7. Hardcoding and profile-leak audit

**Verified:**

| Location | What leaks | Severity |
|---|---|---|
| `api/deewan_api/refs.py:25-31` | `awk-` id prefix baked into the ref grammar regexes | Engine-level |
| `api/deewan_api/ingest/classify.py:276` | `awk-` in classifier | Engine-level |
| `app/src/lib/intake.ts:353` | `awk-e0*` filename→episode regex | UI-level |
| `contracts/vocabulary.json:582` | GATE-VOX: "Does it sound like **Mustafa**?" — presenter name frozen into contract vocabulary and shipped in generated locales (`vocab.en.json:716`) | Contract-level |
| `fixtures/rng_ids.py:45-54` | `awk-` prefixes for ep/claim/doc/quarantine ids | Fixture |
| `fixtures/lexicon.py:15,29-135` | show name + entire Sudanese content pools entangled with generator logic | Fixture |
| `fixtures/bible_lexicon.py:459-461` | `SHOW_PROFILE` (alsan-wal-kon, السن والكون, Mustafa/Monzir authorities, Trello) — a **display** table, not a driving manifest | Fixture |
| `fixtures/build_reference.py:15-25` | seeded users monzir/mustafa/editor1 | Fixture |
| `fixtures/samples/san3/` | **~28 real production .docx files** (Sudan-war-related titles; **season 1** per the owner — the folder name suggested "season 3", a wrong inference this audit initially made) used by `test_real_archive.py` (skips when absent) | **Sensitive real content in-repo** |
| `spec/01,02,04,06,08` + `architecture/*` | Mustafa/Monzir/Alsan-wal-Kon and the authority mapping written into the specs themselves | Doc-level |
| `docs/PRODUCTION_SETUP.md:78-83`, `Caddyfile`, `tools/deploy.sh` | real channel `UCPXKFARrr9KIazKFsIdZrbg` (AlarabyTube), Mac-mini address `monzir@100.91.137.50`, tailnet name | Ops-level (env-overridable) |

Clean by design (Verified): `api/deewan_api/` contains **no** show name, people, or channel ids;
the show name reaches the UI only via `GET /api/settings/show/profile` (`ShowPage.tsx:4-6,36-39`);
authorities are per-user data. The **API layer honors profile-in-data; the fixture layer, one
contract string, and the id-prefix do not.** There is no automated profile-leak gate today.

---

## 8. Prior-plan adjudication

Both prior documents (`DEEWANEXECUTABLEPLAN.md`, `DEEWANADJACENTTERRITORY.md`) were read in full
and checked claim-by-claim.

### 8.1 Confirmed (Verified in this snapshot)

All eight "Wave 0 shipped" claims are present: catch-all problem+json handler (`main.py:139-160`);
SSE survives language toggle (`useEventStream.tsx:29-34`); comment-hide real; CORS/secret
hardening (`main.py:64-68,85-90`); deterministic passes wired into intake with real cited claims;
idempotency race fix (`BEGIN IMMEDIATE`); journal ghost-event fix (post-commit flush); model spend
cap (F9). The baseline description (§2 of the executable plan) is broadly accurate: CQRS spine,
provenance-as-contract, honest dormancy, "~90% observe / 10% do", engine-without-callers,
no-projector, no-semantic-memory, shell-only provisioning, F18 fixture health, F6/F7 effectless
verbs, eager routes/locales — **all confirmed**.

### 8.2 Corrected or refuted

- "`show_profile` manifest = profile-in-data, the multi-show seam" — **overstated.** The profile
  is a 9-row display table; nothing reads it to *drive* behavior, and the id-prefix + GATE-VOX +
  lexicons leak around it (§7).
- "Provider registry: ~40 lines each" — **optimistic**; ignores vault, UI, connection testing,
  failure states, and tests. (Effort judgment, Inference.)
- The plan omits the **account/login half of first-run bootstrap**: its Wave 2 does include "a
  first-run wizard that actually configures" (credentials/channels/episode spine), but never
  confronts the fact that a fresh install cannot create an account or log in at all (§4.1). This
  audit makes that the first slice.
- The plan omits a **job runner** as a named deliverable, yet harvest/embedding/backup/rebuild are
  all long-running; W2/W3/W5 silently assume one.
- "F13: 50k-comment in-memory scan" — **contextualized**: `table_cache.py` memoises whole-table
  decodes keyed on store identity (`:51-102`); acceptable at fixture scale, a real-data risk later.
- CONTINUE_NEXT's "fourteen workspace tabs render NotBuiltYet" is **stale**: the current
  `WorkspacePage.tsx:31-42` has 10 real read tabs, zero placeholders.
- Spec-15 defines WP0–WP8, while the build proceeded on a WP0–WP12 numbering (`CONTINUE_NEXT.md:8`,
  `tools/add-wp*-strings.mjs`) — the two prior plans inherit that ambiguity.

### 8.3 Adjacent-territory file

Treated as optional territory; none of F-α…F-μ enters the committed plan (see 08). Two near-free
compatibility constraints are retained: keep the provenance receipt shape versioned/exportable, and
keep the journal replayable.

---

## 9. Doc-vs-reality contradictions (Verified)

1. `docs/phase-evidence/` **does not exist**, yet README:88-91 defines "done" by it and
   `spec/16:51` requires it. By the repo's own rule, **no phase is done.**
2. `docs/ADRs` don't exist; README:31, spec/16:30, and `tools/ci.sh:28,37` cite them.
3. `architecture/ACTIVE_STATE.md` describes a different task (generating the 2026-07-19
   architecture pack), not the web build's state — misleading as an "active state" doc.
4. Event-map drift: `claim.changed` declared-never-emitted; `analysis.completed`,
   `comment.hidden`, `comment.unhidden` emitted-never-declared (fall to the defensive
   empty-payload path, `busclient/journal.py:49-55`).
5. README's "sign in as monzir (Owner)" and "passkey" login copy vs. stub auth (D-004) and
   unauthenticated reads (D-010).
6. The 350KB bundle budget is a comment, not a gate (§3.1).
7. Fixture spelling drift: fixtures say «السن والكون» / "El-Sinn wel-Kawn"; specs say
   «السان والكون» / "Alsan wal Kon".
8. Test-report P2-10/11/12 remain open; the HTTPS deploy to the Mac mini never happened
   (`https-runbook.md` "Not yet run on the Mini"; `CONTINUE_NEXT.md` Phase 5 blocked on SSH).

---

## 10. What is genuinely excellent (and must not be lost)

**Verified:** the write-door discipline with transactional journal staging; provenance-as-contract
(every computed fixture value resolves a Why panel — 19,473 checked by `fixtures/verify.py`);
bilingual problem+json with recovery hints on every error path; honest degraded payloads instead of
500s; the four mechanical CI gates (logical-CSS, strings-in-tables + ar/en parity, one-write-door,
WCAG contrast); Arabic-first RTL as a build target with e2e projects in both locales; upload
resumability + stall watchdog + retry; PWA that never caches writes; deterministic fixtures as a
*testing* instrument; 841 tests green on this snapshot.

These are the foundations the reconstruction keeps. Everything else is negotiable.

---

## 11. Post-audit owner corrections (recorded 2026-07-25)

The owner corrected several of this audit's readings; the corrections are binding on all plan
documents (details in 11-SECOND-ORDER-OPPORTUNITIES-AND-GAPS.md):
- The `san3/` files are **season 1**, not season 3 (§7 above corrected).
- The real document model is **two documents per past episode — research + script**; a new episode
  begins with research only (no script, no YouTube link). The current classifier's
  script/source/transcript triad and the fixture world's utterance/transcript model do not match
  this; the audit's inventory stands, but the *interpretation* of what intake must support is
  revised (see 04, 07 Rev 2).
- **No transcription is ever in scope**: the script is assumed to be what was said on air. The
  transcript-flavored tables/surfaces in the fixture world are artifacts of a rejected direction.
- **No fixtures may exist in the product** — the generator survives only inside the test suite.
- Analytics (playlist harvest, stats, comments, performance) is **core purpose**, not an optional
  lane.

## 12. Owner direction correction (recorded 2026-08-09)

The language posture changes from Arabic-first to **English-first, bilingual-capable**: the UI
chrome is built and finished in English only for the current build; a full Arabic UI is deferred,
optional future work, not a required target. This makes O1's "MVP relaxation" (§ language posture,
`02-PRODUCT-MODEL-AND-PRINCIPLES.md`) the permanent direction rather than a temporary one reversed
post-MVP. The Arabic-RTL infrastructure named as "genuinely excellent" in §10 above is unaffected —
it stays in the codebase as dormant, working capability — and Arabic content authoring/rendering
remains fully supported. Full record: `docs/DEVIATIONS.md`.
