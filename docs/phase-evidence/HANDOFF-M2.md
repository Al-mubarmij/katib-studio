# HANDOFF — start of M2 (keys + jobs), written at the close of the M1 session

Written 2026-07-25. Read this, then `docs/reconstruction-plan/HANDOFF.md` for
the binding owner rulings (never re-litigate) and `07-WORKING-MVP-EXECUTION-PLAN.md`
§M2 for the slice definition. M0 and M1 are shipped and verified:
`docs/phase-evidence/M0-real-start.md`, `M1-past-archive-in.md`,
`BLACKBOX-M0-M1.md` (the owner's script).

---

## ⚠️ P0 — BEFORE ANY M2 WORK: the owner's pairing-feedback bug

The owner is mid-black-box test on a **fresh instance** they bootstrapped
themselves: show «السان والكون», slug `san-kon`, **id prefix `sk`** — the
first real non-`awk` instance. They imported «هرمز.docx» + «مهرز.docx»,
created episode `sk-e001` «مهرز» from the bench, and paired BOTH documents
(script + research, including a role correction). Their report:
**"after pairing nothing happens."**

Read-only inspection of their live store (var/data, done at session close)
shows the WRITE SIDE IS CORRECT — so this is a UI feedback/refresh problem:

- overlay `episodes`: `sk-e001` «مهرز» stage=`scripted` ✓ (sync fired)
- overlay `documents`: `sk-doc-0002-script` role=script, `sk-doc-0001-script`
  role=research (doc-id suffix stays by the ids-are-permanent law), both ep=`sk-e001` ✓
- journal trail complete: episode.created → pairing.changed(script) →
  episode.stage_changed(in-development→scripted) → pairing.changed(research) ✓
- Rail screenshot from the owner shows both slots rendered filled.

**First task of the next session:** reproduce in the browser against their
live store (do NOT wipe `var/` — it is the owner's data now; take
`npm run backup` first). Establish what the owner should have seen after the
final pairing and why they perceived nothing. Ordered suspects:

1. **Bench does not empty/celebrate.** With every doc paired, does the
   unmatched list actually collapse to the "done" empty state
   (`intake.bench.done` / `empty.pairing`), or does stale query data linger?
   Check the explicit invalidation keys in `PairingPage.tsx` (INVALIDATE)
   AND the SSE lane end-to-end on a **`sk-` prefix instance**: `lib/sse.ts`
   resolves `invalidates` templates from `event-map.json` payload fields —
   verify `pairing.changed` / `episode.stage_changed` events actually arrive
   over `/api/events` and resolve to keys the open pages use.
2. **The progress line** ("N of M matched · K need you") — does it update
   after pairing? It derives from the intake overview/batch read models;
   verify `confirmed_by`-based counting refreshes.
3. **Episodes page** — does `sk-e001` show up in the list immediately for
   the owner (overlay merge is in place and API-verified; check the SPA
   query invalidation on `episode.created` — note `episode.created` is a
   NEW event type: confirm `qk.episodes()` (unfiltered) vs
   `qk.episodes({status:''})` key shapes actually match what the pages use —
   a `['episodes', {...}]` page key is NOT invalidated by `['episodes']`
   templates? TanStack prefix-matching DOES cover it, but the EpisodesPage
   key is `qk.episodes({ status: stage })` — verify).
4. **Toasts** — pair() shows a toast; did the ceremony/toast surface at all?
5. Grep `app/src` for any remaining `awk-` assumptions in client-side id
   handling (server side is prefix-clean and verified on `sk-`).

Also collect from the owner what they EXPECTED to happen — the black-box doc
(§2.2–2.3) promised: card leaves the list, slot fills, counter updates,
episode visible with both documents. Fix whatever broke that promise, add a
regression test (vitest for the invalidation path if that's the cause), and
append the finding to `M1-past-archive-in.md`.

## State of play

- Gates: `bash tools/ci.sh --fast` fully green at session close — 577 API
  tests, 298 client tests, determinism, contracts in sync
  (openapi regenerated via `cd api && .venv/bin/python export_openapi.py`).
- The owner's live store: `var/data/` (catalog + bus_state + journal.jsonl),
  prefix `sk`. Season-1 corpus files remain in `fixtures/samples/san3/`
  (28 real docx; removal from repo is the owner's open decision).
- Servers: `bash api/run.sh` (:8787) + `npm run dev` (:5173) — may still be
  running from this session; kill/restart freely (restart the API after any
  api/ code change; it does not reload).
- M1 architecture notes the M2 work must respect:
  - One write door: every mutation via `busclient/` behind
    `/api/decisions|/api/artifacts|/api/actions/*` (+ `/api/bootstrap`).
  - Projector families so far: episodes + claim corrections
    (`busclient/projector.py`, write = trim→fold→journal single code path;
    `POST /api/ops/rebuild-state`; equivalence + event-map drift gates in
    `api/tests/test_projector_equivalence.py`). Each new slice moves one
    family; **M2's jobs table should be born event-sourced** the same way.
  - Every event type emitted must be declared in `contracts/event-map.json`
    (payload = maximum field set; trimming enforced) — the drift gate fails
    otherwise; declared-but-unwired types need a slice tag in
    `NOT_YET_EMITTED`.
  - Id prefix is profile data: `show_id_prefix(catalog_conn)` in
    `busclient/ids.py`. No `awk-` literals in product code.
  - Intake persists document text as the `@v1` overlay `artifacts` row —
    Reader/search/backup depend on it.

## M2 scope (07 §M2 — keys + jobs)

Credential vault (AES-GCM at rest, key file outside backups —
`busclient/secrets.py` + `engine/vault.py` per 06 §4, enter/mask/test/rotate
in Settings, replacing the read-only `ConnectionsPage.tsx` fiction);
provider registry (`engine/models.py` gains `OpenAICompatProvider`;
capability tiers fast/deep/embed; per-provider spend caps on the existing
cap machinery); YouTube Data-API key + playlist config (playlist, not
channel); **the job runner** (new `jobs` table + one worker thread; states
queued/running/succeeded/failed/cancelled; SSE progress; retry/cancel; stall
watchdog — `run.*` event types are already declared and slice-tagged).
Everything dormant-capable: no key ⇒ honest "not configured" (O9 — keys
arrive from the owner only when reached).

**Ask the owner before building** (HANDOFF open decisions): the MVP provider
set — recommended Anthropic + one OpenAI-compatible wire class covering
DeepSeek/Ollama (chat + embeddings).

**Owner test at exit:** paste a key → "test connection" does a real call →
key never renders again (masked). Start a deliberately slow job → watch
progress → cancel → retry. Break-its: wrong key (named failure + recovery
hint); kill the app mid-job (restart → job honestly failed, retryable).

## Environment facts (cost time — don't rediscover)

- macOS/arm64: typecheck via `cd app && npx tsc -p tsconfig.app.json
  --noEmit`; `npm run verify` is broken under npm 10 — use
  `bash tools/ci.sh --fast`. API venv at `api/.venv` (python3.11).
- macOS filenames are NFD — normalize NFC before comparing
  `source_filename` strings.
- Browser-pane automation here is unreliable for coordinate clicks and
  screenshots lag; drive verification via `read_page` refs,
  `get_page_text`, and the API. Blind coordinate clicks DID mutate state
  through real doors in the M1 session — don't click blind.
- A stale HttpOnly session cookie after a store wipe renders a degraded
  shell instead of the wizard — `POST /api/auth/logout` clears it.

## Carried forward (not regressions)

- Document `title_ar` keeps its ingest-time wording after role correction
  (titles become editable with the composer, M5).
- Stage vocabulary still lists fixture-era production stages after the M1
  lifecycle three; rail/board cosmetics revisit in M3/M5.
- D-L profile-leak CI gate + second-profile drill: M9 (the `sk-` instance is
  already live proof of the mint/parse paths).
- `/ops` UI for rebuild-state: M8; endpoint exists and is tested.
