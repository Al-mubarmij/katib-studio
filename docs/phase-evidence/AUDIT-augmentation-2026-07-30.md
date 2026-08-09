# AUDIT — automation vs augmentation, full system (2026-07-30)

Commissioned by the owner with this framing: Deewan was designed as an
**automation** — inferring, guessing, gatekeeping actions behind ceremony,
acting on the owner's behalf — when the owner wants **augmentation**: a system
that surfaces information, reduces toil, deeply understands and organizes what
exists, and helps the owner think and write while the owner decides and acts.

Method: five parallel deep audits (decision contract, frontend routes,
backend engine/jobs, data layer + live store, spec/design docs), each reading
code and querying the live store read-only, cross-checked against
`AUDIT-pre-redesign-2026-07-26.md`, `REDESIGN-declared-intake.md`, and
`HANDOFF-NEXT.md` so prior findings are built on, not re-derived. Nothing was
changed this session except this document and session memory.

---

## 1. Why it keeps happening — the DNA has a propagation path

The automation drift is not a habit of individual sessions; it is **encoded and
enforced**. The transmission chain:

> architecture pack (`architecture/deliverables/07` Telegram control plane,
> `08` gate law / two-key / cooldown) → spec 04/09/13 (permission matrix,
> ceremony law, canonical ceremony copy) → `contracts/decision-types.json`
> (76 types, 5 ceremony classes, `reasonMinLength: 12`,
> `twoKeyCooldownSeconds: 300`) → **the API test suite** (`test_two_key.py`,
> `test_gate_ceremonies.py`, `test_authority_matrix.py`,
> `test_blast_radius.py`, `test_human_only_escalation.py`,
> `test_owner_gated_people.py`) → shipped ceremonies.

The ceremony is **contract-encoded and test-pinned**. Every session that
deletes ceremony UI leaves the contract and its tests intact, so the next
session — reading the contract as law, seeing green tests as spec — rebuilds
toward it. That is why `/import` could be built and ripped out while the
76-type catalog never shrank. Any real fix must cut at the contract + test
layer, not just the UI.

Emblematic fossils: `contracts/vocabulary.json:582` hardcodes the gate
question *"Does it sound like Mustafa?"*; the README instructs signing in as
"`mustafa` (holds lock authority)"; `RequireAuthority.tsx`'s docstring
imagines authority "held by Mustafa"; spec/13 ships canonical Arabic copy for
"this decision waits on Mustafa (lock authority)". The product has one user.

---

## 2. The map in numbers

### 2.1 Frontend — 84 routes

| Class | Count | Share |
|---|---|---|
| A — fully real (real data + working actions) | 12 | ~15% |
| B — read-real (real data, actions absent/dead) | 24 | ~29% |
| C — theater (empty/aspirational data, dead or no actions) | 42 | **~50%** |
| D — redirects / dev harness | 6 | ~6% |

- **Planning and Bible — 2 of the 8 nav areas — are 100% theater** (13 of 14
  routes; the only live one, `/bible/ledger`, is an alias of the Claims page).
  Every endpoint behind them reads catalog tables with **zero rows and no
  writer anywhere in the repo** (only fixture generators, never loaded).
- `/audience/insights` (the "miner, canon, what-works matrix") — **confirmed
  theater**: six tabs over six empty tables with no producer, while the real
  375 comments and 15 videos sit one URL away, unmined.
