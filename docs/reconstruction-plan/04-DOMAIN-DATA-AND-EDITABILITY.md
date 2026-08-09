# 04 — Domain, Data, and Editability

**Deewan Reconstruction Plan · Deliverable 4 of 10**

This file answers three questions: what the objects of the system *are*, who owns and may change
each one (and through which door), and how the system corrects itself when anything — a file, a
parse, a model output, a human decision, a configuration — turns out to be wrong. It is anchored
on the repo's own CRUD law (`spec/04-core-object-model-and-crud.md`, UC-1..UC-8), which we adopt
unchanged as constitution; what this deliverable adds is (a) the objects the law never had
(jobs, credentials, provider configs, real backups), (b) the **two-document episode model**
the owner decreed first-class (O4 — §1.2), (c) an explicit boundary between show-profile data,
reusable packs, system policy, user config, and test-fixture data (which never enters the
product — O6), and (d) the migration path off the show-specific hardcoding catalogued in the
audit (brief V10, D-L).

Tags: **[V]** Verified fact (cited to code in this snapshot) · **[I]** Inference · **[P]** Proposal.

---

## 1. Domain model

The store schema already names 110 tables (`contracts/read-models.json`, `tables`) **[V]**. The
reconstruction does not invent a new ontology; it promotes a subset of those tables from
"fixture display data" to live, written-through objects, and adds four genuinely new ones.

### 1.1 Core objects

| Object | Backing table(s) | Today (this snapshot) | Target |
|---|---|---|---|
| Show profile | `show_profile` | 9-row DISPLAY table seeded by fixtures (`fixtures/bible_lexicon.py:459`) **[V]** | The driving manifest: name, language, id-prefix, authorities, delivery — read by code, edited via decision **[P]** (D-C.1) |
| User / person | `users` | Seed-only; login requires fixture seeding (`auth.py:55-58`) **[V]** | Created by first-run bootstrap or people-management decisions **[P]** (D-A, D-H) |
| Episode | `episodes` | Fixture-seeded, read-only | Created/edited/archived through spine editor decisions (M1) with lifecycle `in-development → scripted → aired/linked` (§1.2, O4); YouTube playlist seeding **[P]** (M3) |
| Document / version / segment | `documents`, `doc_versions`, `segments` | Real write path exists: intake files docs; `submit_artifact` writes `@vN+1` to overlay (`busclient/artifacts.py:85-106`) **[V]**, but zero UI call sites for `submitArtifact` (`app/src/lib/api.ts:219`) **[V]** | Document **role** `research \| script` becomes first-class and owner-correctable (§1.2, O4, M1); composer wires the existing path (M5); projector folds overlay into canon **[P]** (D-B, D-G) |
| Batch / upload | `batches`, `batch_files` | Real end-to-end vertical (upload→preflight→chunk→batch-create) **[V]** (brief V2) | Kept as-is; becomes the pattern other verticals copy |
| Pairing | `pairing_candidates` | Real: pairing-confirm / re-pair have effects (`busclient/actions.py:40-44`) **[V]** | Kept; re-pair blast radius per spec 04 §6 |
| Quarantine item | `quarantine` | Real: quarantine-resolve wired to intake **[V]** | Kept |
| Claim | `claims`, `claim_sources`, `claim_usages` | Real only for regex passes NLP-05/06 (`busclient/analysis.py`) **[V]**; `claim-correction` decision type exists with no effect **[V]** (§4.3) | Correction gains projector effect (M1); claims carry the drafted/aired evidence state (§1.2, GAP-4); NLP-01 model extraction lands in M6 **[P]** |
| Source / snapshot | `snapshots` | Fixture-seeded receipts | Snapshot-on-cite for real claims; re-capture creates new snapshot, old kept (spec 04 §3) **[P]** |
| Provenance record | `provenance`, `provenance_history` | 19,473 fixture values, each resolving a Why panel **[V]** (brief §1) | Same contract for real writes: every derived value carries provenance; history is append-only **[P]** |
| Run / pass | `runs`, `passes` | 4k fixture runs; only intake analysis creates real runs **[V]** | Every job execution mints a run; `rerun` becomes real via job runner **[P]** (D-D) |
| Decision | `decisions` | Real write path (`busclient/decisions.py`), 60+ types in `contracts/decision-types.json` **[V]** | Unchanged core; more types gain effects (§4) |
| Gate finding / verdict / override | `findings`, `gate_verdicts`, `overrides`, `hard_set` | Real: gate-override and warn-disposition apply effects (`busclient/actions.py:46-51`) **[V]** | Kept; gates run against real drafts in M5 |
| Comment / video | `comments`, `videos`, `video_stats` | Fixture corpus; comment-hide has a real effect (`busclient/actions.py:52-56`) **[V]**; harvester fetches but cannot persist (brief V6) **[V]** | `busclient/harvest.py` persists real harvests **[P]** (D-E) |
| Journal event | `journal` | Real append-only spine with post-commit flush (`busclient/store.py:168-171`) **[V]**; not canonical (no projector, brief V8) **[V]** | Becomes canonical: projector fold + rebuild-state **[P]** (D-B) |
| Cost entry | `costs_daily` | Fixture display ($1,983.51) **[V]** | Real ledger fed by `cost.recorded` events from provider calls **[P]** (D-C.5) |
| **Job [NEW]** | `jobs` (new table) | Does not exist — zero background-job machinery **[V]** (brief V8) | queued/running/succeeded/failed/cancelled + progress over SSE; the substrate for harvest, reindex, backup, generation **[P]** (D-D) |
| **Credential [NEW]** | `credentials` (new table) | Env vars only (`ANTHROPIC_API_KEY` etc.), no vault **[V]** (brief V4) | AES-GCM encrypted rows, key file 0600 outside the store; enter/mask/test/rotate/revoke **[P]** (D-C.2) |
| **Provider config [NEW]** | `providers` (repurposed) + `routing_lanes` | `providers` is fixture health theater served live by `/api/health` **[V]** (brief §1) | Real registry: Anthropic + OpenAI-compatible + Ollama; capability tiers fast/deep/embed **[P]** (D-C.3) |
| **Backup [NEW-real]** | `backups` (repurposed) | 30 fixture rows displayed as if real; no backup code exists **[V]** (brief V8) | Real `sqlite3 .backup` + journal + originals → tar with manifest; restore drill **[P]** (D-I) |

