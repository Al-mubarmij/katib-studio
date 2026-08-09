# Evidence — the declared-intake redesign (2026-07-26)

One session, owner-directed. Supersedes the "Option A vs B" question in
`HANDOFF-NEXT.md` §5: the owner rejected both in favour of a third design —
**declaration replaces inference**. "Can it not be deterministic? One page
where I upload a new episode… why the hell this hell of things?"

## What shipped

### 1. The declaration door
- **`/episodes/new`** — Add Episode form. Title is the ONLY required field;
  aired toggle; optional YouTube link (a parseable link implies aired, per
  O3); slots for research (≤1), script (≤1), other (0..n). Unreadable file =
  inline 422 naming the file; nothing lands.
- **`/import`** — bulk door (nav's intake entry). Drop N files → deterministic
  grouping by the owner's own convention (`مسودن`→script, `١٠١`/`مراجع`→
  research, same normalized stem = same episode; single-linkage over
  `title_similarity` ≥ 0.62 with a guard against one-word-in-a-sentence
  false merges) → editable review table → ONE confirm = ONE decision = one
  transaction, all-or-nothing.
- Server: verb `episode-intake` → `busclient.intake.file_declared_episodes`;
  ids and titles minted from DECLARED roles; claims extracted at filing;
  dedupe against both stores via `batch_files` hashes; batch + ING-01 run as
  the receipt. `POST /api/uploads/group-preview` is the read-only proposal.
- New pure modules: `deewan_api/videourl.py` (video id from any YouTube link
  shape), `deewan_api/ingest/grouping.py` (the convention reader; NFC-
  normalizes display titles — macOS hands filenames over NFD),
  `deewan_api/ytids.py` (playlist/channel id extraction).

### 2. The deletion (owner: "be aggressive")
Gone: role classifier + episode-matching cascade (`classify.py`,
`pipeline.py`), pairing candidates, the Bench (`PairingPage`, 784 lines),
quarantine district (pages, endpoints, read models; unreadable files now
fail inline), `UploadPage`/`IntakeOverviewPage` (replaced by `/import`),
confidence bands/evidence panels/stepper/inventory panel/threshold copy,
verbs `batch-create`/`pairing-confirm`/`quarantine-resolve` (+contract
entries; historic rows render via `unknownTypeFallback` — verified live on
8 legacy decisions), 9 dead stage columns (client uses REAL_STAGES:
in-development/scripted/aired/archived), `sources`/`transcripts` library
tiles (fixture-era roles), the e2e spec that asserted the opposite of
shipped behaviour. KEPT: staging/preflight, `re-pair` + undo + pairing_acts
(the Reader's correction), `set_source_lost`, historic tables in schema.

### 3. The two-store fix (HANDOFF-NEXT §1, expanded by audit to ~40 sites)
Every read of overlay-written tables now merges overlay-over-catalog:
Workspace guard + 11 districts, gates/findings/overrides, Library front
(+ new `research` tile at `/library/research` — closes §2C-23), Today (live
episode, runs, attention, activity now from the real journal), Ops overview,
today tiles, blast-radius, trace, ask, diff, docs fallback. **And the mask is
off**: `api/tests/conftest.py` gained `bootstrap_catalog`/`bare_client` — an
empty-catalog + populated-overlay fixture (the real install shape). New
tests (`test_real_store_reads.py`, `test_declared_intake.py`) run against
it, so this bug class can no longer pass invisibly.

### 4. Providers made honest (HANDOFF-NEXT §2D)
- Tier→model mapping is now connection config with UI fields (tier_fast/
  standard/deep). `available()` requires a resolvable fast model.
- The vault feeds the ENGINE now, not just the probe: `select_model_provider`
  is the single choice point; `run_pass(conn=…)` uses it.
- **DeepSeek verified live**: their API retired `deepseek-chat`; current
  models are `deepseek-v4-flash` / `deepseek-v4-pro`. Stored on the owner's
  card (fast/standard=flash, deep=pro); probe → `ok: true`, $0.00001, run
  receipt recorded.
- YouTube channel-first: `youtube.channel_id` config (the show IS the
  channel; playlists are optional grouping). URL→id normalization at write.
  The owner's stored watch-URL playlist value normalized to the bare id.

### 5. Live-store repairs (owner-approved; journaled, undoable)
- sk-e002 roles unswapped (`sk-doc-0003-script`→script, `sk-doc-0002-research`
  →research — now consistent with their own ids and titles); episode retitled
  «عبد الرحيم دقلو». Two pairing acts + episode.changed in the journal.
- sk-e001 deliberately untouched — the owner sets it in the Reader.

## Gates at close
`bash tools/ci.sh --fast` → **all green**: 672 API (+55 net new vs 617) +
294 client + fixture determinism (manifest regenerated after vocabulary
additions: docRole `other`, decision type `episode-intake`) + contracts +
lint-strings/logical-css/check-invariants. Live smoke on the real store
(`var/data`, never wiped): Today shows sk-e002 + 15 events; Library
scripts=2/research=2/claims=115; Workspace 200×13; episode files render with
correct roles; group-preview on two real corpus files proposed «حتمية
الحرب» research+script exactly per the convention (staged then discarded —
zero spine writes).

## For the next session
- The owner's 23 remaining files: `/import` is ready; the import is the
  owner's own black-box test. Corpus caveats the table will surface: the
  4-file دقلو cluster needs a split decision, «هرمز»/«مهرز» share no tokens
  (owner drags one), «وينجت باشا مراجع(1)» is a byte-duplicate candidate.
- Open roadmap decision (old §6.4) still open: order of claims-surfacing /
  Ask / analytics / Bible / jokes under the reframe. Nothing started.
- Known leftovers, deliberate: `open_*` counters honest-zero with no writer;
  two-key decision path dormant; journal read-model cache key doesn't see
  catalog swaps (tests guard locally); `documents.origin/tier` literal;
  event-map keeps `quarantine.added` as historic (projector equivalence
  lists it NOT_YET_EMITTED).
- Code snapshot before all deletions:
  `var/backups/deewan-code-pre-redesign-20260726.tar.gz` (38 MB).
