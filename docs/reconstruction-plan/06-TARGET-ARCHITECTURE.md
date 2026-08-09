# 06 — Target Architecture

Status: complete · All content in this document is **Proposal** unless marked Verified.
Grounding: 01-EVIDENCE-AND-GAP-AUDIT.md; decisions D-A…D-L in the executive brief.

The governing idea: **keep the spine, replace the world.** The write-door/journal/read-model spine,
the provenance contract, and the bilingual UI discipline are correct and stay. What changes is
where state comes from (a real, user-provisioned world instead of a generated one), how work runs
(a job runner instead of nothing), and how the journal is used (canonical via a projector instead
of per-endpoint overlay merges).

---

## 1. Component boundaries

```mermaid
flowchart TB
  subgraph SPA["SPA — React 19, unchanged shell"]
    UI_READ["Read surfaces"]
    UI_WRITE["13 write call sites + NEW: composer, wizard, settings forms, jobs UI"]
  end
  subgraph API["FastAPI process — single process, Mac mini"]
    ROUTERS["routers/ (read models + write door)"]
    BUS["busclient/ (only writer) — EXISTING"]
    PROJ["projector.py — NEW: fold journal → overlay"]
    JOBS["job runner — NEW: worker thread + jobs table"]
    ENGINE["engine/ — models, passes, harvester, NEW memory.py"]
    VAULT["credential vault — NEW: AES-GCM table + key file"]
  end
  subgraph STORES["Stores — SQLite + files"]
    CAT[("catalog.sqlite — live catalog, no longer fixture-only")]
    OVER[("bus_state.sqlite — overlay")]
    JRN[("journal.jsonl — canonical, append-only")]
    VEC[("vector index — sqlite-vec")]
    BLOB[("uploads/ staged originals")]
  end
  subgraph EXT["External — all optional, all dormant-capable"]
    ANTH["Anthropic API"]
    OAIW["OpenAI-compatible endpoints incl. local Ollama"]
    YT["YouTube Data API v3"]
  end
  SPA -->|"HTTP + SSE"| API
  BUS --> OVER
  BUS --> JRN
  PROJ --> OVER
  JRN --> PROJ
  ROUTERS --> CAT
  ROUTERS --> OVER
  JOBS --> ENGINE
  ENGINE --> ANTH
  ENGINE --> OAIW
  ENGINE --> YT
  ENGINE --> VEC
  JOBS --> BUS
```

Deployment topology (unchanged in shape, Verified as the intended one by `Caddyfile` +
`docs/https-runbook.md`): one machine (Mac mini M4), one FastAPI process on :8787, Vite build
served by Caddy, TLS via `tailscale cert`, reachable only on localhost/tailnet until the auth
milestone. No second process, no Redis, no container orchestration — deliberately boring.

## 2. What is reused, deleted, migrated, introduced

### Reused unchanged (Verified as sound)
- `busclient/` write door: `BEGIN IMMEDIATE`, idempotency-inside-lock, post-commit journal flush
  (`store.py:137-177`). Every new write path (settings, harvest, memory, generation, jobs,
  bootstrap) is a new `busclient/` module behind the same door.
- Problem+json + degraded-payload framework (`problem.py`, `degraded.py`).
- SSE spine (`notify/sse.py`) — extended with real job events; the `evt-fixture-*` synthetic
  heartbeat is removed from live mode.
- Contracts pipeline (vocabulary → generated TS/locales), the four CI gates, Warraq tokens,
  PWA/service worker, e2e harness.
- Intake pipeline + Pairing Bench + quarantine + decisions/ceremonies/two-key + gates machinery.

### Migrated / modified
- **Catalog becomes writable-by-projector.** Today `catalog.sqlite` is generated once and opened
  read-only. Target: the catalog remains the read-optimized store, but its content grows from real
  events (projector applies journal events to catalog/overlay tables). The read-only discipline for
  request handlers is kept; only `busclient/` + projector write.
- **`show_profile` becomes the driving manifest** (M0): read at startup and by the SPA; id-prefix,
  show name/language, authority defaults, voice-gate question text come from it. The `awk-`
  literals in `refs.py:25-31`, `ingest/classify.py:276`, `app/src/lib/intake.ts:353` are
  parameterized from the profile.
