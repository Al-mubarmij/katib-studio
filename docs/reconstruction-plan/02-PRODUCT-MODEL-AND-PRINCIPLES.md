# 02 — Product Model and Principles

Part of the Deewan reconstruction plan. Consistent with `00-EXECUTIVE-BRIEF.md` and grounded in
`01-EVIDENCE-AND-GAP-AUDIT.md`. Statements are tagged **Verified fact** (checked in this snapshot,
cited `file:line`), **Inference** (reasoned from evidence), or **Proposal** (reconstruction decision).

---

## 1. What Deewan is

**Proposal (restating intent, grounded in spec/01; language posture updated 2026-08-09 — see
`docs/DEVIATIONS.md`).** Deewan is a locally-hosted, English-first, bilingual-capable "writing
room" for one serialized, truth-sensitive show. It holds the show's
archive, remembers what the show has said with receipts, helps draft the next episode under human
authority, watches how the audience received what aired — analytics is core, "kind of the point
of the system" (owner correction O2) — and runs its own operation honestly. It is a tool for a
small named crew, not a public platform.

**Verified fact.** The current snapshot delivers the *shape* of this product over a synthetic
corpus: ~112 GET routes vs 9 POST; the only real end-to-end vertical is intake
(upload→preflight→chunk→batch-create→pairing→quarantine→file) plus decisions/gates ceremonies and
comment-hide (master audit V2). Everything else displays fixture data. The reconstruction turns the
museum into the workshop without discarding its craft floor (V1).

---

## 2. Users and roles