### 1.2 The two-document episode model (O4 — first-class) **[P, owner-decreed]**

Every **past** episode has exactly two documents: the **research** document and the **script**.
A **new** episode starts with research only — no script, no YouTube link — and that is a
*normal lifecycle state, not an error* (GAP-1). Document **role** is a first-class field with
exactly two values, `research | script`, replacing the script/source/transcript triad (GAP-2);
the transcript role is dead by owner decree — no transcription exists anywhere in this scope
(O5). The classifier *proposes* a role; the Pairing Bench confirms **role + episode** together
(with title-similarity suggestions against the episode spine — GAP-3); the role remains
owner-correctable forever after (re-classify decision, §4.3 row 2).

**Episode lifecycle** (state on the episode row, changed only through decisions):

- `in-development` — research only; the J2 starting state and the normal state for every
  not-yet-scripted episode.
- `scripted` — the script exists: written in the composer (M5) or imported through intake.
- `aired/linked` — the owner attaches the YouTube link after airing (from the M3 harvest or
  by URL). Unlink/relink stays free — owner control (O8).

**Script-as-aired evidence mapping (GAP-4).** The system never inspects the video — no ASR,
no transcription, no utterance model, ever (O5); the script is *assumed* to be what was said
on air. Statements and claims extracted from a script are therefore keyed to the episode's
video linkage: while the episode is unlinked they are **drafted** statements; the moment it
becomes `aired/linked` they count as **aired** statements. Nothing anywhere may imply the
system verified the video itself.

### 1.3 The identifier grammar (the domain's skeleton)

Every object above is addressable by a typed id, and every API response carries refs the UI
renders as clickable chips (`refs.py` docstring, spec 14 §3) **[V]**. The grammar as issued today
(`contracts/read-models.json` `conventions.ids`, mirrored in `fixtures/rng_ids.py`) **[V]**:

| Family | Pattern | Examples | Show-scoped prefix? |
|---|---|---|---|
| Episodes / docs / claims / quarantine / topics | `awk-e###`, `awk-e###-<role>`, `awk-doc-####-<role>`, `awk-clm-#####`, `awk-x####`, `awk-t####` | `awk-e001@v3` | **Yes — the `awk-` literal is the leak** (§5) |
| Knowledge objects | `ent-<slug>`, `reg-*`, `tev-*`, `snap-<hash8>`, `flr-*`, `mtf-*` | `ent-omdurman` | No |
| Machine objects | `job-<ulid>`, `evt-<ulid>`, `dec-<ulid>`, `fnd-*`, `ovr-*`, `batch-*` | `job-01H…` | No |
| Audience | `ytv-<id>`, `ytc-<id>`, `sig-*` | upstream YouTube ids | No |

