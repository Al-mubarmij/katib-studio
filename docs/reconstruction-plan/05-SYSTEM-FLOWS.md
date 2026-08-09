# 05 — System Flows (Target State)

This document draws the thirteen flows the reconstructed Deewan must support, as target-state
diagrams that mark which components already exist in the snapshot and which are proposed.
Everything labeled **EXISTING** is verified against the code at the cited `file:line`; everything
labeled **NEW** is a Proposal from the reconstruction decisions (D-A … D-L) and the
owner-testable slice plan (M0–M9, Rev 2) in `00-EXECUTIVE-BRIEF.md` /
`07-WORKING-MVP-EXECUTION-PLAN.md`. Owner corrections bind throughout: no transcription or ASR
exists anywhere in these flows (O5), no demo mode or fixture path exists in the product (O6),
and new surfaces ship English chrome (O1). A component marked
EXISTING is not necessarily *wired* today — the harvester fetch code exists with zero callers
(`api/deewan_api/engine/harvester.py`), and `submitArtifact` exists with zero UI call sites
(`app/src/lib/api.ts:219`) — the flows below show where the missing wiring goes.

**Legend.** In flowcharts, green/bold nodes are NEW (proposed), grey nodes are EXISTING code;
where a diagram type cannot carry styling (sequence diagrams), participants and notes carry an
explicit `NEW` / `EXISTING` suffix. "Write door" always means the single writer:
`busclient` under `BEGIN IMMEDIATE` with idempotency inside the lock
(`api/deewan_api/busclient/store.py:168`, enforced by `test_one_write_door.py`).

---

## Flow 1 — System context

Target deployment is a Mac mini M4 on a private Tailscale tailnet (D-J: bind 127.0.0.1, Caddy
in front, no public exposure pre-auth). The SPA, FastAPI service, SQLite stores, and journal all
exist today (`app/`, `api/deewan_api/`); the vault, provider registry, job runner, projector,
and semantic index are NEW. The model client with its spend cap exists but is dormant without a
key (`api/deewan_api/engine/models.py:87,134`), as is the YouTube fetch code
(`api/deewan_api/engine/harvester.py`).

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  subgraph TAILNET["Tailscale tailnet — private trust boundary"]
    BR["Browser on MacBook or phone — EXISTING SPA client"]
    subgraph MINI["Mac mini M4 — deployment host"]
      CADDY["Caddy reverse proxy — LAN block, tailscale cert"]
      SPA["React 19 SPA — Vite, TanStack Router"]
      API["FastAPI service — 112 read routes, write door"]
      subgraph ENG["Engine and background machinery"]
        JOBS["Job runner — jobs table + worker thread"]
        PROJ["Projector — journal fold, rebuild-state"]
        HARV["Harvester fetch — YouTube Data API v3 client"]
        MEM["Semantic memory — embeddings + retrieval"]
        REG["Provider registry — tiers fast, deep, embed"]
        MODC["Model client with spend cap"]
        OLL["Local Ollama — optional chat and embeddings"]
      end
      subgraph STATE["State on disk"]
        CAT["SQLite catalog store"]
        OVR["SQLite overlay store + events mirror"]
        JRN["journal.jsonl — append-only"]
        VLT["Credential vault — AES-GCM table, 0600 key file"]
        IDX["sqlite-vec semantic index"]
        UPL["Uploaded originals staging"]
      end
    end
  end
  YT["YouTube Data API v3"]
  ANT["Anthropic API"]
  OAI["OpenAI-compatible endpoint"]

  BR --> CADDY --> SPA
  SPA -->|"GET reads + SSE"| API
  SPA -->|"POST via write door"| API
  API --> CAT
  API --> OVR
  API -->|"post-commit flush"| JRN
  API --> JOBS
  JOBS --> HARV --> YT
  JOBS --> MEM --> IDX
  MEM --> REG
  REG --> VLT
  REG --> MODC
  MODC --> ANT
  MODC --> OAI
  MODC --> OLL
  PROJ --> JRN
  PROJ --> OVR
  API --> UPL

  class JOBS,PROJ,MEM,REG,VLT,IDX,OLL newc
  class BR,CADDY,SPA,API,HARV,MODC,CAT,OVR,JRN,UPL extc
