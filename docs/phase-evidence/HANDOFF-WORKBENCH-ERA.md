# HANDOFF — the Episode Workbench era (2026-07-31, final + hardened)

> **STATUS UPDATE (2026-07-31 afternoon session): §0 IS DONE — do not re-run it.**
> The five-persona walkthrough executed (episode sk-e010), the grand solution was
> synthesized, adversarially reviewed (Opus), and BUILT in two verified waves
> (11 lanes + orchestrator merge work). Landed and live-verified: Anthropic
> standard/deep-tier 400s fixed (`temperature` omitted — engine/models.py),
> workbench-pass self-deadlock fixed (no write txn across handler — jobs.py),
> httpx completion timeout 60→300s, rail CSS collapse fixed (380px exact),
> PassCard failure honesty (failed state + reason + Retry + Cancel + persisted
> `last_failed` on /passes), number-check dedupe 36→4 + citation-noise filter,
> doc list/detail version+word_count read-merge, production sheet gains
> titles/thumbnail/description, status honesty (overlay-aware failure banner,
> computed on read), research readable inside the workbench, English default
> chrome everywhere (appearance.ts + index.html + i18n.ts — owner ruling ×4),
> jargon/copy pass, cross-tab `["workbench"]` invalidation via event-map.
> Suite at close: API 742 passed / 1 skip · client 409+ · all gates green ·
> contract chain re-run (openapi + fixtures). Draft sk-e010 cleaned at v16
> (test note removed; duplicate takes left for the owner). Spend ~$0.72 total.
> §2 below is REWRITTEN with the confirmation-run results. Next priorities:
> owner bootstrap hour (§4.1) and the one remaining e2e failure mode (§2).

Supersedes `HANDOFF-NEXT.md` (its §2 constraints, §5 refused list and §4
inventory stay binding — everything else there is history). The current spec
is `docs/phase-evidence/DESIGN-workbench-20260731.md` (**amended = truth**).
Read the memory files `deewan-owner-rulings` and `deewan-workbench-era`
before any code. **Arabic UI is deferred unless the owner explicitly asks
for it** (D-027, owner ×3) — English chrome, Arabic is data only.

## 0. FIRST ACTION — the experience walkthrough (owner's explicit order)

Before deciding anything, fixing anything, or building anything: **find out
whether the product actually helps a writer write.** UI only. The backend
does not matter if the owner can't easily use it.

1. **Launch five persona subagents in parallel**, each driving the REAL app
   in the browser (servers are already running: web http://127.0.0.1:5173,
   API :8787, live store, login `monz`, English chrome). Personas:
   - **Product engineer** — does every control work, end to end? Where does
     the journey dead-end, 404, or silently no-op?
   - **UX designer** — hierarchy, clarity, flow: does the screen tell the
     writer what to do next? What's noise, what's missing, what's buried?
   - **UX engineer** — states, latency, feedback: loading/empty/error/undo
     honesty, mobile layout, does every click acknowledge itself?
   - **A user** — a non-technical person who just wants tonight's episode
     moving. Where do they get lost? What don't they understand?
   - **A scriptwriter who wants to WRITE** — the one that matters most.
     They sit down with the research and try to leave with a script.
2. **The scenario, identical for all five:** *"I have the intent of a new
   episode."* The owner RECENTLY UPLOADED a research file — find the most
   recently added research document in the live store (Library → research,
   sorted by recency, or `GET /api/docs?role=research` newest first) and
   assume that is the episode. Walk the WHOLE journey from that intent:
   declare/open the episode → set current → open the workbench → digest the
   research → start + write the script (really write; saves are real and
   versioned) → run the assists and AI passes (REAL runs are sanctioned —
   the vault is capped at $10/provider and has never been meaningfully
   spent; reading the cost meter is part of the evaluation) → packaging
   (titles, thumbnail words, description, chapters) → export the production
   sheet + transcript. **Judge what script the system helps produce and how
   helpful it genuinely is at each step.**
