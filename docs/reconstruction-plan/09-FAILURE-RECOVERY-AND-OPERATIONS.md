# 09 — Failure, Recovery, and Operations

How Deewan fails, what the user sees when it does, and how the operator (the owner —
this is a single-owner local product) recovers. The repo's failure-handling machinery is
genuinely good where it exists (V12): problem+json with recovery hints, honest degraded
payloads, an upload watchdog with resume, write-shaped error copy. It fails the same laws
wherever work is invisible: there is no job status for anything, the ops verbs record
decisions without effects, and fixture health masks real health. This document keeps the
good patterns as the contract and extends them to the work the reconstruction adds.

Tagging: **Verified** = observed in this snapshot (cited `file:line`). **Inference** =
concluded from evidence. **Proposal** = reconstruction-plan design, not present today.

---

## 1. Failure matrix

Status column: **EXISTS** (handled today, verified), **PARTIAL** (some machinery exists,
gap named), **PROPOSED** (no machinery today; design per D-D/D-I and slices M0–M9, see 07).

### 1.1 Model provider (the `engine/models.py` seam)

| Failure | Detection | User-visible state | Recovery | Auto / manual | Status |
|---|---|---|---|---|---|
| Provider not configured (dormant) | Pure config check, no network call (`api/deewan_api/engine/models.py:228-229`) | `state: "not-configured"` row with consequence copy "Add ANTHROPIC_API_KEY" on `GET /api/engine/status` (`engine/models.py:353-364`, `routers/engine.py:27-42`) and the Engine card on `/ops/health` | Set the key, restart | Manual | EXISTS |
| Provider unavailable / HTTP 5xx | `httpx` `raise_for_status` (`engine/models.py:283`); passes catch `ModelUnavailable` and record a degraded run, never a fabricated result (`engine/models.py:64-69`) | Today: dormant in practice — NLP-01 raises "prompt not implemented" before any call (V5, `engine/passes.py:141-173`). Target: run row `failed` with the problem detail | Job wrapper retries ×2 with backoff, then run `failed`; manual retry verb | Auto retry, manual after | PROPOSED (wrapper); the degrade-honestly contract EXISTS |
| Provider refusal (model declines the task) | Output validator on the pass result (schema + refusal heuristics) | Run `failed`, reason "model declined", raw output retained in run detail | Manual re-run, optionally with edited prompt/context | Manual | PROPOSED |
| Provider timeout | 60s call timeout is set (`engine/models.py:280`) but nothing wraps the exception into a run record | Run `failed: timeout`; provider health row `degraded` if repeated | Auto retry ×2 with backoff, then manual | Auto then manual | PARTIAL (timeout Verified; surfacing PROPOSED) |
| Malformed output (unparseable JSON, schema miss) | Per-pass schema validation before any write | Degraded run recorded with raw output attached; **no partial claims written** — the write door commits pass output atomically or not at all | One corrective-prompt auto-retry, then manual | Auto ×1, then manual | PROPOSED |
| Quota exhaustion (provider 429) | HTTP 429 from the provider | Provider row `degraded` on real health; queued jobs deferred, not failed | Backoff and resume automatically; nothing for the user to do but wait | Auto | PROPOSED |
| Spend cap reached | `_guard_spend` refuses the call before bytes go over the wire (`engine/models.py:134-142`); `ModelBudgetExceeded` subclasses `ModelUnavailable` so passes switch off (degraded) rather than error — fail-safe, not fail-open (`engine/models.py:72-77`) | Health row `state: "degraded"` with `quota_used`/`quota_limit` and bilingual consequence copy "passes that need a model will pause until the cap is raised" (`engine/models.py:327-352`) | Raise `DEEWAN_MODEL_SPEND_CAP_USD`; cap is process-cumulative and resets on restart (`engine/models.py:86-87`, default $10) | Manual | EXISTS. Follow-on PROPOSED: persisted per-day ledger from `cost.recorded` events (§4.4) so restart does not silently re-arm spend |

### 1.2 Network and process