```

## Flow 2 — First-run setup

Today a fresh install is a dead end: `/api/auth/status` honestly reports
`{store_present:false, seeded:false}` and login returns a 503 telling the owner to "seed the
archive" — which only the fixture generator can do (`api/deewan_api/routers/auth.py:47`,
runtime-verified this run; V3). The target flow (D-A, slice M0) makes empty-store the ONLY
starting state: a NEW bootstrap endpoint, valid only while the store is empty, creates the owner
and show profile through the write door, then the wizard offers vault → providers → sources —
all optional and skippable, since model keys arrive from the owner when needed (O9). There is no
demo mode and no fixture path anywhere in the product (O6): the fixture generator survives only
inside the automated test suite.

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A(["Fresh install — empty data dir"]) --> B["API boots against empty store — EXISTING"]
  B --> C["GET /api/auth/status reports store_present false — EXISTING"]
  C --> E["POST /api/bootstrap — NEW, valid only while store empty"]
  E --> F["Write door creates owner user + show profile manifest"]
  F --> G["Vault setup — optional and skippable; model keys arrive from the owner later (O9)"]
  G --> H["Provider registry — assign tiers fast, deep, embed — optional"]
  H --> I["Connection test per provider — live round-trip"]
  I --> J["Add YouTube source — playlist preferred — optional"]
  J --> K(["Usable empty instance — login works, pages render honest empty states, zero synthetic rows (O6)"])
  I -->|"test fails"| N["problem+json with recovery hint — retry or skip"]
  N --> H

  class E,F,G,H,I,J,N newc
  class A,B,C,K extc
```

## Flow 3 — Source configuration and harvesting

The fetch half exists — but only at *channel level*: `engine/harvester.py` implements real
YouTube Data API v3 calls (`fetch_recent_video_ids`) yet is dormant (no key configured) and
`harvest_channel` has zero callers; its docstring references a `busclient.harvest` module that
does not exist (V6). **Playlist-scoped fetch is NEW** — and it is the correct default for the
real show, which is a program on the shared AlarabyTube channel
(`docs/PRODUCTION_SETUP.md:78-83`): harvesting the channel would pull all of AlarabyTube. The
persistence half, the source records, the job wrapping, and every UI surface are NEW (D-C.4,
D-E, slices M2–M3 — analytics is core, O2). Progress rides the EXISTING SSE spine
(`api/deewan_api/notify/sse.py`), which becomes real-event-only once the fixture heartbeat is
deleted in M0 (O6).

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Sources page — add channel, playlist, or video — NEW UI"] --> B["POST source config via write door — NEW verb"]
  B --> C["source record persisted + journal event"]
  C --> D["Harvest now button — NEW"]
  D --> E["Enqueue harvest job — NEW job runner, state queued"]
  E --> F["Worker picks job — state running"]
  F --> G["engine harvester channel-level fetch — EXISTING fetch_recent_video_ids"]
  F --> G2["playlist-scoped fetch (playlistItems) — NEW, default for the shared channel"]
  G --> H["busclient harvest persistence — NEW, the missing module"]
  G2 --> H
  H --> I["Videos, stats, comments written via write door in pages"]
  I --> J["HarvestBatch receipt row + per-page progress events"]
  J --> K["SSE run.progress to SPA — EXISTING spine"]
  K --> L{"Outcome"}
  L -->|"complete"| M(["Job succeeded — sources page shows counts + last-harvest time"])
  L -->|"quota or network error"| N["Job failed — problem detail stored on job row"]
  N --> O["Retry verb — re-enqueue from last completed page token"]
  O --> E
  G -->|"partial page failure"| P["Record failure, continue next page — failure count on receipt"]
  P --> H

  class A,B,C,D,E,F,G2,H,I,J,L,M,N,O,P newc
  class G,K extc
