# HANDOFF — next session

Written 2026-07-26, close of the declared-intake redesign session. Supersedes
`AUDIT-pre-redesign-2026-07-26.md` (the former `HANDOFF-NEXT.md`) — that
document is now historical: it audited bugs and a design this session
deleted or fixed. Read `REDESIGN-declared-intake.md` for the full record of
what shipped; this doc is the short "start here."

---

## 0. What actually happened this session

The owner used the app, rejected the pairing-bench design outright
("*a flashy way to say this file became this one*"), and redesigned intake
from scratch: **declaration replaces inference.** Two doors —
`/episodes/new` (one form, title the only required field) and `/import`
(bulk: drop N files → deterministic grouping by the owner's own filename
convention → one review table → one confirm = one decision, all-or-nothing).
The classifier, candidate matcher, quarantine district, confidence bands,
and the 13-column stage board are **deleted**, not hidden.

Alongside the redesign: the catalog-vs-overlay bug (the systemic root cause
in the old audit — half the app reading an always-empty database) is fixed
at ~40 sites, with a **real-shape test fixture** (`bootstrap_catalog` /
`bare_client` in `api/tests/conftest.py`) so this class of bug can't hide
from the suite again. DeepSeek is live. YouTube is channel-first. sk-e002's
data is repaired.

**Then, after that brief was delivered, a live bug was reported and fixed
in the same session:** every file dropped on the two new pages got stuck at
"Uploading… 0%" forever — including the owner's own real attempt to import
all 23 remaining archive files. Root cause and fix are in §3. This is the
freshest thing in the codebase; read it before touching `useStagedUploads.ts`.

---

## 1. Environment facts

- **Servers running right now**: API on :8787, web (Vite dev) on :5173 —
  both already on the latest code, both restarted after every change this
  session. Verify with `curl -s localhost:8787/api/health` /
  `curl -s -o /dev/null -w '%{http_code}' localhost:5173/`. If either is
  down: `bash api/run.sh` / `npm run dev` (or the `.claude/launch.json`
  `preview_start` configs `api` / `web`). **The API does not hot-reload —
  restart it after any `api/` change.** The web dev server has HMR.
- **Owner login**: username `monz` (not `monzir` — that was this session's
  early wrong guess; check `sqlite3 var/data/catalog.sqlite "SELECT
  username FROM users;"` if ever unsure).
- **No git in this repo.** Changes are plain file edits; there is no
  commit history to check `git log` against. A full pre-redesign code
  snapshot lives at `var/backups/deewan-code-pre-redesign-20260726.tar.gz`;
  a data-only backup at `var/backups/deewan-backup-20260725-175241.tar.gz`.
  **Never wipe `var/`.**
- **Gates**: `bash tools/ci.sh --fast` from repo root — API tests, client
  tests, fixture determinism, contracts, lint. Green at close: 672 API + 295
  client. `tests/test_sse.py::test_resume_after_disconnect_replays_exactly_
  the_missed_events` is a known pre-existing timing flake (passes in
  isolation, occasionally fails under full-suite load) — rerun before
  suspecting a regression.
- **Verify on the REAL store, not the seeded catalog.** `api/tests/
  conftest.py` now has `bootstrap_catalog` / `bare_client` fixtures for
  exactly this — an empty catalog + populated overlay, the shape every real
  install actually has. Any new read-model work needs a test on this
  fixture, not just the legacy seeded one.
- **26 stuck-at-zero uploads still sit on the live store** — the owner's
  own real files from the pre-fix `/import` attempt (`GET /api/uploads`
  will list them). Harmless: staging is non-committal, no spine writes.
  They'll resume correctly (from byte 0, effectively a fresh start) the
  next time the owner drops the same files, now that §3's fix is live. No
  action needed unless they visibly clutter something.

---

## 2. What shipped and is verified live

- **`/episodes/new`** — title-only-required form, aired toggle, YouTube
  link (implies aired, sets `video_id`), research/script/other slots.
- **`/import`** — bulk drop → `POST /api/uploads/group-preview` (pure,
  read-only, re-callable) → editable table → one `episode-intake` action.
  Grouping logic: `api/deewan_api/ingest/grouping.py`, validated against
  the real 27-file corpus at `fixtures/samples/san3/` (also covered by
  `api/tests/test_grouping.py` and `api/tests/test_real_archive.py`).
