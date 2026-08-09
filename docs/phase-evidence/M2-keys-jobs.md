# M2 — keys + jobs: shipped and verified (2026-07-26)

Slice per `07-WORKING-MVP-EXECUTION-PLAN.md` §M2. Gates fully green at close:
`bash tools/ci.sh --fast` — **617 API tests** (was 577), **299 client tests**
(was 298), determinism, contracts in sync (`export_openapi.py` re-run;
event-map + vocabulary + decision-types extended, all drift gates green).

The owner's live store (`var/data`, prefix `sk`) was **never touched**: all
mutation testing ran against a scratchpad copy; the live API was restarted on
the M2 build at close and its data verified intact (journal still 15 lines,
`sk-e001` both slots filled). The three connections render `not-connected`,
waiting for the owner's real keys.

## What shipped

**Credential vault (06 §4).** `engine/vault.py` (AES-256-GCM; key file
`~/.deewan/vault.key`, 0600, created on first use, `DEEWAN_VAULT_KEY_PATH`
override) + `busclient/secrets.py` (ciphertext versions in the overlay;
enter/rotate = one path, new version supersedes; revoke = tombstone; masking
happens before storage). The journal carries metadata-only
`connection.changed`; the secret never reaches journal, catalog, or any
response — pinned by `test_vault.py` (12 tests). Restore honesty: backups tar
`var/` (ciphertext, no key) — decryption after a key-less restore fails with
re-entry instructions, and the Connections page banner says so up front.

**Write door.** `connection-change` (declared in decision-types since WP0,
unwired until now) carries all of it: `reconnect` (enter/rotate + optional
non-secret config), `revoke` (note required), `probe`. The pasted secret
lives only in the request's `params` — never persisted (decisions rows and
journal payloads are declared-field-trimmed; verified before building).

**Provider registry (06 §3).** `engine/models.py` gains
`OpenAICompatProvider` — one wire class for OpenAI/DeepSeek/local Ollama,
chat + embeddings (`EmbeddingResult`), plus the `embed` tier for M4. Spend
caps are now **per provider** (`_spend_by_provider` ledger; env
`DEEWAN_MODEL_SPEND_CAP_<NAME>` override, shared cap as default) — one
runaway provider caps itself without silencing the others.
`engine/registry.py` resolves connection → provider, **vault key first, env
as the bootstrap override**, and `/api/engine/status` now reports the
vault-aware truth.

**Connection probe.** One real, cheapest call (1 fast-tier token; 1 quota
unit `videos.list` for YouTube), recorded through the runs fold with its true
cost + a `cost.recorded` journal event, stamped on the row
(`last_probe_at`/`last_ok_at`), named outcome either way
(`test_registry.py`, 9 tests).

**Job runner (07 §M2).** The `runs` family is **born event-sourced**:
`run.queued/started/progress/finished/failed` payloads carry the full row,
fold = `INSERT OR REPLACE` through `projector.apply_event` — the same single
trim→fold→journal path as episodes (M1). The M0/M1 direct writers
(`intake.py` ingest run, `analysis.py` pass runs) moved onto the fold; replay
applies OVER the base rather than wiping, so pre-M2 rows with no events
behind them survive rebuild (the owner's real history is not hygiene fodder).
One worker thread + stall watchdog (`busclient/jobs.py`), startup
reconciliation (running → failed "interrupted", retriable), cooperative
cancel, retry re-queues the SAME run id with `retries+1` (one page, whole
story). `ops-slow-test` is the owner's no-stakes job. 12 tests in
`test_jobs.py`, including byte-equal rebuild of job rows.

**Deviation, documented:** the plan's "new `jobs` table" is the existing
`runs` table — it already had every needed column, the `job-<ulid>` id
convention, endpoints, ops UI, and the declared `run.*` events pointing at
it. A second table would have duplicated all of that to satisfy a noun.
`cancelled` joined the `runState` vocabulary; `run.queued` joined the event
map (a queued job must survive rebuild); `run-cancel` + `job-start` joined
decision-types.

**YouTube config (playlist, not channel).** `busclient/engine_config.py` —
overlay-resident non-secret config, written through the same
`connection-change` decision as the key it scopes, allowlisted per connection
(`youtube.playlist_id`, `openai-compat.base_url`), rendered on the card.
Why not `config_fields`: that surface is catalog display machinery with zero
seeded rows on a real instance and no live-catalog migration path
(`test_engine_config.py`, 4 tests). Harvest itself stays M3; the playlist id
is waiting for it.

**Settings UI.** `ConnectionsPage` is real: enter/rotate (password input,
typed key never echoed — unit-pinned), test connection (server's bilingual
verdict + true cost inline), revoke (note required), per-connection config
fields. OAuth/adapter cards still carry no buttons — there is still no key a
browser could enter for them. `RunsPage` gains "Start a slow test job";
`RunPage` gains Cancel/Retry. All surfaces live-update over SSE (the lane the
P0 fix opened).

## Verified on the deployed stack (scratch copy of the owner's store)

- Wrong key break-it: entered `sk-ant-…WRONG…1234` → stored masked `····1234`
  → probe made a **real call to api.anthropic.com** → 401 → "The provider
  rejected the key (401/403). Check it — copy it whole, no stray spaces — and
  re-enter it." → recorded as a failed `OPS-PROBE` run.
- Slow job on the real worker thread: start (6×2s) → `running, step 2/6`
  mid-flight → cancel → `cancelled` → retry → same id, `retries: 1`, ran to
  `done`.
- Kill break-it: 30-step job, `kill -9` the API at `step 3/30` → restart →
  `failed / "interrupted: the app stopped while this job was running"` →
  retry → queued, `retries: 1`.

## Owner test script (black-box, ~10 minutes)

1. **Settings → Connections.** Three cards, all honestly "not connected",
   each saying what it permits and what stops without it.
2. **Enter your real Anthropic key** → the card shows `····` + last 4 only.
   Reload the page — still masked. You will never see that key again.
3. **Test connection** → a real one-token call; the result names itself
   either way, with its cost (fractions of a cent).
4. **Break it:** rotate to a wrong key (flip one character) → Test → it must
   say the provider rejected it and what to do. Rotate back.
5. **YouTube card:** enter the Data-API key AND the show's playlist id
   (playlist, not channel). Test connection. Harvest arrives in M3.
6. **Operations → Runs → "Start a slow test job"** → watch it walk 6 steps
   live, no reload. Cancel mid-walk → it settles as cancelled, neutral, not
   red. Retry → same job id, retries counts 1, runs to done.
7. **Break it:** start the job again, kill the app mid-walk
   (`Ctrl-C` the API), restart (`bash api/run.sh`) → the run says failed —
   "interrupted" — and Retry works.
8. **Revoke** a key you don't want stored (reason required) → the card says
   revoked; the history shows an entry, not an absence.

## Carried forward

- `provider.state_changed` events: M8 (health transitions as a state
  machine). `config.changed` effect for the generic config surface: M8.
- Embeddings are wired at the provider level only — nothing calls `embed()`
  until M4's semantic memory.
- The worker is single-threaded by design (06 §2); parallel lanes are a
  post-MVP concern.
- Probe of `con-openai-compat` requires a base URL (card field or env);
  without it the probe names the missing half rather than guessing.