```

## Flow 4 — Upload, parsing, correction, pairing, and filing

This is the one real end-to-end vertical in the snapshot (V2) and it is kept intact: chunked
upload with preflight and resume (`routers/uploads.py:33-106`), `batch-create` through the
actions door (`busclient/intake.py:495`), classification bands with auto-accept at 0.90
(`ingest/classify.py:35,42`), regex analysis passes NLP-05/06 writing real claims and provenance
at intake (`busclient/analysis.py`), and the pairing bench verbs `pairing-confirm`, `re-pair`,
`not-this-one`, `quarantine-resolve`, `mark-lost` (`busclient/actions.py`). NEW (D-H, D-L, and
the two-document model O4/GAP-2/GAP-3, slice M1): document role is the two-value
`research | script` field — the transcript role is gone, since no transcription exists in this
scope (O5) — and the bench confirms **role + episode together**, with the role staying
owner-correctable forever after. Episode matching gains **title-similarity suggestions** against
the episode spine (suggestions only; the owner confirms): the owner's real files are named by
title («حتمية الحرب.docx», «الحلقة 35.docx»), not by ids, so the `awk-` id regex hardcoded in
`refs.py:25-31`, `ingest/classify.py:276`, and `app/src/lib/intake.ts:353` is replaced by
profile-driven patterns plus title matching. The correction loop is closed — a re-pair or
re-classify triggers an analysis re-run job and a claim correction/supersede effect.

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Drop files on Intake page"] --> B["POST uploads preflight — dedupe by sha256"]
  B -->|"known hash"| C["Marked duplicate — never re-uploaded"]
  B -->|"new"| D["POST begin upload, then chunk loop with offset + resume"]
  D --> E["Upload watchdog — stalled chunks retried — EXISTING"]
  E --> F["POST actions batch-create — write door, idempotency nonce"]
  F --> G["Parse + classify each file — role research or script + episode bands"]
  G --> TS["Title-similarity suggestions against the episode spine — NEW (GAP-3)"]
  G --> H["Analysis passes NLP-05 dates + NLP-06 statistics — claims, runs, provenance written"]
  H --> I{"Disposition per file"}
  TS --> K
  I -->|"score at least 0.90"| J["Auto-filed to episode"]
  I -->|"ambiguous"| K["Unresolved — pairing bench confirms role + episode over ranked candidates"]
  I -->|"unreadable or unclassifiable"| L["Quarantine with bilingual reason"]
  I -->|"same hash"| C
  K --> M["Bench verbs — pairing-confirm, re-pair, not-this-one — 20-step undo"]
  L --> N["Quarantine verbs — quarantine-resolve, mark-lost"]
  M --> J
  N --> J
  J --> O(["Document filed — visible in library and workspace"])
  M --> P["Re-pair after filing — NEW correction loop"]
  P --> Q["Analysis re-run job — claims superseded, never silently mutated"]
  Q --> R["claim.corrected effect via projector — journal is the record"]
  R --> O

  class P,Q,R,TS newc
  class A,B,C,D,E,F,G,H,I,J,K,L,M,N,O extc
```

## Flow 5 — Semantic memory and index lifecycle

There is no embeddings, vector, or semantic code anywhere in the snapshot (V5, grep-verified);
search is SQL LIKE (`read_models/misc.py:205-274`) and Ask is LIKE over claims
(`read_models/ask.py:29-73`). The whole memory subsystem is NEW (D-F, slice M4): `engine/memory.py`
behind the same dormant-capable provider boundary as `models.py`, a sqlite-vec index over
docs/segments/claims/comments, and indexing as jobs. The LIKE lane is kept permanently as the
degraded fallback, so retrieval failure degrades honestly instead of breaking Ask.

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Content committed — document filed, claim written, comment harvested"] --> B["Enqueue embed job for new rows — NEW"]
  B --> C["Worker batches texts to embed tier provider"]
  C --> D["Vectors written to sqlite-vec index, stamped with index version"]
  D --> E["Index version records provider + model + dimension"]
  F["Embedding provider or model changed in registry"] --> G["Old index marked stale — queries keep serving it"]
  G --> H["Reindex job — full re-embed into new index version"]
  H --> I["Atomic switch to new version, old version dropped"]
  I --> D
  J["Ask or search query"] --> K{"Semantic index healthy and current?"}
  K -->|"yes"| L["Vector retrieval with citations — NEW Ask retrieval mode"]
  K -->|"no or provider down"| M["Fallback to LIKE search — EXISTING lane, response marked degraded"]
  L --> N(["Answer with source chips — every hit resolves a Why panel"])
  M --> N
  C -->|"provider error"| O["Job failed — retry with backoff, index stays at last good version"]
  O --> B

  class A,J,M extc
  class B,C,D,E,F,G,H,I,K,L,N,O newc
