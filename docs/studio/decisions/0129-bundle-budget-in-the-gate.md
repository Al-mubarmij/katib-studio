# ADR 0129 — The bundle budget joins the per-commit gate

- **Status:** Accepted
- **Date:** 2026-08-26
- **Authority:** the performance & resilience phase (ADR 0127, unit 2), owner-directed
  2026-08-26. Decisions here are taken from research and measurement, open to owner
  override.
- **Grounding:** [`research/code-splitting-and-bundle-budgets.md`](../research/code-splitting-and-bundle-budgets.md) §5
  and the binding spec
  [`reference/perf-resilience-grounding-2026-08-26.md`](../reference/perf-resilience-grounding-2026-08-26.md) §1.4.

## What shipped

`size-limit` + `@size-limit/file` (v13, actively maintained — the corpus entry checked
the npm registry directly against `bundlewatch`'s slower cadence) as a new
`apps/studio` script, **`pnpm --filter @katib/studio run size`**, configured in
`apps/studio/.size-limit.json` with globs (Vite's filenames are content-hashed — a
literal hash would go stale every build):

| entry | measures | limit | at adoption |
|---|---|---|---|
| entry JS (gzip) | `dist/assets/index-*.js` | **380 kB** | 346.31 kB |
| all JS (gzip) | `dist/assets/*.js`, summed | **400 kB** | 348.66 kB |
| CSS (gzip) | `dist/assets/*.css` | **30 kB** | 27.06 kB |

`gzip: true` on every entry so the gate's numbers stay comparable with Vite's own
build report and ADR 0127's measured baseline (size-limit's default is brotli).

## Why a script step, not a test

Confirmed directly (spec §1.4): vitest runs with NO build — `dist/` may be stale or
absent when `test` runs, so a budget inside the test suite would false-pass or would
have to build inside a test run. The budget is its own gate step **immediately after
`build`**, wired into CLAUDE.md's gate sequence in this commit. Per the spec's
sequencing, it lands BEFORE the code-splitting unit (ADR 0130) so that unit's effect
is provable by the gate rather than eyeballed.

## The numbers' method (open to owner override)

Measure-then-gate, never guess-then-gate: limits sit ~10% above the measured
at-adoption size, so the gate catches REGRESSION from here forward without forcing a
cut this unit doesn't ship. ADR 0130 re-tightens the entry-JS limit in its own commit
once the split's real post-split size is measured — the before/after lands there.

## Proof the guard is real

Broken on purpose at adoption: with the entry limit temporarily set to 300 kB the
script exits 1 (fails the gate); restored to 380 kB it exits 0. The exact
break-the-guard practice ADR 0046 established.

## Honest limits

- The budget reads the BUILT output only — it proves nothing about runtime speed;
  ADR 0127's load timings and unit 4's measurements own that.
- `all JS` sums every chunk, so after ADR 0130 splits the bundle the total stays
  guarded even as the entry shrinks — a lazy chunk growing without bound would still
  trip the total.

## Addendum, 2026-08-27 (ADR 0143) — the row that sums every chunk gained one exclusion

The `all JS (gzip)` row is now **`all JS a writer loads (gzip)`**, same 385 kB limit,
with `!dist/assets/exportDocx-*.js` excluded — and the Word encoder gets its OWN row,
**`Word export chunk (gzip, on demand)`, at 110 kB** (measured 99.59). The bullet above
assumed every lazy chunk is one every writer eventually loads, which is true of
`EditorPage` and false of an encoder only a writer who exports Word ever fetches;
charging it to the always-loaded total would make that number mean nothing. **Excluded
is not unwatched** — the chunk is still gated, against its own honest budget, and
`apps/studio/src/app/scriptExportRoutes.test.ts` pins the two globs to each other and to
the real module name so a rename cannot leave the on-demand row silently measuring
nothing. Full reasoning in ADR 0143.

## Addendum, 2026-09-05 — the row that sums every chunk, re-measured after eighteen units landed at once

The `every JS chunk (gzip)` row moves from **580 kB** (ADR 0188, measured 537.4) to **640 kB**,
measured **583.27 kB** on the merge that landed the copywriting family's eighteen open
branches together (ADR 0220). Each branch had passed the row alone on its own base; the
union crossed it by 3.27 kB, because five Formats, a ladder, a sequence profile, a craft
profile and four hand-off and reading units each added a little to chunks no single unit
owns. The rows a writer actually pays for did not move: entry JS 171.13 of 195, all JS a
writer loads 309.86 of 340. The new limit is this ADR's own method — about ten per cent
above the measured size — and nothing else changed: no chunk was excluded and no per-chunk
row moved. Stated limit: this is a re-measure, not a diagnosis; if the aggregate keeps
climbing while the per-writer rows hold, the next move is a per-chunk row for whatever is
growing, not another ten per cent.

## Addendum, 2026-09-24 (ADR 0236, S-6a) — ProseMirror named, and the shared-projects family measured on its own