- **Deleted**: `ingest/classify.py`, `ingest/pipeline.py`, the Bench UI,
  quarantine (pages + endpoints + read models), `batch-create` /
  `pairing-confirm` / `quarantine-resolve` verbs, dead stage columns, the
  e2e spec that asserted the opposite of shipped behaviour. Kept: `re-pair`
  + undo + `pairing_acts` (the Reader's correction tool), staging/preflight.
- **Overlay reads fixed**: Workspace (11 endpoints), Gates/Findings/
  Overrides, Library front page (+ new `research` tile), Today, Ops
  overview, blast-radius, trace, ask, diff. See `api/tests/
  test_real_store_reads.py`.
- **Providers**: tier→model mapping is now a UI field
  (`openai-compat.tier_fast` etc.), `available()` is honest, the vault
  feeds the actual engine (`engine/registry.py::select_model_provider`),
  not just the status page. **DeepSeek verified live** with the owner's
  real key — their current models are `deepseek-v4-flash` /
  `deepseek-v4-pro` (`deepseek-chat` is retired by DeepSeek, not a bug
  here). YouTube: `youtube.channel_id` config key added, channel-first;
  playlist is optional grouping; URL→id normalization at write time.
- **Data repair**: sk-e002 roles unswapped, episode retitled «عبد الرحيم
  دقلو» — done through `pair_document`/`edit_episode`, journaled, undoable.
  **sk-e001 deliberately untouched** — the owner sets it in the Reader.

Full detail, file-by-file: `REDESIGN-declared-intake.md`.

---

## 3. The upload bug — read this before touching `useStagedUploads.ts`

**Symptom** (owner-reported): "in episode/new when you upload it doesn't
upload."

**Root cause**: `app/src/features/intake/useStagedUploads.ts` built its
`AbortController` lazily in render (`if (!abort.current) abort.current =
new AbortController()`) but only tore it down in a `useEffect` cleanup.
React's dev-only StrictMode double-invoke (mount → cleanup → mount, which
fires once on every real mount, not just in tests) called that cleanup for
free and permanently aborted the controller before the user ever picked a
file. `beginUpload` still succeeded every time (no signal check there),
the row still showed "Uploading… 0%" (one `onProgress` call fires right
after `beginUpload`), but the chunk-sending loop's first line —
`if (signal?.aborted) return null` — silently exited. No error, no log,
nothing to see except a permanent 0%.

**Blast radius confirmed live**: 31 uploads were stuck at
`received_bytes: 0` on the server when this was investigated, including
the owner's own real attempt to drop all 23 remaining archive files on
`/import` right after the redesign brief. All silently failed.

**Fix**: the controller is now created *and* destroyed entirely inside the
effect (`app/src/features/intake/useStagedUploads.ts`), so the phantom
mount cycle hands the settled component a fresh controller instead of a
poisoned one.

**The regression test that actually catches it**:
`app/src/routes/AddEpisodePage.test.tsx`, the test named `"reaches staged
under StrictMode — regression for the 2026-07-26 stuck-at-0% bug"`. Two
things worth knowing if you touch this test or the harness around it:

1. `app/src/test-utils.tsx`'s `renderPage` now takes a `strict?: boolean`
   option. It must be passed as testing-library's own `reactStrictMode`
   render option — **a hand-wrapped `<StrictMode>` element does NOT
   reproduce the double-invoke** (verified directly: effect-count stayed 1
   with a manual wrapper, went to 2 only through the library's own
   `reactStrictMode` render config). If a future `strict`-mode test
   mysteriously doesn't catch a real bug, check this first.
2. `app/src/test-setup.ts` gained a `Blob.prototype.arrayBuffer` polyfill.
   jsdom's `Blob.slice()` returns a Blob missing `.arrayBuffer()`, which
   made every chunked-upload test throw on the first chunk regardless of
   the actual bug — unrelated jsdom gap, not a repo bug.

**Anything else built on `useStagedUploads`** (there is nothing else yet,
but if a third page reuses it) inherits the fix automatically — it's one
hook, one bug, one fix. No other file needed changes.

---

## 4. What's next

1. **The owner's own black-box test**: drop their remaining ~23 real files
   on `/import`. This is intentionally left to them — it's the only honest
   test of whether the door feels like a door. Three things the table will
   likely surface, already known from testing the grouping logic against
   this exact corpus: the 4-file دقلو cluster needs a manual split, «هرمز»/
   «مهرز» share no filename tokens so the owner drags one onto the other,
   and «وينجت باشا مراجع(1)» is probably a duplicate copy.
2. **The open roadmap decision** (not started, owner's call): order of
   surfacing claims more visibly (small) / Ask-over-the-archive / analytics
   + audience / the Show Bible / the jokes registry, under the reframe in
   `[[deewan-owner-rulings]]` (memory) — "writing" means articulating,
   the composer is not the priority.
3. **Known dormant/leftover, deliberate, not urgent**: `episodes.
   open_decisions/open_blocks/open_warns` have no writer (honest zeros);
   the two-key decision path is unreachable from any UI and unresolvable
   on a single-owner instance; `event-map.json` keeps `quarantine.added`
   declared because `test_projector_equivalence.py` checks for it under
   `NOT_YET_EMITTED`; `documents.origin`/`tier` are still literal strings.

---

## 5. If something looks broken that this doc doesn't explain

Check `REDESIGN-declared-intake.md` first — it has the exhaustive
file-by-file record of tonight's changes. If the symptom involves a page
never showing data, check whether the read model in question was actually
covered by the overlay-merge sweep in §2, or is one of the acknowledged
fixture-only tables (entities, timeline, registry, snapshots, floor,
comments — all still honestly zero on a real install, that's not a bug).