```

## Flow 6 — Human–AI drafting and review

The review half exists and is tested: `submitArtifact` server-side with base-version conflict
detection, version history, diff, gates and decision ceremonies (V7). What is missing is every
entry point: the frontend function has zero call sites (`app/src/lib/api.ts:219`), the workspace
is explicitly a read surface (`app/src/routes/WorkspacePage.tsx:11-14`), and model drafting
raises "prompt not implemented" even with a key (`engine/passes.py:141-173`). NEW (D-G, slices
M5–M6): a draft editor on the Draft tab (M5, manual-first), NLP-01 implemented, and
retrieval-grounded generation (M6) where every artifact is born-cited — carrying its run id and
retrieved sources — then flows through the existing gate and decision machinery. Grounding is
**two-scope** (GAP-8): the episode's own research documents are the primary scope; the whole
archive (claims, prior segments) is the secondary scope for continuity ("have we said this
before?"); the receipts cite the two scopes separately, so an assertion grounded only in archive
context is visibly not from this episode's research. GEN-01 is a NEW generation pass id; NLP-01
remains claim *extraction* on the `deep` tier per `engine/passes.py` MODEL_BACKED_PASSES —
doc 02 §6.1 is the authority.

```mermaid
sequenceDiagram
  participant H as Human editor
  participant UI as Draft tab editor — NEW
  participant API as FastAPI write door — EXISTING
  participant MEM as Semantic memory — NEW
  participant MOD as Model client via registry — EXISTING client, NEW routing
  participant ST as Store + journal — EXISTING

  H->>UI: Request draft for episode segment
  UI->>API: POST draft job
  API->>MEM: Scope 1 retrieval — this episode's research documents, primary grounding
  API->>MEM: Scope 2 retrieval — whole-archive claims and prior segments, continuity
  MEM-->>API: Ranked passages with refs, tagged by scope
  API->>MOD: GEN-01 draft prompt with both scopes — spend cap checked first
  MOD-->>API: Draft text with per-line source refs
  API->>ST: Write artifact version + run row — born-cited, run id attached, scopes cited separately
  ST-->>UI: SSE artifact event — draft appears with citation chips
  H->>UI: Edit draft text
  UI->>API: POST submitArtifact with base_version
  alt base version still current
    API->>ST: New version committed + journal event
    ST-->>UI: Version history and diff update — EXISTING read surfaces
  else concurrent edit happened
    API-->>UI: 409 problem+json — supersede flow, re-apply on latest
  end
  H->>UI: Send to gates
  API->>ST: Gate ceremony + decision records — EXISTING
  alt gate rejects
    UI-->>H: Rejection with reasons
    H->>UI: Retry — new draft job, previous version retained
  else gates pass
    ST-->>UI: Approved version — immutable trail of every draft and edit
  end
```

## Flow 6a — The new-episode lifecycle (research-only → scripted → aired/linked)

All NEW (O4/GAP-1, slices M1/M3/M5). A new episode starts with **research only** — no script,
no YouTube link — and that is a normal lifecycle state, not an error. The script is written in
the composer (Flow 6) or imported through intake (Flow 4). The system never watches the video:
by the script-as-aired law (O5/GAP-4), attaching the YouTube link after airing is the event
that flips the script's statements from *drafted* to *aired*. Linking is freely reversible —
owner control (O8).

```mermaid
flowchart LR
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px

  A["New episode created with research only — M1"] --> ST1["state: in-development — a normal state, not an error (GAP-1)"]
  ST1 --> R["Research attached and readable in the Reader"]
  R --> C["Script written in the composer (M5) or imported via intake (Flow 4)"]
  C --> ST2["state: scripted"]
  ST2 --> G["Gates run + script exported — the episode airs outside the system"]
  G --> L["Owner attaches the YouTube link — from the M3 harvest or by URL"]
  L --> ST3["state: aired/linked — script-as-aired law applies (O5): its statements now count as said on air"]
  ST3 --> U["Unlink or relink freely — owner control (O8)"]
  U --> L

  class A,ST1,R,C,ST2,G,L,ST3,U newc
