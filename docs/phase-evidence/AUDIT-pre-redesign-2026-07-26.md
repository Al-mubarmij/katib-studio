# HANDOFF — next session: the intake audit, and the owner's reframe

Written 2026-07-26, at the close of the M2 session, **after the owner read the
app and rejected the intake experience**. This supersedes the "next = M3"
line in `HANDOFF-M2.md`. Read §0 before anything else — it changes what this
product is optimising for.

Everything below §1 is evidence from three parallel code sweeps plus direct
forensics on the owner's live store (`var/data`, prefix `sk`). Nothing in
this document is a proposal the owner has approved; §5 and §6 are the
decisions waiting for them.

---

## 0. The reframe (the owner's words, and what follows from them)

The owner's correction, verbatim in substance:

> "When I said writing I didn't mean the literal writing. Writing includes
> whatever is required to write — the bible, the analytics, jokes, etc.,
> whatever info or insight helps in writing. It's not only typing words,
> it's **articulating**. That's the point of the system."

And on pairing:

> "I don't care how many files I paired, honestly — that's not writing.
> That's just some flashy way to say that this file became this one. It's a
> research that became a script, or will become one. Why the hell this hell
> of things?"

**What follows for the roadmap.** The value is in the *memory and insight
layer*, not the text editor:

- The **Show Bible** — what the show has already said, believes, and must not
  contradict.
- **Analytics** — how the audience received what aired (already a binding
  ruling, O2: "analytics is core, kind of the point").
- **Jokes / humour registry** — the "droughts" district; material for
  articulation.
- **Ask over the archive** — "have we said this before?", in the owner's own
  Arabic.
- **Claims with receipts** — what was asserted, where it came from.

The composer (M5, literal typing) is **not** the urgent milestone. A text
editor was never the ask. This reorders M3/M4/M7 above M5 — but the owner has
not yet chosen the order (§6).

**What follows for the two-document model.** The owner's "why does it need to
know research vs script" has a real answer, and the distinction survives —
*script = what aired = the show's own voice = the Bible's source of truth;
research = source material.* Ruling O3/O4 stands. What does **not** survive is
the ceremony built on top of it. Keep the semantic, kill the ritual.