3. **Walkthrough ground rules:** drive ONLY the product's UI (never write
   to `var/` directly; never harvest unapproved sources; no fake episodes —
   use the real research). Every write made is the owner's real data:
   deliberate, labeled, undoable — treat it that way. Each persona reports:
   step-by-step friction log, blockers, the verdict ("would I come back
   tomorrow?"), and their top 5 fixes ranked by writer impact.
4. **Then the orchestrator synthesizes a GRAND SOLUTION** from the five
   reports — one integrated fix/improve plan, presented briefly — and
   executes it the era's way: **maximum parallel subagent lanes** (Sonnet
   code / Opus thinking-review / Fable hardest craft), disjoint files per
   lane, orchestrator holds the merge points (`main.py`, `router.tsx`,
   contracts, `en.json` block ownership), `bash tools/ci.sh --fast`
   between waves, adversarial review on the plan before the build wave.
   Fold the §5 backlog into the grand solution where it fits — the
   walkthrough verdicts set priority, not the backlog.

## 1. What landed (2026-07-31, ~35 agent lanes across two waves)

**Build wave** (verified against the tree): 6 contract tables → 116 total
(`wb_pass_results` + `edited_json`, `wb_prompts`, `library_items`,
`declared_sources`, `wb_suppressions`, `wb_embeddings`); decision types
13 → 18 (`workbench-current`, `library-item`, `source-declare`,
`ai-feedback` dismiss/edit/restore, `prompt-edit`) + `start-script` on
`episode-edit`; `workbench_store` + pass framework (`workbench_passes.py`,
**25 registered passes** over `prompts_default.py`, rigor rules enforced
once in the runner: AI label, edit-wins, suppression no-resurrect);
job kinds `workbench-pass` + `source-harvest` (approve-before-fetch);
routers workbench/workbench_ai/velocity/exports/lastweek all in `main.py`;
semantic layer (`engine/semantic.py`, CLI `--index`,
`/api/ask?mode=semantic`); $0 deterministic assists (sections/pacing/
number-check/chapters). UI: `/episodes/$ep/workbench` (draft pane +
sections rail + 6 panel groups + downloads), `/episodes/bootstrap`
(per-row isolation), `/settings/prompts`, `/library/bits`,
`/audience/sources`, reels on EpisodePage, velocity on VideoPage,
Current-episode + Last-week cards on Today, app-wide error boundary.

**Hardening wave** (overnight, all verified by tests): full undo/reversal
everywhere (restore for deleted bits + removed sources, withdraw-approval,
prompt-reset confirm + undo with prior text, dismissed AI items visible +
restorable, edit survives re-runs, archive auto-unpins current episode);
**attach research/script to an EXISTING episode** (EpisodePage Documents +
workbench ResearchPanel — declared-replace supersede semantics);
**sections-splitter critical fix** (a 1,177-word no-blank-lines script:
144 shredded sections → 6 real ones; blank lines survive save round-trips;
ONE doc-text resolution shared by sections/pacing/number-check/exports);
exports integrity (`?lang=en` transcript worked never → works; dismissed
items can no longer resurrect in the .docx; chapters derived server-side —
was permanently empty; runaway chunked passes capped at 40 sections with
cancel checkpoints + zombie-result guards); audience overview no longer
counts peer/benchmark videos; **draft-save wire bug** (`body` → `body_ar` —
every real UI save 422'd; caught by audit, pinned by a server-side wire
test); **hot-path fix** (schema cascade once-per-process, 2.4× faster
connects) + SSE invalidation coalescing (cured a live-reproduced server
death: 872 duplicate requests, 9,474 open FDs); monotonic ULIDs (event
ordering under load); backup restore-drill test (drafts/bits/prompts/
sources survive backup+restore byte-faithfully); `test_weekly_loop.py` —
**the whole loop proven end-to-end through the real API** (declare →
current → start-script → draft → checks → AI pass with label/cost/
no-resurrect/edit-wins → .docx + transcript → reel), passed first try.
In-app Help + Runbook sections, README refreshed.

Suite state at close: **API 720 passed / 1 pre-existing skip · client 49
files / 396 tests · all lints/typecheck/fixtures green.**

## 2. Verification state (REWRITTEN after the 2026-07-31 confirmation run)

Scoped solo confirmation run (wp1+wp9+wp11, all projects, fresh fixtures,
post-fix-waves): **170 passed / 7 failed (11.9m)**.
- **wp1-observability: GREEN everywhere** — the SSE-coalescing/hot-path fix
  cured the duplicate-request-storm half of the old server-death cluster.