**Verified fact.** The spec defines a role-based model — the product model must be role-based, not
person-based: **Owner · Editor · Reviewer · Viewer**, with per-user *signing authorities* layered
on top from the authority map (`spec/04-core-object-model-and-crud.md:119`: "Roles: **Owner**
(Monzir default) · **Editor** · **Reviewer** · **Viewer**. Per-user signing authorities layered on
top… lock: Mustafa · publish: Monzir · two-key: both — editable in Settings→People, Owner only,
change = logged decision"). The API code carries **no person names**; authority is symbolic
per-user data (`api/deewan_api/auth/authority_map.py`; master audit V10).

| Role | Capability (per spec/04 §8) |
|---|---|
| Viewer | Read everything (tier-permitting) |
| Reviewer | + star/strike, annotate, resolve decisions assigned to them |
| Editor | + edit artifacts, curate registries, run reruns |
| Owner | + safety-gate override, unlock, residency re-tier, config, people, adapters, budgets |

**Signing authorities (Verified fact of the spec).** The presenter's authority is **lock** — the
verdict that an episode's text is ready in the presenter's voice; **publish** and **two-key** are
separate named authorities. GATE-VOX literally asks "Does it sound like Mustafa?"
(`contracts/vocabulary.json:582`) — a hardcoding that D-L moves into the show profile pack, but the
*concept* (a voice gate answerable only by the presenter's lock authority) is core product model.

**Verified fact (gap).** Today, roles are aspirational: login accepts any active username in the
seeded users table, sessions are an HMAC cookie, and reads are unauthenticated (V9;
`docs/DEVIATIONS.md` D-004/D-010/D-SEC1). **Proposal (D-J):** MVP keeps stub auth behind a
documented localhost/Tailscale trust boundary; real authentication (WebAuthn + read-side auth) is
the final pre-exposure milestone. Role/authority *semantics* still bind every write path now —
authority checks on decisions and gates are real and tested (V2).

**Proposal.** People management (add/deactivate user, authority change) becomes a real write path
in the corrections/ownership work (M8, D-H); until then the crew roster is data created at
bootstrap (M0, D-A).

---

## 3. Jobs to be done

Four jobs, in dependency order. For each: what exists (Verified) and what the reconstruction adds
(Proposal, mapped to decisions D-A…D-L and the owner-testable slices M0–M9 — doc 07 Rev 2).

### Job 1 — Get the show archive in, and make it trustworthy
Ingest episode documents, pair them to episodes, quarantine and correct what doesn't fit.
- **Verified fact:** intake is the one real vertical — upload with watchdog + resume/retry,
  preflight, chunked upload, batch create, pairing, quarantine, re-classify/re-pair (V2, V12).
- **Proposal:** episode spine creation/edit (M1), harvest persistence for YouTube sources (M3,
  D-E — `engine/harvester.py` can fetch but `busclient.harvest` does not exist, V6), and a
  fresh-install bootstrap so an empty instance can be provisioned at all (M0, D-A — today a clean
  install cannot even log in; master audit §1).
- **Proposal (O4 — the two-document model, first-class):** every **past** episode carries exactly
  two documents — the **research** document and the **script**. A **new** episode starts with
  research only — no script, no YouTube link — and that is a normal lifecycle state, not an
  error. Document role is the two-value `research | script` field; transcript is not a role (O5).

### Job 2 — Remember and retrieve what the show has said, with receipts
Search, Ask, claims, and provenance: every answer traceable to its source.
- **Verified fact:** provenance-as-contract is real — 19,473 fixture provenance values each resolve
  to a Why panel (§1); Ask answers with citations but is SQL LIKE over claims
  (`api/deewan_api/read_models/ask.py:29-73`); search is LIKE (`read_models/misc.py:205-274`); no
  embedding/vector/semantic code exists anywhere (V5).
- **Proposal:** semantic memory (D-F, M4) — embeddings + sqlite-vec retrieval with LIKE as the
  honest fallback lane; claim correction/supersession effects (D-H, M1).

### Job 3 — Draft the next episode, grounded in the archive, under human authority
The composer: human drafting with AI assistance, gates, and decision ceremonies.
- **Verified fact:** the writing room cannot write — `submitArtifact` exists server-side (tested)
  and in the frontend (`app/src/lib/api.ts:219`) with zero UI call sites; the workspace is
  explicitly a read surface (`app/src/routes/WorkspacePage.tsx:11-14`) (V7). Gates and decisions
  ceremonies ARE real writes: overrides and warn dispositions change state inside one transaction
  with the decision record (`api/deewan_api/busclient/gates.py:1-25`).
- **Proposal:** wire the composer (D-G — manual-first in M5, AI drafting in M6): draft editor
  with optimistic-conflict versioning, NLP-01 implemented, drafts grounded in two-scope retrieval
  and born-cited — under the authority split in §6 below. Drafting starts from a research-only
  episode (O4): the research document is the raw material; the script is what the composer
  produces.

### Job 4 — Run the operation honestly
Jobs, costs, health, backup — visible, real, and recoverable.
- **Verified fact:** today Ops displays fixture theatre — "$US 1,983.51 this month", "24 running/0
  failed", "backup: done", and `/api/health` serves a fixture providers table as a live banner;
  only `/api/engine/status` reports real state (§1, V8). There is no job machinery, no projector,
  no backup code (V8).
- **Proposal:** minimal job runner (D-D, M2), journal-canonical projector (D-B — rides inside M1,
  the first slice that makes it visible), real health/costs/backup/restore/migration (D-I, M8; a
  minimal one-command backup lands with the first real data in M1).

---

## 4. Decisions and artifacts

**Verified fact.** The decision ceremony is the product's governing ritual: signed, reasoned,
immutable records; authority-checked; bulk dispositions logged as one event covering every named
finding (`busclient/gates.py:17-21`). 16 action verbs exist, and exactly **8** are
**decision-record-only** — `config-change`, `residency-change`, `merge-entities`, `pause-scope`,
`rerun`, `unlock`, `hold`, `resume` — they sign an audit record and change nothing. The other 8
have real effects behind the write door: `comment-hide`, `gate-override`, `warn-disposition`,
`pairing-confirm`, `batch-create`, `source-lost`, `re-pair`, `quarantine-resolve`
(`busclient/actions.py:26-54,65-219`; V4). Per house rules, the record-only 8 are never to be
described as "actions that apply".

**Proposal (D-B, D-H).** The rule going forward: **a decision verb may only be offered in the UI
if its effect is real** (projector-applied) **or its record-only nature is labeled on the button
and the receipt**. Artifacts follow spec/04 UC-3 semantics (`spec/04:12`): text artifacts version
forward (`@vN+1`, actor `human:<user>`, machine diff); registry-like records change curated fields
in place *with* a decision event; evidence fields are never hand-edited.

**Proposal (O4).** Artifacts follow the two-document episode model: a past episode's document set
is exactly research + script; a new episode's is research only until its script is written in the
composer (M5) or imported. Transcript is not an artifact role, and no transcription path exists
in this scope (O5).

---

## 5. Capability boundaries

**Proposal**, honoring verified constraints:

- **One write door.** All mutation flows through `busclient` — the single writer, enforced by test
  (`test_one_write_door.py`), with BEGIN IMMEDIATE + idempotency inside the lock
  (`busclient/store.py:168`) and post-commit journal flush (`store.py:171`,
  `busclient/journal.py:98-106`) (Verified fact, V1). Every new capability enters through this door.
- **Local-first.** One machine (Mac mini M4 target), SQLite, no external services required to
  operate. Hosted model providers are optional accelerants behind a dormant-capable boundary.
- **Language posture (O1, made permanent 2026-08-09 — see `docs/DEVIATIONS.md`).** Existing
  Arabic-RTL surfaces — with their string-parity, logical-CSS, and contrast CI gates (Verified
  fact, §1) — stay exactly as they are, dormant capability. All surfaces, new and existing, ship
  **English chrome** as the current stated priority; the ar/en parity gate accepts English-only
  keys. Bilingual chrome parity is no longer a scheduled "post-MVP" return — it is a deferred,
  optional enhancement to pick up later if needed, not a commitment on the roadmap. Content — the
  show's documents, scripts, claims — is always Arabic (or English, as authored), preserved
  verbatim, unaffected by chrome language.
- **The engine is honest about its size.** Two deterministic regex passes (NLP-05 dates, NLP-06
  statistics) run at intake and write real claims/provenance/runs
  (`api/deewan_api/busclient/analysis.py`); NLP-01 is registered dormant and raises rather than
  fabricating output (`api/deewan_api/engine/passes.py:141-173`) (Verified fact, V5). The ~100-pass
  architecture catalog is fixture metadata, not capability.
- **No autonomous action.** Nothing runs on the archive except jobs a human queued or a schedule a
  human configured; every run is attributable and cancellable (D-D).

---

## 6. Human/AI authority split

**Proposal (binding, per D-G).** The split is absolute:

> AI may **suggest, draft, extract, classify, rank, and check**. AI may **never** resolve a
> decision, never publish, never lock, never edit canon (claims, registries, show profile,
> journal). Every AI output carries a run id, provenance, and model/prompt version, and is
> **editable, rejectable, and retryable by a human before it becomes authoritative**.

**The split constrains the AI, never the owner (O8).** Every profile fact, prompt, policy, gate
question, vocabulary text, and authority assignment is owner-editable — versioned, through the
write door. Ceremonies are confirmation guardrails: they slow a change down and record it; they
never refuse the owner. Nothing in this product is locked against its owner.

"Becomes authoritative" means: enters a table a read surface treats as truth, or advances a gate.
Until then AI output is a *proposal object* (proposed claim, proposed version, finding) that a
human applies through the write door. This generalizes what the code already does honestly: a
dormant pass records a degraded outcome, never a fabricated one (`engine/passes.py:154-166`,
Verified fact).

### 6.1 AI capability contracts

Each capability below is defined by the same twelve-field contract. All rows are **Proposal**
except where a Verified anchor is cited. Common fields, stated once:

- **Prompt/policy version:** every prompt lives in a versioned prompt library (D-G); each run
  records `prompt_id@version` alongside model id. Changing a prompt is a config change (decision).
- **Provenance:** every output row carries `run_id` and source pointers resolvable in the Why
  panel — the same contract fixture data already satisfies (19,473 values, §1).
- **Cost boundary:** all provider calls pass the process spend guard — a cumulative circuit
  breaker that refuses calls at the cap (`api/deewan_api/engine/models.py:78-95,134-140`, Verified
  fact; `DEEWAN_MODEL_SPEND_CAP_USD`, default $10). D-C.5 extends this to a persisted per-day cost
  ledger with real `cost.recorded` events.
- **Failure state:** provider unavailable/over-cap/parse-failure ⇒ a **degraded** or **failed**
  run visible in `/ops/runs`, with a problem+json reason and a retry verb. Never a silent empty
  success.

**NLP-01 — Claim extraction (M6; today a dormant stub, `passes.py:141-152`)**
- *Input:* one document version's text (or segment), by id.
- *Retrieval context:* none required (extraction is per-document); optionally the entity registry
  for canonical-name hinting.
- *Model/provider:* "deep" capability tier via the provider registry (D-C.3: Anthropic +
  OpenAI-compatible + local Ollama).
- *Output schema:* list of claim candidates — text span (offsets), claim type, normalized value,
  confidence — same shape the deterministic passes emit (`ClaimCandidate`, `engine/passes.py`).
- *Validation:* schema-validated; spans must resolve inside the source text; candidates failing
  validation are dropped and counted in the run receipt.
- *Confidence limits:* candidates below a configured floor are stored as `proposed`, never
  auto-promoted; NO candidate becomes a claim without human accept (Editor+) or an explicit
  auto-accept rule the Owner configured (config = decision).
- *Human flow:* review queue — accept / edit-then-accept / reject per candidate; bulk accept is
  one logged decision naming every candidate (gates.py bulk pattern).
- *Persistence:* run row + candidates in a proposals table; accepted candidates become claims with
  provenance to document, span, run, and accepting human.

**Semantic recall — embeddings + retrieval (M4, D-F)**
- *Input:* a query (Ask question or search string) OR a reindex scope (docs/segments/claims/comments).
- *Retrieval context:* the sqlite-vec index itself; index build is a job (D-D).
- *Model/provider:* "embed" tier — local-first (Ollama nomic-embed) with hosted fallback, pending
  owner decision #3 (master brief §6).
- *Output schema:* ranked passages with source ids and scores; Ask answers must cite retrieved
  sources exactly as the LIKE-based Ask cites today (`read_models/ask.py:29-73`).
- *Validation:* citations must resolve; an answer sentence without a resolvable citation is not
  rendered as fact.
- *Confidence limits:* below-threshold retrieval ⇒ Ask says "no grounded answer" rather than
  free-associating; the UI labels which lane answered (semantic vs LIKE fallback).
- *Human flow:* retrieval results are read-material; nothing to accept. Reindex is retryable;
  a stale index is displayed as stale (index timestamp on the surface).
- *Persistence:* embedding rows keyed by content hash + model version; reindex runs in `/ops/runs`.
  Model-version change invalidates and re-queues — never silently mixes vector spaces.

**GEN-01 — grounded generation in the composer (M5/M6, D-G)**
- *Input:* a human drafting request (episode, section, instruction) from the Draft tab.
- *Retrieval context:* mandatory and **two-scope** (GAP-8, doc 11): scope 1 is **this episode's
  research documents** — the primary grounding; scope 2 is **the whole archive** (claims, prior
  segments) — the secondary scope for continuity ("have we said this before?"). The scopes are
  retrieved and **cited separately in the receipts**, so an assertion grounded only in archive
  context is visibly not from this episode's research; the retrieved set is recorded with the run
  ("born-cited").
- *Model/provider:* "deep" tier via provider registry; spend-capped per §6.1 common fields.
- *Output schema:* a **proposed artifact version** — never a saved version. Applying it goes
  through `submitArtifact` (`api.ts:219`) with base-version optimistic conflict (409 supersede
  flow), exactly like a human edit.
- *Validation:* the proposed version renders with its retrieved-source list; assertions the
  sources don't support are visibly unsourced.
- *Confidence limits:* generated text is styled/labeled as machine-proposed until a human applies
  it; the applied version's provenance records `actor: model:<id>` + applying human.
- *Human flow:* approve / edit / reject / retry (regenerate with same or amended instruction);
  reject leaves only the run record.
- *Persistence:* run + prompt version + retrieved-source ids + token/cost in the runs table;
  applied versions enter the normal version history with diff (both exist, V7).

**Gate checks — model-assisted findings (M6; deterministic gates run first, from M5)**
- *Input:* an artifact version under a gate station (e.g. GATE-VOX voice check).
- *Retrieval context:* the show profile pack (voice exemplars, do-not-assert list) — profile-driven
  per D-L, not hardcoded.
- *Model/provider:* "fast" tier; advisory latency budget.
- *Output schema:* findings in the existing findings vocabulary (`read_models.json` findings.state;
  `busclient/gates.py:43-46`).
- *Validation:* a finding must name its evidence (span/claim); unanchored findings are dropped.
- *Confidence limits:* **model findings are warn-class only** — a model can flag, never hard-block
  and never pass. Verdicts derive from findings + human dispositions exactly as today
  (`gates.py:2-5`: "Gates consume findings and render verdicts; they never rewrite"). Lock remains
  a human signature reserved to the lock authority (the presenter) — an assignment the owner can
  change in Settings→People (O8).
- *Human flow:* the existing disposition ceremony — accept / order-fix / rule-intended, override
  with reason (Verified real, V2); model findings are retryable per version.
- *Persistence:* findings rows keyed to artifact version + run; re-running a gate on the same
  version supersedes its prior model findings, never edits them.

---

## 7. Explicit non-goals (MVP)

**Proposal (D-K, master brief §5, owner corrections O2/O5/O7).** Each deferred *with its reason*;
"deferred" means absent from the MVP build, not disparaged. Audience analytics is deliberately
**absent** from this table: it is core, not a non-goal — basic analytics (videos, stats, comments)
lands in M3 and mined insights in M7, both inside the MVP (O2).

| Non-goal | Why deferred |
|---|---|
| Multi-show tenancy | One real show exists; tenancy multiplies every schema and UI decision before a single live corpus works. De-hardcoding (D-L) keeps the door open without building the hotel. Post-MVP after AUTH. |
| Authentication (real) | Deferred without ceremony (O7 — the owner has ruled security out of MVP concern). Stub auth stays; WebAuthn + read-side auth remain the final pre-exposure milestone. Noted once, not a workstream. |
| Public hosting / exposure | Truth-sensitive material about an ongoing conflict; nothing leaves the machine until auth, read-side authz, and backup/restore drills are real. Last item in the post-MVP order. |
| Real-time collaboration | The crew is small and asynchronous; optimistic conflict (409 supersede) covers concurrent edits. CRDTs/presence are heavy machinery for a collision that decisions ceremony already arbitrates. |
| Economic/forecasting features (flywheel: prediction, retro, calibration) | Prior plan's W5. Prediction needs history that only accrues after the show runs through the system; building it now would run on fixtures — exactly the museum trap (V2). |
| Export *channels* / egress (Telegram, web push, public APIs) | Egress channels multiply the sensitivity surface (V10: real Sudan-war material). Post-MVP, after residency/export controls are enforced by real tiers, not displayed chips. Note: **local artifact export with a receipts sidecar is IN the MVP** — built with the composer in M5 and required by acceptance row 13 of `10-ACCEPTANCE-AND-EVALUATION-MATRIX.md`; what is deferred here is outbound delivery, not the local export file. |
| Transcription / ASR | **Permanently out by owner decree (O5)** — removed, not deferred. The system never inspects the video; the script is assumed to be what was said. No ASR, no transcript ingestion, no utterance model, ever, in this scope. |
| Autonomous agents | Violates the authority split (§6). No AI initiates work, chains actions, or resolves anything. All automation is a human-configured schedule feeding the job runner with attributable runs. |
| Planning suite, Bible 12-asset suite, floor, snapshots, performance matrix | Fixture-only lanes (D-K); read views may return as real data accrues. Route aliases consolidated; `/ops/*` stubs stay 501-honest or leave the nav. |

---

## 8. Product laws

**Proposal.** The commissioning laws, restated as testable rules. Each is a gate an auditor can run
against any build; several already have CI teeth (noted).

1. **Every element serves a task.** Every route/panel must trace to a job in §3 for a role in §2.
   Test: the surface inventory in `03-INFORMATION-ARCHITECTURE` maps each surface → job → role;
   unmapped surfaces are removed or 501-honest.
2. **Rendered ≠ working.** No surface may display state the system cannot produce. Test: the
   fresh-install rehearsal (M9) — every number on every page of an empty-but-bootstrapped
   instance is real or explicitly empty. (Fails today: fixture health banner, §1.)
3. **Nothing invisible.** Every write and every job has visible status and a receipt. Test: every
   POST resolves to a decision/journal/run record reachable in the UI; every job appears in
   `/ops/runs` with state. (Fails today for the 8 record-only verbs, V4.)
4. **Human leads.** No AI output becomes authoritative without human application (§6). Test: grep
   the write door — no code path promotes a model proposal without a session user's act or an
   Owner-configured auto-accept rule.
5. **Generated results need evidence + run identity.** Test: every model-produced row has
   `run_id`, prompt version, and resolvable source pointers; the Why panel resolves them (the
   existing provenance gate, extended to live data).
6. **User data is editable.** Anything a human authored or curates has a correction path (D-H).
   Test: the editability matrix in `04-DOMAIN-DATA-AND-EDITABILITY` — no user-authored field
   without an edit/supersede verb.
7. **Audit is immutable; correction is explicit.** Journal and decisions are append-only;
   "undo" is a superseding record, never a rewrite (`spec/04:115` undo policy; `gates.py`
   overrides are "permanently visible"). Test: no UPDATE/DELETE against journal/decisions tables
   outside migration code.
8. **Nothing synthetic in the product (O6).** There is no demo mode. No fixture, demo, or
   synthetic row may exist in the running product; the fixture generator survives only inside the
   automated test suite and is unreachable from the app. Test: the no-fixture integrity gate — a
   running instance contains only rows written through the bus, and the generator has no product
   entry point. (Fails today: fixture is the only possible state, V3.)
9. **Failure is a normal state.** Every capability defines its degraded/failed rendering
   (problem+json + recovery hint — pattern exists, V12). Test: kill the provider key, fill the
   disk, cancel a job — every surface degrades with a reason, none lies.
10. **Preserve the foundations.** One write door, provenance contract, RTL/logical-CSS/contrast
    gates stay green in CI (all Verified passing, §1); the string-parity gate stays but accepts
    English-only keys as the current permanent posture, not just an MVP-era exception (O1,
    2026-08-09). Test: existing gates
    (`test_one_write_door.py`, `tools/*.mjs`) remain in `verify` and pass.
11. **No show facts in engine/UI logic.** No show name, person, or id-prefix literal in
    `api/deewan_api` or `app/src` (D-L). Test: the profile-leak gate (extend check-invariants).
    (Fails today: `awk-` in `refs.py:25-31`, `ingest/classify.py:276`, `app/src/lib/intake.ts:353`;
    GATE-VOX text in `vocabulary.json:582`, V10.)
12. **The script is the aired truth (O5).** The system never inspects the video — no ASR, no
    transcription, no utterance model, ever, in this scope. The script is assumed to be what was
    said on air; claims extracted from a script count as **aired** statements only once the
    episode is linked to its video — before linking they are **drafted** statements. Test: no
    transcription/ASR code path exists anywhere; evidence states flip drafted→aired on video
    linkage; no surface implies the video itself was verified.

---

## 9. Rules of the house

**Proposal**, consolidating §4–§8 into the five properties every capability must declare.

- **Editability.** Three classes: *evidence* (immutable — journal, decisions, provenance, uploaded
  originals), *versioned text* (artifacts — edit = new version + diff), *curated fields* (registry
  state/aliases/notes — edit in place with a decision event) (`spec/04:12`). A feature spec that
  doesn't place its data in a class doesn't ship. Immutability protects the record, never
  restrains the owner: every profile fact, prompt, policy, gate question, and vocabulary text is
  owner-editable with versioning (O8).
- **Provenance.** Every displayed value answers "why am I seeing this?" — source, actor
  (human/model + version), run, time. The Why-panel contract already proven at fixture scale (§1)
  becomes the acceptance bar for live data.
- **Visibility.** Work in progress is visible (jobs, SSE progress). Dormancy is visible:
  `/api/engine/status`'s honest "Add ANTHROPIC_API_KEY" pattern (Verified, §1) is the template
  for every dormant capability — and dormant is a normal state, since model keys arrive from the
  owner when needed (O9).
- **Reversibility.** Low-stakes acts: inline undo as superseding record. High-ceremony acts (lock,
  publish, override, two-key): dedicated reversal verbs with ceremony, never toast-undo
  (`spec/04:115`). Destructive operations require a completed, verified backup (D-I).
- **Honest degraded operation.** No key ⇒ dormant and labeled, never faked (`passes.py:154-166`).
  Over budget ⇒ refused with the spend receipt (`models.py:134-140`). Provider down ⇒ degraded
  payloads (`api/deewan_api/degraded.py`). Empty ⇒ genuinely empty states with the next action.
  The system is allowed to be small; it is never allowed to pretend.
