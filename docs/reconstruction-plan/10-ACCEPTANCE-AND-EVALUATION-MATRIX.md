# 10 — Acceptance and Evaluation Matrix

Everything in this file is **Proposal** unless marked otherwise. It defines what "done"
means for the MVP (slices M0–M9, file 07) and how each claim of done-ness is proven.
The repo's own history is the argument for strictness: README:88-91 declares "a phase is
not done until its evidence file exists" and points at `docs/phase-evidence/` — a
directory that **does not exist** in this snapshot (Verified fact; see §9). This matrix
re-establishes that rule with teeth.

Conventions:

- **PROOF** = a command, script, or scripted browser action any operator can run, plus
  the observable that must appear. A proof that requires reading source code is not a proof.
- All commands run from the repo root. `curl` proofs assume the API on `127.0.0.1:8787`.
- e2e proofs run under the existing Playwright projects (`desktop-ar`, `desktop-en`,
  `phone-ar` — `app/playwright.config.ts:41-54`) unless stated.
- "Both locales" means the ar-SD and en-GB builds. During the MVP it applies to
  **existing** bilingual surfaces only: new surfaces ship English chrome and are tested
  as shipped, with Arabic **content** rendering verified everywhere (O1; §2).

---

## 1. End-to-end MVP acceptance — the two journeys (J1 + J2)

The top-level acceptance is the owner's two named journeys (O11, documented in 03),
executed on a **real, initially-empty instance**: a fresh clone with an empty store — the
exact configuration that today cannot even log in (Verified: `/api/auth/status` →
`{store_present:false, seeded:false}`, login → 503 "the owner seeds the archive";
`auth.py:55-58`). **No fixture corpus appears anywhere in these journeys** (O6): the data
is the owner's real season-1 files and the real show playlist. Each row must pass, in
order, in one sitting, without editing code or the database by hand.

A scripted version lives as a new Playwright suite `app/e2e/journey-mvp.spec.ts`, run
against a live empty-store API. The fixture generator survives only inside the automated
test suite as a harness — it is never reachable from the running product (O6), and no
acceptance row may depend on it.

### 1.1 J1 — "I have past data"

| # | Acceptance criterion | Slice | PROOF (command / scripted action) | Expected observable |
|---|---|---|---|---|
| J1-1 | Bootstrap a real instance | M0 | `DEEWAN_STORE=$(mktemp -d)/store bash api/run.sh`; in a second shell `cd app && npm run dev`; browse `http://127.0.0.1:5173` | First-run wizard renders (not a 503, not a fixture login); the wizard creates the owner account + show profile via `POST /api/bootstrap` (valid only when the store is empty, through the write door); a second bootstrap attempt returns 409 |
| J1-2 | Import real research + script files | M1 | Drag a folder of real season-1 `.docx` files (research + scripts) into Intake | The existing preflight→chunk→batch-create path runs (Verified real, V2); each file gets a proposed **role** (research or script) and an **episode suggestion by title similarity** — suggestions only, never an auto-pair |
| J1-3 | Correct roles and pairings on the bench | M1 | On the Pairing Bench: accept correct suggestions; fix one deliberately wrong role; pair one unmatched file by hand | Role + episode are confirmed together; every correction lands as a journaled decision; the unmatched file waits in the unmatched lane **without error styling** until the owner pairs it |
| J1-4 | Create and fix episodes | M1 | Create a missing episode by hand; edit a title; archive a duplicate; restore it | Every step is a decision record with a real effect; the archived episode leaves lists but stays reachable and restorable; the journal shows the full trail |
| J1-5 | Connect the show playlist | M2/M3 | Settings: paste the YouTube Data API key; click "test connection"; configure the show's playlist id | Key stored encrypted in the vault, rendered masked (`····` + last 4); test does a real call with pass/fail detail; the playlist source row persists with a "never harvested" state (playlist, not channel — the show is a program on the shared AlarabyTube channel) |
| J1-6 | Harvest | M3 | Click "Harvest now"; watch the job | Job row queued→running with real SSE progress (no `evt-fixture-*`); videos, stats, and comments persist with a HarvestBatch receipt; nothing spins forever — failure is a named state with a retry affordance |
| J1-7 | Episodes linked to videos | M3 | Review the auto-suggested episode↔video links; confirm; deliberately mis-link one and fix it | Suggestions by title/order against the spine; the owner confirms (same bench idiom); linked episodes become `aired/linked`; unlink/relink freely — owner control (O8) |
| J1-8 | Browse stats and comments | M3 | Open the Audience pages for a linked episode | Real view counts, likes, and comments render; every number traces to a HarvestBatch receipt; videos never harvested show nothing rather than invented numbers |
| J1-9 | Normalized exact search | M1 | Search «انسان» | Documents containing «إنسان» are found (hamza/alef/taa-marbuta/tashkeel normalization in the exact-search lane) — proven against the real corpus, not generated text |
| J1-10 | Semantic ask with citations | M4 | After the reindex job completes: Ask a paraphrase question sharing no keywords with the source, e.g. «هل تحدثنا عن سد النهضة؟» | The answer carries citations that open to real passages in the Reader; delete the index → Ask says the index is missing and still answers via exact search |

