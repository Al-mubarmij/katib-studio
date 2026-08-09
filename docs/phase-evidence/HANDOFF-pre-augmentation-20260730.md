# HANDOFF — next session

Written 2026-07-30. Supersedes `HANDOFF-declared-intake-20260726.md` (the
former `HANDOFF-NEXT.md`) — that document is now historical: it described
`/import` as shipped and current, and this session removed it. Read
`REDESIGN-declared-intake.md` for the original declared-intake record (still
accurate for `/episodes/new` and the intake backend) and this doc for what
changed since.

---

## 0. What actually happened (2026-07-26 through 2026-07-30)

Three things happened after the last handoff, in order:

1. **M2 (keys + jobs) and the start of M3 shipped the same night as the
   redesign**, undocumented until now. Session logs show `busclient/harvest.py`,
   `busclient/jobs.py`, `read_models/audience.py` + `routers/audience.py`,
   and a real credential vault landed 2026-07-26, and a **real YouTube
   harvest ran that same night** (`YT-HARVEST` job, 01:58 UTC — see §2).
   Nobody wrote a handoff for this at the time; it only surfaced in
   §2 below when this session cross-checked the ChatGPT handoff's claims
   against the actual store.
2. **The owner black-boxed `/import` for real on 2026-07-29** and it mostly
   worked (4 real episodes filed — see §1) but the experience was bad enough
   that the owner had a separate ChatGPT session remove it. Its own account:
   guessed episodes from filenames only, ignored folder structure, duplicated
   `/episodes/new`, made the owner repair a table instead of just declaring
   one episode, could hang on "loading" if one file never completed.
3. **This session (Claude Code) audited that removal**, verified it
   independently, found and fixed what the removal's own narrow verification
   missed, and — the important part — **found M3 is much further along than
   anyone currently believes.** See §4.

---

## 1. What the owner actually did with the old `/import` (evidence, not opinion)

Read from `var/data/journal.jsonl`, 2026-07-29:

- `sk-e004` «الكوليرا» — filed via `/import`, 2 files (research + script).
- `sk-e005` «الهجرة غير الشرعية» — filed via `/episodes/new` directly (0
  files).
- `sk-e006` — filed via `/import` (1 file), then edited (season/number
  corrected) same session.