| Failure | Detection | User-visible state | Recovery | Auto / manual | Status |
|---|---|---|---|---|---|
| Network loss mid-read | Fetch rejects → `NetworkError`, `markUnreachable()` (`app/src/lib/api.ts:57-64,116-120`); offline shell serves a snapshot with `HEADER_FROM_CACHE` (`api.ts:121-126`) | Connectivity banner; snapshot age shown; degraded-not-crashed pages | Automatic on reconnect | Auto | EXISTS |
| Network loss mid-write | Offline writes are **refused before sending** with `errors.offlineWrite` — authority requires liveness, no queued replays (`app/src/lib/useAction.ts:65-68`); an in-flight drop surfaces write-shaped copy ("it didn't happen, nothing moved"), never read-shaped (`useAction.ts:94-103`) | Inline error naming the verb's fate | Manual retry; the nonce makes retry safe — server dedupes inside `BEGIN IMMEDIATE` (`api.ts:145-160`, `busclient/store.py:168`) | Manual, idempotent | EXISTS |
| Network loss mid-upload | Watchdog: a chunk making no progress for 60s trips a stall, distinct from the user leaving the page (`app/src/lib/intake.ts:228,246-259`) | Row state `failed` with the named "stalled" sentence, not a generic error (`intake.ts:304-306`) | Resume is the server's answer, not a guess: `beginUpload` returns `received_bytes`; a wrong-offset chunk gets 409 + `expected_offset` and the client seeks (`intake.ts:274,290-294`; `busclient/intake.py:245-251`) | Auto seek; manual re-start of the row | EXISTS |
| App restart during a request | Transaction rolls back; journal flush is post-commit only, so no journal line exists for an uncommitted write (`busclient/store.py:162-176`) | Client sees a network error with write-shaped copy | Retry with the same nonce | Manual, idempotent | EXISTS (Verified) |
| App restart during a background job | No background jobs exist today (V8) — nothing can be interrupted. Target: `jobs` table survives restart; on boot the runner marks orphaned `running` rows `failed` ("interrupted by restart") and re-queues retryable ones | Jobs surface shows the interruption honestly; never a job stuck "running" forever | Auto re-queue for idempotent jobs; manual for others. Note the interplay: the spend accumulator also resets on restart (`engine/models.py:86`) | Auto/manual per job type | PROPOSED (D-D, M2) |

### 1.3 Files and intake

| Failure | Detection | User-visible state | Recovery | Auto / manual | Status |
|---|---|---|---|---|---|
| Unsupported file | Preflight verdict `unsupported` before any byte is sent (`app/src/lib/api.ts:313-320`); at ingest, quarantine with reason code | Upload row refused with reason; quarantine bench row | Remove or convert the file | Manual | EXISTS |
| Duplicate file | Browser SHA-256 preflight (`duplicate` / `duplicate-in-batch`, `api.ts:318`, `intake.ts:204-215`); without a secure context hashing returns null and the server catches it at ingest — "late rather than wrong" (`intake.ts:199-203`, `docs/https-runbook.md:8-12`) | Verdict chip with `duplicate_of` | Skip, or file deliberately anyway | Manual | EXISTS |
| Corrupt / unparseable file | Ingest pipeline quarantines with `reason_code`, bilingual detail, `preview_text`, `reached_step` (`intake.ts:133-147`) | Quarantine bench (`held`/`resolved`), SLA tracker with staleness and breach flags (`intake.ts:149-156`) | Resolve from the bench: discard, or fix and re-upload | Manual | EXISTS |
| Partially-uploaded file | Staging holds received bytes server-side; `received_bytes` on re-begin | Row resumes from the held offset; abandoning is not a failure — "the sent bytes are held, the next visit resumes" (`intake.ts:308-312`) | Auto resume; explicit `discardUpload` exists (`api.ts:309-311`) | Auto | EXISTS. PROPOSED: janitor job expiring staged uploads after N days (today they persist indefinitely — Inference) |
| Partial batch (expected ≠ landed) | Batch inventory: `{expected, landed, difference, reconciled}` (`intake.ts:127-131`) | Inventory line on batch detail | Upload the missing files as a follow-up batch | Manual | PARTIAL — the read surface exists; a "complete this batch" affordance is PROPOSED |
| File matches no episode (title mismatch) | Title-similarity suggestion against the episode spine finds no confident match — the current id-regex matcher (`app/src/lib/intake.ts:353`) expects `awk-e0…`-style names the owner's real files (e.g. «حتمية الحرب.docx») do not carry | The file waits in the **unmatched lane** on the Pairing Bench — a suggestion gap, not an error; no auto-pairing ever | The owner pairs it manually (episode + role together); the correction is journaled | Manual | PROPOSED (M1) |