**Mandate for the next session (owner's instruction):** do the **easy fix to
pairing only** — "either same shape but working, or auditing it" — and bring
a brief. The owner decides the deletions *after* reading the brief. Do not
start a redesign, and do not start M3/M4/M5, until they choose.

---

## 1. The systemic root cause — read before touching any read model

**There are two SQLite stores and half the app reads the wrong one.**

- `var/data/catalog.sqlite` — created by bootstrap with every table and
  **zero rows** (`busclient/bootstrap.py:96-130`).
- `var/data/bus_state.sqlite` — the overlay, where **every real write lands**.
  Episodes, documents, claims, decisions, runs, quarantine — all overlay-only.
  The projector folds episodes into the *overlay* `episodes` table
  (`busclient/projector.py:103-113`).

Read models that merge overlay-over-catalog work. Read models that take only
`catalog_conn` return empty or 404 **on every real instance, forever**.

**Why 617 green tests never caught this:** `api/tests/conftest.py:32` points
`DEEWAN_STORE` at a fixture-seeded catalog. The whole suite runs against a
catalog full of rows, which is a state no real install is ever in. Every
catalog-only read is invisible to the entire test suite by construction.

**This one defect class explains most of §2B and §2C.** Any fix should come
with a test fixture that has an EMPTY catalog and a populated overlay — the
real shape — otherwise the next slice re-introduces the same bug.

---

## 2. Findings — confirmed defects

### 2A. Intake and pairing

1. **Batches say "unresolved" forever.** `pair_document` back-writes
   `confirmed_by`/`pairing_method`/`guessed_ep` into `batch_files`
   (`busclient/intake.py:1057-1060`) but never updates `disposition`, and
   `batches.unresolved` is never recomputed. Owner's live data: both batches
   read `unresolved: 2` with all four documents paired. **This is the
   "waiting on you" the owner reported.**

2. **"Filed" is structurally always 0.** The intake pipeline strip sums
   `batches.auto_filed` (`read_models/intake.py:469`), which is only ever
   assigned `counts["auto-filed"]` — always 0 because `auto_files` is
   hardcoded `False`. Its tooltip still reads "Documents filed automatically
   because the match cleared the confidence bar." Files therefore vanish from
   "needs you" and never appear anywhere else.

3. **Nothing auto-files, contradicting the owner's own spec.**
   `ingest/classify.py:96-101`:
   ```python
   @property
   def auto_files(self) -> bool:
       """Always False since M1. ..."""
       return False
   ```
   `spec/05-archive-ingest-and-pairing-ux.md:26` says: *"≥0.9 confidence
   auto-pairs (rendered as Filed automatically — undo available); below 0.9
   queues for the Bench."* §4 of the same file specifies a bulk **"Confirm
   best guesses"** covering N files in one decision — never built.
   `AUTO_ACCEPT_THRESHOLD = 0.90` still exists but is decorative.
   **This was a builder decision in M1, justified by a misreading of ruling
   O6** ("the owner controls everything" = no builder-imposed *locks*;
   it never meant the owner must click every file).

4. **The acceptance test asserts the opposite of shipped behaviour.**
   `app/e2e/wp2-intake.spec.ts:139` asserts ≥80% of files auto-file. It
   passes only against fixture batches.

5. **The role classifier's dominant signal is wrong for this corpus.**
   `ingest/classify.py:165` `classify_role` weights "% Sudanese colloquial"
   at +0.6 → script. But the owner's *research* documents are 99% colloquial
   (verified: `عبد الرحيم دقلو ١٠١.docx`, `register-mix 99/1`). So unmarked
   files are labelled `script` at 0.99 confidence. The reliable signal —
   filename markers `مسودن` → script, `١٠١`/`مراجع` → research, weight 0.9 —
   is one of several and gets outvoted.

6. **The classifier never abstains.** `max()` over exactly two keys, no
   confidence floor. An all-zero-signal document is labelled `research` at
   score 0.0 and that label becomes permanent.

7. **A machine guess is minted into permanent data.** `_next_doc_id`
   (`intake.py:762`) bakes the *guessed* role into the doc id
   (`sk-doc-0001-script`), and `title_ar` becomes `«النص — filename.docx»`
   (`:763-774`). `pair_document` updates only `ep` and `role` — the id and
   title are never re-minted. Live consequence on the owner's store:

   | doc_id | filename | stored role | truth |
   |---|---|---|---|
   | `sk-doc-0003-script` | `دقلو.docx` | **research** | script |
   | `sk-doc-0002-research` | `عبد الرحيم دقلو ١٠١.docx` | **script** | research |

   Both roles are reversed *and* both ids/titles contradict the stored role.
   The classifier had guessed both correctly. **This is the "roles reversed
   or both script" the owner reported.**

8. **Episode titles inherit filing artifacts.** `NewEpisodeTarget` prefills
   from the filename stem without stripping role markers, so the owner's
   episode is titled «عبد الرحيم دقلو ١٠١» — a research-primer marker in the
   episode name.

9. **Cost of the current flow:** two files into one new episode =
   6–9 clicks + a typed title + 2 page navigations + 3 recorded decisions +
   ~10 journal events. The episode rail renders up to 120 episodes with no
   search, no filter, no recent-first pin. Extrapolated to the owner's 27
   real files: ~130 interactions. **They have imported 4 and stopped.**

10. **The owner's filenames already encode the answer.** Measured on the real
    corpus (`fixtures/samples/san3/`, 27 files): stripping `مسودن`/`١٠١`/
    `مراجع` and grouping by base name yields 6 complete pairs immediately.
    Adding the Arabic normalisation **already in this codebase** (the
    hamza/alef folding that makes search work) plus token overlap would also
    catch «الإغاثة ١٠١» ↔ «إغاثة», «استراتيجيات الدعم السريع ١٠١» ↔
    «استراتيجيات الدعم السريع في حرب السودان», and «عبد الرحيم دقلو ١٠١» ↔
    «دقلو» — the exact pair the owner made by hand. The matcher does not use
    this convention at all.

### 2B. After pairing — the episode is a dead end

11. **The paired documents are not shown on the episode page.**
    `GET /api/episodes/{ep}/files` exists and works
    (`routers/episodes.py:125-136`) with **zero UI callers**. The "Related"
    section renders an empty list under a heading.

12. **The Workspace (10 districts) 404s on every real episode.** Every
    district reader starts with `_episode_exists(catalog_conn, ep)` —
    catalog-only (`read_models/workspace.py:59-62`, called at 11 sites). The
    client renders an **ErrorState**, so the owner sees a red *"No episode
    exists for id sk-e001"* for an episode they are looking at.

13. **The Gate Board 404s.** `read_models/episodes.py:116,183,211` call
    `get_episode(conn, ep)` without passing `overlay_conn` — a one-argument
    omission; the same file passes it correctly at `:107` and `:233`.

14. **Even fixed, both would be empty.** `brief_items`, `treatments`,
    `beats`, `research_items`, `droughts`, `cover_sheets`, `pack_*`,
    `orders`, `retro`, `findings`, `gate_verdicts`, `hard_set` are
    fixture-only tables with **no product writer**.

15. **`open_decisions` / `open_blocks` / `open_warns` are never updated** —
    the only writer is the literal `0` at `busclient/episodes.py:158`. The
    episode's "Open" section is structurally always "Nothing open."

16. **10 of 13 stage options are dead vocabulary.** `EpisodesPage.tsx:105`
    builds the filter from `STAGE_ORDER`, and `:260-303` builds a 13-column
    board — 10 columns can never contain a row. Real stages in this build:
    `in-development`, `scripted`, `archived`. `aired` is unreachable until
    M3 links a video.

17. **Pairing triggers no analysis.** `analyze_document` runs at *ingest*
    (`intake.py:685`), not at pairing. The owner's 115 claims already existed
    before they paired anything.

### 2C. Today and Library lie about a populated instance

18. **Today "This week's episode"** — catalog-only (`misc.py:379-385`).
    Always "No episode in flight."
19. **Today "Recent activity"** — reads the catalog `journal` table, whose
    only writer in the repo is `tests/conftest.py:399`. Always empty. Flagged
    in `M0-real-start.md:97-99`, not closed by M1 or M2.
20. **Today "Attention"** — all three sources dead: quarantine rows go to the
    overlay, the `providers` table is never written by the product, and
    `open_blocks` is never incremented.
21. **Today "Now running"** — catalog-only; real runs are in the overlay.
22. **The Library front page shows zeros** — `routers/library.py:118-124`
    passes only `catalog_conn`. Two real documents, every tile reads 0.
23. **The research document has no collection page.**
    `DocumentsPage.tsx:24-28` still maps `sources` and `transcripts` — roles
    M1 deleted. There is no `/library/research` route.
24. **The decisions queue is permanently empty by construction.** Every UI
    verb self-resolves (`busclient/decisions.py:496-565`); the only parking
    path is two-key, used by two decision types, neither reachable from any
    UI — and on a single-owner instance a two-key decision could never be
    resolved anyway (`:635-650`).

### 2D. Providers — the M2 vault is decorative

25. **DeepSeek cannot be made to work from the app.** The owner's key and
    base URL are stored correctly (`engine_config`:
    `openai-compat.base_url = https://api.deepseek.com`). Seven probe runs,
    all failing identically **before touching the network**:
    > `No model is mapped to the "fast" tier for the OpenAI-compatible
    > provider. Set DEEWAN_OPENAI_COMPAT_TIER_FAST`

    The tier→model mapping has **no UI and no config key** — env var only.
    `CONNECTION_CONFIG_KEYS` (`busclient/engine_config.py:39-42`) allows only
    `base_url`. *Immediate unblock: set `DEEWAN_OPENAI_COMPAT_TIER_FAST=deepseek-chat`
    and restart the API.*
26. **`available()` lies.** `models.py:361` returns `True` with zero models
    mapped, so the card says "connected", health says "up", the probe button
    enables — and the call dies inside `_model_for`.
27. **The vault does not feed the engine.** `engine/passes.py:160` calls
    `get_model_client()`, which reads env vars only (`models.py:500-506`).
    The vault-aware path is used solely by the probe and `/api/engine/status`.
    **A key entered in the UI lights up the status page and nothing else.**
28. **`youtube.playlist_id` is stored as a full watch URL**
    (`https://www.youtube.com/watch?v=…&list=…`), not a bare playlist id.
    Will break M3's harvest.

### 2E. Ceremony that records a decision and changes nothing

29. **Quarantine "Retry"** (`intake.py:1265-1275`) — staged bytes are deleted
    at batch commit, so there is nothing to re-read. Writes a full decision
    record and journal events for a no-op; the row looks identical afterwards.
30. **"Not this one" is silently undone.** `strike_candidate` deletes a
    candidate row, but `refresh_candidates` (`:466`) does
    `DELETE FROM pairing_candidates WHERE doc_id = ?` and re-inserts from the
    classifier — so creating or renaming **any** episode resurrects every
    struck candidate. The decision persists; its effect does not.
31. **The `ING-01` run row** is started and finished inside one synchronous
    request — an ops artifact and a "Derived work" section for work that was
    never asynchronous.
32. **The batch receipt has zero actions**, yet upload force-navigates there
    (`UploadPage.tsx:181`). Spec 05 §3 promised a classify-override modal on
    that page; it was never built.

### 2F. Fixture-era leftovers

33. **The Inventory panel is dead on any real install.** `expected_count` is
    written in exactly one place in the repo: `fixtures/build_intake.py:132`.
    On a real instance it can only ever render *"No inventory list was
    attached to this batch."* **This is the "inventory check which has
    nothing" the owner reported.**
34. Dead `auto-filed` UI branch (`ClassificationBlock.tsx:141-144`), dead
    `{threshold}` interpolation (`PairingPage.tsx:194`, `BatchPage.tsx:355`),
    `ROLE_TITLE_AR` still carrying `source`/`transcript`/`brief`/`other`, and
    quarantine assignment offering roles no rail slot can display.
35. `documents.origin`/`tier` are hardcoded literals (`intake.py:768`).

---

## 3. What genuinely works today (do not rebuild these)

1. **The Reader** (`/library/doc/{id}`) — full real Arabic text, segment
   anchors, versions panel, "Correct role · episode" as a real write. The
   strongest surface in the build.
2. **`/library/claims`** — 115 real claims extracted from the owner's four
   documents (dates and statistics), each with a real Why-panel receipt
   pointing at a real run. **The owner has almost certainly never seen this**,
   because nothing on Today, the episode page, or the Library front points at
   it with a non-zero number. This is the closest thing to delivered value in
   the product right now.
3. **Search** — Arabic-normalised, searches document bodies. Verified live:
   «الحرب» returns real passages from the owner's own files.
4. **`/decisions?state=resolved` and `/activity`** — the real audit trail.
5. **`/library/scripts`** — the one collection page that merges correctly.
6. **M2 doors** — Settings → Connections (Anthropic + YouTube keys work and
   probe successfully), Ops → Runs with the slow test job, cancel/retry.
7. **`npm run backup`** — CLI only; `/ops/backups` is a NotBuiltYet page.
8. **The SSE live-update lane** — fixed this session; the whole app now
   refreshes without reload.

---

## 4. The critique, in one paragraph

The Pairing Bench was designed for a problem the owner does not have: 200
unlabeled files, unknown episodes, reconstructing forgotten history. The
owner has 27 files, a naming convention they invented, and complete knowledge
of which two go together. Against that reality the bench converts a
five-minute job into an hour, and the elaborate advisory apparatus around it
— confidence bands, evidence panels, the 0.9 threshold, method cascades —
has **no mechanical effect whatsoever**, because everything routes to manual
confirmation regardless of score. It is an advisory system bolted to a
process that ignores its own advice. The owner's verdict — *"a flashy way to
say this file became this one"* — is accurate.

---

## 5. The two options for the "easy fix" the owner authorised

**Option A — same shape, working.** Keep the bench exactly as it looks; fix
only what is broken behind it.
- Update `batch_files.disposition` and the `batches` counters on pairing (§2A-1).
- Make "Filed" count paired documents rather than auto-filed ones (§2A-2).
- Drop the register-mix signal; trust filename markers; abstain with no signal
  and mark the card "unmarked — pick one" (§2A-5, 2A-6).
- Mint the doc id and title at *pair* time from the confirmed role, not at
  ingest from the guess (§2A-7). Existing ids stay — permanence law.
- Strip role markers from the new-episode title prefill (§2A-8).
- Fix the role-reversal path in the bench so the toggle always belongs to the
  document being paired.
- Pass `overlay_conn` at the three `read_models/episodes.py` sites and make
  `_episode_exists` overlay-aware — un-breaks Workspace and Gates so they show
  honest empty states instead of red errors (§2B-12, 13).
- Render `/api/episodes/{ep}/files` on the episode page (§2B-11).
- Fix DeepSeek: tier→model as a connection config key with UI, make
  `available()` honest, route `get_model_client()` through the vault (§2D).

*Estimated: one session. Low risk. No surface disappears; nothing the owner
has learned changes.*

**Option B — audit it.** Everything in A, plus replace the per-file ceremony
with a single bulk-import review screen: drop N files → group by the owner's
own convention (Arabic-normalised base name after stripping `مسودن`/`١٠١`/
`مراجع`, matched against each other and the existing spine) → one review
table *"13 episodes, here's what goes where"* → fix inline → one button, one
decision. Genuinely ambiguous leftovers fall to the bench, which finally
operates at its design scale.

*Estimated: one to two sessions. Medium risk. Restores the behaviour
`spec/05 §3–§4` always specified. Would get the remaining 23 files in during
the same sitting.*

---

## 6. Open decisions — the owner answers after reading this brief

1. **Option A or Option B** for the pairing fix.
2. **Deletion scope** (§2E, §2F): how much of the dead surface to remove —
   Inventory panel, quarantine Retry, dead auto-filed branches, dead stage
   columns, dead threshold interpolation, the e2e test that asserts the
   opposite of shipped behaviour. *The owner deferred this pending this brief.*
3. **The existing four documents.** Roles are reversed on `sk-e002` and two
   ids/titles contradict their role. The owner answered "something else" —
   **their intent is not yet captured; ask before touching this data.**
4. **Roadmap order under the reframe** (§0). Candidates, no longer in the
   original M-number order: surfacing the claims/library value that already
   exists (small), Ask-over-the-archive (M4), analytics + audience (M3/M7),
   the Show Bible, the jokes/droughts registry. The composer (M5) is no
   longer the priority it was planned as.

---

## 7. Environment facts

- Gates green at close: `bash tools/ci.sh --fast` — 617 API tests, 299 client
  tests, determinism, contracts. **Note §1: green gates do not mean the app
  works on a real store.** Any read-model fix needs an empty-catalog fixture.
- Owner's live store: `var/data/`, prefix `sk`, 4 documents, 2 episodes, 115
  claims, journal 15 lines. Backup taken this session:
  `var/backups/deewan-backup-20260725-175241.tar.gz`. **Never wipe `var/`.**
- Servers: `bash api/run.sh` (:8787), `npm run dev` (:5173). Restart the API
  after any `api/` change — it does not reload.
- Vault key at `~/.deewan/vault.key` (0600, outside backups). The owner has
  live Anthropic, DeepSeek and YouTube keys entered.
- Browser-pane automation is unreliable here: the viewport can collapse to
  0×0 (`resize_window` fixes it) and the pane can go hidden mid-session.
  Prefer `get_page_text`, `javascript_tool` and curl against the API.
- `cd` inside the Bash tool drifts between calls — use absolute paths.
- This session's M2 evidence: `docs/phase-evidence/M2-keys-jobs.md`. The P0
  SSE finding: appended to `M1-past-archive-in.md`.