- `sk-e001` «مهرز» — edited directly by the owner, exactly as
  `HANDOFF-declared-intake-20260726.md` predicted ("the owner sets it in the
  Reader").
- `sk-e009` «الفاشر…» — filed via `/import` (1 file), and its script was
  actually **analyzed** afterward (`NLP-05`/`NLP-06` passes, 14 claims).

So the old flow wasn't broken in the sense of "didn't work" — it filed real
episodes correctly. It was removed because the *experience* of a bulk
multi-file drop added a table-repair step that duplicated the simpler
single-episode form, not because filing failed. Worth knowing if a future
session is tempted to rebuild something `/import`-shaped: the objection was
UX, not correctness.

**26 uploads still sit stuck at 0 bytes** in `var/data` (`GET /api/uploads`)
— old debris predating even the 2026-07-26 StrictMode fix, unrelated to any
of this. Harmless (staging never wrote to the spine). 11 uploads completed
normally.

---

## 2. What M3 actually is right now — READ THIS BEFORE PLANNING M3

The ChatGPT handoff that drove the Intake removal said *"M0/M1/M2 were
considered done. The next meaningful phase is M3: YouTube spine + analytics
… not started."* **That's wrong — verify before believing it.** Cross-checked
against the live store, not just the code:

- `api/deewan_api/engine/harvester.py` does a real `playlistItems`/videos/
  comments fetch. `busclient/harvest.py::record_harvest` persists it
  idempotently (upsert by `video_id`/`comment_id`) and reconciles episode↔
  video links the other direction. `busclient/jobs.py` registers it as job
  kind `youtube-harvest`, with a **working "Harvest now" button** in
  Settings → Connections (`ConnectionsPage.tsx`, `data-testid="harvest-..."`).
- **It has actually run**, live, on the owner's real data:
  `var/data/journal.jsonl` shows a `YT-HARVEST` job completing
  2026-07-26T01:58 UTC, harvesting real comments across ~15 videos.
- Right now the live store holds **15 real videos, 375 real comments, 15
  video_stats rows** (`sqlite3 var/data/bus_state.sqlite "SELECT count(*)
  FROM videos/comments/video_stats;"`), and **5 episodes already carry a
  real `video_id`** (sk-e003, e004, e005, e006, e009).
- `read_models/audience.py` merges these real overlay rows over the seeded
  catalog, same pattern as every other read model in this codebase — not
  fabricated/fixture-only.
- `con-youtube-data` shows `state: connected` in the live `connections`
  table; a real key was entered and tested by the owner on 2026-07-25.

**What's genuinely still missing from the M3 plan (07-WORKING-MVP-EXECUTION-
PLAN.md §M3):** the *auto-suggest* episode↔video linking UX ("auto-suggest
by title/order against the spine, owner confirms, same bench idiom"). Today,
linking is **manual only** — via the existing "YouTube link" field on the
`/episodes/new` form (confirmed by `harvest.py`'s own docstring: it only
reconciles an episode's `video_id` *after* the owner has set it that way).
There is no suggest-and-confirm bench for video linking the way there is for
document pairing.

**Not yet verified by this session** (do this first, before writing new M3
code): open `/audience`, `/audience/videos`, `/audience/insights` in a real
browser against the live store and look at what actually renders. Component
tests pass (`AudiencePages.test.tsx`, `VideoPage.test.tsx`,
`InsightsPage.test.tsx`) but nobody has eyeballed the real 15-video/375-
comment dataset in the live UI. `/audience/insights` in particular
(`InsightsPage.tsx`, 33KB) is described in the router as "the miner, canon,
what-works matrix … spec 10 §9–§10, WP6" — check whether that's real or
still theater before trusting it.

**Bottom line for whoever picks up M3 next:** don't rebuild the harvest
pipeline — it exists, is wired, and is proven with real data. The actual
next slice is (a) build the suggest-and-confirm video-linking bench, and
(b) verify the Audience UI is telling the truth about the data it already
has.

---

## 3. What this session (Claude Code) did to the Intake removal

Audited the ChatGPT handoff's claims against the actual filesystem and test
suite rather than trusting the text. Confirmed good:

- `ImportPage.tsx`/`.test.tsx`, `routes/intake/{BatchesPage,BatchPage}.tsx`
  actually deleted; no dangling imports anywhere in `app/src`.
- `AppShell.tsx` nav and `TodayPage.tsx`'s packet tile actually removed.
- `/import`, `/intake`, `/intake/batches`, `/intake/batches/$batchId` in
  `router.tsx` are real redirects to `/episodes` (`beforeLoad: () => throw
  redirect(...)`), not dead links.
- Full client vitest suite (41 files / 290 tests, not just the narrow
  `TodayPage AddEpisodePage AppShell i18n` slice ChatGPT ran) — green.
- `bash tools/ci.sh --fast` — tokens/locales/fonts/PWA/contrast/logical-css/
  strings/contract-invariants/typecheck/eslint/unit/fixture-determinism/
  **681 API tests** — all green.

Found and fixed what ChatGPT's own verification (narrow vitest slice + tsc,
no E2E) missed:

- **`app/e2e/journey-live.spec.ts`** — the canonical black-box journey test,
  written for the `/import` flow specifically, drove `/import` directly and
  asserted on `import-staging-list`/`import-confirm`/`import-receipt` test
  IDs that no longer existed. It's in default Playwright scope (no skip
  guard) and would have failed the next `tools/ci.sh` (non-`--fast`) or
  `npm run e2e` run. **Rewritten** to drive the same real-browser,
  real-`.docx`-bytes journey through `/episodes/new` instead: declare a
  title, attach a research file and a script file to their named slots
  (`slot-research-input`/`slot-script-input`), submit, land on the episode,
  verify both documents via `/api/episodes/{ep}/files`. Verified passing
  (`npx playwright test journey-live.spec.ts --project=desktop-en`).