```

## Flow 7 — Provenance and Why resolution

The chain is the doctrine made mechanical, and it exists: every rendered value resolves
`/api/why` to a provenance record, which links a run, which names a pass and its sources
(`routers/why.py:30-38`, `read_models/provenance.py:143`; 19,473 fixture values verified to
resolve). Absence is always rendered, never 404ed. The four honest absence kinds below are a
synthesis (Inference) of existing behavior: unknown ref → "provenance incomplete — this is a
defect" panel (`read_models/provenance.py:99,32`); broken receipt hop rendered as a broken chain
(`routers/why.py` docstring, spec 09); unsourced claim → hollow chip with fix affordances (spec
09 §3); store degraded → degraded payload (`degraded.py`). NEW work is only making live-mode
values flow through the same chain the fixtures already honor.

```mermaid
flowchart LR
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Rendered value — score, verdict, confidence chip"] --> B["Why panel — GET /api/why with measure ref"]
  B --> C{"Provenance row found?"}
  C -->|"yes"| D["Provenance record — method, inputs, thresholds"]
  D --> E["Run row — when, actor, cost, pass id"]
  E --> F["Pass definition — NLP-05, NLP-06, later NLP-01"]
  F --> G["Source chain — document segment, snapshot, origin"]
  G --> H(["Every hop is a link — chain copies as citation block"])
  C -->|"no"| I["Absence kind 1 — provenance incomplete, rendered as a defect panel"]
  G -->|"hop target missing"| J["Absence kind 2 — broken receipt hop, red card with retry"]
  D -->|"claim has no source"| K["Absence kind 3 — unsourced claim, hollow chip + attach-source affordance"]
  B -->|"catalog store unavailable"| L["Absence kind 4 — degraded payload, store down stated plainly"]

  class A,B,C,D,E,F,G,H,I,J,K,L extc
```

## Flow 8 — Write door, event log, projector, and read models

The write door is verified craft (V1): one writer, `BEGIN IMMEDIATE` taken up front so nonce
check → effect → nonce store serialize against all writers (`busclient/store.py:168`), the
events mirror rides the same transaction, and the journal line is staged in memory and flushed
only after commit — a rollback discards it, so a ghost journal line is impossible
(`busclient/journal.py:98-106`, `store.py:171`). SSE polls the committed events mirror
(`notify/sse.py`, `read_models/journal.events_since`). NEW (D-B — rides inside M1, the first
slice that makes its effects owner-visible): the projector makes the journal canonical — a fold
in `busclient/projector.py` derives the overlay read models, and `/api/ops/rebuild-state`
replays the journal from empty to reproduce them.

```mermaid
sequenceDiagram
  participant SPA as SPA — EXISTING
  participant R as Router endpoint — EXISTING
  participant BC as busclient action — EXISTING
  participant DB as SQLite rw connection — EXISTING
  participant J as journal.jsonl — EXISTING
  participant SSE as SSE poller — EXISTING
  participant PRJ as Projector — NEW

  SPA->>R: POST verb with idempotency nonce
  R->>BC: dispatch action
  BC->>DB: BEGIN IMMEDIATE — write lock taken now
  BC->>DB: nonce lookup in nonces table
  alt nonce already stored
    DB-->>SPA: replay stored status + body — no double effect
  else first time
    BC->>DB: effect writes + event row in events mirror
    BC->>BC: journal line staged on connection buffer
    BC->>DB: store nonce with response
    BC->>DB: COMMIT
    BC->>J: flush staged lines — only after durable commit
    BC-->>SPA: 200 with receipt
  end
  SSE->>DB: poll events_since last id
  DB-->>SPA: new events streamed — UI overlays update
  Note over PRJ: NEW — journal becomes canonical
  PRJ->>J: fold declared payloads in order
  PRJ->>DB: derive overlay read-model rows — config effects applied here
  Note over PRJ,DB: POST /api/ops/rebuild-state replays journal from empty store and diffs counts