Two rules carry forward unchanged **[P]**: ids are permanent (an id, once issued, resolves
forever — even for archived/superseded objects, which is why nothing is ever erased), and
versioned refs (`@vN`) address a specific immutable version while the bare id addresses "current".
The new `jobs` table joins the ULID family (`jb-<ulid>` or reuse of `job-` — note `job-` is
currently the *run* prefix **[V]**, so jobs take a distinct prefix to keep `parse_ref` unambiguous).

### 1.4 Objects deliberately dormant in MVP **[P]**

Planning candidates, bible assets/proposals, personas, miner items, performance cells, floor
items, canon entries, coverage nodes remain schema-present but fixture-only lanes leave the
build (D-K). Their tables stay (schema parity is cheap; the fixture generator still exercises
them **inside the test suite only** — O6), but no product surface renders them until real data
exists post-MVP.

---

## 2. What belongs where: profile / pack / system / user / test fixtures

The audit's sharpest structural finding is that these five layers are currently fused: the show's
identity lives partly in code, partly in contracts, partly in fixtures, and the fixture corpus is
the only possible state (brief V3, V10) **[V]**. The reconstruction separates them:

| Layer | Contents | Stored in | Examples in this snapshot |
|---|---|---|---|
| **Show profile** (one per show; the driving record) | Show name, slug, content language/dialect, **id-prefix**, people & signing authorities (lock/publish/two-key), channel & source list, delivery adapter, voice-gate question text | `show_profile` + `users` + `connections`, written via decisions | Today frozen in fixtures: `alsan-wal-kon`, "السن والكون", Mustafa/Monzir authorities (`fixtures/bible_lexicon.py:459-477`) **[V]**; GATE-VOX "Does it sound like Mustafa?" / "هل يشبه مصطفى؟" frozen in `contracts/vocabulary.json:582-583` **[V]** |
| **Reusable packs** (show-agnostic, versioned, importable) | Gate definitions (ranks, advisory flags — question *text* comes from profile), pass definitions/catalog, avoidance vocab *categories*, decision-type catalog, refs grammar template | `contracts/*` + `passes`, `hard_set` seeds | Pass catalog and decision-types are already show-clean **[V]**; gate question text is not (above) |
| **System policy** (per instance, not per show) | Spend caps and budget ceilings, schedules/timers, retention & backup cadence, bind address / CORS (one line, per O7 — not a priority) | New `settings` rows + env, edited via `config-change` decisions with real effect **[P]** | Spend cap exists in code (`models.py:87,134`) **[V]** but is env/const, not an edited object |
| **User config** | Appearance (theme, language preference), saved views, notification rules | `saved_views`, `notification_rules`, per-user prefs | Partially present as fixture data **[V]** |
| **Test fixtures (never in the product — O6)** | The entire fixture corpus: 100 episodes, 5k claims, 50k comments, 4k runs, fake providers/costs/backups/journal, Sudanese-content lexicon pools | `fixtures/` — **test-suite-only**; never loadable into, or reachable from, the running product **[P]** (O6, D-L) | Today indistinguishable from live state, and mandatory for login **[V]** (brief V3) |

**Boundary rules [P]:**

1. Nothing in `api/deewan_api/` or `app/src/` may contain a show name, person name, or id-prefix
   literal. The profile is data; code reads it. (Enforced by the profile-leak gate, §5.4.)
2. A pack never names a person. GATE-VOX's rank/advisory structure is pack; the sentence naming
   Mustafa is profile. On profile creation the wizard asks "whose voice defines this show?" and
   composes the question text — which stays owner-editable afterwards, like every profile fact
   (O8).
3. System policy is never per-show. Spend caps protect the wallet regardless of which show spends.
4. **No demo mode exists (O6).** The product contains only real data; the fixture generator is
   test-suite-only and has no product entry point. `/api/health` reads real state only.

**What the first-run wizard writes [P]** (the concrete shape of the profile as a driving record;
M0 + M1 — English chrome per O1):

