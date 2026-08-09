# M1 — Past archive in · Evidence

Date: 2026-07-25. Slice per docs/reconstruction-plan/07 §M1; owner rulings per
HANDOFF. Executed against the real season-1 corpus (28 .docx from
`fixtures/samples/san3/` — SEASON 1 per O3; removal from the repo remains the
owner's decision, unchanged here).

## What was built

1. **Two-document model (O4/O5, GAP-1/2).** Document role `research | script`
   is first-class: the classifier proposes only these two
   (`ingest/classify.py` rewritten — transcript/source/brief/other are gone
   from proposals; `docRole` vocabulary gains `research`); the Pairing Bench
   confirms **role + episode together** (role toggle on every unmatched card,
   `PairingPage.tsx`; `params.role` rides pairing-confirm); the role stays
   owner-correctable forever (re-pair with a role — on the Bench, and via the
   Reader's new "Correct role · episode" door). Rail slots are now
   `research | script`.
2. **Nothing auto-pairs — suggestions only** (acceptance J1-2: "never an
   auto-pair"). `auto_files` is constitutionally False; every parsed file
   waits on the Bench; in-batch duplicate seeding moved to the unresolved
   lane so same-batch copies still dedupe. Bench explainer copy updated
   accordingly (ar + en).
3. **Document text is finally persisted.** Intake stored no text at all
   (staged bytes deleted after batch-create; segments never written) — the
   Reader would have rendered nothing and search had nothing to find. The
   parsed text now lands as the document's `@v1` artifact row at filing time:
   Reader, content search, analysis and backup all read from it, and the
   text also travels in the journal-adjacent overlay covered by the tar.
4. **Episode spine, manual first (GAP-1).** New decision types with real
   effects: `episode-create`, `episode-edit` (title/number/**season**/date/
   stage), `episode-archive` ⇄ `episode-restore` (`busclient/episodes.py`;
   verbs wired in `actions.py`; UI: "New episode" form on Episodes, edit/
   archive/restore on the episode page — English chrome per O1). Lifecycle
   `in-development → scripted → aired` added to the stage vocabulary
   (ranked ahead of the fixture-era stages); research-only renders as a
   normal stage chip everywhere. Pairing syncs the in-development ⇄ scripted
   boundary automatically (script paired → scripted; script removed →
   in-development); `aired`/legacy stages are never auto-touched. Archived
   episodes leave every default list and the Bench rail, stay reachable by
   id and `?status=archived`, and restore to the stage they were archived
   from — read back from their own journal trail. `episodes.season` added to
   the contract (+ overlay micro-migration).
5. **Real-file matching (GAP-3).** The `awk-e0*` regex is gone from
   `classify.py` (own-id pattern now compiled per call from
   `show_profile.id_prefix`) and from `intake.ts` (generic number shapes
   only). New **title-similarity lane** (`textnorm.title_similarity` —
   Arabic-normalized token containment/Jaccard, role-marker tokens like
   «مسودن»/«١٠١»/«مراجع» stripped from the stem) ranks episodes per file.
   **Backfill**: creating or retitling an episode re-ranks suggestions for
   every still-unpaired document (`refresh_candidates`) — without this the
   owner's actual first session (corpus before spine) would never see a
   suggestion. Id minting (`episodes`, docs, quarantine, claims) reads the
   profile prefix; `refs.py`/decision-ep-extraction patterns are
   prefix-generic.
6. **Projector + event map (D-B rider).** `busclient/projector.py`: the
   episode family and claim corrections are event-sourced — every write
   builds a full-row payload, applies it through the SAME fold replay uses,
   then journals it. `POST /api/ops/rebuild-state` wipes the projected
   families and replays journal.jsonl. `claim-correction` gains its real
   effect (`busclient/claims.py`: corrected / disputed→contested / corrected
   text ⇒ supersession with a new human-authored claim) and **`claim.changed`
   is finally emitted** — the V11 drift closed; `analysis.completed/failed`,
   `comment.hidden/unhidden` declared in the event map too.
7. **Arabic-normalized exact search (GAP-6).** `textnorm.normalize_ar`
   (hamza/alef unification, taa-marbuta, alef-maqsura, tashkeel/tatweel
   strip, digit folding) registered as SQL `ar_norm` on both connections;
   all LIKE lanes fold both sides; new content lane searches the latest
   artifact body per document with a matching-paragraph snippet.
8. **Minimal backup (GAP-9).** `python -m deewan_api.backup`
   (= `npm run backup`): consistent sqlite snapshots (backup API) of catalog
   + bus_state, journal, uploads → tar.gz + sha256 manifest; `--verify`,
   `--restore --into <empty dir>` (never overwrites a live store).
9. **Read-model blind spot closed.** `GET /api/episodes*`, `/api/docs*` now
   merge overlay over catalog — a created/edited/archived episode and a
   corrected role are visible everywhere, not just on the Bench. First-run
   Bench fix: the "New episode" target renders even when the spine is empty
   (it was unreachable in exactly the owner's starting state).

## Verification

- `tools/ci.sh --fast`: **all gates green** — tokens/locales/fonts/PWA,
  contrast, logical CSS, strings, invariants, tsc, eslint, 298 client unit
  tests, fixture determinism (regenerated corpus; generator emit rule is now
  payload ⊆ contract — the declared list is the maximum, matching
  `trim_payload`), **577 API tests** (28 new across `test_backup.py`,
  `test_search_normalized.py`, `test_episode_spine.py`,
  `test_projector_equivalence.py`, plus the intake suite updated to the
  no-auto-pair law).
- **Journal-rebuild equivalence (10 §4)**: scripted real writes → snapshot
  every overlay table (canonical order, sha256) → wipe projected families →
  `/api/ops/rebuild-state` → byte-equal. Green in CI and exercised on the
  live store (48 events replayed, 0 skipped, episodes byte-identical).
- **Event-map drift gate**: every emitted type must be declared (hard fail),
  every declared-but-unemitted type carries a slice tag. Green.
- `test_real_archive.py` (the 28 real files through reader/pipeline/passes):
  green.

## Owner test — executed 2026-07-25 against the real corpus

- 28 real files staged and committed through the real doors → **28
  unresolved, 0 auto-filed, 0 quarantined** (every real docx parsed).
- Bench: role proposals honest on real names (`مسودن` → script, `١٠١`/`مراجع`
  → research); role toggle on every card; "New episode" prefills from the
  filename. Created the season-1 spine (17 episodes, season = 1) and
  confirmed role + episode for all 28 documents. **Title-similarity suggested
  the right episode in 21 of 22 counterpart confirmations** («دقلو مسودن» →
  «عبد الرحيم دقلو» at 0.95; «حتمية الحرب ١٠١» → «حتمية الحرب» 0.88;
  «الحلقة 35» by number 0.90). The one miss: «مهرز» vs «هرمز» — transposed
  letters, paired by hand (the unmatched→manual lane, no error styling).
- Lifecycle: 15 episodes `scripted`, 2 research-only `in-development`
  («الجنيه», «إعلام الحرب والذكاء الاصطناعي») rendering as normal stage
  chips. Pairing a script flips in-development → scripted; correcting the
  role back flips it home.
- Corrections: wrong pairings fixed by re-pair (including unpair-to-bench);
  episode retitled + season set via episode-edit; the accidental duplicate
  episode archived → left default lists and the rail → restored (to the
  stage it was archived from) → archived again. Full decision + journal
  trail behind each.
- Reader: both documents of «حتمية الحرب» render their full real text
  (research 63 segments / script 83 segments, 4,545 words), with the
  "Correct role · episode" door on the page.
- Search: «انسان» → 45 results over the real corpus, including «الإنسانية»
  in an episode title and «الإنساني» inside real extracted claims — in the
  browser and over the API. Tashkeel-carrying queries match too.
- **Break-its:** garbage bytes named `تالف.docx` → quarantined `awk-x0001`,
  reason `unreadable`, honest bilingual detail. Re-offering «هرمز.docx» →
  preflight verdict `duplicate` with a link to the existing document. An
  episode-less file waited without error styling until manually paired.
- Backup: `npm run backup` → tar + manifest verified (268 journal lines);
  restore path covered by `test_backup.py` round-trip.

## Notes / carried forward

- Document `title_ar` is minted at ingest from the *proposed* role («البحث —
  file.docx») and does not re-mint on role correction — the role field is
  authoritative everywhere; title becomes owner-editable with the composer
  work (M5). Doc ids keep their birth suffix by the ids-are-permanent law.
- `claim.changed` is emitted by the correction effect (covered by tests);
  the live season-1 session did not need a claim correction.
- Projector families in M1: episodes + claim corrections. Intake filing,
  gates and comments keep their direct-write path and are untouched by
  rebuild — each later slice moves one family (06 §5).
- D-L completion (second-profile bootstrap with a different prefix, and the
  profile-leak CI gate) remains M9 as planned; all M1 write paths and
  parse patterns are already prefix-parameterized.
- The stale-cookie caveat from M0 still applies after a store wipe: sign out
  (or clear cookies) if the shell looks degraded instead of showing the
  wizard.

## To re-run the owner test from scratch

```bash
lsof -nP -iTCP:8787 -sTCP:LISTEN -t | xargs kill; lsof -nP -iTCP:5173 -sTCP:LISTEN -t | xargs kill; rm -rf var
bash api/run.sh          # API :8787
npm run dev              # SPA :5173 → open http://localhost:5173
```

Then follow `docs/phase-evidence/BLACKBOX-M0-M1.md` (the owner's script,
written as the user).

## Post-M1 finding — the owner's "after pairing nothing happens" (fixed at M2 open)

The owner's black-box run on the fresh `sk` instance («السان والكون») reported
that pairing produced no visible effect. Root cause, found by replaying their
exact acts in the browser against a **copy** of their live store:

**The SSE lane never delivered a single event — on any instance, ever.**
`api/deewan_api/notify/sse.py` stamped `event: {type}` on every frame, but
`app/src/lib/sse.ts` listens with `EventSource.onmessage`, which per spec
fires only for *unnamed* (default `message`) frames. Named frames need a
per-type `addEventListener` the client deliberately doesn't have — it is one
stream, filtered client-side from the JSON body (spec 14 §1). Result: every
journal event was silently dropped by every real client. The e2e that
"proved" SSE invalidation dispatched a synthetic `MessageEvent('message', …)`
on the dev handle — exactly the frame shape the real server never sent.

Why it read as "nothing happens": the acting Bench tab *did* update (the
belt-and-braces explicit invalidation in `useAction` covered the acting page
— the owner's own rail screenshot shows both slots filled). But nothing else
in the app ever learned: with `staleTime: 60_000` and a 2-file test that
takes under a minute, returning to the Episodes page re-served the cached
pre-pairing answer (no episode, or stale stage), and Today/attention,
episode files, activity and any second device stayed frozen. The pairing
looked like it changed nothing anywhere it was promised to matter (§2.3).

Fix: `format_sse` no longer names frames (`id:` + `data:` only — the type
lives in the JSON body). Regression pinned by
`api/tests/test_sse.py::test_frames_are_unnamed_so_eventsource_onmessage_receives_them`.
Verified end-to-end in the browser against a copy of the owner's store:
with the tab untouched, a curl-side pairing undo made the Bench card
reappear and the counter move; a curl-side script unpair flipped the
Episodes table stage chip `scripted → in development` live.

Also fixed in the same pass: the Bench progress line rendered every filled
slot as "auto-filed" (`autoFiled: filed` in `PairingPage.tsx`) — telling the
owner the machine had done what they had just done by hand, directly under
the "never auto-filed" promise. Nothing auto-files in this product (owner
ruling, M1), so the clause is gone from both locales: the line now reads
«N من M اقترنت · K تنتظرك».

Suspects cleared during diagnosis: explicit invalidation keys on the Bench
(correct), `qk.episodes({status})` vs `['episodes']` template (TanStack
prefix-matching covers it — verified live), ar locale feedback strings (all
present), toast (renders, `اقترن بـsk-e001.»`), client-side `awk-` literals
(none — comments only). Gates: `bash tools/ci.sh --fast` fully green after
the fix (578 API tests, client suite, determinism, contracts).