### 1.4 Pipeline stages (the work M2–M6 adds — no machinery today unless noted)

| Failure | Detection | User-visible state | Recovery | Auto / manual | Status |
|---|---|---|---|---|---|
| Failed parsing | Quarantine (see 1.3) | Quarantine bench | Bench resolution | Manual | EXISTS |
| Failed embedding / indexing | No embedding or vector code exists (V5). Target D-F (M4): reindex job records per-item failures; the index stays at its last good state | Ask shows a "semantic index stale/failed — keyword fallback in use" chip; the LIKE lane (`read_models/misc.py:205-274` today) remains the fallback | "Reindex" job button; per-item failures listed in the job receipt | Auto retry once; manual reindex | PROPOSED |
| Failed harvest | Fetch boundary exists dormant (`engine/harvester.py`, V6) but nothing can persist — `busclient.harvest` does not exist. Target D-E (M3): harvest job with per-page checkpoints | HarvestBatch receipt marked incomplete with counts; job row `failed` | Retry resumes from the checkpoint, idempotent on video/comment ids | Auto resume on retry | PROPOSED |
| Harvest scoped to the shared channel | The real show is a *program on* the shared AlarabyTube channel (`docs/PRODUCTION_SETUP.md:78-83`) — a channel-scoped source pulls all of AlarabyTube, not just the show | Audience surfaces flooded with off-show videos/comments; quota burned on the wrong corpus | **Playlist scoping is the correct default**: configure the show's playlist id (M2 config); the playlistItems fetch is NEW code in M3 (the harvester has channel-level fetch only) | Manual (source config) | PROPOSED (D-E, M2/M3) |
| Failed generation (NLP-01 / composer) | Today NLP-01 raises "prompt not implemented" even with a key (`engine/passes.py:141-173`) | Target D-G (M6): a draft never appears without a run receipt; a failed generation is a `failed` run with problem detail, spend recorded | Manual retry, spend-capped (§1.1) | Manual | PROPOSED |
| Failed export / backup artifact | No export or backup code exists (V8) | Job row `failed`; no partial file ever visible (write temp + atomic rename) | Manual retry | Manual | PROPOSED (M5 export; M1 minimal backup; M8 full backup) |

There is no transcription row in this table because there is no transcription lane in the product:
the script is assumed to be what was said on air (O5). No ASR, no transcript ingestion, no
utterance model — so no transcription failure modes exist, by design rather than by omission.

### 1.5 Data consistency

| Failure | Detection | User-visible state | Recovery | Auto / manual | Status |
|---|---|---|---|---|---|
| Stale data | Verified precedent: fixture NOW=2026-07-20 aged out of its own 24h windows, unfixed (P2-10, V11). Live target: staleness = journal head vs projector fold position | `stale` chip on affected panels when projector lag exceeds threshold (§2) | Rebuild-state (§3.3) | Auto detect; manual rebuild | PROPOSED |
| Contradictory data | Contradiction/near-dup passes are post-MVP (D-F). MVP discipline: corrections supersede, never silently mutate (D-H) | Superseded records visibly linked to their replacement | Claim-correction decision with effect | Manual | PROPOSED |
| Journal/overlay (projector) inconsistency | Today the journal is **not canonical** — overlay is merged per-endpoint in 12 read models and no replay exists (V8), so divergence is undetectable. Target D-B: projector fold; drift check compares folded state to the served overlay | Ops row "projector: in-sync / drifted (n events behind)" | `/api/ops/rebuild-state` — the one reconciliation tool (§3.3) | Auto nightly drift check; manual rebuild | PROPOSED |
| Optimistic-edit conflict (409 base-version) | Server compares `base_version` to `current_version`; 409 `version-conflict` carries `conflict_ref`, "nothing was saved and nothing was lost → review the difference, then save again" (`busclient/artifacts.py:23-46`; client type `api.ts:36`) | Conflict dialog with diff — resolution is a human reading two texts, not a merge algorithm | Re-save on the new base (supersede flow, D-G) | Manual | PARTIAL — server EXISTS and tested; no UI calls `submitArtifact` yet (V7, `api.ts:219`); the composer wires it in M5 |
| Episode with no script, or no video | **Not a failure.** `in-development` (research-only) is a normal lifecycle state: a new episode starts with research only, gains its script in the composer, and gains its YouTube link after airing (O4, GAP-1) | The episode renders with its normal stage chip. **The product must never flag a research-only episode as an error** — no error or warning styling, no nag, on any surface that lists it | None required; the state advances when the owner writes the script (M5) and attaches the video (M3) | — | BY DESIGN (M1/M5) |
| YouTube content unavailable / moved / deleted upstream | Harvest job receives 404/private status for a known video id | Video marked `unavailable-upstream`; the local copy, claims and provenance **remain** — Deewan never deletes local knowledge because the source vanished | Nothing required; chip explains the source state | Auto mark | PROPOSED |