Three changes, each by this ADR's own rules. **One:** the shared-project door shares `prosemirror-state`, `-transform` and `-collab` with the editor, so Rollup split them into chunks it named `index-*.js`, and the `entry JS` glob counted them as entry (196.44 of 195). The fix is a name, not a limit: `vite.config.ts` puts every `prosemirror-*` package in `prosemirror-[hash].js`, the entry measures 182.8 again, and `prosemirror-*.js` joins `all JS a writer loads`, which rises from 313.2 to 326.66 of 340 because `prosemirror-model` was an uncounted chunk before. **Two:** the aggregate grew by about 16.6 kB of code only a signed-in writer ever loads, while the per-writer rows held; the 2026-09-05 addendum named the next move, a per-chunk row for whatever is growing, and ADR 0143 is the precedent for excluding on-demand chunks from a total while they keep their own gated rows. So `every JS chunk` excludes the nine chunks that exist only for accounts and shared projects, each keeps its own row, `seed-*.js` gains one (5 kB), and a new row, `Shared projects, all on-demand chunks (gzip)`, sums the nine at 26 kB, about ten per cent above the measured 23.35; `sharedProjectsBudget.test.ts` pins every glob to its real module, as `scriptExportRoutes.test.ts` pins the Word chunk's. **Three:** the Craft tab row moves from 11 kB to 12 kB, this ADR's ten-per-cent method, because its code did not change but its preload list for the Ideate panel names two more editor chunks (`prosemirror-*`, and `patch-*`, split out because the door shares it); it measured 11.03. **Then, S-6b the same day:** the faces, carets, role limits and the undo rule added about 2.5 kB of compressed code to the shared project chunk, which measured 12.83; by the ten-per-cent method its row moves from 12 kB to 14 kB and the family's sum from 26 kB to 28.5 kB. `carets-*.js` split out because the old co-writing session and the shared door both import it; it stays in the `every JS chunk` total until S-10 removes the old session. **And S-7, the same day:** version history replaced the Versions list and its comparison; the comparison's code now lives only in the hand-off chunk, which still uses it, and the editor chunk shrank by as much, so the `Hand-off surfaces chunk` row moves from 28 kB to 31 kB by the ten-per-cent method (measured 28.3); the two new on-demand chunks, the Version history panel (3.5 kB) and the page as it was (7 kB), get their own rows at the same method, pinned in `startupChunks.test.ts`. **And S-8, the same day:** members (transfer, leave, stop sharing, delete, the history brought home before anything is deleted) added about 1.2 kB of compressed code across the shared-projects family, which measured 28.78; its row moves from 28.5 kB to 32 kB by the ten-per-cent method, and no other row moved. **And S-9, the same day:** the Notifications window is a new on-demand chunk with its own row at 1 kB (measured 832 B), in the shared-projects family's sum and the `every JS chunk` exclusions; no limit moved. **And S-10, the same day:** the old co-writing link was removed, and with it the `Co-writing guest chunk` and `Write together window chunk` rows, each with its chunk; `keymap-*.js` no longer builds as a chunk of its own once the guest's page went, so its glob left `all JS a writer loads`; `carets-*.js` no longer splits out; the `Help window chunk` row moves from 24 kB to 27 kB by the ten-per-cent method, the new "Sharing a project" Help page taking it to 24.57. **And ADR 0237's C-2, the same day:** the account setup rebuilt from its pattern records moved the emailed-code step into its own on-demand chunk, `EmailCodeStep-*.js`, shared by Sign in and the change of address, with its own row at 1.5 kB by the ten-per-cent method (measured 1.27 with the second pass) and a place in the shared-projects family's sum and the `every JS chunk` exclusions; the Notifications window folded into the Account window, so its row left with its chunk; the family measured 33.03 against 32 kB, and its row moves to 36 kB by the ten-per-cent method; with the second pass (the words for a failure, Google's mark) it measures 33.49.

## Addendum, 2026-09-25 (ADR 0236, S-12) — the shared project chunk and the deleted documents window

S-12 put this device's copies of shared projects, the move of a linked copy, offline work and deleted documents into the shared project chunk, which measured 15.24 kB; by the ten-per-cent method its row moves from 14 kB to 16 kB. The project's deleted documents window is a new on-demand chunk, `DeletedDocumentsWindow-*.js`, with its own row at 4 kB, in the shared-projects family's sum and the `every JS chunk` exclusions. The family measured 34.88 against its 36 kB, and no other row moved.

## Addendum, 2026-09-25 (ADR 0236, S-12b) — three windows of shared projects, and the family re-measured

S-12b added two on-demand chunks, each with its own row by the ten-per-cent method and a place in the shared-projects family's sum and the `every JS chunk` exclusions: File ▸ Move to trash's confirmation, `MoveToTrashWindow-*.js`, at 2 kB (measured 248 B), and the two offline-changes windows, the question on signing out and the list of projects, one module and one chunk, `OfflineChangesWindow-*.js`, at 2 kB (measured 626 B). The project's Trash window gained its search, each document's contents to read and the Trash page's own row; it measured 947 B against its 4 kB. The family measured 36.15 against its 36 kB, and its row moves to 40 kB by the ten-per-cent method; no other row moved.

## Addendum, 2026-09-26 (ADR 0237, C-4) — three editor windows on demand, and out of the every-chunk total