```

## Flow 9 — Background jobs and user-visible status

The snapshot has zero background-job machinery — everything is request-scoped, and today SSE
emits a synthetic heartbeat labeled `evt-fixture-*` (`notify/sse.py:38-53`; V8) — deleted in M0,
since no fixture path survives in the product (O6). The job runner is NEW and deliberately
boring (D-D, slice M2): a `jobs` table plus one worker thread
in the API process, no Celery or Redis. It is what finally makes the `retry` and `rerun` verbs
real instead of decision-record-only (`busclient/actions.py:26-54`), and it gives every
long-running thing — harvest, embed, backup, draft — the same visible state machine.

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Verb enqueues job via write door — job row + journal event"] --> Q["state queued"]
  Q --> W["Single worker thread claims oldest runnable job"]
  W --> RUN["state running — heartbeat column updated each step"]
  RUN --> P["Progress events over SSE spine — EXISTING transport"]
  P --> UI["Ops runs page + per-surface status chips read real job rows"]
  RUN --> S(["state succeeded — result ref on job row"])
  RUN --> F["state failed — problem detail stored, visible verbatim in UI"]
  Q --> C["state cancelled — cancel verb, honored between steps"]
  RUN --> C
  F --> RT["retry verb — REAL now — new attempt row links to prior"]
  RT --> Q
  WD["Stall watchdog — heartbeat older than threshold"] --> RUN
  WD -->|"stalled"| F
  X["API restart"] --> Y["Jobs left running are marked failed with restart reason — no zombie state"]
  Y --> F

  class UI,P extc
  class A,Q,W,RUN,S,F,C,RT,WD,X,Y newc
```

## Flow 10 — Provider routing, refusal, fallback, and spend limits

The spend guard exists and is enforced before any network call — a process-cumulative circuit
breaker that refuses the call once the cap is reached (`engine/models.py:87,134`), with a hard
per-call output-token clamp. What is NEW (D-C.3, D-C.5, slice M2): the registry that maps
capability tiers (fast / deep / embed) to configured providers — Anthropic, OpenAI-compatible
wire (covers DeepSeek and hosted others), local Ollama — the vault that feeds it keys, fallback
routing on refusal or malformed output, and a persisted cost ledger replacing the in-process
accumulator. Degraded results always say so; nothing silently downgrades.

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Caller needs a capability — fast, deep, or embed"] --> B["Registry resolves tier to provider + model — NEW"]
  B --> C["Vault decrypts key in memory only — NEW"]
  C --> D["Spend cap check BEFORE network — EXISTING guard"]
  D -->|"cap reached"| E["ModelBudgetExceeded — problem+json, no call made"]
  D -->|"under cap"| F["Provider call with output-token clamp — EXISTING"]
  F --> G{"Response"}
  G -->|"ok"| H["Cost recorded to ledger — cost.recorded event, NEW persistence"]
  H --> I(["Result returned with run id"])
  G -->|"timeout or 5xx"| J["Retry same provider with backoff — bounded attempts"]
  J --> F
  G -->|"refusal or malformed output"| K["Fallback to next provider in tier — NEW routing"]
  K -->|"fallback available"| F
  K -->|"tier exhausted"| L["Degrade honestly — operation fails or falls to non-model lane, marked degraded"]
  E --> M["Ops page shows spend vs cap — raise cap is an explicit config-change effect"]

  class B,C,H,J,K,L,M newc
  class A,D,E,F,G,I extc
```

## Flow 11 — Failure, retry, recovery, and rollback

The transactional core already fails safe: an exception mid-write rolls back the store and
discards the staged journal lines, so no ghost event can outlive its transaction
(`busclient/store.py` rollback path, `_discard_journal` in `journal.py`). The other three lanes
are NEW: replay-on-restart depends on the projector (D-B), stall recovery on the job runner
watchdog (D-D), and corruption recovery on real backups (D-I) — today the `backups` table is
fixture display data and no backup code exists (V8).

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  subgraph LANE1["Crash mid-write — EXISTING"]
    A["Exception inside write transaction"] --> B["ROLLBACK — no partial rows"]
    B --> C["Staged journal lines discarded — no ghost event"]
    C --> D(["Client gets problem+json — safe to retry with same nonce"])
  end
  subgraph LANE2["App restart — NEW"]
    E["API process restarts"] --> F["Projector verifies overlay against journal head"]
    F -->|"consistent"| G(["Serve immediately"])
    F -->|"divergent"| H["Rebuild-state — replay journal fold from empty, diff counts"]
    H --> G
  end
  subgraph LANE3["Job stall — NEW"]
    I["Running job heartbeat goes stale"] --> J["Watchdog marks job failed with stall reason"]
    J --> K["User sees failed state + retry verb — new attempt linked to old"]
  end
  subgraph LANE4["Store corruption — NEW"]
    L["SQLite integrity check fails or store unreadable"] --> M["API serves degraded payloads — EXISTING honesty lane"]
    M --> N["Restore latest verified backup — manifest counts and shas checked"]
    N --> O["Journal since backup replayed by projector"]
    O --> P(["Store current again — restore drill is a rehearsed op, not a hope"])
  end

  class A,B,C,D,M extc
  class E,F,G,H,I,J,K,L,N,O,P newc
```