### 1.6 Jobs, disk, backup

| Failure | Detection | User-visible state | Recovery | Auto / manual | Status |
|---|---|---|---|---|---|
| Disk exhaustion | Today: SQLite write fails → `store_degraded` 503 on writes (`problem.py:121-134`), degraded 200s on reads (`degraded.py:23-59`) — honest but with no early warning | Target: disk gauge in real health (§4.1); uploads refused with problem+json *before* accepting bytes when free space is below floor | Free space; the append-only journal and store survive because nothing half-writes (post-commit flush) | Manual | PARTIAL |
| Backup failure | No backup code exists — the Ops "backup: done" tile renders the fixture `backups` table (V8, brief §1) and is retired outright: no fixture data exists in the product (O6). The real surface lands in M8 (D-I), on M1's minimal tar | Target: health row "last backup: failed <t>, last good <t>"; job row `failed` with cause | Manual retry; alert threshold when last-good exceeds RPO | Auto nightly, manual retry | PROPOSED (M1 minimal / M8 full) |
| Restore failure | Manifest SHA verification fails, or integrity check fails on the staged copy | Restore aborts **without touching the live store** — restore always lands in a staging dir first (§4.5) | Pick an older archive; every backup is self-verifying | Manual | PROPOSED |
| Background job stalls | Heartbeat column; watchdog marks a job with no heartbeat for N minutes `failed: stalled` — the same pattern as the upload watchdog (`intake.ts:228`) | Jobs surface: stalled reason, elapsed, last heartbeat | Cancel/retry verbs | Auto detect; manual retry | PROPOSED |
| Job partially succeeds | Per-item outcomes recorded on the job (mirrors batch inventory, `intake.ts:127-131`) | Final state is `failed` **with a receipt of what landed** — never "succeeded" with silent gaps | Retry skips already-succeeded items (idempotency keys, §3.1) | Auto skip on retry | PROPOSED |

---

## 2. User-visible states — the honest-state vocabulary

One vocabulary across API and UI; a state the server can be in is a state the UI can name.

| State | Meaning | Where it renders | Status |
|---|---|---|---|
| `ok` / `up` | The component answered and is current | Health rows; absence of banners | EXISTS (`engine/models.py:337`) |
| `degraded` | Answering, but less than whole — store unopenable, spend cap reached. Always a 200 with `degraded_reason_ar/en`, "a visible gap, not a silent failure" (`degraded.py:13-20`); the client renders the notice *instead of* the object (`api.ts:404-447`) | Banner / empty-with-reason on every list, detail and composite page | EXISTS |
| `not-configured` | A credential never set — deliberately **not** folded into `/api/health`, whose frozen up/degraded/down vocab has no such state; a key never set is not a provider that went down (`routers/engine.py:4-9`) | `/api/engine/status` + Engine card on `/ops/health` | EXISTS |
| `not-provisioned` | Empty install, "empty is a beginning" — first-run copy, not fault copy (`problem.py:137-158`) | Login / setup surface | EXISTS; becomes the M0 first-run wizard entry |
| `not-built` | Capability honestly absent: 501 problem+json "nothing was done and no success was faked" (`problem.py:104-118`) | Any stub surface (D-K keeps stubs 501-honest or removes them from nav) | EXISTS |
| `failed` | A named unit of work ended without its effect — run, job, upload row | Upload rows today (`intake.ts:189`); runs/jobs surfaces once D-D lands | PARTIAL (uploads EXISTS; jobs PROPOSED) |
| `stale` | Served, but older than its freshness contract (snapshot reads, projector lag, index behind corpus) | Offline snapshot banner EXISTS (`api.ts:125`); stale chips for index/projector PROPOSED |
| `demo` | **Removed by owner decision (O6).** There is no demo mode: the product contains only real data, and the fixture generator is reachable only from the automated test suite | Nowhere | REMOVED |