- **Fixture generator → test suite only.** There is no demo mode (owner decision O6): the
  generator survives solely inside the automated test suite and is never reachable from the
  running app; the product contains only real data.
- **Event map reconciled** (M1): declare `analysis.completed`, `comment.hidden`, `comment.unhidden`;
  emit `claim.changed`; new families `job.*`, `harvest.*`, `config.applied`, `backup.*`,
  `index.*`, `generation.*`.
- `/api/health` re-pointed from the fixture providers table to real aggregation (§7).

### Deleted from the product
- All fixture-backed "operational" surfaces and their data: providers/connections fiction, fake
  costs, fake backups (real replacements arrive in M2/M3/M8), and every fixture seed path (O6 —
  no demo mode exists).
- The `evt-fixture-*` SSE heartbeat (M0).
- Transcript-flavored data and surfaces — no ASR ever; the script is what was said (O5).
- `fixtures/samples/san3/` real production files (season 1) leave the repository per the owner;
  they become the first real corpus imported through intake in M1. `test_real_archive.py` already
  skips when absent (Verified).

### Introduced (all NEW)
| Component | Seam | Slice |
|---|---|---|
| First-run bootstrap | `busclient/bootstrap.py` + `POST /api/bootstrap` (valid only when `store_present=false` or empty), wizard UI replacing inert `SetupPage` | M0 |
| Two-document episode model | document role `research|script`, lifecycle `in-development → scripted → aired/linked`, title-similarity pairing suggestions, Arabic-normalized exact search | M1 |
| Projector | `busclient/projector.py`, `POST /api/ops/rebuild-state`, `/ops` UI — rides inside the slices that make it visible | M1 |
| Credential vault | `busclient/secrets.py` + `engine/vault.py`; AES-GCM; key in `~/.deewan/vault.key` (0600, outside backups' plaintext path); enter/mask/test/rotate/revoke UI | M2 |
| Provider registry | `engine/models.py` grows `OpenAICompatProvider` (one wire class covers OpenAI, DeepSeek, Ollama) + capability tiers `fast`/`deep`/`embed`; picker UI; per-provider spend caps on the existing cap machinery | M2 |
| Job runner | `jobs` table + single worker thread in-process; states `queued/running/succeeded/failed/cancelled`; heartbeat + stall watchdog; `job.*` SSE events; `retry/cancel` (and the fate of the remaining record-only verbs) become real | M2 |
| Harvest persistence + spine | `busclient/harvest.py` (the module the harvester docstring already names — Verified missing) + NEW playlist-scoped fetch; videos/stats/comments + `HarvestBatch` receipts; episode↔video linking | M3 |
| Semantic memory | `engine/memory.py` (embed via provider `embed` tier; dormant-capable) + sqlite-vec index + reindex job; Ask gains retrieval mode; normalized LIKE search stays as the degraded fallback | M4 |
| Composer + export | wire `submitArtifact` (endpoint exists, Verified); draft editor with base-version 409 conflict flow; artifact export (file + receipts sidecar) | M5 |
| Verifiable generation | `busclient/generation.py`: two-scope retrieval → GEN-01 model draft → artifact born with run id + source refs; NLP-01 extraction implemented | M6 |
| Analytics depth | comment themes, claim↔reaction join, performance-by-topic, unused-research list | M7 |
| Real ops | health aggregation, real cost ledger (`cost.recorded` events exist in schema — Verified), full backup/restore jobs, migration runbook; corrections pack completion (people mgmt, remaining verb fates) | M8 |

## 3. Provider-agnostic model and embedding interfaces

**Verified base:** `ModelProvider` protocol (`engine/models.py:174-192`), dormancy pattern,
spend-cap-before-network (`models.py:134`). **Proposal:**

```python
class ModelProvider(Protocol):          # existing, extended
    def available(self) -> bool
    def complete(self, req: CompletionRequest) -> CompletionResult   # includes usage+cost
class EmbeddingProvider(Protocol):      # new, same dormancy + cap discipline
    def available(self) -> bool
    def embed(self, texts: list[str]) -> EmbeddingResult             # dims + usage + cost
```

- Registry rows (in the store, not env): `provider_config(id, kind, wire, base_url, model_map
  {fast, deep, embed}, credential_ref, spend_cap_usd, enabled)`. Env vars remain a bootstrap
  override, no longer the only path.
- Two wire implementations cover the market: `anthropic` (exists) and `openai-compat` (new) —
  the latter serves OpenAI, DeepSeek, and local Ollama (chat + embeddings) with one class.
- Capability tiers, not model names, are what passes request (`fast` for classification,
  `deep` for drafting, `embed` for memory). Tier→model mapping lives in provider config.
- Refusal/timeout/malformed → typed `ModelUnavailable` subclasses; passes degrade, never fake
  (existing law, Verified: `test_engine_models.py`).
- Every call records a `cost.recorded` journal event with run id, provider, tier, tokens, USD.

## 4. Credential vault and control plane

- Secrets never in the catalog, never in journal payloads (journal trimming already enforces
  declared fields — Verified `journal.py:49-55`), never echoed to the client; UI shows last-4 mask
  only (the existing Connections rendering pattern is kept, now over real rows).
- At-rest: AES-GCM via a locally generated key file; key file excluded from backups by default
  with an explicit, documented "your backup does not contain your keys" statement (restore
  prompts re-entry). Rationale: a stolen backup must not contain both ciphertext and key.
- Connection test = a real, cheapest-possible provider call recorded as a run with cost.
- Rotation = new secret version; revocation = disable + tombstone; both journaled
  (`credential.changed` event, payload = metadata only).

## 5. Event/projector strategy

- The journal (already transactionally sound — Verified) becomes canonical: the projector folds
  events into the overlay/catalog; per-endpoint overlay merges are retired gradually (each M1+
  slice moves one family). `rebuild-state` wipes derived state and replays — the acceptance test
  is byte-equal read-model output (10-ACCEPTANCE §4).
- Record-only verbs get effects in the projector or get honest UI labels; no third state.
- Journal remains append-only; corrections are supersession events (existing law, spec/04 UC-4).

## 6. Semantic memory

- sqlite-vec (bundled extension) over segments/claims/comments/docs; index rows carry
  `(object_ref, chunk_hash, embedding, provider_id, model, dims, indexed_at)`.
- Index lifecycle: build/reindex as jobs; provider/model change ⇒ new index generation, old kept
  until swap completes (no half-migrated index); `index.*` events; staleness surfaced on the Ask
  page ("index covers N of M documents, last built …").
- Ask: retrieval (vector + LIKE union) → optional model answer in a later slice; every sentence
  keeps the existing citation contract (Verified shape: `ask_answers` / `ask_answer_sentences`).
- Dormancy: no embed provider ⇒ Ask states it and falls back to exact search — same honest pattern
  as the model boundary.

## 7. Observability

- `/api/health` (live mode) aggregates: store present/writable, journal writable + last event age,
  projector lag, jobs (queued/running/failed-24h), providers (`engine/status` pattern), disk free,
  vault reachable, instance mode. The fixture providers table stops feeding it.
- Cost ledger: real `cost.recorded` events → `/ops/costs` (page exists — Verified; re-pointed).
- Runs: real job/run rows → `/ops/runs` (page exists; re-pointed).
- Structured logs: one JSON line per request/job transition (request id, actor, route, ms, outcome)
  to a rotating local file; surfaced tail on `/ops`.

## 8. What this architecture deliberately avoids

- **No multi-tenant machinery now** — one show, from data. The seams (profile-driven prefix,
  symbolic authorities, store paths in env) are kept clean so W6-style tenancy remains possible.
- **No queue infrastructure** (Redis/Celery) — one worker thread on SQLite is sufficient for one
  owner on one machine; the jobs table is the contract, the executor is swappable later.
- **No microservices, no separate embedding service** — everything in the one process the Mac mini
  runs; the provider boundary is where scale-out would happen if ever needed.
- **No auth until the exposure milestone** (D-J) — the trust boundary is the network (09 §5).
- **No new frontend framework, no design-system change** — the SPA shell, tokens, and gates stay;
  new surfaces are new routes in the existing idiom (with route-level lazy loading introduced for
  the new heavy surfaces, and the 350KB budget made a real CI gate).