| Wizard step | Fields written | Consumed by |
|---|---|---|
| Identity | show name (ar/en), slug, content language + dialect | Headers, exports, locale composition |
| Id prefix | derived from slug, freely editable before first ingest; afterwards a change is a high-ceremony migration that re-issues ids — a guardrail, not a lock (O8) | `refs.py` patterns, `classify.py` filename rules, intake forecast regex |
| People & authority | owner account; later: lock / publish / two-key signers | Decision ceremonies (`authority_map` semantics, already symbolic **[V]**) |
| Channel & sources | YouTube channel id, playlists (optional at bootstrap) | Harvester (D-E), episode spine seeding |
| Voice gate | "whose voice defines this show" → composes GATE-VOX question text (ar/en) | Gate Board rendering (replaces `vocabulary.json:582` literal) |

**Pack semantics [P]:** packs are versioned JSON documents (they already are —
`contracts/vocabulary.json`, `contracts/decision-types.json`, pass catalog **[V]**), imported at
bootstrap and upgradeable later via `config-change` decisions. A pack upgrade is itself a
versioned, blast-radius-previewed act: changing a gate's rank re-gates nothing retroactively
(verdicts are immutable) but applies to every subsequent run. No pack of synthetic data ships
in the product: the fixture corpus is test-suite material only (O6).

---

## 3. Ownership and editability matrix

Roles per spec 04 §8 (Viewer / Reviewer / Editor / Owner, plus named signing authorities from
the per-user authority map) **[V]**. Mechanisms: **W** = direct write-door verb with real effect,
**D** = decision ceremony (record + projector-applied effect), **V+1** = new version,
**J** = journal/correction event. Everything goes through the single write door
(`busclient`, brief V1) **[V]** — the matrix below never adds a second door.