### 1.2 J2 — "I received research, I want to write a new script"

| # | Acceptance criterion | Slice | PROOF (command / scripted action) | Expected observable |
|---|---|---|---|---|
| J2-1 | Create a research-only episode | M5 | "New episode" → attach/upload a research document only | Episode exists as `in-development` with one document, no script, no video — **no error or warning styling anywhere**: research-only is a normal lifecycle state (O4, GAP-1) |
| J2-2 | Write the script in the composer | M5 | Open the Draft tab; write; save as v(N+1); open the same draft in a second tab, edit, and save from both | `submitArtifact` fires from the UI (today it has zero UI callers — V7, `api.ts:219`); versions accumulate with history + diff; the stale tab's save returns 409 `version-conflict` with the review-then-save flow — nothing silently lost |
| J2-3 | AI grounded draft with receipts | M6 | With a provider key configured (keys arrive from the owner — O9): "draft from research" | Draft appears born-cited: run id + retrieved sources per assertion; **two-scope retrieval** — this episode's research and the wider archive are cited **separately** in the receipts (GAP-8) |
| J2-4 | Inspect evidence behind assertions | M6 | Click any generated assertion's evidence chip | Panel lists the exact research/archive passages that grounded it, each opening to its document — the same Why-panel contract the repo already enforces (V1) |
| J2-5 | Edit / reject / retry / approve | M6 | Perform each verb on the generated draft | Each verb is a real decision with a real effect; rejected runs stay immutable; retry = a new run; a generation under an exhausted spend cap refuses **before** any network call (machinery Verified, `models.py:134-142`) |
| J2-6 | Run gates against the real draft | M5/M6 | Open the Gate Board for the drafted episode; run gates | Gates evaluate the REAL draft (deterministic gates from M5, model-backed checks from M6); a failed gate names its evidence; gate question text is owner-editable profile data, never frozen vocabulary (O8) |
| J2-7 | Export file + receipts | M5 | "Export" on the approved draft; export again | A script file (md/docx) + a receipts sidecar (run ids, sources, decisions, shas) land on disk; re-export is byte-identical for the same version |
| J2-8 | Attach the YouTube link after airing | M5/M3 | Attach the video (from M3's harvest or by URL) | Episode becomes `aired/linked`; by the script-as-aired law its statements are thereafter treated as said on air (GAP-4) — no transcription is involved anywhere, ever (O5) |

### 1.3 Targeted rows beyond the journeys

| Row | Slice | PROOF | Expected observable |
|---|---|---|---|
| Research-only episode is a normal state | M1/M5 | Create a research-only episode; inspect every surface that lists or summarizes it | **No error or warning styling anywhere** — `in-development` renders as a normal stage chip; nothing nags about a missing script or video (O4) |
| Arabic-normalized search | M1 | Store a real document containing «إنسان»; search «انسان» and a tashkeel-carrying variant | The document is found in the exact-search lane both times (normalization: hamza/alef forms, taa-marbuta, tashkeel stripping) |
| Playlist-scoped harvest idempotence | M3 | Harvest the configured playlist twice in a row | The second run creates zero new video/comment rows (idempotent on YouTube ids); both runs leave HarvestBatch receipts; scope is the playlist only — never the whole shared channel (`docs/PRODUCTION_SETUP.md:78-83`) |
| Two-scope retrieval receipts | M6 | Generate a draft; open its receipts | Episode-research citations and archive citations appear as **separate scopes** in the receipt (GAP-8), each resolving to its own passages |
| Claim↔comment join resolves to real comments | M7 | Open "what did the audience say when we said X" for a claim on a linked episode | The join resolves to actual harvested comment rows (ids present in the store), never to summaries without receipts |

**Pass rule:** all J1 + J2 rows and the §1.3 targeted rows, one sitting, recorded (§9).
A row that passes only with a hand-edited database, an env-var side door, or any synthetic
seed is a fail — the fixture path was the disease (V3), not a test harness.

---

## 2. Language QA — Arabic content always; English chrome for new surfaces

The owner's language ruling (O1) reshapes this section: **new MVP surfaces ship English
chrome**; **existing Arabic stays exactly as it is**; **content — documents, claims,
scripts — is always Arabic and must always render correctly**. Chrome parity for the new
keys returns as a committed post-MVP lane (08 P6). What remains non-negotiable during the
MVP is therefore (a) not breaking the existing Arabic surfaces, and (b) rendering Arabic
content correctly everywhere — including inside new English-chrome surfaces.

| Check | Gate / method | Automated? | Notes |
|---|---|---|---|
| Logical CSS only (no `left/right/margin-left…`) | `node tools/lint-logical-css.mjs app/src` (ci.sh:39) | Yes | Unchanged. New surfaces still use logical properties — they render Arabic content and must stay direction-safe |
| Strings from tables; banned terms | `node tools/lint-strings.mjs` (ci.sh:41), **modified in M0**: ar/en key parity stays enforced for existing keys but is relaxed for NEW keys (English-only allowed during the MVP — O1) | Yes | The relaxation is scoped and reversible: 08 P6 removes it |
| **Existing-Arabic regression** | NEW gate: snapshot the pre-reconstruction ar bundles; CI asserts every pre-existing ar key still resolves to its exact original string (additions allowed; modifications or deletions fail) | Yes | The enforcement of "existing Arabic stays exactly as it is" (O1) |
| Arabic content rendering (RTL/bidi) | e2e: real Arabic documents/claims/scripts render RTL in the Reader, composer, search results, and Ask citations; Latin/opaque tokens (ids, paths, URLs, shas) inside Arabic content render LTR-isolated, per the `wp0-bidi.spec.ts` pattern | Yes | Applies to every surface that displays content — including new English-chrome surfaces (the composer shows Arabic scripts under English chrome) |
| Full-matrix render | Existing pages keep their three-project coverage (`desktop-ar`, `desktop-en`, `phone-ar` — config:41-54); new MVP surfaces run `desktop-en` plus the Arabic-content checks above | Yes | The three-project matrix extends to new surfaces at 08 P6 |
| Latin-leak scan on existing Arabic pages | NEW e2e helper (below) | Yes (partial) | MVP scope: the existing Arabic surfaces — proving the reconstruction did not leak English into them. Whole-nav scope returns at 08 P6 |
| Human read-through | Manual, recorded in slice evidence | No | Arabic content spot-reads on real documents; English copy review for new chrome |

### The class of bug the gates cannot see (Verified fact)

CONTINUE_NEXT.md documents two escapes that passed every string gate:

1. **Fallback literals.** `risk_grade` was looked up in the wrong vocabulary family
   (`severity`), the lookup always missed, and the `defaultValue` fell through — the
   Arabic build rendered a Latin `low` in «درجة الخطورة low», including on every row of
   the Episodes table (`EpisodesPage.tsx:174`). "The string gate cannot see it, because
   the literal is a *fallback value*, not a literal in the source"
   (CONTINUE_NEXT.md:182-191).
2. **Library-supplied strings.** The bare Latin "Not Found" (P1-5) came from router
   default components — code in `node_modules`, outside `lint-strings.mjs`'s scan of
   `app/src` — until a routed `NotFoundPage` replaced it (CONTINUE_NEXT.md:161-170,317).

**Countermeasure (NEW):** a rendered-output check, not a source check — an e2e helper
that walks the visible text of each covered Arabic page and fails on any Latin word run
not inside an explicitly LTR-isolated token (ids, code, paths, brand names on an
allowlist). It reads what the user reads, so it catches both classes above. During the
MVP it runs in `desktop-ar` and `phone-ar` over the **existing** Arabic surfaces each
slice, and once across the existing-Arabic nav in M9. It is a heuristic, not a proof —
the human read-through row stays.

---

## 3. Accessibility

The pattern is established: axe-clean per phase with `wcag2a/wcag2aa/wcag21a/wcag21aa/
wcag22aa` tags, failing on any violation, with readable failure output
(`app/e2e/wp0-a11y.spec.ts`, `wp8-a11y.spec.ts`). New surfaces inherit it, tested as
shipped (English chrome for new surfaces per O1; existing pages keep both-locale coverage).

| Check | Applies to | PROOF |
|---|---|---|
| axe-clean, full tag set | Every new surface: first-run wizard (M0), pairing bench + episode CRUD (M1), vault/provider forms + jobs panel (M2), harvest + audience surfaces (M3), Ask/retrieval surfaces (M4), composer + export (M5), evidence chips + generation ceremonies (M6), insight surfaces (M7), backup/restore ops (M8) | New a11y blocks in the slice's spec, per the `wp0-a11y.spec.ts` template; zero violations |
| Keyboard operability | Composer (write, save, generate, accept/reject per assertion, supersede), first-run wizard (multi-step), pairing bench (confirm/re-pair), jobs panel (retry/cancel), vault (reveal/rotate) | Scripted keyboard-only e2e: complete the surface's core task with `Tab`/`Shift+Tab`/`Enter`/`Escape` only, no pointer events; focus visibly tracks |
| 44px minimum touch targets | All new interactive elements | e2e bounding-box assertion on new controls (≥44×44 CSS px), plus the existing visual baselines for regressions |
| Focus management in ceremonies | Decision/gate ceremony dialogs, 409-supersede conflict dialog, destructive confirms (archive, revoke, restore) | e2e: opening moves focus into the dialog, `Escape` closes and returns focus to the invoker, focus is trapped while open; axe run **with the dialog open** |
| Live-region announcements | Job progress, harvest failures, degraded banners | e2e: progress/failure updates land in an `aria-live` region; screen-reader spot-check recorded in M9 evidence |
| Contrast | All new tokens/components | `node tools/check-contrast.mjs` (ci.sh:38) stays green (currently 102 pairings; count grows) |

M9 additionally runs the axe matrix across the **entire** post-reconstruction nav in one
pass — existing pages in both locales, new surfaces as shipped.

---

## 4. Data integrity

| Invariant | Status | PROOF |
|---|---|---|
| One write door — only busclient writes; no write-shaped SQL outside it; read connection physically read-only | **Exists (Verified)** | `api/tests/test_one_write_door.py` (`test_no_write_shaped_sql_outside_busclient`, `test_read_connection_is_physically_read_only`, …) + `tools/check-invariants.mjs` invariant 1 (client chokepoint). Every new writer (bootstrap, pairing corrections, vault, jobs, harvest, projector effects, backup) must keep these green — they are the first tests each slice runs, not the last |
| Idempotency under race — same nonce, concurrent writes, executes once; replay returns stored response; rollback leaves no journal line; commit flushes it | **Exists (Verified)** | `api/tests/test_p0_data_integrity.py` (`test_concurrent_same_nonce_writes_execute_once`, `test_same_nonce_replays_the_stored_response`, `test_rolled_back_write_leaves_no_journal_line`, `test_committed_write_flushes_its_journal_line`); mechanism at `store.py:168-171`, `journal.py:98-106`. New verbs (bootstrap, retry, cancel, harvest-now, backup) each gain a same-shaped race test |
| **Journal-rebuild equivalence** | **NEW (M1)** — the projector rides inside the past-archive slice (07 M1) | `api/tests/test_projector_equivalence.py`: seed a store, perform a scripted set of real writes, snapshot every read-model table; wipe the overlay/read models; run the projector replay (`/api/ops/rebuild-state`, D-B); re-snapshot. The two snapshots are **byte-equal** (canonical row ordering, then sha256 per table). Also: event-map drift gate — every emitted event type is declared and vice versa, killing the `claim.changed`/`analysis.completed` drift of V11 |
| **Backup/restore equivalence** | **NEW (M1 minimal / M8 full)** | M1's exit includes the one-command tar (store + journal + uploads) with a restore check. M8's scripted drill: `deewan backup` → restore into a fresh directory → for every table, `COUNT(*)` matches and the canonical-dump sha256 matches the source; journal line count matches; uploaded originals' shas match the manifest. Runs in CI on a small store; runs for real in the §7 rehearsal |
| **No-fixture integrity** | **NEW (M0)** — replaces the earlier two-sided demo/live gate; the demo side is gone (O6) | One-sided gate: after the §1 journeys, assert **zero rows carry the fixture generator's provenance marker** (every generator row is tagged at generation; the test greps the store, not the code); `/api/health` derives from real state only (today it serves the fixture `providers` table — Verified, brief §1); the generator is importable and runnable **only from the test suite** — a CI check asserts no import path from `api/deewan_api` or `app/src` into `fixtures/`, and the product never emits `evt-fixture-*` events |
| Fixture determinism + provenance reach (test suite only) | **Exists (Verified)** | `python3 fixtures/verify.py` (ci.sh:53) — the generator survives solely as a test-suite instrument (O6); this gate keeps it deterministic there. The 19,473-provenance-values→Why-panel property remains a harness property; no product surface ever renders generator output |

> Note (demoted per O7): the first draft specified a local-only default bind
> (`127.0.0.1`) as a bootstrap-slice gate. The owner has ruled security out of MVP scope;
> the bind stays as configured (`api/run.sh:18` defaults to `0.0.0.0`, Verified), and
> anyone preferring a local-only listener sets `HOST=127.0.0.1` — a one-line env change,
> not a gate.

---

## 5. Profile-leak tests (D-L)

The API is currently clean of show names and people (Verified, V10) — the gate exists to
**keep** it that way while the profile becomes editable, and to force the known leaks out.

| Check | PROOF |
|---|---|
| No show/people/id-prefix literals in shipped code | Extend `tools/check-invariants.mjs` with a new invariant: scan `api/deewan_api` and `app/src` for a banned-literal list — show name (Arabic and Latin renderings), presenter/owner names (Mustafa/مصطفى, Monzir/منذر), and the `awk-` id prefix. Runs in ci.sh with the other invariants. Known current violations it must flush: `refs.py:25-31`, `ingest/classify.py:276`, `app/src/lib/intake.ts:353` (Verified) |
| Vocabulary contains no presenter names | Same invariant scans `contracts/vocabulary.json` and the generated locale bundles. Known current violation: GATE-VOX "Does it sound like Mustafa?" / «هل يشبه مصطفى؟» (`vocabulary.json:582`). The question text **moves to the show profile pack** (owner-editable, O8); vocabulary keeps only the station's structural identity. Gate goes green only after the move |
| Fixture lexicons are test-suite-only | There is no demo pack (O6). Show-flavored generator content is legal only inside `fixtures/` as a test instrument; the gate fails if `fixtures/` is imported by `api/deewan_api` or `app/src` — the same import-boundary check as §4's no-fixture gate |
| Runtime leak check | e2e on an instance bootstrapped with a **different** show name (e.g. "QA Show"): grep every rendered page's text for the old show/people literals — zero hits. Catches template strings assembled at runtime that a source grep misses |
| `fixtures/samples/san3` handling | Per D-L: moved out of the repo, or retained local-only with an explicit consent note (real **season-1** production files, Sudan-war-related — sensitive; the folder name's "3" misled an earlier inference, O3). PROOF: repo tree contains no `san3` payload, `test_real_archive.py` still skips cleanly when absent (its current behavior, Verified) |

Specs (`spec/01–16`) legitimately name the show — they are the historical record; the
gate scans shipped code and contracts, not `spec/` or `docs/`.

---

## 6. Provider contract tests

Every provider adapter (Anthropic chat, OpenAI-compatible chat, embedding providers,
Ollama, YouTube Data API) ships with a recorded-fixture contract suite. **No live network
calls in CI, ever** — the pattern already exists in `test_engine_models.py` /
`test_p0_data_integrity.py::test_complete_refuses_over_cap_without_network` (monkeypatched
transport, Verified) and extends to each adapter.

| Failure class | Injected via recorded fixture | Declared degraded outcome (must be observed) |
|---|---|---|
| Auth failure (401/403) | Recorded response | Problem+json with recovery hint ("check the key in Connections"); provider marked degraded in `/api/engine/status`; **zero retries** (retrying a bad key is a storm) |
| Timeout | Fixture transport that never answers within budget | Single bounded retry at most, then degraded outcome; job (if in a job) → `failed` with reason `timeout`; total wall-clock bounded and asserted |
| Malformed JSON / wrong shape | Recorded garbage body | Adapter returns the typed degraded payload (`degraded.py` pattern), never raises into the route; raw body logged, never rendered |
| Refusal (model declines) | Recorded refusal completion | Surfaced as an explicit "declined" outcome on the run — distinct from error; user sees the refusal, can retry/edit; not silently retried |
| Cap exceeded | Spend ledger preloaded at cap | Refusal **before** any network call (existing test proves the pattern); problem+json names the cap and current spend |
| Rate limit (429) | Recorded 429 + retry-after | Backoff honors retry-after, bounded attempts (≤2), then degraded; asserted call-count proves no storm |

Cross-cutting assertions in every suite: (a) the fixture transport counts calls, and each
test asserts the exact expected count — the anti-retry-storm proof; (b) every failure
path lands a run/cost record where applicable, so Ops shows the failure;
(c) the same suite runs against the dormant/no-key state and produces the honest
"not configured" outcome, preserving the existing dormant-capable discipline (V5/V6; O9 —
keys arrive from the owner later, nothing blocks before that).

Live-call smoke tests exist but are **manual-only** (`pytest -m live`, excluded by
default and absent from ci.sh) — used once per slice with real keys, results recorded in
slice evidence.

---

## 7. Clean-install and migration rehearsal (M9)

A scripted rehearsal, executed by a human following a checked-in script
(`tools/rehearsal.md` + helper scripts), recorded per §9. This is the drill that catches
what unit gates cannot: lockfile portability (the Verified macOS finding — three native
modules hand-installed, `npm run verify` typecheck broken under npm 10), missing docs,
and silent fixture dependence.

| Step | Action | Pass condition |
|---|---|---|
| R1 | Fresh clone on the dev MacBook, no caches | Clone completes; no stray large payloads (san3 gone, §5) |
| R2 | Install: `npm install` + api venv + `ln -s ../app/node_modules stories/node_modules` per docs | Documented steps succeed verbatim on macOS/arm64 — no hand-installed native modules, no undocumented symlinks (CONTINUE_NEXT.md:286-289 documents the current trap) |
| R3 | Gates: `tools/ci.sh --fast` | All green on the fresh clone |
| R4 | Bootstrap: start API+app against an empty store | First-run wizard completes → journey row J1-1 |
| R5 | Smoke journey | J1-2 … J1-10 and J2-1 … J2-8 pass (scripted suite + human pass) |
| R6 | Backup on machine 1 | `deewan backup` produces archive + manifest; §4 equivalence check passes locally |
| R7 | Restore on machine 2 (Mac mini M4) | Archive transferred; `deewan restore`; instance boots; §4 counts+shas verified against machine 1 |
| R8 | Verify on machine 2 | Read-only re-check of J1-7 … J1-10 + Ops honesty (M8 surfaces); Arabic-content rendering spot pass |
| R9 | No-fixture purity | The §4 no-fixture gate passes on the restored instance: zero generator-marked rows, no `evt-fixture-*` events, generator unreachable from the product |

The rehearsal is run **twice**: once mid-project (after M3, catching drift early) and
once as the M9 exit. Every deviation from the script is either fixed or becomes a
documented step — an undocumented workaround is a rehearsal failure.

---

## 8. Slice exit index — which rows each slice must demonstrate

The per-slice checklist §9 evidence files are written against. "J1-n"/"J2-n" = journey
rows (§1.1/§1.2); every slice also keeps ci.sh fully green and the §4
write-door/idempotency rows passing.

| Slice | Journey rows demonstrated | New gates that must exist and pass at exit | §2/§3 scope |
|---|---|---|---|
| M0 Real start | J1-1 | No-fixture integrity gate (§4); relaxed-parity strings gate + existing-Arabic regression gate (§2) | Wizard |
| M1 Past archive in | J1-2, J1-3, J1-4, J1-9; §1.3 research-only + normalized-search rows | Journal-rebuild equivalence + event-map drift gate (§4); minimal-backup check (§4) | Pairing bench, episode CRUD, Reader |
| M2 Keys + jobs | J1-5 (key + test-connection half) | Provider contract suites for chat+embed adapters (§6); vault mask/rotate e2e; race tests for retry/cancel verbs (§4); no-storm call-count asserts (§6) | Connections forms, jobs panel |
| M3 YouTube spine + analytics | J1-5 (playlist half), J1-6, J1-7, J1-8; §1.3 harvest-idempotence row | YouTube adapter contract suite (§6); harvest-failure surfaces e2e | Harvest progress/failure, audience pages |
| M4 Ask + memory | J1-10 | Reindex-as-job proof; paraphrase-beats-LIKE e2e | Search/Ask surfaces |
| M5 New episode + composer | J2-1, J2-2, J2-6 (deterministic half), J2-7, J2-8 | 409-conflict e2e; byte-identical re-export check | Composer, versions, export |
| M6 AI assist | J2-3, J2-4, J2-5, J2-6 (model-backed half); §1.3 two-scope receipts row | Cap/refusal/timeout suites for the generation path (§6); born-cited assertion checks | Evidence chips, generation ceremonies |
| M7 Analytics depth | §1.3 claim↔comment join row | Join-resolves-to-real-rows test; receipts on every mined insight | Insight surfaces |
| M8 Operations | R6–R8 of §7 (backup/restore/migration) | Backup/restore equivalence, full (§4); real-health e2e | Ops, backup/restore |
| M9 Acceptance | All J1 + J2 rows + §1.3, one sitting | Full-nav axe matrix (§3); existing-Arabic Latin-leak scan (§2); rehearsal ×2 (§7) | Everything |

---

## 9. Proof-before-done

**Verified fact:** README:88-91 states "A phase is not done until its evidence file
exists" and points to `docs/phase-evidence/` — which does not exist in this snapshot,
and neither do the ADRs `tools/ci.sh:28,37` cites (V11). By the repo's own standing rule,
**no phase is currently done.** The rule was right; the practice lapsed. It is
re-established as a hard gate:

| Rule | Enforcement |
|---|---|
| Every slice M0–M9 exits only with `docs/phase-evidence/M{N}-{slug}.md` committed | NEW check in `tools/check-invariants.mjs`: the slice named as in-progress by the plan must have its evidence file before its exit PR merges; ci.sh already runs the invariants (ci.sh:42) |
| Evidence file contents | (a) the slice's §1 journey rows (and §1.3 targeted rows) demonstrated, with the commands run and their actual output pasted; (b) test-run tail: pytest/vitest/e2e summary lines with counts; (c) screenshots of each new surface as shipped (English chrome — O1), plus Arabic-content screenshots wherever the surface renders documents/claims/scripts; (d) the §2–§6 matrix rows applicable to the slice, each marked pass with its proof artifact; (e) known deviations, filed in `docs/DEVIATIONS.md` with an id |
| Evidence is reproducible | Each claim names the exact command; a reviewer re-runs at least one journey row and one gate from the file before sign-off |
| Visual baselines | Regenerated on the canonical runner when new pages land; cross-OS false-fails (Linux baselines vs macOS rasterization — Verified §1 finding) are handled by pinning baseline generation to one OS, documented in the evidence file |
| M9 exit = MVP done | The full §1 J1+J2 tables and §1.3 targeted rows, the §7 rehearsal record (both runs), and the complete §2–§6 matrices, all green, all recorded in `docs/phase-evidence/M9-acceptance.md` |

The principle, stated once: **a green checkmark is a claim; the evidence file is the
receipt.** This codebase already treats provenance as a contract for its data (V1 — every
generated value reaches a Why panel, a property the test suite retains). The
reconstruction extends the same courtesy to itself: no slice ships without its own Why
panel.