## Flow 12 — Export, backup, transfer, and restoration on the Mac mini

All NEW (D-I): a minimal one-command tar backup lands as early as M1 — with no fixtures, the
real archive is the only copy from day one (GAP-9) — and the full backup job, restore drill,
and migration UI land in M8. The snapshot has no backup, export, or restore code, and the Ops
page's "backup: done" is fixture display (V8, §1). Backup becomes a job: `sqlite3 .backup` for a
consistent store copy, plus the journal and uploaded originals, tarred with a manifest of row
counts and file shas. Restore is a verified drill, and the same artifact is the MacBook→Mac mini
migration path — restore on the mini, run the drill, point the browser at the tailnet name.
**Artifact export** ships earlier, with the composer in M5: an "export approved draft" step that
produces a file (md/docx) plus a receipts sidecar (runs, providers, source refs), with
byte-identical re-export for the same version (acceptance row 13, doc 10) — drawn here because
it shares the manifest/sha discipline.

```mermaid
flowchart TB
  classDef newc fill:#dff5e6,stroke:#1a7f4b,stroke-width:2px
  classDef extc fill:#eef1f5,stroke:#64748b

  A["Backup verb or schedule — enqueues backup job"] --> B["sqlite3 online backup of catalog + overlay stores"]
  B --> C["Copy journal.jsonl + uploaded originals"]
  C --> D["Write manifest — table row counts, file sha256s, app version, timestamp"]
  D --> E["tar archive assembled — backup.recorded event with size + sha"]
  E --> F["Copy to second disk or destination host"]
  F --> G{"Restore drill — run against scratch dir"}
  G -->|"counts and shas match manifest"| H(["Backup verified — Ops shows real last-verified time"])
  G -->|"mismatch"| I["Backup marked unverified — job failed, alert on Ops page"]
  I --> A
  subgraph MIG["MacBook to Mac mini migration — same artifact"]
    J["Install Deewan on mini — empty store"] --> K["Restore verified tar — stores, journal, originals"]
    K --> L["Run restore drill + projector consistency check"]
    L --> M["Re-enter vault key material — keys never leave the source machine in backups"]
    M --> N(["Mini serves on tailnet — MacBook becomes a client"])
  end
  H --> J
  subgraph EXP["Artifact export — M5, with the composer"]
    X1["Export approved draft — export verb"] --> X2["File written (md/docx) + receipts sidecar (runs, providers, source refs)"]
    X2 --> X3(["Re-export of the same version is byte-identical"])
  end

  class A,B,C,D,E,F,G,H,I,J,K,L,M,N,X1,X2,X3 newc
```

---

## Cross-flow invariants

Five rules hold across all thirteen flows, restated here because every diagram silently assumes
them. (1) Every state change passes the single write door — including bootstrap, vault, job
enqueue, and backup verbs; no second writer is ever introduced. (2) Every long-running effect is
a job with a visible state; no fire-and-forget. (3) Every model-produced value carries a run id
and resolves a Why panel — generation inherits the provenance contract, not the other way
around. (4) Absence is rendered, never faked: no synthetic data exists anywhere in the product
(O6), degraded lanes say so, and
`/api/health` reports only real state (retiring the fixture `providers` banner, §1). (5) The
journal stays replayable end-to-end — the projector's rebuild-state is the standing proof, and
it is what makes flows 11 and 12 recovery paths instead of promises.