- **`wp0-a11y.spec.ts`**'s keyboard-reachability test asserted `/import` was
  still tab-reachable from the nav — it no longer is (Intake nav item is
  gone; 8 areas now, not 9). Fixed the assertion list, verified passing.
- **`wp8-a11y.spec.ts`** and **`wp11-library.spec.ts`** still listed
  `/import`/`/intake/batches` in their route tables — harmless (redirects
  land on `/episodes`, which was already separately in both lists) but
  redundant and misleadingly labeled. Removed the dead entries; both suites
  still pass.
- **`packet` i18n block** in `en.json`/`ar.json` (the old Today card's copy)
  had no remaining consumer after the tile was removed — actually deleted
  now (both locales, kept in sync — `strings in tables` gate still passes).

E2E was spot-checked, not run in full: `journey-live.spec.ts`,
`wp0-a11y.spec.ts` (keyboard test), `wp8-a11y.spec.ts`, `wp11-library.spec.ts`
all green under `--project=desktop-en`. One `wp8-a11y` case
(`/ops/runbook`) failed once on a sign-in timeout in the full 41-test run
and passed cleanly in isolation — a transient flake under serial back-to-
back sign-ins, unrelated to any edit here, not investigated further. Full
`npm run e2e` (all 3 projects: desktop-ar, desktop-en, phone-ar) was not run
this session — worth doing before the next `tools/ci.sh` (non-`--fast`).

`docs/reconstruction-plan/07-WORKING-MVP-EXECUTION-PLAN.md` (§M3 in
particular) was re-read against the live store to write §2 above — it's
still the accurate plan of record, just further ahead than its own status
implies.

---

## 4. Environment facts

- **Servers are NOT currently running** (verified: nothing on :8787 or
  :5173). Start with `bash api/run.sh` (:8787, restart after any `api/`
  change — it does not hot-reload) and `npm run dev` (:5173, HMR). A
  previous ChatGPT session mentioned a stray Vite process on :5174 — don't
  assume it still exists; check before reusing.
- **Owner login**: username `monz`.
- **No git in this repo.** Plain file edits, no commit history.
  `var/backups/deewan-code-pre-redesign-20260726.tar.gz` (full code
  snapshot) and `var/backups/deewan-backup-20260725-175241.tar.gz`
  (data-only) still exist. **Never wipe `var/`** — it's the owner's real
  data now (7 real episodes, 15 real harvested videos, 375 real comments).
- **Gates**: `bash tools/ci.sh --fast` green at session close (see §3 for
  counts). Full `tools/ci.sh` (with E2E) not run end-to-end this session —
  spot-checked specs pass, but run it properly before relying on it.
- E2E runs against `fixtures/out/*` (Playwright's own `webServer` config),
  never the live `var/data` store — safe to run at any time without
  touching the owner's real data.

---

## 5. What's next

1. **Open the Audience pages in a real browser against the live store**
   (§2) — confirm `/audience`, `/audience/videos`, `/audience/insights`
   render the real 15-video/375-comment dataset correctly, and figure out
   whether `InsightsPage.tsx`'s "miner/canon/what-works matrix" is real or
   still aspirational before writing any more M3 code.
2. **Build the episode↔video suggest-and-confirm bench** (§2) — the one
   concretely missing piece of M3 per the plan doc, now that harvesting
   itself is proven.
3. Run the **full** `npm run e2e` (all 3 projects) at least once before the
   next `tools/ci.sh` without `--fast`, since this session only spot-checked
   the specs it touched.
4. The older open items from the previous handoff are still open and
   untouched: the roadmap decision on surfacing claims / Ask-over-archive /
   the Show Bible / the jokes registry (owner's call, see
   `[[deewan-owner-rulings]]` in memory); `episodes.open_decisions/
   open_blocks/open_warns` still has no writer (honest zeros); the two-key
   decision path is still unreachable from any UI.