**Owner posture (O8) [P] — the matrix is maximally owner-permissive.** Every profile fact,
prompt, policy, gate question, and vocabulary text is owner-editable with versioning; any
"human-only" or role restriction in the rows below is a *default for other roles*, never a lock
on the owner. Ceremonies (decisions, blast-radius previews, two-key) are confirmation
guardrails — they record and slow a change; they never refuse the owner. The only true
immutables are the evidence/audit records (§3's four immutables), which protect the owner's own
history rather than restrain them.

| Object | Create | Edit / Update | Supersede / Correct | Archive / Retire | Immutable parts |
|---|---|---|---|---|---|
| Show profile | Owner, first-run bootstrap **[P]** | Owner, profile-edit **D** (versioned) **[P]** | New profile version; history kept | n/a (a show is never deleted) | All prior versions |
| User / person | Owner, people **D** **[P]** | Owner: role/authority change **D** (logged per spec 04 §8) | — | Deactivate **D**; never delete (attribution must keep resolving) | Identity of past attributions |
| Episode | Editor/Owner: commission, backfill pairing, manual "New episode" (spec 04 §2) | Episode-meta **D**: title, number, date, schedule, source mapping **[P]** (D-H) | Merge-duplicates **D** | Park / Abandon (status, reversible); historical episodes never deletable (spec 04 §2) **[V]** | Status history |
| Document version | Upload (intake **W**), pass output, editor save **V+1** | Never in place — every edit is **V+1** with actor + machine diff (UC-3) **[V]** | Withdraw-version / rollback = pointer move, nothing destroyed (spec 04 §2) | Rollback with blast-radius preview | Every committed version, byte-identical originals |
| Batch / upload | Any Editor via intake **W** (real today) **[V]** | — | — | Batch record permanent | Batch receipts |
| Pairing | Auto cascade or Bench confirm **D** (real) **[V]** | Re-pair **D** (superseding registry entry, real) **[V]** | reversedBy chain: `pairing-confirm` ↔ `re-pair` (`contracts/decision-types.json`) **[V]** | Unpair (doc returns to queue, history kept) | Pairing history |
| Quarantine item | Machine (preflight) **[V]** | Resolve **D** (real) **[V]** | — | Reject-file = tombstone with reason | The tombstone |
| Claim | Passes only; humans *request* extraction (UC-1) **[V]** | Curation **D**: regrade, volatility, do-not-assert (Owner) | Claim-correction **D** → **must gain projector effect [P]** (§4.3) | Retract (protocol); never removed, status drives visibility (spec 04 §3) **[V]** | Evidence fields, extraction record |
| Snapshot | Cite-time capture or request **[P]** | Re-capture = new snapshot, old kept | — | None — "receipts are forever" (spec 04 §3) **[V]** | Everything |
| Provenance record | Machine, at write time | Never | Correction = new record; `provenance_history` chains | Never | Everything **[P as live rule; V as fixture contract]** |
| Run / pass def | Dispatch (job runner) **[P]** | Runs: never. Pass defs: pause / frequency **D** | Rerun = **new** run, prior kept (spec 04 §5) **[V]** | — | The run record: inputs, outputs, cost, timing |
| Decision | Any state-changing button (UC — "buttons are cards", spec 04 §7) **[V]** | Never | Superseding decision only (§4.7) | Never | The record incl. blast preview accepted |
| Gate finding / verdict | Gate passes | Never | New run re-gates | — | Findings, verdicts |
| Gate override | Named authority, ceremony **D** (real) **[V]** | Never | Reversal verb with its own ceremony; never toast-undone (spec 04 §7) **[V]** | — | The override + signature |
| Comment / video | Machine sync (harvest **[P]**) | Content never hand-edited (spec 04 §4) **[V]** | — | Hide from quotable surfaces — never from store (real today) **[V]** | Upstream content; deletions render struck-through |
| Journal event | Bus, post-commit | **Never** | Correction *events* appended; nothing rewritten | Never | Everything **[V]** |
| Job **[NEW]** | System or human verb (harvest-now, reindex, backup-now) **[P]** | Cancel (queued only; running jobs finish, spec 04 §5) | Retry = new job linked to old | Records kept | Terminal states, timings, error text |
| Credential **[NEW]** | Owner **W** (enter) **[P]** | Rotate = new encrypted value, old revoked | — | Revoke (value destroyed, *record* of existence kept) | Audit trail of use; plaintext never readable back |
| Provider config **[NEW]** | Owner **D** **[P]** | Config-change **D** with real projector effect | Versioned config records | Disable | Change history |
| Prompt / policy / gate question / vocab text **[NEW, P]** | Owner **D** (versioned like documents — O8) | Owner edit **D** = new version; consumers read current; every run records the version it used | Rollback = pointer move; history kept | Deprecate | Version history only — the text itself is never locked against the owner (O8) |
| Cost entry | Machine (`cost.recorded`) **[P]** | Never | Adjustment entries, never edits | Never | Every entry |
| Backup **[NEW-real]** | Job (scheduled or backup-now) **[P]** | Never | New backup | Pruned by retention *policy*, logged | Manifest + checksums |

**The four immutables** (journal events, provenance records, decision records, run records) share
one rule: corrections happen only by supersession — a new record pointing at the old one — never
by mutation or deletion. This is already the fixture-side contract and the spec's law
(UC-4, spec 04 §7 "decisions are themselves append-only") **[V]**; the reconstruction extends it
unchanged to all real writes **[P]**.

---

## 4. Versioning, correction, supersession, deletion, undo, conflict

### 4.1 The inherited law (adopted verbatim) **[V]**

- **Delete never erases.** Archive / Supersede / Quarantine / Retract only (UC-4).
- **Edit = new version** `@vN+1` with `actor: human:<user>` + machine diff (UC-3); autosave to a
  draft-of-version buffer, explicit commit (spec 04 §2).
- **Every write attributes** who/when/why through the bus (UC-5); blast radius previewed before
  destructive-of-downstream acts (UC-6); bulk = one decision covering N items (UC-7).
- **Conflict = merge, not loss** (UC-8). Implemented today: `submit_artifact` rejects a save whose
  `base_version` has moved with a bilingual 409 carrying `conflict_ref`
  (`busclient/artifacts.py:23-45,105-106`) **[V]**. The composer (D-G) gives this a UI: conflict
  view shows both versions, human picks/merges, resaves against the new base **[P]**.
- **Undo** = superseding decision where the domain allows; inline toast-undo for 10s on low-stakes
  acts; lock/publish/override/two-key never toast-undone — they have ceremonial reversal verbs
  (spec 04 §7) **[V]**. `decision-types.json` already declares `reversedBy` chains
  (`script-lock`→`script-unlock`, `pairing-confirm`→`re-pair`, `episode-hold`→`episode-resume`) **[V]**.

### 4.2 What changes **[P]**

Two things. First, the **projector** (D-B) makes the law mechanical: an effect is whatever the
fold applies from a decision's declared payload, so "decision-record-only" verbs stop being
possible by construction — a decision type either declares a fold effect or is explicitly
marked record-only in the catalog. Second, the **job runner** (D-D) makes "rerun/retry" honest:
today `rerun` signs a record and changes nothing (`busclient/actions.py:26-36` — "nothing is
dispatched beyond recording the human decision") **[V]**; after M2 it enqueues a real job.

### 4.3 The correction traces (every "something is wrong" path)

Each row is a complete trace: what's wrong → the door → what gets written → what stays.

| # | What went wrong | Correction path | Mechanism & status |
|---|---|---|---|
| 1 | Typo in an uploaded file | Open in reader/composer → edit → save = doc `@vN+1`, actor + diff; original bytes untouched and downloadable | **V+1**. Server path real (`busclient/artifacts.py`) **[V]**; UI wiring is D-G **[P]** |
| 2 | Doc wrongly parsed / classified — including the wrong **role** (research vs script, O4) | Re-classify **D** on the doc or the bench → role/episode corrected → projector marks derived segments/claims stale → re-run pipeline as a **job**; new run supersedes derivations | **D + job [P]**. Classify cascade exists (`ingest/classify.py`) **[V]**; re-run needs M2's job runner; role correction lands with M1's two-document model |
| 3 | Wrong episode title / number / date / source mapping | Episode-meta edit **D** (field, from→to, reason); projector applies; refs re-resolve | **D [P]** (D-H, M1). No episode edit path exists today **[V]** |
| 4 | Duplicate episode | Spine editor: merge/archive **D** — loser parked with pointer to winner; pairings re-point with blast preview | **D [P]** (M1) |
| 5 | Missing episode | Spine editor: create (manual, M1; or YouTube playlist seed, M3); backfill pairing picks it up | **D [P]** (M1/M3, D-E) |
| 6 | Incorrect extracted claim | `claim-correction` **D** — type exists in catalog **[V]** but has *no effect* in this build (only intake/gate/comment verbs apply effects, `busclient/actions.py:83-90`) **[V]** → **must gain a projector effect**: corrected text supersedes, chain visible, usages flagged for re-check | **D, effect required [P]** (M1) |
| 7 | Poor AI result (bad draft, bad extraction run) | Reject **D** + retry = **new run/job**; old run immutable with its cost and inputs; approve/edit/reject/retry loop on generated artifacts, spend-capped | **D + job [P]** (D-G, M5/M6). Run immutability already the law (spec 04 §5) **[V]** |
| 8 | Mistaken human decision | Superseding decision; `reversedBy` where declared, generic `conflict-resolution`/reversal ceremony elsewhere; original record stands with a "superseded-by" chip | **D [V law / P effect]**. Most types currently declare `reversedBy: null` **[V]** — the corrections work (M1/M8) extends the catalog where domains allow **[P]** |
| 9 | Outdated show-profile fact (name, authority, channel) | Profile-edit **D** → new profile version; consumers (gates, refs, exports) read current version; history tab | **D [P]** (D-C.1). Today the profile is display-only fixture data **[V]** — and everything in it is owner-editable (O8) |
| 10 | Bad provider / model / prompt / rubric / policy setting | `config-change` **D** — exists today as record-only (`busclient/actions.py:35`, brief V4) **[V]** → gains real projector effect; prompt/rubric/policy records versioned like documents so a bad prompt is rolled back by pointer, and every run records which prompt-version it used | **D, effect required [P]** (M2/M8) |

### 4.4 The "delete" vocabulary, per object **[V]** (spec 04, adopted verbatim)

The word "delete" never appears in the product except for unreferenced user-authored note drafts
— and even those tombstone (UC-4). What renders instead:

| Verb | Applies to | What it actually does | Reversible? |
|---|---|---|---|
| Archive / Park / Abandon | Episodes, saved views | Status change, hidden from default views | Yes (status) |
| Supersede | Claims, decisions, pairings, profile facts | New record, chain visible | By further supersession |
| Withdraw / Rollback | Document versions | Pointer move; every version kept | Yes (pointer) |
| Quarantine | Intake files | Park with reason; resolve or reject | Resolve re-enters pipeline |
| Reject file | Quarantine items | Tombstone with reason; original downloadable | No (tombstone stands) |
| Retract | Claims | Correction-protocol status; visibility change | Protocol-governed |
| Retire / Deprecate | Registry entries, entities | State change / redirect to canonical | Yes (state) |
| Hide | Comments | Off quotable surfaces, never out of store (real today **[V]**) | Yes (`unhide`, `busclient/actions.py:87-94` **[V]**) |
| Revoke | Credentials **[NEW, P]** | Value destroyed; existence + usage audit kept | No (rotate to replace) |

### 4.5 Autosave and the draft buffer **[V law / P wiring]**

Spec 04 §2: autosave every 90s to a *draft-of-version* buffer; only explicit "Save as v(N+1)"
commits **[V]**. The composer inherits this: the buffer is per-user, per-base-version, never
enters `doc_versions`, and survives navigation. A crash loses at most 90 seconds; a conflict
(4.1) is detected at commit, not at autosave — so two people can draft simultaneously and the
merge happens once, at the second commit, with both texts intact **[P]**.

### 4.6 Blast radius **[V law / P implementation]**

Rows 2, 4, 8 and any config change with cascade class `confirm` show the UC-6 dialog before
commit: what changes, downstream artifacts grouped by `stays valid / marked stale / rerun
advised / invalidated`, cost estimate, reversal note — and the accepted preview is stored inside
the decision record (spec 04 §6) **[V]**. In the reconstruction the "downstream affected" list is
computed from provenance edges, which is precisely why provenance stays schema-shaped and
receipts stay universal (brief §3, F-β-compatible constraint).

---

## 5. Migration off the show: de-hardcoding Alsan wal Kon (D-L)

### 5.1 The inventory of leaks **[V]**

| Leak | Location | Migration |
|---|---|---|
| `awk-` id prefix in ref grammar | `api/deewan_api/refs.py:25-31` (patterns `awk-e\d+`, `awk-doc-…`, `awk-clm-…`, `awk-x…`, `awk-t…`) | Patterns compiled at startup from `show_profile.id_prefix`; default derived from show slug at bootstrap **[P]** |
| `awk-e042`-style filename detection | `api/deewan_api/ingest/classify.py:276` (`_FILENAME_PATTERNS`, first pattern hardcodes `awk-e`) | Same parameterization; the "our own ID pasted back into a filename" rule keys off the profile prefix **[P]** |
| Frontend episode-in-name forecast | `app/src/lib/intake.ts:353` (`EPISODE_IN_NAME` regex hardcodes `awk-e`) | Prefix delivered to the SPA in the bootstrap/config payload; regex built client-side **[P]** |
| Fixture ID generator | `fixtures/rng_ids.py` (docstring + grammar: `awk-e###` etc.) | Stays inside the test suite only (O6); the test-fixture profile declares `awk-` as *its* prefix — correct, because the tests model that show **[P]** |
| GATE-VOX question text | `contracts/vocabulary.json:582-583` ("Does it sound like Mustafa?" / "هل يشبه مصطفى؟"), shipped into the generated locale **[V]** | Question text moves to the profile — owner-editable like every profile fact (O8); vocabulary keeps the gate's structure (id, rank, advisory) with a template slot **[P]** |
| Show identity & people | `fixtures/bible_lexicon.py:459-477` (`SHOW_PROFILE` rows: alsan-wal-kon, السن والكون, Mustafa, Monzir) | Stays — but only inside the test suite (O6), seeding *test* instances through the same bootstrap path a real show uses **[P]** |
| Sudanese content pools / lexicons | `fixtures/lexicon.py`, `fixtures/library_lexicon.py`, `fixtures/bible_lexicon.py` | Stay under `fixtures/`, test-suite-only, clearly marked as test-corpus material (O6) **[P]** |
| Real production documents | `fixtures/samples/san3/` — 28 real .docx files, Sudan-war-related, genuinely sensitive **[V]**; used by `test_real_archive.py` (skips when absent) **[V]**; the owner confirms these are **season 1** files — the folder name `san3` misled an earlier season-3 inference (O3, a standing specimen of why owner correction outranks AI inference) | Moved out of the repo, or kept local-only with an explicit consent note; never ships in any distribution. Per the owner (decision #4 answered), they become the first real corpus, imported through real intake in M1 **[P]** |
| Spec prose naming Mustafa/Monzir/the show | `spec/*` **[V]** | Accepted: specs are historical documents of this build, not runtime inputs. Marked, not rewritten **[P]** |

Note the asymmetry the audit found (brief V10): the API is otherwise show-clean — no names or
people in `api/deewan_api` code; authority is symbolic per-user data (`authority_map.py`) **[V]**.
The prefix regexes and the one vocabulary string are the whole API/app-side leak surface.

### 5.2 Sequencing **[P]**

1. **M0**: the bootstrap wizard writes the first real `show_profile` (with id-prefix) through
   the write door. The fixture generator retreats to the test suite — no product path loads it
   (O6).
2. **M1**: `refs.py` / `classify.py` / `intake.ts` read the prefix from the profile (and
   filename matching shifts to title similarity — GAP-3); `contracts/read-models.json`
   `conventions.ids` documents the grammar as templated.
3. Same slice: GATE-VOX text sourced from the profile (owner-editable, O8); fixture lexicons
   stay test-suite-only; the season-1 sample corpus (`san3` folder — O3) is imported through
   real intake in M1.
4. Changing the prefix after first ingest is a **high-ceremony migration** (it re-issues ids);
   the wizard says so at creation time — a guardrail, never a lock on the owner (O8). A future
   multi-show world gives each show its own prefix — dormant by design for MVP (matching
   `profile.multi_show` in the current fixture) **[P]**.

### 5.3 Compatibility **[P]**

The test suite keeps resolving: its fixture profile declares `awk-`, so every generated id,
ref chip, and permalink in tests continues to parse. No dual-grammar period is needed — the grammar was
always "prefix + kind + number"; only the prefix constant moves from code to data. The
`fnd-`/`fid-` double-spelling precedent in `refs.py:44-49` **[V]** shows the cost of grammar
drift; parameterization removes the class of bug rather than adding a case of it.

### 5.4 The profile-leak test **[P]** (D-L)

A new invariant gate, extending `tools/check-invariants.mjs`, run in CI beside the existing
one-write-door / logical-CSS / strings / contrast gates (brief §1):

- **Assertion:** no occurrence of the show name (`alsan`, `السن والكون`, `El-Sinn`), people names
  (`Mustafa`, `مصطفى`, `Monzir`, `منذر`), or the literal id-prefix `awk-` anywhere in
  `api/deewan_api/**` or `app/src/**` (source, not generated locale output from a test-fixture
  profile).
- **Allowlist:** `fixtures/` (test-suite-only — O6), `spec/`, `docs/`, test files explicitly
  marked as fixture-corpus tests.
- **Mechanism:** grep-class scan with a small allowlist file checked into `tools/`; failure names
  file:line and the leaking literal, in the house style of the existing gates.
- **Definition of done for D-L:** the gate passes on the product build, *and* a second profile
  (different name, prefix, language) can be bootstrapped on a fresh install and complete the
  intake vertical without any `awk-` id appearing anywhere.

---

## 6. Data-layer acceptance criteria for this deliverable's scope

| # | Criterion | Verifiable by |
|---|---|---|
| 1 | Fresh install: bootstrap creates owner + profile through the write door; login works with zero fixture data | Clean-install rehearsal (M9; reverses brief §1's failed experiment) |
| 2 | Every table rendered in the product contains only data written through the bus — no synthetic rows can exist; the fixture generator is reachable only from tests | No-fixture integrity gate (O6, M9) |
| 3 | All ten correction traces in §4.3 executable end-to-end, each leaving a supersession chain, never a mutation | M1–M8 slice tests; journal diff before/after |
| 4 | The four immutables reject UPDATE/DELETE at the store layer, not just by convention | Store-layer guard + test (extends `test_one_write_door.py` pattern) |
| 5 | 409 conflict path has a merge UI; no silent overwrite reachable | Composer e2e (UC-8, M5) |
| 6 | Profile-leak gate green; second-profile bootstrap green | §5.4 |
| 7 | Jobs/credentials/providers/backups exist as real written objects with the editability rules of §3 | M2/M8 slice tests |
| 8 | Two-document model live: a research-only episode is creatable and browsable as a normal state; document role is owner-correctable; episode states flip `in-development → scripted → aired/linked` and claim evidence states flip drafted→aired on video linkage | M1/M3/M5 slice tests + research-only acceptance row (doc 10) |

---

*End of 04 — Domain, Data, and Editability.*