- Accepted known-reds unchanged ×2: wp9 phone-ar Why-crawls
  (/library/claims, /library/registry) — documented, don't chase.
- **ONE remaining failure mode, 5 failures, precisely characterized** (a
  diagnosis lane read all traces/HARs): wp9:58 library loads (desktop-en +
  phone-ar), wp11:161 sub-counts (desktop-en + phone-ar), wp11:93 comments
  columns (desktop-ar). Identical network signature in all five: React
  StrictMode's first request `net::ERR_ABORTED` (normal), then the retried
  request NEVER receives any response — no status, no error, hangs past
  timeout. NOT caused by the fix-wave changes (no failing assertion touches
  the changed strings; Arabic project rendering was correct). Suspects: FD/
  connection exhaustion late in a run, or a deadlock under concurrent load
  in `get_overlay_conn`/`connect_rw` (deps.py:24-35); the two caught
  endpoints (`/api/library` library.py:118-127, `/api/comments`
  audience.py:80-81) both use the overlay conn. Next step when prioritized:
  trace server-side FD counts during a full run. Does not reproduce in
  live single-owner use.
- e2e discipline: dev servers STOPPED first (Playwright serves
  `fixtures/out`, must never touch the live store); `pgrep -f "playwright
  test"` must be empty; regenerate fixtures first; solo runs only.

## 3. Binding rulings (unchanged + this era's additions)

D-027 Arabic UI deferred unless explicitly asked (en.json only; contract
`ar` fields filled with English because the generator requires non-empty) ·
Time > tokens — delegate everything independent, keep launching lanes ·
Per-row/per-entry failure isolation everywhere · D-026 scheduled harvest
deferred (manual button + staleness note IS the answer) · D-025 explicit-
save-only drafts · D-024 sections are a function of the text · Owner
controls everything: every AI output labeled, editable, dismissable,
restorable; nothing runs unprompted; peer sources approve-before-run ·
HANDOFF-NEXT §2 hard constraints + §5 refused list still absolute.

## 4. Standing next steps (fold into the grand solution by priority)

1. Owner's bootstrap hour (40–45 episodes; UI ready at
   `/episodes/bootstrap`) — unblocks every density feature. Then the
   Fable/Opus deep-analysis wave over the corpus (voice profile, formula,
   hooks, jokes mining → `library_items` + prompt enrichment) — the owner
   approved: strong Fable/Opus analysis once, cheap APIs weekly.
2. First real AI pass spend review (engine idle so far — the walkthrough
   changes that; read `/ops/costs` after).
3. Semantic index (`python -m deewan_api.engine.semantic --index`), then
   decide on a job-kind wrapper button.
4. Consolidation wave (~590 LOC, two verified review reports in the
   2026-07-31 session transcript with file:line — includes AsyncQuery
   adapter, shared envelope unwrapper, panel pass-id single source,
   read_models/velocity↔lastweek dedup, exports/workbench_ai edited-items
   resolver merge, dead tolerance deletion).
5. Small known items: comment-hide has no UI; the `confirm` ceremony
   renders nowhere (episode-archive is one-click); per-section annotation
   keys still undecided (DESIGN §7 OPEN — heading hash, not idx);
   `git init` still unruled (keep recommending, never do unasked);
   P4 feasibility items need owner input (Hermes endpoint, thumbnail
   vision, reels tracking, Telegram capture).

## 5. Operational facts

- Servers are RUNNING on the live store as of handoff (api :8787 no hot
  reload — restart after Python edits; web :5173 HMR). Login `monz`.
- NEVER touch `var/` directly — drive the product's own UI/API (the
  permission classifier blocks ad hoc live-store writes by design).
- Gates: `bash tools/ci.sh --fast`; contract-change chain: edit
  `contracts/*.json` → `npm run generate` → `api/export_openapi.py` →
  `npm run fixtures` → full gate.
- Take a fresh code tar snapshot into `var/backups/` before the first
  build wave (`deewan-code-pre-workbench-20260730.tar.gz` predates BOTH
  waves of this era).
- Concurrent-session warning (cost hours twice): multiple Claude sessions
  sharing this repo share port 8787 and the fixture overlay — e2e verdicts
  are only valid from solo runs; never run two sessions against this tree.