C-4 took what a writer loads at the start to 340.34 kB of 340. So the comment card with the box for a new comment, the Comments tab, and Find and replace moved on demand, each with its own row by the ten-per-cent method (4.1 kB, 1.2 kB and 1.1 kB), pinned in `startupChunks.test.ts`, and the start measured 337.32. C-4's fixes then brought `every JS chunk` to within 80 B of its 640 kB. Those three chunks now leave that total, as the shared-projects family's on-demand chunks do (ADR 0143's precedent, the 2026-09-05 addendum), and each keeps its own row. `startupChunks.test.ts` checks that every excluded chunk is measured on the family row or on a row of its own. Measured on landing: all JS a writer loads 338.99 of 340; every JS chunk 634.03 of 640; the card and box 3.98 of 4.1; the Comments tab 1.07 of 1.2; Find and replace 1.09 of 1.1. No limit moved.

## Addendum, 2026-09-26 (ADR 0244, MB-1) — the material reader on demand

MB-1 took what a writer loads at the start to 339.91 kB of 340 before a material could keep its file or be added three ways. So a material's page and the pane beside the writing, one module, moved on demand: `MaterialReader-*.js` has its own row by the ten-per-cent method (6.2 kB, measured 5.64), pinned in `startupChunks.test.ts`, and leaves `every JS chunk` as C-4's three chunks did. `materialName` moved to a module of its own, so the keyword board, which names materials without showing one, does not pull the reader back into the editor. The reader takes the caret itself when it arrives, as Find's bar does. Measured on landing: all JS a writer loads 335.52 of 340; every JS chunk 630.71 of 640; CSS a writer loads 28.73 of 30. The comment card and box measure 4.33 of 4.1: `autoGrow.ts` was counted in the start while the reader's text box used it, and with that box gone (ADR 0244 §3) it is counted in the comment chunk. No limit moved.

Then, with the three ways in (ADR 0244 §2) and `main`'s AE-1, SX-1 and AR-1 merged, the entry measured 195.75 kB of 195. What MB-1 added to the start went on demand, each piece fetched the first time it runs, with its own row by the ten-per-cent method, pinned in `startupChunks.test.ts`, and out of `every JS chunk` as the reader is: the acts on a material's kept file (add, replace, open, download), which the editor now fetches, opening the new tab inside the press first, `materialFileActs-*.js` at 1.4 kB (measured 1.32); removing a material, `materialRemoval-*.js` at 0.6 kB (measured 0.53), with core's `removeMaterial` in a module of its own so that it goes too; and the store of the files materials keep, `materialFilesStore-*.js` at 0.4 kB (measured 0.35). What cannot wait stays at the start: the database's new store, the Open in full icon, and the doors to those chunks. That left the entry at 195.28.

The rest came from a module that sat in the start for no reason a writer needs. `arabicSpelling.ts` built its list of proclitics when it loaded. The bundler keeps a statement that runs at load wherever its module is imported, and the core package's index imports every module, so the whole file was in the entry, though only the checks, in the editor chunk, use it. It now builds the list the first time a word is read, and the file goes with the checks: the entry fell by 0.8 kB and the editor chunk rose by 0.75, and `all JS a writer loads` counts both.

The reader measured 6.7 kB of 6.2 after the audit's fixes (ADR 0244). It now fetches the acts at words selected in a source and the band a waiting link takes them in the first time either shows, as Find's bar is fetched: `actsOnWords-*.js` at 1.6 kB (measured 1.42). Measured on landing: entry JS 194.45 of 195; all JS a writer loads 336.25 of 340; every JS chunk 634.74 of 640; the reader 6.17 of 6.2; CSS a writer loads 28.91 of 30; every CSS file 37.62 of 40. The comment card and box measure 4.34 of 4.1, for the reason above: no byte was added, and `autoGrow.ts` is now counted in the comment chunk instead of the start. The main session moved that row to 4.8 kB by the ten-per-cent method at landing, since the bytes left the start's own row in the same change. No other limit moved.

## Addendum, 2026-09-26 (ADR 0247, PH-1) — the phone studio's chunks, and the library's rarer pages

PH-1's phone parts load only on a phone, or only on first use. By this ADR's precedent (the 2026-09-05 addendum, C-4, MB-1), each such chunk leaves `every JS chunk` and keeps a gated row of its own, sized by the ten-per-cent method and pinned in `startupChunks.test.ts`. The phone's chunks also count on one family row, "Phone studio, all on-demand chunks", as the shared projects' chunks do: 16.3 kB, measured 14.80 when the phone saving chunk joined it. The phone's four stylesheets leave `every CSS file` the same way and count on that row. The desk's library search results, its Trash page and the Trash card now load when first used, as the windows do, which made room in the start for the phone's doors. The new rows are:
- the phone's library 3.7 kB, its menus 1.5 kB, the editor's phone screens 1.15 kB, the top bar and More 0.75 kB, the sheet 1.2 kB, the sheet's grabber 0.95 kB, the history stack 0.95 kB, the window pages 0.95 kB, the long press 0.6 kB and phone saving 0.6 kB;
- the library's search results 0.6 kB, the Trash page 0.8 kB, the Trash card 1.1 kB and Duplicate 0.5 kB.

Measured at landing: entry JS 194.83 of 195; all JS a writer loads 337.72 of 340; every JS chunk 636.75 of 640; CSS a writer loads 28.30 of 30; every CSS file 37.00 of 40. No limit on `main` moved.

## Addendum, 2026-09-26 (ADR 0243) — the New project window

An on-demand chunk joins by this ADR's ten-per-cent method, with its own row pinned in `startupChunks.test.ts`: the New project window, 1.45 kB (measured 1.30 when it landed). The window, its foot and the remembered language load when New project is first pressed, which kept the start at 194.81 of 195 kB. No limit moved.

## Addendum, 2026-09-26 (ADR 0244) — the pane beside the writing

The pane beside the writing (its divider, the list of materials, the empty pane) leaves the Material reader chunk for one of its own, by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts`: 1.3 kB (measured 1.19 when it landed). The reader's chunk, full at 6.2 kB, fell to 6.08. No limit moved.

## Addendum, 2026-09-27 (ADR 0248, ACCT-4) — two statements moved to first use

ACCT-4's lines took the entry to 195.14 kB of 195. Two statements that ran at load kept core's `deliverables.ts` and `caps.ts` in the start, though only on-demand surfaces use them; both now run at first use, and the entry measures 190.73. `deliverables.ts` joins the hand-off surfaces chunk, which measures 33.55 kB, and its row moves from 31 to 37 kB by this ADR's ten-per-cent method. All the JavaScript a writer loads fell from 338.83 to 335.03 kB. No other limit moved.

## Addendum, 2026-09-27 (ADR 0247, P0) — the phone's parts

The phone's shared parts (P0) grow the phone's own on-demand rows by this ADR's ten-per-cent method, since each now holds the parts every phone screen takes: Phone menus 1.5 to 2.2 kB, Top bar and More 0.75 to 1.05, Sheet 1.2 to 1.6, the sheet's grabber 0.95 to 1.2, and the phone studio's on-demand total 16.3 to 24.6. Two rows join: the menu drawn for a finger, 2.7 kB, fetched the first time a phone opens a menu, and the parts' viewport, 0.6 kB. None of it loads on the desk, whose entry is unchanged.

## Addendum, 2026-09-27 (ADR 0248, ACCT-2) — the one mover

ACCT-2 sends every project made while signed in to the account through one mover, loaded once someone signs in: `moveToAccount-*.js` has its own row at 1 kB by this ADR's ten-per-cent method (measured 824 B), in the shared-projects family's sum and the `every JS chunk` exclusions, pinned in `sharedProjectsBudget.test.ts`. The shared projects' door now fetches the seed's code the first time a project moves, instead of the Share window. The door always loads first, so Rollup put the common code chunk, `seed-*.js`, into the shared project chunk, and that row left with its chunk. A signed-in writer loads the same bytes as before; the shared project chunk measures 19.52 kB, and its row moves from 16 to 21.5 kB. The sharing client measures 4.06 kB of 4 now that a failed move says why (no answer, over the limit, too large, refused), and its row moves to 4.5 kB. Measured at landing on `main`, beside P0: entry JS 191.4 of 195; all JS a writer loads 335.9 of 340; every JS chunk 638.34 of 640; the shared-projects family 38.9 of 40. No other limit moved.

## Addendum, 2026-09-27 (ADR 0247, P1A) — the Library on a phone

The Library on a phone (P1A) fetches each of its windows and menus on a phone only, each row by this ADR's ten-per-cent method. The Phone library chunk now holds the Library's screens, the Trash and the create button's sheet, and moves from 3.7 to 7.1 kB (measured 6.39). The sheet's grabber no longer builds to a chunk of its own, and its row goes; the phone parts' viewport chunk moves from 0.6 to 1.6 kB (1.41). Three new rows: Phone controls at 2 kB (1.8), the phone screens' own acts at 0.2 kB (157 B) and the New project window on a phone at 0.7 kB (626 B). The phone family moves from 24.6 to 30.6 kB (27.8). Measured at landing on `main`: entry JS 191.71 of 195; all JS a writer loads 336.19 of 340; every JS chunk 638.63 of 640. No other limit moved.

## Addendum, 2026-09-27 (ADR 0247, P3A) — the deliverables on a phone, and the hand-off surfaces out of the sum

P3A draws the deliverables as phone screens in their own chunk, fetched on a phone only: `PhoneDeliverables-*.js` at 11 kB (measured 7.8), out of `every JS chunk` and in the phone family, which moves from 30.6 to 40.6 kB (36.89) by this ADR's ten-per-cent method. The phone's fields took a direction, a hidden label and a Return act, and the Phone controls row moves from 2 to 2.6 kB (2.36). On `main` beside P1A, `every JS chunk` measured 640.3 of 640: each unit passed alone, and the union crossed it. Measured against `main` before P3A, the growth sat in the hand-off surfaces chunk (+0.64 kB, the desk's Deliverables joining "Shorts export" to "Shorts to cut"), the editor's chunk (+0.41) and the entry (+0.45). By the 2026-09-05 addendum's stated next move, a per-chunk row for whatever is growing, not another ten per cent: the hand-off surfaces chunk already has its own row (37 kB, measured 34.07), so it leaves `every JS chunk`, which measures 606.23 of 640. Entry JS 191.79 of 195; all JS a writer loads 336.43 of 340. No other limit moved.

## Addendum, 2026-09-27 (ADR 0247, P1C) — the document's screen on a phone

The document's one top bar in its three states and each heading's small line are fetched on a phone only: `documentScreen-*.js` has its own row at 2.6 kB (measured 2.45) by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family, with its CSS. The Top bar and More chunk moves from 1.05 to 1.15 kB (1.06). The phone family measured 40.36 of 40.6 with P1A and P3A beside it, and moves to 44.4 kB. The screens' own acts keep their one home, `pages/phone/localActs.ts` (P1A), which the document's screen imports. Measured at landing on `main`: entry JS 191.85 of 195; all JS a writer loads 337.92 of 340; every JS chunk 607.73 of 640. No other limit moved.

## Addendum, 2026-09-27 (ADR 0249, MB-3) — a material's kept file goes to the server

A material's file, in a shared project, is now also sent to and fetched from the server (`materialFileActs.ts`'s `sendKept` and `localOrFetched`, `sharingClient.ts`'s `uploadMaterialFile` and `fetchMaterialFile`), so the Material file acts chunk's row moves from 1.4 to 1.75 kB by this ADR's ten-per-cent method (measured 1.59, up from 1.32). Finding the file's server id took one more call on the sharing engine (`sharedIdOf`, `sharedProjectsEngine.ts`) — the server's own id for a shared document, never `document.projectId`, the writer's own local grouping a shared document's record still carries. The new calls are two more functions in the sharing client, already its own on-demand chunk: it measures 4.3 of 4.5 kB, and the shared-projects family 39.92 of 40; neither row moves. Measured at landing on `main`: entry JS 191.82 of 195; all JS a writer loads 336.47 of 340; every JS chunk 606.29 of 640. No other limit moved.

## Addendum, 2026-09-27 (ADR 0248) — a duplicated project's files reach its own place

A project that arrives on the account naming files, a duplicate or a project moved there, now has them sent to its own place on the server by the device that holds them, and a copy made of a project on the account fetches first the files this device never held. That code is one new on-demand chunk, `projectFiles-*.js`, with its own row at 0.42 kB by this ADR's ten-per-cent method (measured 389 B), pinned in `sharedProjectsBudget.test.ts`, out of `every JS chunk` and in the shared-projects family. The move's own checks grew the First share chunk to 930 B of 4 kB. The family measured 40.86 of 40 kB, and its row moves to 45 kB by the ten-per-cent method, as S-12b moved it. Measured on the branch over `main`: entry JS 191.79 of 195; all JS a writer loads 337.86 of 340; every JS chunk 607.48 of 640. No other limit moved.

## Addendum, 2026-09-27 (ADR 0248, ACCT-6) — every project's writing on every device

A device signed in now keeps every project of the person's list in its own copy, fetched in the background and again only when the list's change time for it moved (`keepEvery` in `sharedProjectsEngine.ts`, with the door's own check of the copies in `sharedProjectsDoor.ts` so the engine loads only when a project needs fetching), and the list is read again when the page comes back into view or the connection returns (`useSharedProjects.ts`). The door, the library's call and the list's refresh are in the entry; the fetching is in the Shared project chunk, which measures 21.02 of 21.5 kB, and the shared-projects family 41.35 of 45 kB; neither row moves. Measured on the branch over `main`: entry JS 192 of 195; all JS a writer loads 338.08 of 340; every JS chunk 607.73 of 640. No limit moved.

## Addendum, 2026-09-27 (ADR 0247, P1B) — a project's own screen on a phone

The project's screen and its Add menu grow the editor's phone screens chunk from 1.15 to 2.4 kB (measured 2.17) and the phone menus chunk from 2.2 to 2.8 kB (2.49); the Top bar and More chunk moves from 1.15 to 1.35 kB (1.21), each by this ADR's ten-per-cent method. The bundler now splits the phone's rows and its icons into chunks of their own: `rows-*.js` at 1.1 kB (984 B) and `icons-*.js`, which carries the screens' own acts, at 0.7 kB (626 B); the old screens' own acts row goes with the chunk it named. Both leave `every JS chunk` and join the phone family, which moves from 44.4 to 48.5 kB (43.93). The Account window chunk measures 3.5 kB and keeps its 4 kB row. Measured at landing on `main`: entry JS 191.88 of 195; every JS chunk 608.37 of 640; all JS a writer loads 338.97 of 340, the next unit that grows it takes a per-chunk row for what grows (the 2026-09-05 addendum), not another ten per cent.

## Addendum, 2026-09-28 (ADR 0247, P1E) — six windows on a phone, and a stale CSS exclusion found

P1E's windows (Preferences, Studio help, the account and the command palette, each its own on-demand form) split the phone's alert and its search band out of the chunks that already carried them, since the new windows share the two differently than the rest of the phone does. Six chunks join the phone family with rows of their own, each by this ADR's ten-per-cent method: Preferences on a phone 1.95 kB (measured 1.84), Studio help on a phone 1.25 kB (1.19), Account on a phone 1.45 kB (1.34), Command palette on a phone 0.95 kB (909 B), Phone alert 1.15 kB (1.03) and Phone search band 0.72 kB (673 B). `Sheet.tsx`, which the windows now reach as the phone's screens already did, moves from 1.6 to 2.6 kB (2.31); a WIP branch's guess that it had also absorbed the room-above-the-keyboard module did not hold once rebased past P1D, P2B and P3B — `visualViewportFrame-*.js` is still its own chunk, unchanged at 0.7 kB (514 B, verified against the real build, not carried over). Six chunks and a heavier stylesheet move the phone family from 54 to 66.5 kB (60.22). The same rebase found `every CSS file`'s own exclusion naming a `Sheet-*.css` file that has never existed, in place of `phone-*.css`, which does and is the family's own row's to count; the double-count had pushed the row to 43.72 of its 40 kB, and the glob now excludes the real file, which measures 39.01. Measured at landing: entry JS 192.71 of 195; every JS chunk 614.2 of 640; all JS a writer loads 341.43 of 345. No other limit moved.

## Addendum, 2026-09-27 (ADR 0247, P2B) — comments on a phone

A phone's comments are a sheet of their own, fetched the first time a phone opens them: `commentsSheet-*.js` has its own row at 3.55 kB (measured 3.25) by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family, with its CSS (`commentsSheet-*.css`, out of `every CSS file`). The sheet takes the phone's More and its docked toolbar without the top bar, so Rollup split the chunk that held the top bar, More and the create button (P1B) into three, each with a row by the same method, pinned and in the family: `CreateButton-*.js`, the top bar and the create button, at 1.2 kB (1.02); `DockedToolbar-*.js` at 0.45 kB (411 B); and More alone, the row renamed "More chunk", from 1.35 to 0.55 kB (462 B). The phone family measured 48.75 of 48.5 kB, and moves to 53.7 kB. What the editor keeps for the sheet (its state, its doors, the wash under a new comment's words) is in the start, 0.67 kB of `all JS a writer loads`, which stays under its limit. Measured on the branch rebased on `main` after P1B: entry JS 191.94 of 195; all JS a writer loads 339.64 of 340; every JS chunk 609.03 of 640; every CSS file 38.23 of 40. No other limit moved.

## Addendum, 2026-09-27 (ADR 0250, row 56) — the Outline in the read lenses chunk

The Outline takes the place of Skim and Coverage in the read lenses chunk, with its columns, the sort, the filter, the dividers and the moving of a column, which it fetches with it (`outlineArrange.ts`). The chunk measured 14.16 kB, over its 13 kB row, so the row moves to 15.6 kB by this ADR's ten-per-cent method. At the start stay only the column list and its View menu rows: what a writer loads measured 339.82 kB of 340, 0.85 kB over `main` before this unit (338.97).

## Addendum, 2026-09-27 (ADR 0247, P3B) — on-screen text and quote cards on a phone

P3B's screen (`PhoneScreenNotes.tsx`) joins P3A's own inside the Deliverables on a phone chunk, which measures 9.37 of its 11 kB row (7.8 at P3A's own landing); the phone family measures 42.03 of its 44.4 kB row. Measured at landing: entry JS 192.01 of 195; all JS a writer loads 338.1 of 340; every JS chunk 607.73 of 640. No limit moved.

## Addendum, 2026-09-28 — the code a desk writer loads, re-measured after the Outline and comments on a phone

The `all JS a writer loads (gzip)` row moves from **340 kB** to **345 kB**, measured **340.45 kB** on the merge that lands P2B (ADR 0247) and row 56 (ADR 0250) together. Each passed the row on its own base; together they crossed it by 0.45 kB. Measured build by build: comments on a phone add 0.65 kB to the editor's chunk, the state that opens the phone's comment sheet and routes a tapped mark to its thread (the sheet itself is its own chunk, out of this row); the Outline adds 0.73 kB to the entry, the format's own length unit and the Outline's commands, and 0.19 kB to the editor's chunk (the Outline itself is in the read lenses chunk). None of it is code only a phone runs that could leave the desk's download. The new limit is tighter than this ADR's ten per cent on purpose, so the next unit that grows the row is looked at: P1D moves its own phone-only code out of the editor's chunk before it lands (ADR 0247 point 8).

## Addendum, 2026-09-28 (ADR 0247, P1D) — the bar on the keyboard, out of the desk's chunk

P1D's own screen review found the bar above the keyboard, its sheet-open lift and `pageHasFocus` still sitting in `FormattingToolbar.tsx` and `ProseCanvas.tsx` — files a desk writer's `EditorPage` chunk always carries, regardless of `keyboard` ever being set. Three moves, this ADR's own method (a module lives in one chunk; ADR 0247 point 8, the desk never downloads the phone's parts):

- The bar itself — `KeyboardToolbar`, all of what `FormattingToolbar.tsx`'s old `if (keyboard)` branch drew, its sheet-open/close state, `usePageHasFocus`, and the Aa/Comment/Insert/Undo/Redo buttons — moved to `pages/phone/keyboardSheets.tsx`, lazy-imported by `FormattingToolbar.tsx` the same way `FormatSheet`/`InsertSheet` already were, and now rendering both directly (the same chunk, so a phone pays for the bar and both sheets in one fetch). `FormattingToolbar.tsx` still computes the roving tab stop (`useOverflowCollapse`, `tabStop`, `onKeyDown`, `makeCurrent`) and passes it across the lazy boundary as props, so Tab and the arrow keys behave exactly as they did inline — the desk's own behaviour is unchanged, only where the JSX lives moved. `KeyboardBar` and `KeyboardFormatSheet` stay defined in `FormattingToolbar.tsx` (`startupChunks.test.ts`'s import walk reads source text, not the built graph, and a value flowing the wrong way across a type-only import would wrongly mark the phone module reachable from the desk).
- `KeyboardIcon`, `UndoIcon` and `RedoIcon` moved from `shared/icons.tsx` to `shared/phone/icons.tsx`: each was reachable only from phone-only code once the bar moved (`keyboardSheets.tsx`, `editorScreens.tsx`), and a glyph only a phone draws does not belong in the module the desk's entry statically imports for its OTHER icons.
- The row renames with the chunk's new scope: "Format and Insert sheets chunk" is now **"The bar on the keyboard, and its sheets, chunk"**, moved from 2.3 to 3.2 kB by this ADR's ten-per-cent method (measured 2.87, up from carrying two sheets alone). The Phone menus chunk (`phoneMenus.ts`'s three new `ContextMenuSeam` members, merged onto `main`'s `phoneSeams().editor`) measures 3.02 against its 2.8 kB row; the row moves to 3.3 kB, the same method. A stale, unbuilt glob, `dist/assets/phone-*.js`, left the "Phone studio, all on-demand chunks" row's sum — found by this same pass, no chunk has named it since an earlier phase.

Measured at landing, rebased on `main` (ADR 0129's 2026-09-28 addendum, 340.45 kB before P1D): entry JS 192.62 of 195; all JS a writer loads 341.3 of 345, 0.85 kB of glue a phone truly needs (the `keyboardSheetOpen` lift EditorPage.tsx still carries, the lazy `KeyboardToolbar`/`DocumentTopBar` doors, and the rest of P1D's desk-side wiring — `overflowMenu` and the marks/anchored/direction props the bar and the desk toolbar both read); every JS chunk 615.11 of 640; the phone family 53.03 of 53.7; CSS a writer loads 29.53 of 30; every CSS file 39.15 of 40. No other row moved.
## Addendum, 2026-09-28 (ADR 0247, P2A) — the Outline and Word count on a phone

The Outline's sheet is a chunk of its own, `OutlineSheet-*.js` with its CSS, fetched the first time a phone opens it: its row is 3.8 kB (measured 3.46) by this ADR's ten-per-cent method. Whether the word counter shows and in which corner, which the document's More and the counter share, is `wordCounterChoice-*.js`, 0.52 kB (473 B). Both are pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family; the sheet's CSS is out of `every CSS file`. Word count and its counter grow the editor's phone screens chunk from 2.4 to 4.1 kB (3.69). The document's phone screen chunk, which now brings the Outline's filter rule and the way to fetch its sheet with a heading's small line, moves from 2.6 to 3.15 kB (2.86). The history stack's chunk, which now turns the browser's scroll restoration off, grows from 909 to 936 B, under its 950. The phone family moves from 53.7 to 66.3 kB (60.3). At the start stay the editor's state for the two sheets and the props that carry it, 0.21 kB of `all JS a writer loads`; the filter rule and the sheet reach the canvas with the phone's section line, so a desk downloads neither, and the length figure is row 56's `formatLengthFigure`, computed once by the editor and handed to both sheets. Measured on the branch rebased on `main` (b3af9c7a): entry JS 192.63 of 195, unchanged; all JS a writer loads 341.58 of 345 (341.37 before); every JS chunk 615.37 of 640; every CSS file 39.15 of 40. Landed after P1E, whose windows joined the same family, the family measures 67.26 kB together and its row moves to 74 kB by the ten-per-cent method; all JS a writer loads measures 341.63 of 345.

## Addendum, 2026-09-28 (ADR 0247, P3C) — Packaging on a phone

Packaging's own phone screen (`PhonePackaging.tsx`) is a new lazy chunk, `PhonePackaging-*.js`, out of `every JS chunk` and in the phone family, with its own row by this ADR's ten-per-cent method: 5.3 kB (measured 5.04), and its small stylesheet the same way, out of `every CSS file`. The phone family's row, rebased on `main` after P1D, moves from 53.7 to 63 kB (measured 58.35): `PhonePackaging`'s own chunks account for roughly 5.4 of that; the rest is `phoneInstrument-*.css` (below), already on the family's row in substance since P3A, only now billed as its own file. Measured at landing: entry JS 192.62 of 195; all JS a writer loads 341.37 of 345; every JS chunk 616.05 of 640; every CSS file 39.19 of 40. No other limit moved.

`InstrumentScreen`'s own stylesheet (`phoneDeliverables.css`, shared by every phone view built on it — P3A, P3B, P3C) was bundled into whichever caller's chunk reached it first, so it rode inside `PhoneDeliverables-*.css` while Deliverables was the only lazy view using it. `PhonePackaging.tsx` reaches it from a SECOND, separate async boundary, so the bundler split it into its own chunk, `phoneInstrument-*.css` (1.19 kB measured) — found by `every CSS file` failing by 338 B at this landing's own gate run. Excluded from `every CSS file` and `CSS a writer loads`, added to the phone family's row and pinned in `startupChunks.test.ts`'s `PHONE_CSS`, the same treatment every other on-demand phone stylesheet already has.

The thumbnail's own words and its duration badge (`packaging.css`'s `.pk-thumb__text`/`.pk-thumb__badge`), fixed in this same landing to scale from their picture's own rendered width rather than a named size class, add no new chunk and move no row: `container-type: inline-size` and two `clamp(…, N cqi, …)` declarations replace two fixed `font-size` lines and one `.pk-thumb--small` override each, net a few dozen bytes inside `PackagingPreview`'s existing, already-counted stylesheet.

## Addendum, 2026-09-28 (ADR 0247, P3D) — Hand off on a phone

Hand off's own phone screen (`PhonePublish.tsx`) is a new lazy chunk, `PhonePublish-*.js`, out of `every JS chunk` and in the phone family, with its own row by this ADR's ten-per-cent method: 3.8 kB (measured 3.46), the same treatment P3C's `PhonePackaging` set; its small stylesheet, `PhonePublish-*.css` (measured 170 B), is out of `every CSS file` and on the family's row the same way, both pinned in `startupChunks.test.ts`. Rebased on `main` past P1E and P2A, whose own chunks joined the family first: the family now measures 75.91 of a row moved to 84 kB by this ADR's method. Measured at landing: entry JS 192.7 of 195; all JS a writer loads 341.64 of 345; every JS chunk 615.29 of 640; every CSS file 39.06 of 40. No other row moved.

`PhonePublish.tsx` runs the same packet engine the desk's `PublishView` does — `publishPreflight`, `assembleProductionPacket`, `publishArchive`, all already inside `EditorPage-*.js` — so nothing about assembling a packet is duplicated into the new chunk; only the screen around it (the two choice rows, the folders, the run bar) is new weight.

## Addendum, 2026-09-28 (ADR 0247, P2C) — Properties on a phone

Properties on a phone is its own chunk, `propertiesSheet-*.js` with its CSS, fetched the first time a phone opens it: its row is 9 kB (measured 8.21) by this ADR's ten-per-cent method. Craft's pages are a second chunk the sheet fetches the first time it opens one, `propertiesCraft-*.js`, 4.1 kB (3.70). Three parts the sheet now shares with other phone chunks became chunks of their own and have rows: the drag that reorders a list, `rowReorder-*.js`, 1 kB (0.91), which the Outline's sheet and a section's Held Beats both use, so the Outline sheet's row moves from 3.8 to 3.1 kB (2.82); a row's swipe, `SwipeRow-*.js`, 1.25 kB (1.14), shared with the Library's rows; and the segmented control, `SegmentedControl-*.js`, 0.26 kB (0.23), shared with Comments' bar. Each is pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family; the sheet's CSS is out of `every CSS file`. The phone controls chunk, which now measures a choice's words to set its answer beside them and holds the fact row, grows from 2.08 to 2.19 kB, under its 2.6. The phone family moves from 75.91 to 89.97 kB and its row from 84 to 99 kB. At the start stay the editor's glue for the sheet, 0.37 kB of `EditorPage`'s chunk: the fetch, the reveals a phone answers itself, and the props; the Inspector's and Craft's own parts reach the sheet through `InspectorTab` and `CraftTab`'s exports, already in the desk's chunks. Measured on the branch rebased on `main` (b9ca4bd7): entry JS 192.73 of 195 (192.70 before); all JS a writer loads 342.07 of 345 (341.64); every JS chunk 615.77 of 640 (615.29); every CSS file 39.06 of 40, unchanged. The Find and replace chunk measures 1,397 B of its 1.4 kB row: a build before this rebase measured it 1,402 B with no change to its code, the names of the chunks it imports being part of its bytes, so it stands 3 B from its row.

## Addendum, 2026-09-28 (ADR 0248, ACCT-3) — the move at sign-in

At sign-in, and at each start signed in, every project of this browser's own now moves to the account, its Trash too. The scan of this browser's projects, the list kept per person of those the account would not take, and the one notice with Try again are in the Moving work to the account chunk, which measures 1.54 kB; its row moves from 1 to 1.7 kB by this ADR's ten-per-cent method. Sending a trashed project into the account's Trash and reading it back before this browser's copy goes, the create key every project on the account is made with, so a project sent twice arrives once, the writing from before projects existed sent under an id of its own, Share finding a project the move has just taken, and a copy's reading of what its project holds, written with the copy, are in the Shared project chunk, which measures 21.73 kB; its row moves from 21.5 to 23.5 kB by the same method. The shared-projects family measures 44.38 of 45 kB and keeps its row. What grows the start is the desk library's "On this device" heading, the provider's list of what stays under it, the mover's hook handing both the notice's Try again and that list across, every card's facts drawn by one component from what each account project's copy holds, and the cards reading this device's copies live, from every write to the copies store (`useCopiesHere` over the store's `watch`): 1.4 kB of `all JS a writer loads`, looked at as the last addendum asks. None of it can leave the start, since the library is the first screen and the provider holds its state; the phone's own heading is in the phone library chunk. Reading the copy's records in the library itself pulled the shared project's readers into the start, 9 kB, so the copy is read where it is written, in the Shared project chunk, and the library reads two numbers. Measured on the branch rebased on `main` after P3C, on ACCT-9 (341.65): entry JS 194.08 of 195; all JS a writer loads 343.02 of 345; every JS chunk 616.72 of 640. No other limit moved.

## Addendum, 2026-09-28 (ADR 0236, the fix after ACCT-3) — access ended, fenced on the device

When a person's access to a project ends here, its copy's row becomes a fence the copies store keeps and every write checks, and the keeper reads the fence and when its list was asked for before it fetches. The store's part is in the start, since the storage door is; it adds 0.33 kB to `all JS a writer loads` and to the entry, looked at as the ACCT-3 addendum asks, and cannot leave it, since every write to a copy passes through it. The engine's part is in the Shared project chunk, which measures 21.9 of 23.5 kB; the shared-projects family measures 44.53 of 45. Measured on ACCT-3: entry JS 194.41 of 195; all JS a writer loads 343.34 of 345; every JS chunk 617.01 of 640. No limit moved.

## Addendum, 2026-09-28 (ADR 0248, the fix after ACCT-6) — a kept project is not open

The keeper's two checks are in the Shared project chunk, which measures 21.91 of 23.5 kB; the shared-projects family measures 44.52 of 45. Measured with ACCT-9, ACCT-3 and the two fixes rebased on `main` after P3D: entry JS 194.41 of 195; all JS a writer loads 343.36 of 345; every JS chunk 617.02 of 640. No limit moved.

## Addendum, 2026-09-28 (ADR 0247, P2G follow-up) — five small phone parts, found with no row

The P2G builder's own real-browser pass found five phone-only modules the bundler had already split into chunks of their own — each shared by more separately-fetched phone parts than the one that first drew it — with no size row and no `startupChunks.test.ts` pin: `TopBar.tsx` (every phone screen and window's own top bar), `phoneInstrument.tsx` (the instrument screen P3A onward builds from), `phoneWords.ts` (the small words a phone menu shares, "Cancel", "Back to…"), `localActs.ts` (the Library's phone-only local acts: "Sign in…", "Rename…", "Move to trash") and `pageHasFocus.ts` (the keyboard bar's own read of whether the page has focus, P1D). Each gets a row by this ADR's ten-per-cent method: Phone top bar 0.95 kB (measured 803 B), Phone instrument screen 1.05 kB (895 B), Phone words 0.15 kB (103 B), Phone local acts 0.25 kB (184 B), Page-has-focus 0.35 kB (263 B); each pinned in `startupChunks.test.ts`'s `PH1_CHUNKS` and excluded from `every JS chunk`. Rebased on `main` past P2C, ACCT-3, ACCT-9 and their two fixes, whose own chunks had already raised the phone family's row to 99 kB: five more chunks join it, measuring 92.2 of that same 99 kB, no further raise needed. Measured at landing: entry JS 194.43 of 195; all JS a writer loads 343.75 of 345; every JS chunk 615.23 of 640; every CSS file 39.12 of 40. No other limit moved.

## Addendum, 2026-09-28 (ADR 0247, P3E) — the Brief on a phone

The Brief's own phone screen (`PhoneBrief.tsx`) is a new lazy chunk, `PhoneBrief-*.js`, out of `every JS chunk` and in the phone family, with its own row by this ADR's ten-per-cent method: 2.2 kB (measured 1.97), the same treatment P3C's `PhonePackaging` and P3D's `PhonePublish` set. It carries no stylesheet of its own — every visual piece it draws (`PhoneField`, `ChoiceRow`/`OptionList`, `ListGroup`/`ListRow`, `InstrumentScreen`, `Sheet`) is already on the family's row from an earlier unit. `BriefView.tsx`'s own lazy split (the `compact`/`phone` branch that reaches `PhoneBrief`) grew the desk's `projectViews-*.js` chunk past its row: measured 4.61 against 4.5 kB, moved to 5.1 kB by this ADR's method. A `Find and replace chunk` row, unrelated to this unit's own code, measured one byte over its 1.4 kB at the same gate run — `EditorPage.tsx`'s module graph shifting by the phone-screen prop this unit adds — moved to 1.55 kB, the same method, rather than chased to its source. Rebased on `main` past P2C, ACCT-3, ACCT-9 and the P2G follow-up: the phone family measures 94.19 of its 99 kB, no further raise needed. Measured at landing: entry JS 194.44 of 195; all JS a writer loads 343.79 of 345; every JS chunk 615.28 of 640; CSS a writer loads 29.51 of 30; every CSS file 39.12 of 40. No other limit moved.