---

## 3. Retry, cancellation, reconciliation, repair

### 3.1 Retry — idempotent jobs, keyed like the write door (Proposal)

The write door already has the discipline: every write carries a client nonce, and the
server dedupes inside `BEGIN IMMEDIATE` so the check-effect-store sequence is serialized
(`api.ts:131-160`, `store.py:162-176`). Jobs adopt the same two-level scheme:

- **Job-level**: submitting a job is a write-door action carrying a nonce; retrying the
  submission can never enqueue twice.
- **Item-level**: each work item carries a natural idempotency key — upload sha256,
  YouTube video/comment id, doc_id@version for passes — so a retried job skips what
  already landed and a partial success is completable, not re-runnable-from-zero.

Auto-retry policy: transient faults (timeout, 429, 5xx) retry ×2 with exponential
backoff inside the job; anything else fails fast to the surface. No infinite retries,
ever — a job that cannot finish must become visible, not busy.

### 3.2 Cancellation (Proposal, D-D)

Cooperative: the single worker checks a cancellation flag between items. A cancelled job
ends `cancelled` with its per-item receipt — completed items stay (their journal events
are already durable); nothing is rolled back silently. Cancel is a write-door verb with
the standard decision record, so "who stopped the harvest and when" is answerable.

### 3.3 Reconciliation — projector rebuild-state (Proposal, D-B)

Once the journal is canonical (M1 — the projector rides inside the past-archive slice),
`busclient/projector.py` folds events into read state and
`/api/ops/rebuild-state` becomes the single reconciliation tool: replay the journal from
zero into a fresh fold, compare, swap. Any suspected read-model corruption, drift, or
"this page disagrees with that page" has one answer — rebuild — instead of per-table
surgery. The rebuild itself runs as a job with progress over the existing SSE spine.

### 3.4 Repair — quarantine as the universal content lane (Proposal, extends EXISTS)

Intake quarantine already models repair correctly: held items with a reason code,
bilingual detail, a preview, the step reached, and an SLA that names staleness
(`intake.ts:133-156`). The reconstruction extends the same lane to every content
producer: harvested items that fail mapping, model outputs that fail validation, and
imports that fail parsing all land in quarantine with a reason — never dropped, never
half-written.

### 3.5 The verbs must stop lying (binding)

`rerun`, `hold`, `resume`, `pause-scope`, `unlock` today sign an audit record and change
nothing (`busclient/actions.py:26-54,65-219`, V4). Under the three-state rule (doc 03's
labeling posture), each verb must end in exactly one of three states: **wired** to the
runner as a real effect, **visibly labeled record-only** on the button and the receipt,
or **removed** from the UI. `retry` and `cancel` become real with the job runner in M2;
M8 settles the fate of the remaining record-only verbs (`pause-scope`,
`residency-change`, `unlock`). An "action that applies" label on a
decision-record-only verb is a defect against this plan.

---

## 4. Health, logs, job history, cost ledger, backup/restore/DR

### 4.1 Real health (Proposal, D-I; M0 removes the fixture feed, M8 builds the aggregation)

`/api/health` today serves the fixture `providers` table — the app renders "fable/api
degraded since 2026-07-19" as a live banner on every page (Verified, brief §1;
`routers/misc.py:25-27`). That retires in M0: the product contains only real data (O6),
and an empty world renders as "nothing configured yet", never invented status. Real
health aggregates, following
the `engine/status` pattern of config-checks-only-no-network (`routers/engine.py`):