- Episode workspace: 10 tabs, all empty for every episode ("Generating a
  treatment… belongs to the composer" — which does not exist). Gate Board:
  override ceremonies fully wired, but `findings`/`gate_verdicts`/`hard_set`
  are 0 rows in both stores and **no pass ever writes findings** — a
  fully-built cathedral with no congregation.
- The honest-501 registry (`not_implemented.py`) is now empty — not because
  things got built, but because **the theater moved from status codes into
  data**: 200-OK pages over permanently empty tables, with empty-state copy
  that overclaims ("Entities are extracted from scripts on ingest" — no such
  extraction exists).
- ~288 of 1,691 EN locale keys (~17%) are unreferenced — a fossil record of
  never-built buttons (`approve`, `commission`, `lockScript`,
  `nominateForCanon`, …).

### 2.2 Decision contract — 76 types

| Class | Count |
|---|---|
| Reachable & used (wired UI → endpoint → effect) | 12 |
| Backend-only (effect or record, no UI origin) | 10 |
| **Dead (no verb, no effect, no UI reference)** | **54** |

- **~81% of `contracts/decision-types.json` (≈1,700 of 2,086 lines) describes
  writes no screen can make.** ~2,900–3,300 lines of code exist solely to
  define, translate, enforce, or test unreachable ceremony, out of a ~5,600
  line decision subsystem. 778 of 1,128 generated locale lines label dead
  types.
- The two-key ceremony (300s cooldown, distinct signers, server-enforced) is
  **mathematically unresolvable** with one user: first key → awaiting-second-key
  forever. Zero of 37 lifetime decisions have a second signer.
- Of 37 decisions ever recorded on the real install, **19 are
  connection-change** — half the "institutional decision ledger" is API-key
  plumbing dressed as governance.
- `script-lock` is dead (no UI, no verb) yet is the *only* type with a
  server-enforced precondition (`decisions.py:175-228`); the reachable
  gate-override ceremony's principal effect services a lock that cannot be
  initiated.
- **`video-episode-link` — the owner's actual current need — exists only as a
  dead ceremony.**
- Reachable ceremony judged: `gate-override` is the purest reachable
  protect-the-process artifact — the automation grading the owner's own
  script and demanding a typed ≥12-char justification plus a "red statement"
  to overrule it.

### 2.3 Data layer — a real store beside a 105-table shadow product

- **`var/data/bus_state.sqlite` is the real product**: 7 episodes, 10
  documents with **~157KB of full Arabic text** in `artifacts.body_ar`,
  227 claims, 375 comments, 15 videos, 15 stats rows, 41 runs, 37 decisions,
  231 journal events.
- **`var/data/catalog.sqlite` is an empty shadow product**: 105 of its ~110
  tables have zero rows and **no writer exists for any of them** — entities,
  timeline, registry, segments, annotations, claim_usages, canon, snapshots,
  bible_* (9 tables), miner/performance/channel_stats, personas, treatments,
  joke_pitches, coverage, ritual_stacks, routing_lanes, notification_rules…
  This is the data-model image of the multi-role editorial org that doesn't
  exist.
- Dead pages are **data-dead, not UI-dead**: pages and endpoints exist for
  nearly everything; they read catalog-only (several routers don't even pass
  the overlay connection) and so render permanent empty states.
- Consequences of specific dead tables: `/api/trace` always breaks ("No
  sources are attached to this claim"); `/api/ask` answers can never carry
  episode citations (needs `claim_usages`); `/ops/costs` reads `costs_daily`
  (empty) while real costs sit in 11 `cost.recorded` journal events; the
  Settings config system reads `config_files` (empty) while the owner's real
  config lives in overlay `engine_config`, invisible to it.
- Confirmed fictions: `decisions.second_signer/cooldown_ends_at` (0/37 used),
  `episodes.open_decisions/open_blocks/open_warns` hardcoded 0 at creation
  (`busclient/episodes.py:161-163`) and read as if real, `blast_radius_json`
  NULL on every real row.

### 2.4 Backend processing — cleaner than expected, one bad seam

- **There is no scheduler, no cron, no autonomous analysis loop anywhere.**
  Only two job kinds exist (`ops-slow-test`, `youtube-harvest`), both
  human-triggered. The job runner (progress, cancel, retry, watchdog,
  event-sourced runs) is solid augmentation-shaped infrastructure.
- **The one automation seam: `busclient/intake.py:714`** — every filed
  document (research, script, *and* other; no role check) is auto-analyzed at
  intake by regex passes NLP-05/06, unasked, as `actor="system:engine"`,
  producing unverified claims. Extraction happens once, at `@v1`, never
  refreshed on edit.
- The vault, probes, and harvest follow the human-trigger-with-receipts
  pattern the owner wants. The engine covenant (dormant by default,
  credential-gated, busclient is the only writer) is genuinely good bones.

---

## 3. Corrections to the record

### 3.1 The harvest never captured the show (worse than HANDOFF-NEXT §2 believed)

`HANDOFF-NEXT.md` records M3 as "proven with real data." The pipeline did run
and did persist real data — but **the episode↔video join is broken in both
directions, and the harvested videos are mostly not the show**:

1. `videos.ep` is NULL on all 15 harvested videos.
2. Zero of the 5 episode-linked video ids (sk-e003/004/005/006/009) appear in
   the harvested set at all — verified with the prefix accounted for
   (`SELECT … WHERE v.video_id='ytv-'||e.video_id` → 0 matches). The harvest
   pulled the configured playlist's 15 most recent uploads, which on this
   shared channel are largely **other programs** (قهوة، في الحضارة، تقريبا);
   only two are «السان والكون» titles, and neither matches a linked episode.
3. Even when ids do coincide, the reconcile join can never match:
   episodes store the bare 11-char id (`videourl.py`) while harvest rows are
   `ytv-`-prefixed (`harvester.py:151`; join at `harvest.py:115-127`).

So the 375 comments and all stats currently attach to nothing the production
side knows about. This also violates the owner's standing ruling "the show =
the channel, not a playlist" — harvest scope is playlist-bound. The fix is
small (harvest the known episode video ids + channel-scope + normalize the id
join), and it unblocks the entire audience-analytics lane.

### 3.2 Claims: the restatement problem, quantified

- 227 claims, 100% `unverified`, 0 ever verified or corrected, source_count 0.
- The claims schema has **no `ep`, no `doc_id`, no `role` column** — episode
  linkage is only recoverable by parsing the run-id string.
- Across the 4 episodes with both research+script docs, **51 fact-keys are
  claimed twice** — once from research, again from the script that restates it
  (sk-e001: 21; sk-e002: 10; sk-e003: 10; sk-e004: 10; year 1989 alone spawned
  6 claims). Roughly half the ledger of a dual-doc episode is a restatement of
  the other half, and the schema cannot represent that relationship.
- Exact-statement overlap between research and script is 0 (the script
  genuinely rephrases), so restatement detection needs fuzzy/semantic
  matching — both claim sets and both full texts are already in the store.
- Additionally 39 duplicate statement+run groups (extractor emits the same
  sentence once per regex match).

### 3.3 Smaller corrections

- `comments.author_hash` stores the **raw** YouTube channel id, not a hash
  (`harvester.py:176`).
- Orphaned since the `/import` removal: `ingest/grouping.py` (251 lines) +
  `POST /api/uploads/group-preview`; `GET /api/intake*` + `read_models/intake.py`;
  most bench machinery in `busclient/intake.py:810-991` (`pair_document`
  itself is still live via the Reader's re-pair); `pairing_candidates` table
  (created, deleted-from, never inserted into).
- Real capability with no UI: `comment-hide` and `claim-correction` (full
  server effects, zero call sites), the working `backup.py` CLI behind a
  NotBuiltYet page, `POST /api/ops/rebuild-state` (no caller),
  `POST /api/artifacts` (no caller — "the writing room cannot write").
- Three model providers are connected (DeepSeek with tier mapping, Anthropic
  key in the vault) with lifetime spend **$0.000023** — the model layer is
  built, capped, and essentially unused. NLP-01 (model claim pass) is a stub.
- Stale root doc `CONTINUE_NEXT.md` describes a removed-`/intake` era and a
  git checkout this repo doesn't have.

---

## 4. Classification — capability vs wrapper

**Keep as-is (already augmentation-shaped):**
episode spine + `/episodes/new` declared intake; Reader (+ re-pair with undo);
search incl. the Arabic-normalized full-text lane; deterministic Ask;
job runner; credential vault + probes; harvest *pipeline* (scope needs
fixing); SSE journal tail; bootstrap/login; backup CLI (needs a UI);
one-write-door + journal (receipts are augmentation: they serve the owner's
memory, not a process).

**Keep capability, remove wrapper:**
- Claims ledger → keep extraction as a *capability*, run **on demand** (or
  auto with visible undo), with `ep`/`doc_id`/`role` provenance and
  research↔script linkage; drop the unverified-forever verdict theater.
- Entity dedup (`entity-merge` etc.) → dedup is genuinely useful; implement as
  act-with-undo, not a multi-step ceremony. Same pattern for timeline/registry
  curation if/when those fill.
- Gate-override / warn-disposition → if any checks survive, findings are
  *advice* the owner can dismiss with one click, not violations demanding a
  typed justification and a red statement.
- Comment-hide, claim-correction, source-lost → wire the existing effects to
  simple buttons.
- Harvest → keep; fix id join + channel scope; consider opt-in scheduled runs
  (mechanical toil with zero judgment is the acceptable automation, per the
  owner-endorsed spec/05 §3 auto-act-with-undo pattern).

**Cut (automation/multi-party debris):**
- The 54 dead decision types + the 10 record-only/backend-only ceremonies that
  have no single-owner meaning; shrink the contract to the ~15 verbs that do
  something.
- Two-key machinery (server, client, tests), cooldowns, authority matrix,
  roles (editor/reviewer/viewer), `/settings/people`, denial copy naming
  colleagues, "decisions waiting on you" queue machinery (structurally empty),
  blast-radius previews on reversible acts, decision-ledgering of key probes.
- Theater surfaces: Planning area (7 routes), Bible area as constituted
  (9 routes), `/audience/insights` six-tab shell, workspace's 10 empty tabs,
  Gate Board (until any instrument exists), `/ops/passes`, `/ops/costs` (until
  it reads the journal), Settings config/routing/notifications shells.
- The catalog's ~100 writerless tables (with the schema contract updated);
  `episodes.open_*` columns; orphaned intake backend; dead locale keys; stale
  docs; fixture-era copy ("seeded WP6 tables").
- The ceremony test files that pin all of the above.

**Do not build (explicitly, so it stays dead):**
GEN-01 drafting engine, treatment tournaments with AI judges, TOS topic
scoring, auto-publish/auto-approve anything, approval-latency telemetry
("Autopilot guard"), review-round budgets, ritual stacks, Telegram approval
flows, multi-role anything.

---

## 5. The plan (proposed — nothing executed)

**Phase 0 — Repair truth (small, unblocks everything): ✅ DONE 2026-07-30,
same session.** Snapshots first (`var/backups/*-pre-augmentation-20260730*`).
What shipped, all verified live:
- `busclient/harvest.py` reconcile join normalizes `ytv-` vs bare ids (both
  storage conventions matched — the edit path stores raw, intake stores bare).
- **Harvest scope inverted to declared-first** (owner's ruling, this session:
  "I already provide the link for each episode — why check which video?"):
  `jobs._youtube_harvest_handler` now harvests exactly the episode-linked
  video ids; the channel recency sweep is opt-in (`params.include_channel`)
  and the day-one fallback when nothing is linked yet. Nothing guesses;
  the only "check" is re-attaching harvested rows by the owner's exact id.
- Comments fetch is per-video fault-tolerant (disabled comments skip, never
  fail the pass).
- Claims provenance: `ep`/`doc_id`/`doc_role` columns added (contract +
  both stores), all 227 rows backfilled (0 unmatched), 50 exact-duplicate
  rows collapsed → **177 claims, every one carrying episode + doc role**.
- Verified through the product's own path: real browser → login `monz` →
  Settings → Connections → "Harvest now" → YT-HARVEST run done → all 5
  declared videos harvested and linked both directions (sk-e003/004/005/
  006/009), real comments stored (e.g. 459 on sk-e006's video), stats series
  started day 2026-07-30. The prior 15 channel-sibling videos remain,
  unlinked, as the labeled benchmark set. 681 API tests green.
- Episode-edit stores `video_id` raw without URL parsing (unlike intake) —
  papercut queued for Phase 1: parse via `videourl.py` there too.

**Phase 1 — The cut:** as §4 "Cut", contract-first (decision-types.json →
regenerate locales → retire pinned tests → remove UI shells → remove dead
tables/read models). One session, mechanical, with the code snapshot in
`var/backups/` as the safety net.

**Phase 2 — Corpus intelligence (the point):**
- Episode claim views (per-episode, cross-episode recurrence — «دارفور»
  appears in claims of e002/e003/e009 today, one query away).
- Research↔script diff per episode: what was researched but never aired = the
  real cutting-room floor / unused-research miner (spec/07 §3, OPP-3/4) —
  data already present.
- Entity extraction (model-backed, on-demand, receipts) over the 10 real docs
  → populates the already-built entities pages with real mentions; dedup as
  act-with-undo.
- Semantic memory: implement the M4 lane (embeddings over segments,
  `embed()` seam already exists) so Ask gets real citations and "have we said
  this before?" becomes answerable at writing time.

**Phase 3 — Audience intelligence (after Phase 0):**
per-episode audience panel (stats + comments on the episode page); comment
theming/question-mining on demand (model-backed, cheap at current corpus
size); repeat-commenter view; performance-by-topic once links are real;
harvest cadence decision (manual button vs opt-in schedule) so `video_stats`
becomes an actual time series.

**Phase 4 — Writing support, grounded:**
"episode prep pack" — on declaring a new topic, one action assembles what the
corpus already holds: prior claims on the topic, entities, prior segments,
related audience comments/questions, performance of similar episodes. The
Bible reborn as computed views over real data (lexicon/fingerprint from the
10 real scripts) rather than a curated shrine with a proposal pipeline.

## 6. Second-order opportunities (not asked for, implied by intent)

1. **The channel-sibling benchmark**: the "wrong" harvested videos are
   accidentally a comparison set — the show vs other programs on the same
   channel (587K-view outlier vs 1.2K floor). Keep them, labeled, instead of
   discarding.
2. **Comments as an audience question backlog**: `has_question` is
   Arabic-aware and 10 real questions already sit unstirred; model-backed
   question/request mining turns 375 comments into a "what the audience asked
   for" list — the real version of the dead `audience_requests` table.
3. **Costs page over the journal**: 11 `cost.recorded` events exist; the page
   reads the wrong table. Trivial rewire, honest telemetry.
4. **Backup UI over the existing CLI** — capability exists, page says
   NotBuiltYet.
5. **Model headroom**: providers connected, spend caps built, $0.000023 used.
   Everything model-backed above is effectively free at this corpus size.
6. **Jokes/motifs as computed memory**: harvest quoted-back lines from
   comments + recurring phrases from scripts, rather than an admin registry
   the owner must curate by ceremony.
7. **Search-first entities**: even before extraction, the concordance
   («القصر الجمهوري» → e004+e006) with `ar_norm` already registered on both
   connections is one endpoint away from a "where have I said this" surface.

## 7. Open decisions for the owner

1. Kill Planning/Bible surfaces now vs keep shells until Phases 2/4 refill
   them with computed views (recommendation: kill now, resurrect as views —
   empty aspirational UI is what keeps misleading sessions).
2. Harvest cadence: manual button only, or opt-in schedule (mechanical
   toil, undo-free, honest receipts — the acceptable automation).
3. Claims: re-extract with provenance now (cheap, regex) vs wait for the
   model-backed extractor and do it once, properly.
4. Contract diet depth: prune to reachable-only (~15 types) vs keep
   backend-only verbs that have real effects (comment-hide, claim-correction,
   source-lost) and give them buttons (recommendation: the latter).