- **store** — catalog + overlay openable, `PRAGMA integrity_check` age
- **journal** — writable, head position, last-event age
- **jobs** — queue depth, oldest running, stalled count, failure rate (24h)
- **providers** — `model_health_entry` + `harvester_health_entry` verbatim (`engine/models.py:321-364`)
- **disk** — free bytes at the store path, warning under a threshold
- **backup** — last good, last attempt, outcome

### 4.2 Structured logging (Proposal)

JSON lines to `var/log/deewan-api.jsonl`: timestamp, level, event name, request id,
actor, subject refs, run/job id, duration, problem type on errors. Never raw document
content or credentials. Size-based rotation, keep 14 files. Journal stays the semantic
record; logs are the mechanical one — the two must never be confused.

### 4.3 Job history

`/ops/runs` today displays fixture runs ("24 running / 0 failed" — V2). Under D-D (M2)
it reads the real `jobs`/`runs` tables: state, timing, per-item receipt, cost, retry
lineage. Fixture run rows never render anywhere — no fixture data exists in the
product (O6).

### 4.4 Cost ledger (Proposal, D-C.5, M8)

`cost.recorded` events already exist in the event schema (brief D-C.5). Every model call
appends one (the per-call cost is already computed, `engine/models.py:289-290`); the
projector folds them into a real costs read model; `/api/costs` (`routers/misc.py:44-55`)
serves it instead of the fixture table ("$US 1,983.51 this month" is fixture display —
V2). The persisted ledger also feeds a per-day cap so a restart does not re-arm spend
(§1.1).

### 4.5 Backup, restore drill, migration (Proposal, D-I; M1 minimal tar → M8 full UI)

**Backup job (nightly + on-demand):**
1. `sqlite3 catalog.sqlite ".backup ..."` and the same for the overlay store (paths per
   `api/deewan_api/paths.py` / `api/run.sh:4-7`) — consistent copies without stopping writes.
2. Copy the append-only `journal.jsonl` and the uploaded originals directory.
3. Tar + zstd, plus `manifest.json`: file list, sha256 per file, journal head, app
   version, created-at. The archive is self-verifying.
4. Rotate: 7 daily, 4 weekly, 6 monthly; at least one copy off the machine
   (external disk or a second host over Tailscale).

**Restore (always a drill before it is an emergency):** verify manifest shas → restore
into a staging directory → integrity-check + journal-head sanity → swap directories with
the API stopped → boot → `/api/health` green + spot-check one episode, one decision, one
upload. A quarterly restore drill is an acceptance item of M8: an unverified backup is a
hope, not a backup.

**MacBook → Mac mini migration runbook:** run a fresh backup → transfer the archive over
Tailscale → restore per the drill → recreate env (`DEEWAN_SESSION_SECRET`, keys, store
paths; checklist in `docs/PRODUCTION_SETUP.md:105-111`) → serve via Caddy with the
tailscale cert (`docs/https-runbook.md`) → run the contract gates → retire the old host.

**RPO/RTO (Proposal, honest for a single-owner local product):** RPO ≤ 24h from the
nightly archive — and near-zero for decisions/artifacts when the journal copy is included,
since the journal is append-only and replayable once D-B lands. RTO ≤ 1 hour of manual,
runbook-guided work; there is no HA and none is pretended.

---

## 5. Trust boundary (one note)

Security is explicitly not an MVP concern (O7). The product runs with the existing stub
auth (login = any active username, HMAC-cookie session — V9) on the owner's private
network (localhost/Tailscale), and that is the owner's call: one human, one machine. Real
authentication (WebAuthn, read-side auth, required session secret) is the final milestone
before any exposure — sequenced and gated in 08 (P11/P12).

Two optional one-liners, for completeness, not as requirements: the API listens on
`0.0.0.0` by default (`api/run.sh:18`, Verified) — set `HOST=127.0.0.1` if a local-only
listener is preferred; and the M2 vault keeps its encryption key file outside the store
and out of backups by default. LAN/Tailscale serving via Caddy + HTTPS is written up in
`docs/https-runbook.md` (HTTPS also restores `crypto.subtle`, so client-side duplicate
preflight works — `https-runbook.md:8-12`).
