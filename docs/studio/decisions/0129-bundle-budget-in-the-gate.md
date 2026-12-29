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
## Addendum, 2026-09-28 (ADR 0247, P2D) — Review writing on a phone

Review writing on a phone is its own chunk, `reviewSheet-*.js` with its CSS, fetched the first time a phone opens it: its row is 5.5 kB (measured 4.96) by this ADR's ten-per-cent method. Two parts it shares became chunks of their own and have rows: what Findings and the lanes hold, with the rhythm strip's words and the timeline's styles, `timelineCards-*.js`, 3.3 kB (3.01), which the desk's Shelf now reads too; and a row whose acts are its swipe and its ⋯, `ActsRow-*.js`, 0.52 kB (0.47), shared with Properties. Each is pinned in `startupChunks.test.ts` and out of `every JS chunk`; the sheet and the row's acts are in the phone family, the lists are the desk's. The Shelf's own chunk moves from 6.86 to 4.82 kB, so its row comes down from 8 to 5.3 kB; the desk's Shelf is now 7.83 kB across its two chunks, 0.97 more than before, the split's cost and the phone's round helpers. Properties on a phone moves from 8.21 to 8.09 kB, its row's acts gone to their chunk. The phone rows chunk grows 11 B (997 of its 1.1 kB), a row's line taking its words' direction when it is drawn from more than a string, and the bar on the keyboard's chunk 9 B (2.88 kB), the bar giving way to a finding's. The phone family moves from 94.19 to 100.46 kB, over its 99, so its row moves to 110.5 kB by this ADR's method. At the start stay the editor's glue for the sheet, 0.33 kB of `EditorPage`'s chunk: the fetch, a round's state and its mark on the page, and the Shelf's props written once for the desk's dock and the phone's sheet. Measured on the branch rebased on `main` after P3E (ab64058a): entry JS 194.45 of 195 (194.44); all JS a writer loads 344.13 of 345 (343.79); every JS chunk 613.58 of 640 (615.28); every CSS file 39.12 of 40, unchanged. All JS a writer loads now stands 0.87 kB from its row.

## Addendum, 2026-09-28 (ADR 0247, P2G) — materials on a phone, behind one door

A phone's materials (the list, a material's page, the sheet beside the writing) are one chunk, fetched on a phone only: `PhoneMaterials-*.js` has its own row at 6.8 kB (measured 6.08) by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family, with its CSS (`PhoneMaterials-*.css`, out of `every CSS file`). The editor page draws the page and the sheet in the desk page's and pane's places through the one door it already has for the list. A first build put a door in the reader's chunk and one in the pane's, and each door's list of files to preload took those rows over, 6.53 of 6.2 and 1.7 of 1.3; with the doors in the editor they measured 6.13 and 1.15. The reader then took two things the desk and the phone share, one implementation each: a link's source end marked in the source, with its way to the writing's words, and a kept file's kind and size (`fileFacts.ts`). It measures 6.88 against its 6.2, and its row moves to 7.6 kB by the same method; the pane's stays (1.15). The materials take the phone's swipe too, from the chunk P2C gave it (`SwipeRow-*.js`, 1.14 of its 1.25 kB), and the phone Library's chunk measures 4.54 of its 7.1 kB. The three glyphs the materials add (a globe, a clipboard, a square of lines) sit with the phone's others in `shared/phone/icons.tsx`, whose chunk measures 720 B against its 0.7 kB: the row moves to 0.8 kB, the same method. A dimmed act on the docked toolbar now says why when tapped, and is described by its reason (a hidden line and `aria-describedby`): `DockedToolbar-*.js` measures 523 B against its 0.45 kB, and its row moves to 0.6 kB. The top bar's chunk measures 817 B of its 950. The dot between a line's facts, drawn and not read, sits in `shared/PathSeparator.tsx` in the entry, since the desk's reader and the phone's rows and bar all use it; on its own it formed a chunk with no row. Rebased on `main` after P2D, whose review sheet moved the family's row to 110.5 kB, the materials take it to 108.11, and the row stays.

What the editor keeps for them is the door, the two seams the page and the sheet read, the bar's "View comment" wired to the comment the caret is in, and the Insert sheet's first rows at the caret ("View comment", "Open "[material]""); what the entry keeps is the channel a dimmed act's reason takes to the notice, the dot, and the notice's check that a pointer can rest on it before it holds the clock. Measured at landing, rebased on `main` after P2D (entry 194.45, all JS a writer loads 344.13): entry JS 194.6 of 195; all JS a writer loads 344.92 of 345, which leaves the next unit 0.08 kB; every JS chunk 614.27 of 640; CSS a writer loads 29.51 of 30; every CSS file 39.12 of 40. No other row moved; the phone's rows chunk measures 1.09 of its 1.1 kB.

## Addendum, 2026-09-28 (ADR 0248, the class fix after ACCT-9) — every store tells its changes

Every store the studio shows now tells its changes through one feed, in this tab and in the browser's other tabs (`storeChanges.ts`), and what shows a store reads it again when told. The feed, the storage door's wrapper over each write and the provider's reading again are in the entry, since the door and the provider are: about 1 kB, and after P2G the start had 0.08 kB left. Three moves made room, each by the rule the Word import's own module follows: Rollup puts a whole module in the entry once the entry reaches any of it.

- The two windows that list from the stores read their lists themselves, so those reads ride in their own chunks: the project's deleted documents window measures 1.17 of 4 kB, the offline changes windows 875 B of 2 kB. The shared-projects family measures 44.99 of its 45 kB.
- The import's failure words are a core module of their own (`backCatalogueFailure.ts`). The entry reached the text half of the back catalogue import only for those words, so that half joins the Word half in the file-reading chunk, 4.62 of 10 kB (4.09 before).
- The Packaging instrument's own half of core's packaging (the premiere, the chapters, the sponsor fields, the description's blocks, the story spine) is a module of its own, `packagingInstrument.ts`. The start reads a few of packaging's functions, and the rest came with them; only on-demand chunks reach this half now. It is a new on-demand chunk, `packagingInstrument-*.js`, with its own row at 2 kB by the ten-per-cent method (measured 1.82), counted in `every JS chunk`.

Measured on the branch rebased on `main` at `30398824`: entry JS 193.53 of 195; all JS a writer loads 343.91 of 345; every JS chunk 615.73 of 640. No other limit moved.

## Addendum, 2026-10-09 (roadmap row L13) — the connection the studio keeps to the browser's database

The `entry JS (gzip)` row moves from **195 kB** to **196 kB**, and `all JS a writer loads (gzip)` from **345 kB** to **347 kB**. Measured: the entry 195.56 kB, 0.93 kB over `main` before this unit (194.63); what a writer loads 345.9 kB, 0.92 kB over `main` (344.98). The 0.93 kB is the kept connection (a failed open forgotten, a lost connection opened again, the work run once more, a tab that closes for a newer one), the check that leaves one unreadable record out of the library, and the three sentences a failed read is told with. None of it can leave the entry: the studio opens the browser's database to draw its first screen. This is the first time the entry's row has moved since ADR 0130 set it; `main` stood 0.37 kB under it before this unit.

## Addendum, 2026-10-09 (ADR 0247, P2E) — the full screens on a phone, and room given back at the start

The Teleprompter, Preview and Side by side on a phone are one chunk, `fullScreens-*.js` with its CSS, fetched the first time More opens one: its row is 6.2 kB (measured 5.75) by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family. They draw over the desk's own lenses, which stay one chunk: the phone's screens are handed the read lenses module and import none of it. A first build imported the lenses' parts, which split them into a second chunk both fetched and added its file names to the editor's own chunk. The read lenses chunk moves from 14.15 to 15.43 kB under its 15.6 kB row: each lens now hands its state to whichever draws its controls, the desk's or the phone's. No phone-only screen is in it; the finger on the prompter's stage is in the phone's chunk.

`All JS a writer loads` stood at 344.92 of 345 after P2G, and this unit was told to free room and not move the row. It measures **344.87 kB**: the full screens' glue in the editor's chunk (which screen is up and what it reads, 0.08 kB) is paid for by two things moved out of what every writer loads. The dot between a line's facts leaves the entry for a module of its own (`shared/FactsDot.tsx`), since only chunks fetched later draw it: `FactsDot-*.js`, 300 B (measured 251), pinned, out of `every JS chunk`, the desk's and the phone's. The Insert sheet's first rows at the caret ("View comment", "Open "[material]"") are made by the sheet that draws them (`keyboardSheets.tsx`); the editor hands only where the caret is. Left at the start, each because the desk runs it too or it is props for a screen whose state the editor holds: the notice's check that a pointer can rest on it (it runs when a pointer enters any notice, 0.06 kB), the channel a dimmed act's reason takes, and the materials' seams for the page, the sheet and the list (0.16 kB).

Phone rows that moved, each by the same method: the document's screen 3.15 to 3.55 kB (3.21, the fetch of the full screens with the lenses); the phone rows 1.1 to 1.25 kB (1.11) and the New project window 0.7 to 0.77 kB (0.70), each now naming the dot's chunk; the bar on the keyboard and its sheets 3.2 to 3.6 kB (3.23, the rows at the caret); the phone family 110.5 to 128 kB (116.41, with P2G's materials and these screens). Measured rebased on `main` at 30398824: entry JS 194.58 of 195; all JS a writer loads 344.87 of 345; every JS chunk 615.56 of 640; CSS a writer loads 29.52 of 30; every CSS file 39.14 of 40.

## Addendum, 2026-10-09 (ADR 0247, P3F) — names, keywords and the sequence on a phone

Each of the three project views fetches its phone screen the first time a phone opens it: `PhoneTerms-*.js` at 1.9 kB (measured 1.69), `PhoneKeywords-*.js` at 2 kB (measured 1.78) and `PhoneSequence-*.js` at 1.25 kB (measured 1.10), by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family. They add no CSS. The family measures 112.75 kB against its 110.5, so its row moves to 124 kB by the same method. The three views' own switch (a phone or the desk) sits in `projectViews-*.js`, which stays under its row.

The desk's load was the constraint: `main` stood 6 B under its 345 kB when P3F began. The editor page needs one seam, the project's Back, which Names and terms, Keywords and the Sequence now read from the one value the Brief, Packaging and Hand off already built three times. A first build, with a list of the views that draw their own bar, measured 345.01 and failed. All eight project views now draw their own bar on a phone (Deliverables asks which of its screens), so the list became "a project view is open", and the build measured 344.99. Measured on the branch rebased on `main` after the commenter's bar (30398824): entry JS 194.63 of 195; all JS a writer loads 344.99 of 345 (344,988 B, 6 B below `main`); every JS chunk 614.33 of 640; CSS a writer loads 29.51 of 30; every CSS file 39.12 of 40.

## Addendum, 2026-10-09 (ADR 0252, PEN-1) — a pen's reach, and the test for a pen

The code that carries the page's editable box down the page for a pen is a chunk of its own, `penReach-*.js`, fetched where a pen exists and never on a desk: its row is 0.7 kB (measured 626 B) by this ADR's ten-per-cent method, pinned in `startupChunks.test.ts` and left out of `every JS chunk`. What the editor's chunk keeps is the test for a pen (`shared/pen/onPen.ts`, two media queries and one listener) and the effect that fetches the reach: 0.20 kB, measured build against build (344.98 kB before, 345.18 after; the same base measured 344.92 at P2G's landing, so a build varies by about 0.06). That test cannot leave the desk's download, since it is what decides the rest stays out. The `all JS a writer loads (gzip)` row moves from **345 kB** to **346 kB**, tighter than ten per cent on purpose, as the addendum of 2026-09-28 set it, so the next unit that grows the row is looked at. Entry JS 194.64 of 195; every JS chunk 614.54 of 640; CSS a writer loads 29.51 of 30, unchanged: the reach has no stylesheet.

## Addendum, 2026-10-09 (ADR 0252, PEN-2) — the hover rule

The rule that a pen with no button down hovers (`shared/pen/hovers.ts`, one line, read by the tooltip and the notice) is shared code: 0.05 kB, build against build. Entry JS 194.64 to 194.69 of 195; `all JS a writer loads (gzip)` 345.18 to 345.23 of 346. No row moves.

## Addendum, 2026-10-09 (ADR 0247, T1) — the tablet's arrangement

The `all JS a writer loads (gzip)` row moves from **345 kB** to **346 kB**, measured **345.23 kB** on T1's build (344.92 before it, as the unit's brief measured `main`); the entry measures 194.76 of 195 and does not move. The owner allowed the limit to move for a real reason (2026-10-09). What T1 adds to the desk's download is 0.31 kB of doors, none of it a tablet's own drawing: the arrangement itself (`useArrangement`, which every window must ask to know it is the desk), the library's door to a tablet's More, and in the editor's chunk the sidebar's head slot, the bar's facts for a tablet (Hand off, Redo's room, Word count) and the menu's choice of the phone's drawing. The tablet's own parts (`SidebarHead`, the bar's Redo and its More's rows, the popover menu) are in the phone family's chunks, which measure 108.8 of 110.5 kB. Looked at as the 2026-09-28 addendum asks: the project's name field and Rename's limit were first written twice in the editor (the phone's bar and the tablet's head) and are now one object both read; no other part of it is code only a tablet runs. The new limit is one kB, tighter than this ADR's ten per cent on purpose, so T2 and T3 are looked at again.

## Addendum, 2026-10-09 (ADR 0248, ACCT-5) — saving by where the project is kept

Two on-demand rows move by this ADR's ten-per-cent method. The shared-projects family sat at 44.99 of its 45 kB; the engine now sends what waits and writes the device's copy as the page goes out of sight, which takes it past 45, and the row moves to 49.6 kB. The phone saving chunk now holds the ten-second ceiling and the alert a failed save raises on a phone; it measures 794 B against 0.6 kB, and its row moves to 0.9 kB. The entry grew by 0.54 kB: the provider knows whether someone is signed in, File and the two Preferences windows read it, and the error screen says what is safe by it. Measured rebased on `main` at `4e2f1502`: entry JS 195.18 of 196; all JS a writer loads 345.81 of 347; every JS chunk 620.05 of 640; the shared-projects family 45.06 of 49.6; the phone family 121.87 of 128. No other limit moved.

## Addendum, 2026-10-09 (ADR 0248, ACCT-7) — room on the account

No limit moved. The two alerts and the line they are said at are in the entry, since the projects screen raises them: 0.26 kB. The Account window's line is in its own chunk, 4.68 of 4.95 kB; Help's sentence takes its chunk to 26.29 of 27 kB; the shared-projects family measures 45.28 of 49.6 kB. Measured rebased on `main` at `47cf2898`: entry JS 195.37 of 196; all JS a writer loads 346.29 of 347; every JS chunk 620.6 of 640.

## Addendum, 2026-10-09 (ADR 0247, P2F) — Version history and Cuts on a phone

Version history and the Cuts tray on a phone are one chunk, `historyAndCuts-*.js` with its CSS, fetched the first time More ▸ Version history or the project's Cuts row opens: its row is 4.15 kB (measured 3.79), pinned in `startupChunks.test.ts`, out of `every JS chunk` and in the phone family. It draws over the desk's own history: the list's loading, naming and restoring is `useVersionHistory`, taken out of `VersionHistoryPanel.tsx` for both, and a version's page is the desk's `useVersionPage` and `PageView`; those two modules are chunks of their own already, so importing them formed none. The frame a screen over the page stands in (the page behind inert, the system's Back, Escape) is now shared by the full screens and Version history, so it left `fullScreens-*.js` for a chunk of its own: `FullScreen-*.js` with its CSS, 700 B (measured 613 B), pinned, out of `every JS chunk` and in the phone family; the full screens chunk measures 5.44 kB under its 6.2 kB row.

Rows that moved, each by the same method: the editor's phone screens 4.1 to 4.65 kB (4.22, the project's screen now fetches the tray and no longer takes the desk's tab as a prop); the document's phone screen 3.55 to 3.8 kB (3.44, the fetch of Version history). `All JS a writer loads` is not moved: it measures **344.88 of 345**, 0.01 over P2E, which is the editor saying whether Version history is up and handing it the page's one seam for a version's view; the desk's Cuts tab left the phone's path in the same change. Measured on `main` at 30398824 with P2E: entry JS 194.57 of 195; every JS chunk 615.72 of 640; the phone family 121.91 of 128; CSS a writer loads 29.52 of 30; every CSS file 39.14 of 40.

## Addendum, 2026-10-09 (ADR 0247, T3) — typing on a tablet

The `Phone parts' viewport chunk` row moves from **0.7 kB** to **0.92 kB** by this ADR's ten-per-cent method, measured **835 B** (about 700 B before). The chunk now also holds the part that keeps the line being written above the keyboard where the page scrolls inside the frame, which is a tablet's page (`useCaretAboveKeyboard`). It loads on a phone or a tablet only. No other row moves: entry JS 194.77 of 195, all JS a writer loads 345.5 of 346, the editor's phone screens chunk 4.01 of 4.1 kB, CSS a writer loads 29.56 of 30.

## Addendum, 2026-10-09 (ADR 0248, ACCT-8) — the account's export as files

One new on-demand row, by this ADR's ten-per-cent method: `The account's export chunk (gzip, on demand)`, **1.25 kB**, measured 1.13 kB once it reaches the `.ktb` writer by `import()` as ADR 0190 asks (971 B and 1.07 kB before that). It is fetched when "Start export" is pressed and holds only the export's own code; the `.ktb` writer, the ZIP writer and the manuscript reader are chunks that already existed. It is in the shared-projects family, which measures 46.47 of 49.6 kB, and left out of the every-chunk total as the family's others are. The entry grew by 0.05 kB, the account's way out after a deletion. The Account window's chunk measures 4.86 of 4.95 kB. Measured rebased on `main` at `365f10b4`: entry JS 195.41 of 196; all JS a writer loads 346.36 of 347; every JS chunk 622.27 of 640. No other limit moved.

## Addendum, 2026-10-16 (ADR 0236, S-13) — link visitors without an account

The `Comment card and box chunks (gzip, on demand)` row moves from **4.8 kB** to **4.9 kB** by this ADR's ten-per-cent method, measured **4.83 kB** (4.69 before). The comment box now draws "Sign in to comment" in its own place for a link visitor, and the greyed Resolve, Edit and Delete say "Sign in to comment."; both are fetched only where comments are drawn. Start-up: the entry measures 195.67 of 196 kB, 50 B smaller than `main` before it, because the faces and the "View only" and "Commenting" pill now load only in a shared project; `all JS a writer loads (gzip)` measures 346.98 of 347 kB, 60 B more, which is the phone's Ask to edit and Add comment opening sign-in in the editor's chunk. No start-up limit moved.

## Addendum, 2026-10-16 (ADR 0236, S-14) — version history in Docs' shape

Two new on-demand rows, by this ADR's ten-per-cent method: `Name current version window chunk (gzip, on demand)`, **0.9 kB**, measured 815 B, fetched when File ▸ Version history ▸ Name current version… is chosen; and `Last edit button chunk (gzip, on demand)`, **0.57 kB**, measured 525 B, the clock in the editor's corner, fetched with the editor and not for a link visitor without an account (S-13). The clock's glyph is in `shared/onDemand/icons.tsx`, a third home for the studio's icons beside `shared/icons.tsx` and `shared/phone/icons.tsx`, for glyphs only a surface fetched on demand draws (`patterns.test.ts`). The clock writes its own time label rather than import the history's model: imported, the model left the editor's chunk for a chunk of its own, and every chunk that imports the editor's took a line for it, about 20 B each, which put the phone family 0.12 kB over its row. Its stylesheet rule is in `editor.css`, so the clock's chunk carries no stylesheet to fetch. The entry grew by 0.07 kB: the File menu's Version history submenu (`commands.ts`) and the corner's door to the clock (`AppShell.tsx`). The editor's chunk shrank by 0.19 kB, the version list having left the Properties dock. Measured rebased on `main` at `723f4b47`, after S-13: entry JS 195.74 of 196 (195.67 on `main`); all JS a writer loads 346.86 of 347 (346.98); every JS chunk 626.93 of 640; the phone family 127.87 of 128; the shared-projects family 47.06 of 49.6; Version history page 6.51 of 7 kB; Version history panel 3.08 of 3.5 kB; CSS a writer loads 29.67 of 30. No limit moved.

## Addendum, 2026-10-16 — room at the start: the text exports and the older-writing import load on demand

`main` at `38da90c2` stood at 195.72 of 196 kB for the entry and 346.92 of 347 kB for what a writer loads, with four units each needing 80 to 300 B there. No start-up limit moved; two paths that run only after a writer acts left the entry instead. Nothing a writer sees changed.

- **The text exports.** The serializers behind File ▸ Export's text rows (plain text, Markdown, the teleprompter script as a file, the email page, the script with its sources) and `exportDocument` left core's `export.ts` for `textExports.ts`, a subpath of its own (`@katib/core/textExports`) that the barrel does not re-export, the way `craftCatalogue` is reached. Rollup puts a whole module in the entry once the entry reaches any of it, and the File menu reads `export.ts`'s preset table at the start, whose `serialize` fields held every serializer; the table keeps its facts, and the serializers are keyed by preset in the new module. The provider's export act fetches it on the first text export, as the Word route fetches its encoder; the hand-off packet (`publish.ts`) reads it from the hand-off chunk. The print route stays in the click, synchronous, beside `window.print()`. The prompter's blocks (`autocueBlocks`) stay in `export.ts`: a first build moved them too, and `splitSentences`, which the editor's checks read, became a 186 B chunk of its own that the editor fetched at open, outside the `all JS a writer loads` row, with its name added to the import lists of about thirty chunks; the phone family went 0.1 kB over its row.
- **The older-writing import.** Reading each file and keeping it with its first History version, with the rollback when that cannot be proved (`importBackCatalogueFiles`, `persistBackCatalogueDocument`), left the provider for `shared/fileImports.ts`, the file-reading chunk the import already fetched. The provider's act hands it the stores; a chunk that cannot load leaves every file unread, as each file's own fetch of it did before.

One new row by this ADR's ten-per-cent method: `Text exports chunk (gzip, on demand)`, **1.8 kB**, measured 1.63 kB, counted in the every-chunk total as `packagingInstrument`'s is. `startupChunks.test.ts` cannot pin a core module: its walk follows the barrel file by file, so `publish.ts` reaching `textExports.ts` reads as the start reaching it. The row is the guard: size-limit exits 1 when a row's file is gone (checked on this unit), so the serializers folding back into the entry fails the gate on their own row as well as on the entry's. `e2e/textExportsOnDemand.spec.ts` proves both seams in a browser: four text rows download with an English and an Arabic line in each and the chunk arrives on the first click; two older files, one with an Arabic name, are imported on the desk and the reading arrives on the click.

Measured build against build, the same machine, before (`38da90c2`) and after:

| row | before | after | limit |
|---|---|---|---|
| entry JS | 195.72 | 194.16 | 196 |
| all JS a writer loads | 346.92 | 345.38 | 347 |
| every JS chunk | 623.72 | 624.30 | 640 |
| File import chunk | 4.61 | 5.11 | 10 |
| Text exports chunk | — | 1.63 | 1.8 (new) |
| Hand-off surfaces chunk | 33.68 | 33.71 | 37 |
| Phone studio, all on-demand chunks | 127.88 | 127.83 | 128 |

The entry gives back 1.56 kB and what a writer loads 1.54 kB; the editor's chunk grows 19 B, the new chunk's name in its import lists. The every-chunk total grows 0.58 kB: code split across two files compresses less well than in one, and each side names what it imports. Every other row moved by 14 B or less, the same file names; CSS did not move (29.62 of 30, 39.24 of 40).

Measured again at landing, on `main` 89eda7c5 (after S-13, S-14, T0, L-2 and L-3): the entry 195.82 to 194.24 kB, `all JS a writer loads (gzip)` 346.95 to 345.39 kB, the text exports chunk 1.63 of 1.8 kB.

## Addendum, 2026-10-16 (ADR 0236, S-17) — suggestions, and the two totals moved by the owner

S-17 put the two totals over their rows: `every JS chunk (gzip)` measured 645.25 of 640 kB and `every CSS file (gzip)` 40.72 of 40 kB. Asked whether to move them or win the bytes back, the owner answered "Move them" (2026-10-16). The JS total moves from **640 kB** to **650 kB** and the CSS total from **40 kB** to **41 kB**. The suggestions' new chunks stay counted in both totals, as `packagingInstrument`'s is, and each also gets a row of its own by this ADR's ten-per-cent method:

- `Suggestions on the page chunk (gzip, on demand)`, **5.5 kB**, measured 4.99 kB: the suggestions' marks, Accept and Reject, their drawing and their cards (`features/sharing/suggestedEdits.ts`), fetched once someone in the project suggests;
- `Mode button and review box chunk (gzip, on demand)`, **3.3 kB**, measured 2.97 kB: the corner's mode button, View ▸ Mode, the Edit menu's rows and the review box (`app/suggesting.tsx`), fetched in a shared project only;
- the suggestion card (`SuggestionCard.tsx`), 1.21 kB as a chunk of its own, given 1.35 kB, is now built into the comment cards' chunk, so its allowance joins that row: `Comment card and box chunks` moves from 4.9 kB to **6.25 kB** (4.9 plus 1.35), measured 5.85 kB;
- `Suggestions on the page stylesheet (gzip, on demand)`, **0.42 kB**, measured 375 B, and `Mode button and review box stylesheet (gzip, on demand)`, **0.48 kB**, measured 430 B.

The first two are pinned in `startupChunks.test.ts`. The card's module is reached through `commentParts.ts`'s export, not by an `import()` of its own, so the comment cards' row is its guard.

No other limit moved than these and the Comments tab's below. The shared project chunk first measured 23.66 of 23.5 kB on S-16's base and was brought back under its row, not raised: the cards' list is now kept by the suggestions' own chunk (the same list while the cards read the same), the engine reads a document again through one function where it wrote the same two lines five times, and the test for "this node carries a suggestion" is the schema's (`holdsSuggestion`, `isSuggestionMark`), which the suggestions' chunk also reads, one implementation in place of two. The phone family first measured 128.01 of 128 kB: the phone's comment sheet takes the Comments tab's `commentRows`, the tab took the card from `commentParts.ts` by a static import, and so a phone fetched the suggestion card, which it never draws. The tab now fetches its card on demand, as the margin does (`CommentsTab.tsx`), and the phone family is back to **127.96 kB**, as on `main`. The tab's own chunk grows by the loader, 1.05 to 1.20 kB, 4 B under its row, which this addendum moves from 1.2 kB to **1.32 kB** by the ten-per-cent method; every JS chunk falls by 1.24 kB.

Measured build against build, the same machine, `main` at 82b5114b (S-16) and S-17 rebased on it, in kB:

| row | before | after | limit before | limit after |
|---|---|---|---|---|
| every JS chunk | 635.94 | 644.01 | 640 | 650 |
| every CSS file | 39.91 | 40.72 | 40 | 41 |
| Suggestions on the page chunk | — | 4.99 | — | 5.5 |
| Mode button and review box chunk | — | 2.97 | — | 3.3 |
| Suggestions on the page stylesheet | — | 0.375 | — | 0.42 |
| Mode button and review box stylesheet | — | 0.43 | — | 0.48 |
| entry JS | 194.27 | 194.44 | 196 | 196 |
| all JS a writer loads | 345.26 | 345.55 | 347 | 347 |
| Shared project chunk | 22.47 | 23.49 | 23.5 | 23.5 |
| Shared projects, all on-demand chunks | 47.24 | 48.29 | 49.6 | 49.6 |
| Sharing client chunk | 4.47 | 4.50 | 4.5 | 4.5 |
| Comment card and box chunks (now with the suggestion card) | 4.83 | 5.85 | 4.9 | 6.25 |
| Comments tab chunk | 1.05 | 1.20 | 1.2 | 1.32 |
| Help window chunk | 26.73 | 26.93 | 27 | 27 |
| Phone studio, all on-demand chunks | 127.96 | 127.96 | 128 | 128 |
| CSS a writer loads | 29.67 | 29.68 | 30 | 30 |

The entry grows by 0.17 kB: the suggestions' board that the menus and the margin read (`suggestionBoard.ts`), and the doors to it in the menus and the corner (`commands.ts`, `MenuBar.tsx`, `AppShell.tsx`). Two rows now sit within 10 B of their limits (the shared project chunk by 12 B, the Sharing client by 3 B), so the next unit that grows one of them wins its bytes back first.

## Addendum, 2026-10-17 (ADR 0237, C-4) — failures beside what failed, and the two rows moved by the owner

C-4 moves the thirteen failures the audit named, and three more of the same kind, from a toast to a line beside the thing that failed, all through one `FailedLine` beside `NoticeToast` (`shared/NoticeToast.tsx`), so the line adds no chunk. It put two rows over: `Phone studio, all on-demand chunks (gzip)` measured 128.37 of 128 kB on `main` at 742661f9, and `Send a page window chunk (gzip, on demand)` 3.82 of 3.8 kB. Bytes were won back first: the one shared line in place of sixteen (477 B over `main` down to 422 B, hashed chunk names set aside) and three one-off phone classes folded into `.phone-failed`; every older duplicate the phone loads comes to about 200 B together, short of the gap. Asked whether to raise both rows, tidy first, or hold C-4, the owner answered "Raise both limits" (2026-10-17). The phone family moves from **128 kB** to **128.5 kB** and the Send a page window from **3.8 kB** to **3.85 kB**. No other limit moved.

## Addendum, 2026-12-23 (ADR 0257, VD-2) — a name's own page, and the phone family re-measured

VD-2 gives each name in Names and terms a page with its other spellings and its places. The start pays nothing for it: what a job-wide rename does to a document (`renameTerm.ts`, `renameKeyword.ts`) and the reading of a job's keywords left the entry chunk for one fetched on the first rename or the first visit to Keywords (`features/session/jobWideActs.ts`), and the card a view with no data shows (`ProjectNodeView.tsx`) left the editor's chunk for the project views', its titles alone staying. The entry falls from 194.88 to 194.40 kB and everything a writer loads from 346.96 kB, with VD-1 in it, to 346.24 kB. `every JS chunk` goes from 645.89 to 646.16 kB.

Rows, by the ten-per-cent method. `Names and terms chunk` is new, at **4.7 kB** (4.25 measured): the desk's list left the project views' chunk to sit with the page it opens. `Project views chunk` gave up that list and took in the card: 4.97 kB measured, so **5.5 kB** (5.1 before). `Job-wide acts chunk` is new, at **800 B** (731 B measured). `A name's places on a phone chunk` is new, at **1.35 kB** (1.22 measured), and the phone's Names and terms keeps its 1.9 kB, which it now fills.

`Phone studio, all on-demand chunks (gzip)` measured 129.94 kB with that one new part in it, 128.37 before. ADR 0257 Decision 4 has a unit that adds a phone part re-measure this row in the same commit, so it moves from **128.5 kB** to **130 kB**. What was won back first: the reading of the places is the desk page's own code, fetched once for both and counted on the desk's row; the chip styles a name's spellings use are the section's keywords', moved to the shared sheet instead of written again.

## Addendum, 2026-12-23 (ADR 0257, VD-3) — two names into one, and two rows re-measured

The merge, the split and the sentence that offers them load with Names and terms, on the desk and on a phone (`packages/core/src/lexiconMerge.ts`, apart from `lexicon.ts` because that file is in the start; `termActs.tsx`). The start takes 0.13 kB, for the rename to change the list and the open document in one step of Undo: the entry goes from 194.42 to 194.55 kB and everything a writer loads from 346.25 to 346.38 of 347 kB. `every JS chunk` stays under its 650 kB.

Rows, by the ten-per-cent method. `Names and terms chunk` measured 5.71 kB, so it moves from **4.7 kB** to **6.25 kB**: it is the one copy of the acts for both. `Names and terms on a phone chunk` measured 1.95 kB, so it moves from **1.9 kB** to **2.15 kB**, after its own copy of the rename left it. The phone family's row was re-measured, as Decision 4 there asks, and does not move: 129.95 of 130 kB, 129.85 before, and 129.71 to 129.96 between builds of the same parts, so the next phone part raises it by Decision 4. The Help window's row does not move either: 26.99 of 27 kB, so the next line added to Help wins its bytes back first.

## Addendum, 2026-12-23 (ADR 0257, VD-4) — one name in two forms, and the phone family re-measured

VD-4 adds the check for a name written two ways, the change from one form to another and the pass over every other word. All three are one new chunk, `spellingForms-*.js` with core's `writtenForms.ts` in it, fetched when the checks run over a project that has names, or with the desk's Findings, a phone's Review writing or a name's page: `One name in two forms chunk`, **4.9 kB** (4.49 measured), pinned in `startupChunks.test.ts` and out of `every JS chunk`, as the other on-demand parts with a row of their own are. The start takes 0.24 kB, for running the check beside the others and handing its changes to Findings: everything a writer loads goes from 346.38 to 346.62 of 347 kB, the entry from 194.55 to 194.59.

Rows, by the ten-per-cent method: `Shelf chunk` 5.97 kB measured, so **6.6 kB** (5.3 before); `Review writing on a phone chunk` 6.17, so **6.8 kB** (5.5 before); `A name's places on a phone chunk` 1.32, so **1.45 kB** (1.35 before); `The dot between facts chunk` 300 B, so **330 B** (300 B before), since a sentence that sets its names apart from the English around them (`namesIsolated`) moved beside the dot for all who draw one. `Names and terms chunk` fell from 5.73 to 5.52 kB and keeps its row.

`Phone studio, all on-demand chunks (gzip)` measured 131.18 to 131.39 kB between builds, 129.84 before, so by ADR 0257 Decision 4 it moves from **130 kB** to **131.5 kB**. What was won back first: a place's line, the form kept and the pass are one copy for the desk and the phone, counted on the new desk row, and the name's page took its line from there. Help stays at its row, 27 kB: three sentences that argued for the list gave their room to the new entry.

## Addendum, 2026-12-23 (ADR 0257, VD-7) — Read Aloud, and the phone family re-measured

The reader, the voices, the words it speaks (`packages/core/src/spokenText.ts`) and the desk's controls load the first time Read Aloud is opened. The start holds the command, its place in the phone's menus and the opening of the controls, 0.36 kB: with VD-4 before it, the entry stands at 194.68 kB and everything a writer loads goes from 346.62 to 346.98 of 347 kB. The next unit that adds to the start wins its bytes back first.

Rows, by the ten-per-cent method. `Read Aloud chunk` is new, at **8.5 kB** (7.95 measured): the one copy of the reader for both. `Read Aloud on a phone chunk` is new, at **1.65 kB** (1.51 measured), the controls and settings a phone draws. Both stand outside `every JS chunk`, as each chunk with a row of its own does, and that total stands at 647.95 of 650 kB: the start's part, and the names in the import lists.

`Phone studio, all on-demand chunks (gzip)` measured 133.33 to 133.42 kB between builds with the new part and its styles in it, 131.18 to 131.39 before, so by ADR 0257's Decision 4 it moves from **131.5 kB** to **133.5 kB**. What was won back first: a phone's settings are the shared sheet, rows and lists of choices, with one new row for the slider. `every CSS file` measured 41.17 kB and is not moved: the settings gear and its card, drawn three times over by the Teleprompter, the Preview and Read Aloud, became one rule (`editor.css`'s `.ed-gear`), and the total stands at 40.95 of 41 kB. The Help window stays under its 27 kB, at 26.97 with Read Aloud in it: the Teleprompter page gave up the parts of three notes that gave the studio's reasons and not what the control does. The next unit that adds to either wins its bytes back first.

## Addendum, 2026-12-23 — two things that did not need to load at the start

The editor took the whole client of the sharing server (`sharingClient.ts`, 4.49 kB) at the start for one line that builds a project's address, since C-4 (2026-09-25). It stood in a chunk of its own, so `all JS a writer loads`, which counts files by name, never saw it. The address is now `projectLink.ts`, and the client loads when something is shared, as everywhere else. The About window and the window frame under it load the first time it opens, on Help's latch. Everything the editor fetches at the start, followed through its own imports, goes from 353.0 to 348.0 kB; the row goes from 346.98 to 346.41 of 347.

Still true: `patch-*.js` and `findReplace-*.js` (4.72 kB) load at the start and that row does not count them.

## Addendum, 2026-12-23 (ADR 0257, VD-5) — exact quotes, and the acts that rewrite words out of the start

An exact quote is read and answered in one chunk, `exactQuotes-*.js`: the check, what differs, the two acts, and putting a source's words in. It loads when words go in from a material, when the checks run over a document that has a quote, or with the source links. `Exact quotes chunk` is new, at **3.9 kB** (3.57 measured), pinned in `startupChunks.test.ts`.

The Arabic operations, Replace all and the change of one stretch of words stood in the start, each in a module the start needs for something else. They are one module of core's now, `editsInPlace.ts`, with the one rule that leaves a quote alone, and it loads with the first of them: `Words changed in place chunk` is new, at **1.2 kB** (1.09 measured). It is named after a module of core's, which the walk from the start cannot tell apart, so its pin is that no file of the studio's at the start takes one of its functions. Both chunks stand outside `every JS chunk`, which goes from 648.88 to 648.82 kB of 650.

The start: the entry goes from 194.12 to 194.02 kB, and everything a writer loads from 346.41 to 346.63 of 347. The rise is what follows a quote through the page's own edits (`textRange.ts`), which has to be there while the writer types.

Rows moved, by the ten-per-cent method: `Find and replace chunk` 1.62 kB measured, so **1.8 kB** (1.55 before), for Include quotes and its own Replace all. `Shared project chunk` 23.76 kB measured, so **24 kB** (23.5 before): it held 7 bytes of room, and it now keeps a link on its words while another person types (`heldLinks.ts`); the family's row stays, at 48.54 of 49.6. The phone family's row was re-measured and does not move: 133.25 of 133.5 kB. `every CSS file` does not move: nothing was added.

## Addendum, 2026-12-23 (ADR 0257, VD-8) — Rehearse timings, and two rows re-measured

The rehearsal, its clock (`packages/core/src/rehearsal.ts`) and what a kept read shows load on demand: the first time Rehearse timings opens, and where a read was kept. The start holds the command, the field in the document, the Outline's column and the opening of the parts: everything a writer loads goes from 346.41 to 346.7 of 347 kB, after the Inspector's rows and its two lists of choices became one of each.

Rows, by the ten-per-cent method, all four new, and a fifth for a module two of them share: `Rehearse timings chunk` **3.4 kB** (3.21 measured), `Rehearse timings on a phone chunk` **1.3 kB** (1.16), `Your read chunk` **2.1 kB** (1.92), `Your read on a phone chunk` **0.5 kB** (0.39), `Screen stays awake chunk` **0.4 kB** (0.29), the hold a phone's prompter already had. They stand outside `every JS chunk`, as each chunk with a row of its own does. `Read lenses chunk` moves from **15.6 kB** to **17.8 kB** (16.23 measured, 15.41 before): the way into the rehearsal, the script that stands still for it, and what of the Teleprompter's head stays. That chunk is counted in `every JS chunk`, which stands at 649.9 of 650 kB, so the next unit that adds to a chunk without a row of its own wins its bytes back first.

`Phone studio, all on-demand chunks (gzip)` measured 134.85 to 135.0 kB between builds with the new parts in it, 133.1 before, so by ADR 0257's Decision 4 it moves from **133.5 kB** to **135.2 kB**. The two new parts are 1.56 kB of the rise; the rest, about 0.3, is their places in the prompter, Properties and the Outline. What was won back first: a phone draws the rehearsal in the prompter's own bars and the shared alert, sheet and rows, with no style of its own. `every CSS file` is not moved, at 40.97 of 41 kB. The Help window stays under its 27 kB with the rehearsal in it: the Teleprompter and Preview pages gave up the sentences that argued for the studio's clock.

## Addendum, 2026-12-23 (ADR 0083) — one rule for the settings card

The Teleprompter, Preview and Read Aloud each closed their settings card their own way. They share one now, `useSettingsCard.ts`, and a module two on-demand chunks share is a chunk of its own: `Settings card chunk` is new, at **0.6 kB** (0.53 measured), pinned in `startupChunks.test.ts` and outside `every JS chunk`, which stands at 649.81 of 650 kB. Nothing at the start changes.

## Addendum, 2026-12-23 (ADR 0257, VD-6) — a quote's translations, and the phone family re-measured

Five chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`, as every chunk with a row of its own is.

- `A quote's translations chunk`, **4.55 kB** (4.13 measured): core's `quoteTranslations.ts`, with the captions and the handed-off lines that read it, and the English words of a hand-off (`publishChrome.ts`), which stood in the on-screen text page's chunk before and which both now take from here.
- `A quote's translations form chunk`, **2.15 kB** (1.93): the form both screens share, and the lines on a card and on the hand-off. Exact quotes fetches it, so the start does not name it.
- `A quote's translations on a phone chunk`, **1 kB** (0.88): a phone's own form.
- `Languages to choose from on a phone chunk`, **0.38 kB** (0.34): the list and its search, which left Translations on a phone so that both open one copy.
- `Where a quote stands chunk`, **0.35 kB** (0.31): `quotePlace.ts`, read by exact quotes and by the captions.

The start: the entry stays at 194 kB, and everything a writer loads stands at 346.99 of 347, so the next unit that adds to it wins its bytes back first. `every JS chunk` goes from 649.8 to 648.5 of 650, because the hand-off's words are now counted on the new row.

`Phone studio, all on-demand chunks (gzip)` measured 137.09 kB with the two phone chunks in it, on top of VD-8's 135.0, so by ADR 0257's Decision 4 it moves from **135.2 kB** to **137.4 kB**. The two chunks are 1.22 kB of the rise; the rest is their places in Deliverables, 0.37, and Properties, 0.26, and the size of the file names in the import lists. What was won back first: the acts, the words and who signs are the desk's chunk, counted on its row, and the list of languages is one copy. `Help window chunk` does not move, at 26.99 of 27 kB: the Translations page gave up four sentences that said a thing twice or argued for it.

## Addendum, 2026-12-23 (ADR 0257, VD-9) — Record the read, the Cuts panel out of the start, and the phone family re-measured

The start had 14 bytes of room. Won back first: the Navigator's Cuts panel (`CutsTab.tsx`) loads when a writer shows it, as the Comments panel in the other dock already did. `Cuts tab chunk` is new, at **1.4 kB** (1.27 measured). Everything a writer loads goes from 346.99 to 346.74 of 347 kB, with Record the read's command, its opening and the storage door's list of recordings in it.

Four more chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`, which stands at 648.68 of 650 kB: `Record the read chunk` **2.8 kB** (2.55 measured), `Hearing the read back chunk` **2 kB** (1.8), `Hearing the read back on a phone chunk` **0.55 kB** (0.48) and `Recordings store chunk` **1.1 kB** (1.04).

The rehearsal the recorder is on grew by its states, its question's words and the window for a microphone that is not there. Rows moved: `Rehearse timings chunk` from **3.4 kB** to **4.3 kB** (4.04 measured, 3.16 before), `Rehearse timings on a phone chunk` from **1.3 kB** to **1.55 kB** (1.42, 1.14 before), `Your read chunk` from **2.1 kB** to **2.2 kB** (2.08, 1.92 before) and `Your read on a phone chunk` from **0.5 kB** to **0.7 kB** (0.61, 0.4 before).

`Phone studio, all on-demand chunks (gzip)` measured 138.32 kB, 137.09 before, so by ADR 0257's Decision 4 it moves from **137.4 kB** to **138.6 kB**. The new chunk is 0.48 of the rise and the rehearsal's and the read's phone parts are 0.49. What was won back first: the recorder, the count, the player and the store are one copy, the desk's, and the phone adds no style of its own. `every CSS file` does not move, at 40.95 of 41 kB. `Help window chunk` does not move, at 26.93 of 27 kB.

## Addendum, 2026-12-24 (ADR 0257, VD-12) — Packaging on a phone re-measured

`Packaging on a phone chunk` moves from **5.3 kB** to **5.7 kB** (5.38 measured, 5.08 before): the hook's takes, the A/B test mark on a candidate and its refusal. The group's time and its way back to the section are one copy, `HookTakes.tsx`, which both screens fetch, and the one new style is the desk's greyed mark; `every CSS file` stands at 40.97 of 41 kB. No other row moves. The start has the profile's two numbers in it and stands at 346.88 of 347 kB, `every JS chunk` at 649.12 of 650. `Help window chunk` stays under its 27 kB with the two facts in it: the Packaging page gave up three sentences that argued for its counters.

## Addendum, 2026-12-24 (ADR 0257, VD-10) — a font and a size for each language in the prompter

Rows moved: `Read lenses chunk` from **17.8 kB** to **18.8 kB** (17.94 measured, 16.71 before) and `Settings card chunk` from **0.6 kB** to **0.7 kB** (0.63 measured). The first is the reading of a line's language, its two runs, the two rows and the pace by words. The second is the card held to its pane and scrolling in a short one.

Won back first: the view options are one list for desk and phone, the prompter keeps them in one state, and the Help page's two facts are shorter. Everything a writer loads stands at 347.0 of 347 kB, `every CSS file` at 41.0 of 41 and `Phone studio, all on-demand chunks` at 138.52 of 138.6: the next unit that adds to one of the three wins its bytes back first.

`Read lenses chunk` leaves the total `every JS chunk`. It was the one chunk with a row of its own that was still counted there as well, against the rule every addendum since 2026-12-23 states, and the total stood at 650.43 of 650 kB with it. The total's limit goes down with it, from **650 kB** to **633.3 kB**: what is left is the chunk's 16.71 kB before this unit taken off, so the room in it is what it was, and it stands at 632.48. The older rows that are still counted twice (Word export, the Arabic stem list, Help, the Craft tab and others) stay so; each that leaves takes its size off the limit in the same way.

## Addendum, 2026-12-24 (ADR 0257, VD-13) — Who speaks a shot row, and the phone family re-measured

Three chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`, which stands at 632.49 of 633.3 kB: `Who speaks a row chunk` **0.62 kB** (0.54 measured), core's reading of the names, which the desk and the phone share; `A shot row's speaker chunk` **1.65 kB** (1.47), the desk's field; and `A shot's speaker on a phone chunk` **1.05 kB** (0.93).

`Phone studio, all on-demand chunks (gzip)` measured 139.72 kB, 138.52 before, so by ADR 0257's Decision 4 it moves from **138.6 kB** to **140.1 kB**. The new chunk is 0.93 of the rise and `Deliverables on a phone chunk` 0.25 (9.56 of its 11 kB). The names, the renaming and the reading of the rows are the desk's own copy, and the phone's screens are the list, the rows and the field it had.

No other row moves. The start is 194.25 of 196 kB and everything a writer loads 346.98 of 347. The hand-off surfaces stand at 35.88 of 37 kB, up from 35.68. `every CSS file` stands at 40.99 of 41 kB, two rules in: the shot list's fields are given a width, and a phone's line of facts keeps the screen's direction. A repeated focus rule and a table width that no longer did anything were taken out first, and the quiet square of an icon, written out four times, and the deliverables' lists are each one rule. `Help window chunk` is 26.91 of 27 kB, 26.99 before, with the speaker in it.

## Addendum, 2026-12-24 (ADR 0257, VD-11) — the guide's words, in the settings card's chunk

`Settings card chunk` becomes `Settings card and pronunciation guide chunk`, from **0.7 kB** to **3.2 kB** (2.88 measured, 0.63 before). The prompter and Read Aloud share two modules now, the settings card and the reading of the pronunciation guide (`spokenGuide.ts`, with core's `readingAids.ts`), and the bundler puts what the same two parts share in one chunk. It is pinned in `startupChunks.test.ts` and stands outside `every JS chunk`, as before.

No other row moves. Won back first: a phone's prompter settings take their named choices from the prompter's own list instead of naming each, which gave it 0.03 kB back, and `Phone studio, all on-demand chunks` stands at 139.96 of 140.1 kB; and Help's Pronunciation page gave up what argued for the studio, so `Help window chunk` stands at 26.86 of 27 kB with Reading aids in it. Everything a writer loads is at 346.99 of 347 kB, `every CSS file` at 40.99 of 41, `every JS chunk` at 632.54 of 633.3 and `Read lenses chunk` at 18.3 of 18.8.

## Addendum, 2026-12-24 (ADR 0257, VD-4 and VD-11) — one rule for a joined letter

Core's `joinedLetters.ts` is read by the names check, the names' pages, the prompter and Read Aloud, so the bundler gives it a chunk of its own, 0.42 kB, counted in `every JS chunk` (632.82 of 633.3 kB). Six phone parts name it, and `Phone studio, all on-demand chunks` moves from **140.1 kB** to **140.5 kB** (140.12 measured, 139.96 before), by ADR 0257's Decision 4. The start did not pay for it: three sentences writers read lost the studio's own file names, and everything a writer loads stands at 346.84 of 347 kB, 346.99 before.

## Addendum, 2026-12-24 (ADR 0257, VD-14) — the dubbing script, three chunks counted apart, and the phone family re-measured

New rows by the ten-per-cent method, each with a pin in `startupChunks.test.ts` and each outside `every JS chunk`: `Dubbing script chunk` **1.6 kB** (1.45 measured), `Dubbing script on a phone chunk` **1.9 kB** (1.74), `Dubbing script's files chunk` **0.95 kB** (0.89), which the two share, and `What the deliverables share chunk` **13 kB** (11.91). The last one is not new code: the screen notes and the words of a production were already one chunk (10.77 kB before) counted in the total, and the dubbing script's files now read them too.

`Who speaks a row chunk` goes. The hand-off reads who speaks for the dubbing script, so the code is in the hand-off's chunk, and the shot list's field fetches it from there. `Hand-off surfaces chunk` moves from **37 kB** to **41 kB** (39.51 measured, 35.73 before) with the events, the CSV and the DAPT file in it, `A shot row's speaker chunk` from **1.65 kB** to **1.85 kB** (1.68, 1.48 before) and `A shot's speaker on a phone chunk` from **1.05 kB** to **1.25 kB** (1.11, 0.93 before).

`Word export chunk`, `Help window chunk` and `What the deliverables share chunk` leave `every JS chunk`, by the rule of the VD-10 addendum: each has a row of its own and was counted twice. The total’s limit goes down from **633.3 kB** to **495.7 kB**, a little more than the 136.9 they took on the base, and it stands at 495.18 with VD-11 in it. The Arabic stem list and the Craft tab are still counted twice.

`Phone studio, all on-demand chunks (gzip)` measured 142.18 kB, 140.12 before, so by ADR 0257's Decision 4 it moves from **140.5 kB** to **142.6 kB**. The new chunk is 1.74 of the rise. What was won back first: the reading, the counts and the files are the desk's own copy, and the phone adds no style.

The start is not raised. The deliverable's name and its place in the hand-off are in it. Won back: the table of which deliverables have a phone screen (`phoneScreens.ts`), true of every one of them since P3F, is gone, and the way back to the project is written once in `EditorPage.tsx`. Everything a writer loads stands at 346.83 of 347 kB. `every CSS file` stands at 41.0 of 41, 7 bytes up: the shot list's fields and the dubbing script's words share one least width. The next unit that adds to either wins its bytes back first. `Help window chunk` stays under its 27 kB with the page in it.

## Addendum, 2026-12-24 (ADR 0257, VD-18) — which Arabic a passage is in, and four small chunks

Four rows by the ten-per-cent method, each with a pin in `startupChunks.test.ts` and each outside `every JS chunk`: `What the checks ask of each passage chunk` **0.95 kB** (0.84 measured), which Findings fetches only for a script or a passage that says something; `Which Arabic a passage is in chunk` **0.65 kB** (0.58), which the checks, the hand-off, Word, the captions, the dubbing script and Read Aloud share; `The job's own findings chunk` **1.4 kB** (1.28); and `Printing the script chunk` **0.45 kB** (0.39).

The last two are not new code. They are what paid for the start: the Findings that read the whole job come with Findings, and Print comes when somebody prints. The rows of Edit ▸ Arabic and the passage's settings on the page took their place. The rule that names a language's files moved from `export.ts`, which every writer loads, to `dubbingScript.ts`. Everything a writer loads stands at 346.97 of 347 kB at landing, and `every CSS file` at 41.0 of 41, with no style added.

`Dubbing script's files chunk` moves from **0.95 kB** to **1.05 kB** (0.96 measured, 0.89 before). `every JS chunk` stands at 495.58 of 495.7 kB and `Phone studio, all on-demand chunks` at 142.56 of 142.6, 142.33 before: the next unit that adds to either re-measures it or wins its bytes back first. `Help window chunk` is 26.99 of 27 kB; a line about the wait for the first Word file made room for the new fact.

## Addendum, 2026-12-24 (ADR 0257, VD-15) — words that need a source, and the checks out of the start

The mark lives in the writing itself, so its keeping (`sourceNeeds.ts`, core) is in the start and everything else is fetched. **The checks are out of the start too:** `checks.ts` ran only when Review writing was pressed and was loaded by every writer. What a dismissed finding and a fix need of it, where a finding stands, is `findingPlace.ts` and stays. A press that cannot fetch them says so. The Inspector's Sources card (`sourcesGroup.tsx`) loads with a section's first link or mark, and the line over a derived document (`LineageLine.tsx`) with a document that has one. Everything a writer loads goes from 346.97 to 340.6 of 347 kB, and `every JS chunk` from 495.58 to 489.3 of 495.7. Neither limit moves: the room is for the units left in the phase.

Nine chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`: `The checks chunk` **8 kB** (7.28 measured), `Sources in the Inspector chunk` **2.4 kB** (2.22), `Words that need a source chunk` **0.9 kB** (0.81), `Words that need a source on a phone chunk` **1.25 kB** (1.14), `What lines rest on chunk` **1.05 kB** (0.92), `Kinds of source chunk` **0.52 kB** (0.48), `Exact quotes, fetched for a link, chunk` **0.4 kB** (0.33), `A derived document's line chunk` **1 kB** (0.91) and `The rehearsal's clock chunk` **0.95 kB** (0.86), which was in Your read until the mark needed its day too. The kinds are the packs' own module, so the pin that reads core's chunks reads the packs' as well.

`Phone studio, all on-demand chunks (gzip)` measured 144.83 kB, 142.56 before, so by ADR 0257's Decision 4 it moves from **142.6 kB** to **145.2 kB**. The new chunk is 1.14 of the rise, and Materials' Kind and Properties' rows the rest. The mark, its words and its acts are the desk's own copy, and the phone adds no style.

No other row moves. `every CSS file` stands at 40.99 of 41 kB with the mark in it: rules written twice in the Comments, Properties and hand-off sheets are one, and a colour nothing used is gone. `Help window chunk` stays under its 27 kB, two sentences in Research and sources shorter.

## Addendum, 2026-12-24 (ADR 0257, VD-16) — a phrase planted on purpose

Three chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`: `A motif's uses chunk` **3.2 kB** (2.92 measured), which the desk, a phone, the act and Review writing share, `Motifs on the desk chunk` **2.05 kB** (1.89), the group and the lane, and `Motifs on a phone chunk` **1.25 kB** (1.15). They load with a document's first motif, or at the act. What the start has of it is the field and its place in a file and a shared project: everything a writer loads goes from 340.58 to 340.97 of 347 kB.

`Properties on a phone chunk` measured 9.1 kB, 8.84 before, for the page and the reveal, so it moves from **9 kB** to **9.2 kB**. `Phone studio, all on-demand chunks (gzip)` measured 146.14 kB, 144.84 before, so by ADR 0257's Decision 4 it moves from **145.2 kB** to **146.5 kB**; the new chunk is 1.15 of the rise. The phone adds no style.

No other row moves. No style is added on the desk either: the group wears the Inspector's own rows, and a tick is a segment of the Exposure bar, so `every CSS file` stays at 40.99 of 41 kB. `Shared project chunk` stands at 23.97 of 24 kB: a document's collections are read from the table of where each field lives, where they were a second list of the same names. `Help window chunk` stands at 27 of 27 kB, four notes shorter.

## Addendum, 2026-12-24 (ADR 0257, VD-19) — how numbers and dates go out

One chunk is new, with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and outside `every JS chunk`: `How numbers go out chunk` **2.15 kB** (1.97 measured). The prompter, Preview, the lists, Hand off and Export share it, and it comes with the first of them. What the start has of it is the act that sets the project's choice: `entry JS` goes from 195.71 to 195.9 of 196 kB and everything a writer loads from 341.25 to 341.42 of 347. A pattern built by a call to `RegExp` as the file loads keeps the whole file in the start, so its patterns are written out.

`Hand-off surfaces chunk` measured 41.67 kB, 40.75 before, for the two settings, the Hijri day and the first page's titles, so it moves from **41 kB** to **42.2 kB**. `Send a page's comments coming back chunk` measured 840 B, 757 before: a page sent with its numbers shown another way has its comments found on the words as typed. It moves from **800 B** to **900 B**. `Phone studio, all on-demand chunks (gzip)` measured 146.63 kB, 146.18 before, so by ADR 0257's Decision 4 it moves from **146.5 kB** to **147 kB**: two rows in Hand off, and a row that can stand greyed with its reason.

No other row moves. `every CSS file` stands two bytes under its 41 kB with two rules added, the labels of Hand off's settings in line and a select's greyed text, so the next unit that adds a style wins its bytes back first. `Help window chunk` stands at 26.95 of 27, the note on what Hand off is called made shorter for the new one.

## Addendum, 2026-12-24 (ADR 0257, VD-20) — the prep sheet

Four chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`: `Prep sheet chunk` **2.15 kB** (2.02 measured), `Prep sheet on a phone chunk` **2.15 kB** (2), `What a prep sheet reads chunk` **2.3 kB** (2.06), which the two share, and `What a prep sheet gathers chunk` **3.1 kB** (2.91), which Hand off fetches too. Hand off asks for it with `import()` and not by name: a chunk it named would be named again in every part that takes something from Hand off.

`Where a phrase is said chunk` **2.2 kB** (1.99) is not new code. It is the motif's finder, which the sheet's search shares, and `A motif's uses chunk` goes down with it, from **3.2 kB** to **1.4 kB** (1.27).

The start pays for nothing: the print sheet's HTML left `export.ts`, which every writer loads, for `printHtml.ts`, which comes with the first print or the first sheet, and `entry JS` goes from 195.9 to 195.75 of 196 kB. Everything a writer loads goes from 341.42 to 342.28 of 347 for the sheet's place in the editor and the way back to it, and `every JS chunk` from 490.78 to 493.36 of 495.7. `Printing the script chunk` measured 487 B, 401 before, and moves from **450 B** to **540 B**. `Hand off on a phone chunk` measured 3.82 kB, 3.78 before, and moves from **3.8 kB** to **4 kB**.

`Phone studio, all on-demand chunks (gzip)` measured 148.94 kB, 146.63 before, so by ADR 0257's Decision 4 it moves from **147 kB** to **149.3 kB**. The new chunk is 2 of the rise. The phone's groups, rows and pairs are the ones it had, and neither screen adds a style.

`Hand-off surfaces chunk` measured 42.29 kB, 41.67 before: the sheet's row, and the folder's name with its date kept in order (ADR 0104). It moves from **42.2 kB** to **42.6 kB**. `A shot's speaker on a phone chunk` measured 1,251 B with nothing of its own changed, and moves from **1.25 kB** to **1.3 kB**.

No other row moves. `Help window chunk` stands at 26.98 of 27, with the reasons for three fields the brief does not have made one line.

## Addendum, 2026-12-24 (ADR 0257, VD-21) — a source dragged onto the page

One chunk is new, with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and outside `every JS chunk`: `A source dragged onto the page chunk` **2.2 kB** (2.07 measured). It holds the line, the outline, the scrolling and the drop, and comes with the material's reader, or as the first of a material's rows is lifted. `prosemirror-dropcursor` was not taken: it would load at the start with the page.

What the start has of it is the row that can be lifted and the place Insert into the writing may be given: everything a writer loads goes from 342.31 to 342.55 of 347 kB, and `every JS chunk` from 493.4 to 493.62 of 495.7. `Material reader chunk` goes from 6.91 to 7.13 of 7.6 kB. `Help window chunk` stands at 26.99 of 27, with the note on putting a source's words in made shorter for the drag.

No row moves and no style is added: the line and the outline carry their own, with the studio's colour.

## Addendum, 2026-12-24 (ADR 0236 §1.8, ROLES) — what a role may not do, greyed on every surface

What a control wears when a role keeps the reader from it is `shared/projectLimit.ts`. The editor's controls and the phone's shared ones both take it, so the bundler gives it a file of its own, and `all JS a writer loads` names that file with the rest of the start. That row stands at 343.7 of 347 kB, 342.3 before. The reason beside a greyed control is `What a role may not do, said, chunk` **0.55 kB** (0.49 measured), fetched only where the project has a limit: an editor and an owner never load it.

Seven rows move, each by what its controls now ask of the role: `Send a page window chunk` from **3.85 kB** to **4 kB** (3.89 measured), `Window pages chunk` from **0.65 kB** to **0.72 kB** (0.67), `Properties on a phone chunk` from **9.2 kB** to **9.4 kB** (9.26), `Rehearse timings on a phone chunk` from **1.55 kB** to **1.6 kB** (1.57), `A shot row's speaker chunk` from **1.85 kB** to **1.9 kB** (1.855), `Dubbing script chunk` from **1.6 kB** to **1.65 kB** (1.61), and, by ADR 0257's Decision 4, `Phone studio, all on-demand chunks (gzip)` from **149.3 kB** to **150.7 kB** (150.3, 149.05 before).

No other row moves. `every CSS file` stands at 40.99 of 41 kB: the greyed and focused rules that several sheets wrote again are one rule each.

## Addendum, 2026-12-25 (ADR 0257, VD-17) — words to check, and rules copied from another project

Two chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`: `Copy rules chunk` **3 kB** (2.73 measured), fetched as the constraints rack opens, because its button is drawn only where another project has rules, and `Copy rules on a phone chunk` **1.25 kB** (1.18), fetched when the button is pressed there. The check itself is a few lines of `checks.ts`, which is fetched when Review writing runs, and `The checks chunk` goes from 7.3 to 7.41 of 8 kB.

`Craft tab chunk` leaves `every JS chunk`, by the rule of the VD-10 addendum and as VD-11's did: it has a row of its own and was counted twice. The total's limit goes down from **495.7 kB** to **484.5 kB** by the 11.23 the tab took on the base, and it stands at 484.24. The Arabic stem list is the one left that is counted twice. `Craft tab chunk` stands at 11.52 of 12 kB, 11.23 before.

The start did not pay for it. Six of a project's facts each wrote out the same steps to one undoable change, and take them now from `changeProject`; `entry JS` stands at 195.98 of 196 kB, 195.88 before, and everything a writer loads at 344 of 347, 343.92 before. The Formats name the four checks every one of them has once. `every CSS file` stands at 41 of 41 kB and `CSS a writer loads` at 29.73 of 30: the window takes the version name's rules, and the rack's buttons on a phone, 30 px tall before, take the 44 of every target there, paid for by two rules made one.

`Hand-off surfaces chunk` measured 42.61 kB, 42.32 before, for the working notes' new file, and moves from **42.6 kB** to **42.8 kB**. `Phone studio, all on-demand chunks (gzip)` measured 151.36 kB, 150.33 before, so by ADR 0257's Decision 4 it moves from **150.7 kB** to **151.7 kB**; the new chunk is 1.18 of the rise, less what was won back. No other row moves. `Help window chunk` stands at 26.97 of 27, with the note on constraints shorter and the new row in it.

## Addendum, 2026-12-25 (ADR 0243 §2, ADR 0247, ADR 0236 §1.8) — the known faults

Two chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`: `A brief's words in the writing's language chunk` **1 kB** (0.92 measured), fetched with the hand-off and the prep sheet, and `Where a notice stands on a phone chunk` **0.32 kB** (0.3), which measures the bar at the foot of a phone's screen.

The start did not pay for it. The Preview's seven footage drawings left `shared/icons.tsx`, which every writer loads, for `pages/editor/footageIcons.tsx`, which comes with the lenses: `entry JS` stands at 195.44 of 196 kB, and `Read lenses chunk` moves from **18.8 kB** to **19.6 kB** (19.46 measured). `every JS chunk` stands at 483.8 of 484.5. `every CSS file` stands at 41 of 41 kB: the editor's focus rings are one rule, and so are its bars' hover fills, a greyed control's three rules that undid its hover are gone, and `--w-status-pass-tint`, which no sheet read, with them.

`What the deliverables share chunk` moves from **13 kB** to **14.8 kB** (14.64): the packet's words in the writing's language came to it from `Hand-off surfaces chunk`, which fell from 42.61 kB to 40.96, because every list's own download reads them now. Four rows move by what was added to them: `Document's phone screen chunk` from **3.8 kB** to **3.9 kB** (3.82), `Rehearse timings on a phone chunk` from **1.6 kB** to **1.65 kB** (1.61), `A quote's translations chunk` from **4.55 kB** to **4.65 kB** (4.57), and `Dubbing script on a phone chunk` from **1.9 kB** to **1.95 kB** (1.91). By ADR 0257's Decision 4 `Phone studio, all on-demand chunks (gzip)` moves from **151.7 kB** to **152.2 kB** (152.11).

## Addendum, 2026-12-25 (ADR 0238, P-1a) — a project type that comes with its project

Three chunks are new, each with a row by the ten-per-cent method and a pin in `startupChunks.test.ts`, and each outside `every JS chunk`: `The podcast's records chunk` **2.3 kB** (2.1 measured), `The podcast's parts chunk` **0.1 kB** (0.08), which the first release's later units fill, and `The Campaign's records chunk` **7.7 kB** (7.05). The Campaign's are not new code: its type, brief, Formats, deliverables and recipe left the packs' own files, which every writer loads, for `campaign.ts`, which comes with the first Campaign (`lateTypes.ts`). That is where the start found the room for the podcast's openings: `entry JS` goes from 195.44 to 191.23 of 196 kB, and everything a writer loads from 343.52 to 341.66 of 347. `every JS chunk` stands at 482.38 of 484.5, 483.8 before.

Five rows move. `Shelf chunk` from **6.6 kB** to **6.7 kB** (6.65 measured, 6.59 before) `Editor's phone screens chunk` from **4.65 kB** to **4.8 kB** (4.73) and `Properties on a phone chunk` from **9.4 kB** to **9.5 kB** (9.401), for a type's own rows; `A brief's words in the writing's language chunk` from **1 kB** to **1.1 kB** (1.04), for the five fields a show's brief adds; and by ADR 0257's Decision 4 `Phone studio, all on-demand chunks (gzip)` from **152.2 kB** to **153.3 kB** (152.91, 152 before). No style is added: `every CSS file` stands at 41 of 41 kB.

## Addendum, 2026-12-25 (ADR 0238, P-1b) — how a part is said and how long it is

Two rows move: `The podcast's parts chunk` from **0.1 kB** to **2.1 kB** (1.91 measured), for Said, Length and the words after a title, which come with a podcast project, and `Outline sheet chunk` from **3.1 kB** to **3.2 kB** (3.11, 3.08 before), whose head line takes a second row to say how many parts have no length. A part's time is one function in the core, read wherever a time was read before, so the start pays for that: `entry JS` stands at 191.98 of 196 kB, 191.23 before, everything a writer loads at 342.8 of 347, 341.66 before, and `every JS chunk` at 483.67 of 484.5, 482.38 before.

`every CSS file` stands at 41 of 41 kB. The words after a title take two rules of `canvas.css`, and their room was won from rules written twice: the icons' size, two focus rings, a comment's text fields, two bare lists, the cut and Short badges' own rules, and `sourceLinks.css`, whose one rule is the badge's. A type's sheet counts in this row, so the first release's later screens have no room there until more is won.

## Addendum, 2026-12-25 (ADR 0238, P-1c) — a podcast's Episodes

`The podcast's parts chunk` holds the table, the facts and the numbers now, and moves from **0.1 kB** to **7.8 kB** (7.09 measured). Three rows are new by the ten-per-cent method, each fetched with a podcast project and outside the totals of everything: `The podcast's episodes on a phone chunk` **2.15 kB** (1.93) and `An episode's facts on a phone chunk` **1.35 kB** (1.19), each with a pin in `startupChunks.test.ts`, and `The podcast's styles` **1.4 kB** (1.25), the first stylesheet a type brings, which `every CSS file` leaves out as it does the phone's.

The start pays 0.08 kB, for a type's view that can be on its way or lost and for a project that opens on one: `entry JS` stands at 191.31 of 196 kB, 191.23 before, and everything a writer loads at 341.98 of 347, 341.66 before. `every JS chunk` stands at 483.33 of 484.5, 482.38 before, and `every CSS file` at 41 of 41: the library's search box had the field's own focus ring written out again, and takes the field's now.

Three rows move. `Editor's phone screens chunk` from **4.8 kB** to **4.95 kB** (4.88), for the facts beside a document's title; `Reordering a list by touch chunk` from **1 kB** to **1.1 kB** (1.07), for a list that scrolls under a row held at its edge, sixty episodes long; `Help window chunk` from **27 kB** to **27.6 kB** (27.54), for the page on a podcast's episodes. `Phone studio, all on-demand chunks (gzip)` stands at 153.22 of 153.3 kB, 152.91 before.

## Addendum, 2026-12-25 (ADR 0238, P-1d) — starting an episode

`The podcast's parts chunk` moves from **7.8 kB** to **11.6 kB** (10.58 measured, 7.06 before), for the birth of an episode, the ideas and the card on a changed part, and `The podcast's styles` from **1.4 kB** to **1.55 kB** (1.48). One row is new by the ten-per-cent method, fetched with a podcast project on a phone, pinned in `startupChunks.test.ts` and outside `every JS chunk`: `A template's rows on a phone chunk` **1.05 kB** (0.94).

The start pays 0.3 kB, for a section that must stay, a Format with stages left out of Add document, an episode's idea kept in its summary and the brief's name for the line it pins: `entry JS` stands at 191.59 of 196 kB, and everything a writer loads at 342.55 of 347. `every JS chunk` stands at 483.95 of 484.5, and `every CSS file` at 41 of 41.

Three rows move. `Help window chunk` from **27.6 kB** to **28 kB** (27.94), for starting an episode and what each one has; `Phone menus chunk` from **3.3 kB** to **3.4 kB** (3.32), for a type's rows on the create button; and by ADR 0257's Decision 4 `Phone studio, all on-demand chunks (gzip)` from **153.3 kB** to **153.6 kB** (153.32).

## Addendum, 2026-12-25 (ADR 0238) — P-1a to P-1d together

The four units were measured apart, and together they pass three rows. `The podcast's parts chunk` moves from **11.6 kB** to **13.1 kB** (11.93 measured) and `The podcast's records chunk` from **2.3 kB** to **2.5 kB** (2.31), both by the ten-per-cent method and both fetched with a podcast project. `every JS chunk` moves from **484.5 kB** to **487 kB** (485.61, 484.19 before the type): 0.5 kB of it is what the editor and the start carry so that a type can add to them, and 0.9 kB is two small modules, a field that grows with its words (`autoGrow.ts`) and the ladders a section is marked against (`ladders.ts`), which the bundler now keeps in chunks of their own.

The start's limits do not move: `entry JS` stands at 192.35 of 196 kB.

## Addendum, 2026-12-25 (ADR 0238, P-3a) — a break, a sponsor's read and a sound cue

Measured with P-1a to P-1d under it. Three rows move, all fetched on demand: `The podcast's parts chunk` from **13.1 kB** to **15.3 kB** (13.93, 11.93 before), `The podcast's styles` from **1.55 kB** to **2 kB** (1.79) and `Help window chunk` from **28 kB** to **28.6 kB** (28.46). The start's limits do not move: `entry JS` stands at 192.6 of 196 kB and everything a writer loads at 344.33 of 347.

## Addendum, 2026-12-25 (ADR 0238, P-2a) — an interview's questions, and the show's

Three rows are new by the ten-per-cent method, pinned in `startupChunks.test.ts`. The show's questions beside an episode are fetched when the pane first shows them, and stand outside `every JS chunk` and `every CSS file`: `The show's questions beside an episode chunk` **2.6 kB** (2.37) and their styles **0.8 kB** (0.73). `What the pane beside the writing can show chunk` **0.65 kB** (0.53) is the menu of the pane's title, which left the pane of a material so that both can show it.

`The podcast's parts chunk` moves from **13.1 kB** to **14.6 kB** (14.25), for the numbers on the page and the acts that put a question in and keep one, and `The podcast's styles` from **1.55 kB** to **1.75 kB** (1.69). `A source dragged onto the page chunk` moves from **2.2 kB** to **2.4 kB** (2.28), for a question's place between two others, and `Help window chunk` from **28 kB** to **28.5 kB** (28.24). A phone's Insert sheet opens a group of rows, which it had left out: `The bar on the keyboard, and its sheets, chunk` moves from **3.6 kB** to **3.8 kB** (3.6), and `Phone studio, all on-demand chunks` from **153.6 kB** to **154.2 kB** (153.67).

The start pays 0.2 kB: `entry JS` stands at 192.55 of 196 kB, and everything a writer loads at 344.44 of 347. `every JS chunk` stands at 485.95 of 487, and `every CSS file` at 40.97 of 41.

## Addendum, 2026-12-25 (ADR 0238, P-2a and P-3a together)

The two were measured apart, each on the same build. Together three rows a writer fetches with a podcast or with Help move: `The podcast's parts chunk` to **16.6 kB** (16.16), `The podcast's styles` to **2.1 kB** (2.01), and `Help window chunk` to **29.1 kB** (28.75). `entry JS` stands at 193.24 of 196 kB, `every JS chunk` at 486.7 of 487, and `every CSS file` at 40.97 of 41.

`every JS chunk` moves from **487 kB** to **490 kB** (487.06 with the double-click fix, `canvas/caret.ts`), with room for the podcast's last three units, whose screens are chunks of their own. The start's limits stay.

## Addendum, 2026-12-25 (ADR 0238, P-3b) — the run of show

The run of show is fetched when it is opened, so it is in rows of its own: `The run of show chunk` at **5 kB** (4.56 measured), `The run of show on a phone chunk` at **2.65 kB** (2.38) and `The run of show's styles` at **1.15 kB** (1.08). What a phone's season and its run of show share, a row put in order by a finger, is `A podcast's rows put in order on a phone chunk` at **650 B** (587 B), taken out of `The podcast's episodes on a phone chunk`, which falls to 1.66 kB. Four rows move: `The podcast's parts chunk` from **15.3 kB** to **17 kB** (15.46, 13.93 before), for the place a part has among those that go first and for the table's rows, which the season and the run of show share, and `Help window chunk` from **28.6 kB** to **29 kB** (28.65). `Shared project chunk` goes from **24 kB** to **24.7 kB** (24.62, 23.98 before): a part someone moves takes with it what another person is typing there (`receiveMove.ts`). `Phone studio, all on-demand chunks` goes from **153.6 kB** to **153.9 kB** (153.74, 153.44 before): its 83 files name one another by hash, and one line of the run's styles moves their sum by 0.1. The start's limits do not move: `entry JS` stands at 192.65 of 196 kB and everything a writer loads at 344.46 of 347.

Joined with P-2a, `The podcast's parts chunk` moves to **18.5 kB** (17.72): the questions' acts and the run of show's rows were measured apart. `entry JS` stands at 193.33 of 196 kB, everything a writer loads at 345.68 of 347, `every JS chunk` at 487.28 of 490, and `every CSS file` at 40.97 of 41.

## Addendum, 2026-12-25 (ADR 0238, P-2b)

A guest in an episode's rows (1.75 kB), their page beside it (1.75), the guest's sheet (4.5), the pane they share with the questions (0.95) and `MarkedText` (0.45), which the sheet, that pane and Hand off now share, are chunks of their own with a row each, outside `every JS chunk`; their styles are outside `every CSS file` the same way. The questions' own stylesheet is now the pane's. Seven rows that are fetched on demand move: `The podcast's parts chunk` to **19.8 kB** (19.34), for the Guest column, the rows and the menus; `The podcast's records chunk` to **2.6** (2.51); `Help window chunk` to **29.5** (29.19); `A source dragged onto the page chunk` to **2.6** (2.48), for a line dropped between two parts; and `Rehearse timings chunk` to **4.4** (4.30), `A shot's speaker on a phone chunk` to **1.4** (1.31) and `Dubbing script chunk` to **1.7** (1.65), which changed by a few bytes of what they share. Measured with the run of show, `entry JS` stands at 193.35 of 196 kB, everything a writer loads at 345.90 of 347, `every JS chunk` at 487.59 of 490, and `every CSS file` at 40.97 of 41.

## Addendum, 2026-12-26 (ADR 0238, P-3c, its first part) — an episode's folder

What goes in the folder, and its Arabic, arrive with the type, so `The podcast's records chunk` moves from **2.6 kB** to **4 kB** (3.87 measured, 2.31 before). `Help window chunk` stays at **29.5 kB**, with the podcast's page in it. Four rows move by a tenth of a kB or less, because a script's files now carry a part's sound cue and what they share was cut again by the bundler: `Properties on a phone chunk` to **9.6 kB** (9.5), `Packaging on a phone chunk` to **5.75 kB** (5.71), `A shot row's speaker chunk` to **1.95 kB** (1.91) and `Dubbing script on a phone chunk` to **2 kB** (1.95). The start's limits do not move: `entry JS` stands at 193.58 of 196 kB, everything a writer loads at 346.32 of 347, `every JS chunk` at 488.47 of 490, and `every CSS file` at 40.97 of 41.

## Addendum, 2026-12-26 (ADR 0238, P-3c, its second part) — the guest's folder, and the podcast is offered

The guest's sheet is made for the folder when Hand off is opened on an episode, so what makes it is a row of its own: `The files a podcast makes for the folder chunk` at **1.3 kB** (1.12 measured), outside `every JS chunk` as the podcast's other parts are. `The podcast's records chunk` moves from **4 kB** to **4.4 kB** (4.31), for the folder's third part and its Arabic; `Help window chunk` from **29.5 kB** to **29.9 kB** (29.69), for a podcast among the kinds of project and its steps; and `Phone studio, all on-demand chunks` from **154.2 kB** to **154.5 kB** (154.15 to 154.25 from one build to the next, since its files name one another by hash). With the podcast in New project the start's limits do not move: its data still comes with the first podcast, with Help or with an import. `entry JS` stands at 193.65 of 196 kB, everything a writer loads at 346.76 of 347, the styles at 29.74 of 30, `every JS chunk` at 489.03 of 490, and `every CSS file` at 40.99 of 41.

## Addendum, 2026-12-26 (ADR 0258, C10-1)

What a document made from another starts with is fetched when one is made, so it is a row of its own: `A document made from another chunk` at **1.8 kB** (1.65 measured), outside `every JS chunk`. Pages left open with unsaved words are in the start, since Save reads them. To pay for that, what a backup's file is called and how many are kept, what an import says, and the end of making the tutorial project went into the chunks that use them (`ktbArchive.ts`, `tutorialSeed.ts`). No limit moves. `entry JS` stands at 193.44 of 196 kB, everything a writer loads at 346.76 of 347, `every JS chunk` at 489.82 of 490, and `every CSS file` at 40.99 of 41.

## Addendum, 2026-12-26 (ADR 0195, ADR 0225) — what the campaign's first test mended

Two parts that load on demand have a row of their own, outside `every JS chunk`. What writes a hand-off's folder is fetched when “Make the folder” is pressed: `The folder a hand-off writes chunk` at **3.8 kB** (3.56 measured), which takes `Hand-off surfaces chunk` from 42.6 to 40.62 of 42.8. A name's page fetches `A name's places chunk` at **0.85 kB** (0.76). `Job-wide acts chunk` moves from **800 B** to **880 B** (838 B), for a name whose article is small inside a sentence. `entry JS` stands at 193.55 of 196 kB, everything a writer loads at 346.87 of 347, and `every JS chunk` at 489.29 of 490.

## Addendum, 2026-12-26 (ADR 0258, C10-2) — the month of posts

The Calendar arrives with a Campaign, in chunks with a row each, outside `every JS chunk` and `every CSS file`: `The Campaign's posts, Help and Arabic chunk` at **4 kB** (3.65 measured), `The Campaign's Calendar chunk` at **12 kB** (10.86) with its styles at **2.1 kB** (2.01), `The Calendar on a phone chunk` at **3.05 kB** (2.7), `A post's facts on a phone chunk` at **1.25 kB** (1.06) and `The Calendar's file for the folder chunk` at **1.4 kB** (1.23). What it shares with the podcast's season was taken out of the podcast's parts: `Rows in the Inspector that types share chunk` at **2.15 kB** (1.92), `A filter on a phone that types share chunk` at **470 B** (405 B), `What types' views share, styles` at **570 B** (489 B), `A table as a file chunk` at **300 B** (270 B), and `Where each type's parts are chunk` at **720 B** (634 B), which a project with parts of its own asks for them.

To pay for the start, a Campaign's Arabic recipe left its records, a type that arrives late says which Formats are its own by the start of their names, and the project tree's rows are made in fewer words. A day's note is a property of its own in a shared project, which `Shared project chunk` holds within its limit. No limit moves. `entry JS` stands at 193.54 of 196 kB, everything a writer loads at 346.94 of 347, `every JS chunk` at 489.5 of 490, and `every CSS file` at 40.97 of 41.

## Addendum, 2026-12-26 (ADR 0259, C9-1) — a page kept when somebody returns from offline

What tells two people about it, and what the client says of its offline steps, load with a shared project: `Shared project chunk` moves from **24.7 kB** to **25.3 kB** (25.17 measured), `Shared projects, all on-demand chunks` from **49.6 kB** to **50.2 kB** (50.09) and `Sharing client chunk` from **4.5 kB** to **4.55 kB** (4.52). The offline notice's words left the start for that chunk: `all JS a writer loads` stands at 346.91 of 347 kB.

## Addendum, 2026-12-26 (ADR 0258, C10-3) — a post in its feed

What an open post has beside it is fetched with the first post that opens, in chunks with a row each, outside `every JS chunk` and `every CSS file`: `A post's words as they are pasted, and X's count chunk` at **8.9 kB** (8.7 measured, of which 6.3 are X's list of domains), `A post as its feed draws it chunk` at **1.3 kB** (1.14) with its styles at **0.65 kB** (0.6), `The feed beside a post chunk` at **0.65 kB** (0.55) and `A post's counts and Copy chunk` at **1.4 kB** (1.28). `The Campaign's posts, Help and Arabic chunk` moves from **4 kB** to **5.7 kB** (5.53): it takes the three ad cards' records, which were in the start, with the posts' own frames and limits. `Read lenses chunk` moves from **19.6 kB** to **19.85 kB** (19.78), which draws a post's frame in the page's place.

The ad cards' records leaving the start pay for the rest: no other limit moves. `entry JS` stands at 193.57 of 196 kB, everything a writer loads at 346.37 of 347, `every JS chunk` at 488.93 of 490, and `every CSS file` at 40.97 of 41.

## Addendum, 2026-12-26 (ADR 0259, C9-4) — a material deleted for good

Its window and its work load on the press: `Delete for good window chunk` **3.5 kB**, and three small ones, what leaves this device (**1.5 kB**), what leaves the open pages (**0.75 kB**) and the project without the material (**0.9 kB**). File ▸ Export left the start for `exportScript.ts` (**1 kB**), so `entry JS` stands at 192.97 of 196 kB and `all JS a writer loads` at 346.61 of 347 kB, neither raised. On-demand rows that moved a little: the files' store, the sharing client (**4.6 kB**), the shared project (**25.6 kB**) and its family (**50.7 kB**), Duplicate, the phone's family (**154.7 kB**), the Help window (**30.1 kB**, 29.99 measured), and five that moved by the names of other chunks alone: the Document's phone screen, Rehearse timings and Packaging on a phone, the guest's sheet, and the dubbing script.

## Addendum, 2026-12-27 (ADR 0258, C10-4) — a carousel's slides

They come with an open post, in chunks with a row each, outside `every JS chunk` and `every CSS file`: `A carousel's slides on the page chunk` at **3.4 kB** (3.28 measured) with its styles at **1.1 kB** (1.05), and `The slide sheet for the folder chunk` at **3.4 kB** (3.34), fetched when Hand off is open. The strip and the open slide are in `A post as its feed draws it chunk`, which moves from **1.3 kB** to **2.6 kB** (2.42), its styles from **0.65 kB** to **1.05 kB** (0.96). `The Campaign's posts, Help and Arabic chunk` moves from **5.7 kB** to **6.2 kB** (6.13), `A post's counts and Copy chunk` from **1.4 kB** to **1.8 kB** (1.69), `The Calendar's file for the folder chunk` from **1.4 kB** to **1.7 kB** (1.57), `The feed beside a post chunk` from **0.65 kB** to **0.75 kB** (0.72), and `Outline sheet chunk` from **3.2 kB** to **3.25 kB** (3.20), which calls a slide by its number.

Two things that loaded at the start and no start used went where they are used: whether a derived document's source has been saved since (`core/derivedSource.ts`) to `A derived document's line chunk`, from **1 kB** to **1.1 kB** (1.06), and what is wrong with a file's marked passages to the code that reads a project file.

No total moves. Everything a writer loads stands at 346.76 of 347 kB, `every JS chunk` at 489.84 of 490, and `every CSS file` at 40.999 of 41: the next styles outside a type's own have no room.

## Addendum, 2026-12-27 (ADR 0258, C10-5) — films and stories

A film's table comes with an open post. `A post's slides, shots and stories on the page chunk` takes the place of the carousel's: **8.7 kB** (8.64 measured), with its styles at **2.3 kB** (2.19), and `A table on the page, its rows chunk` at **2.3 kB** (2.21) holds the acts on a row. Fetched when they are used: `A shot's rows in the Inspector chunk` **1.8 kB** (1.78), `A length, typed chunk` **1 kB** (0.92), which an episode's part has too, and `The films to shoot for the folder chunk` **2.6 kB** (2.50).

On-demand rows that moved: `The Campaign's posts, Help and Arabic chunk` from **6.2 kB** to **7 kB** (6.95), `A post as its feed draws it chunk` from **2.6 kB** to **3.1 kB** (3.09) and its styles from **1.05 kB** to **1.2 kB** (1.18), `A post's counts and Copy chunk` to **1.9 kB**, `The slide sheet for the folder chunk` to **3.45 kB**, `The Calendar's file for the folder chunk` to **1.75 kB**, `Read lenses chunk` from **19.85 kB** to **20.3 kB** (20.23), `Properties on a phone chunk` to **9.65 kB**, what the types' parts share to **750 B**, and six by the names of other chunks alone, by at most 0.08 kB each.

Five things left the start, where nothing used them: Arabic spelling beside the stem list it is read with (`Arabic words against the stem list chunk`, **1.3 kB**), who speaks a line (`Who speaks a line chunk`, **1 kB**), the new ids of a copied project (`core/newIds.ts`), which parts a page has (`core/sectionCoverage.ts`), and what Preferences says of the backup folder (`backupFacts.ts`).

No total and no first-download limit moves. Everything a writer loads stands at 346.11 of 347 kB, `entry JS` at 192.95 of 196, `every JS chunk` at 489.66 of 490, and `every CSS file` at 41.000 of 41. `Shared projects, all on-demand chunks` stands at 50.69 of 50.7 kB: the next change to it has to make its own room.

## Addendum, 2026-12-27 (ADR 0259, C9-5) — answers to a page

Approve, for every type, is fetched once there is somebody to answer, an answer, or a link sent: `Answers to a page chunk` at **6.4 kB** (6.39 measured) with `Answers' styles` at **1.02 kB** (0.95), and on the press `Pages chosen for one link chunk` at **4.1 kB** (3.71) and `Answers coming home from a link chunk` at **1.2 kB** (1.04). What they share is core's and the packs' own: `What an answer covers chunk` at **2.3 kB** (2.26), `The deliverables' words chunk` at **2.9 kB** (2.61), which was in `A quote's translations chunk`, `A sent page's comments on the document chunk` at **0.74 kB** (0.67), which was in `Send a page's comments coming back chunk`, and `The links this device sent chunk` at **1.9 kB** (1.75), which was in `Send a page window chunk`. Each has a row outside `every JS chunk`, and the styles are outside `every CSS file`.

What a page's status reads and how its row counts are in the start, since the tree and the Library draw them. To pay for that, joining two sections left it: `Joining two sections chunk` at **2.1 kB** (1.98), a table's rows with it. No limit of the start or of the totals moves: `entry JS` stands at 192.43 of 196 kB, everything a writer loads at 346.39 of 347, `every JS chunk` at 489.25 of 490, `every CSS file` at 41 of 41 with nothing free. A carousel joins two slides on a plain key, and a film two shots, so their rows bring that chunk with them and the join is there at once.

On-demand rows that move, measured with C10-5's: `Help window chunk` to **30.6 kB** (30.5); `Shared project chunk` from **25.6 kB** to **26.05 kB** (26.02), and its family from **50.7 kB** to **51.2 kB** (51.15), which leave out an answer the server would refuse; and by the names of other chunks or a comment's new state, the Document's phone screen (4), Comments on a phone (3.65), Packaging on a phone (5.85), Hand off on a phone (4.05), Your read on a phone (0.71), Rehearse timings (4.45, on a phone 1.75), the phone's menus (3.5), the Outline sheet (3.3), the dubbing script (1.8), the feed beside a post (0.77), a post's counts (1.95), a shot's rows in the Inspector (1.85), the Calendar's file (1.8), where each type's parts are (0.8) and the phone's family (**155.3 kB**, 155.1 measured).

A part shows once its styles are on the page. Vite's helper let a page show sooner: Safari says a file of styles has loaded and holds it back while another is on its way, so a shared project opened by its address on a slow line stood without its styles, a second and a half in the check, and a press on it then missed the words. The helper now waits until the styles are in the page's own list, and a second part that needs a file already asked for waits for it too (`vite.config.ts`, `stylesBeforeParts`; checked by `e2e/firstWords.spec.ts`).

## Addendum, 2026-12-27 (ADR 0258, C10-6) — Find in project

It is fetched on the press, in every type: `Find in project chunk` at **8.6 kB** (8.48 measured) with `Find in project's styles` at **1.2 kB** (1.11), `Find in project on a phone chunk` at **2 kB** (1.88), `Every place a word stands, and a number with its noun chunk` at **6.6 kB** (6.52), core's own, and `One act on several pages chunk` at **800 B**, on the act. Each has a row outside `every JS chunk`, and the styles are outside `every CSS file`.

Two things left the start to pay for the menu's row and the Undo that carries several pages. Changing every document, which Rename presses, is in `Job-wide acts chunk`, from **880 B** to **1.45 kB**. Where a passage from Materials goes on the page is in `Exact quotes chunk`, from **3.9 kB** to **4.1 kB** (3.94). The part of a type's views that states its facts is now named `typeViews`, since two chunks were called `facts`.

Other rows that move: `Help window chunk` to **31.2 kB**; the Campaign's posts, Help and Arabic to **8.8 kB**, where core's days and the pack's posts are now two chunks of one name; what the types' parts share to **830 B**; and the template's rows on a phone to **1.07 kB**. No limit of the start or of the totals moves: everything a writer loads stands at 346.63 of 347 kB, `every JS chunk` at 489.90 of 490, and `every CSS file` at 41 of 41.

## Addendum, 2026-12-28 (ADR 0258, C10-7) — the sheet to post from

`every JS chunk` moves from **490 kB** to **490.5 kB** (490.44 measured). It stood at 489.87 with nothing left to give, and the half kilobyte is Update in the Send a page window, which every type's window carries: the button, its two states, what a row says has changed, and the call that writes a page again. It is the only total that moves, and by what the unit weighs in it. No first-download limit moves: `entry JS` stands at 192.53 of 196 kB, everything a writer loads at 346.68 of 347, the styles a writer loads at 29.71 of 30, and `every CSS file` at 41 of 41.

The sheet itself is fetched when Hand off or Send a page asks for it, in chunks with a row each outside the total: `The sheet somebody posts from chunk` at **5.85 kB** (5.81 measured), `What the sheet to post from does chunk`, the script the file carries, at **3.7 kB** (3.67), `What goes on a sheet to post from chunk` at **1.95 kB** (1.77), `Published coming home chunk` at **1.75 kB** (1.65), `A sheet's page chunk` at **1.4 kB** (1.33) and `A sheet's numbers chunk` at **280 B** (232), which the slide sheet and the films to shoot had and now share, `What a sent page may hold chunk` at **1.4 kB** (1.32) and `Who answers a page chunk` at **560 B** (512).

Rows that move: the Campaign's posts, Help and Arabic from **8.8 kB** to **9.1 kB** (9.04), the Calendar's file from **1.8 kB** to **2 kB** (1.94), Pages chosen for one link from **4.1 kB** to **4.2 kB** (4.12), and the deliverables' words from **2.9 kB** to **5.5 kB** (5.41), which took what every deliverable's page opens with from `What the deliverables share chunk`, so that one goes down from **14.8 kB** to **12.2 kB** (12.16). The slide sheet goes down from **3.45 kB** to **2.3 kB** (2.22) and the links this device sent from **1.9 kB** to **750 B** (666 B).

### Addendum, 2026-12-28: the client's answer on each post (C10-8, ADR 0258 point 15)

Nothing a writer loads at the start moves. `every JS chunk` goes from **490.5 kB** to **490.8 kB** (490.72 measured): the two notices of an answer that moves a stage, the list of posts in Send a page's window, and the lines of who answered under a post in the Calendar.

The page is made when Send a page asks for it, in chunks with a row each outside the total: `The posts somebody approves chunk` at **5 kB** (4.93 measured), `What an open page on a link does chunk`, which the sheet to post from uses too, at **1.2 kB** (1.14), `What a stage is, and what rests on a yes chunk` at **1.1 kB** (1.04), `Who answered a page chunk` at **780 B** (731) and `What a post is called and says chunk`, which the sheet has too, at **750 B** (727). The answers' styles are now fetched with who answered, and their row and its limit go with them.

Rows that move: the Campaign's posts, Help and Arabic from **9.1 kB** to **9.3 kB** (9.27), Pages chosen for one link from **4.2 kB** to **4.95 kB** (4.87), Answers coming home from **1.2 kB** to **2.4 kB** (2.34), a post's facts on a phone from **1.25 kB** to **1.55 kB** (1.48). Two move by a few bytes, where shared code was cut in other places: the guest's sheet from **4.6 kB** to **4.65 kB** (4.61) and the dubbing script on a phone from **2.05 kB** to **2.1 kB** (2.05).

### Addendum, 2026-12-28: an answer given in the studio moves a post's stage (C10-8b, ADR 0258 point 15)

Nothing a writer loads at the start moves. `every JS chunk` goes from **490.8 kB** to **490.9 kB** (490.82 measured): an answer is moved on where it is pressed, in the editor's own parts.

`The stage an answer moves chunk`, which an answer by link and one given in the project now share, has a row at **1.2 kB** (1.09 measured), `Answers given in the project chunk` at **1 kB** (771 B) and `When a page was answered chunk` at **220 B** (166). `Who answers a page chunk` is gone: what gives an answer is in `Who answered a page chunk` now, which goes from **780 B** to **1.3 kB** (1.24). Answers coming home from a link goes down from **2.4 kB** to **1.6 kB** (1.54). Three move by a few bytes: Answers to a page from **6.4 kB** to **6.5 kB** (6.45), the Campaign's posts, Help and Arabic from **9.3 kB** to **9.4 kB** (9.31), for the line of Help, and the dubbing script's files from **1.05 kB** to **1.06 kB** (1,051 B), where shared code was cut in another place.

## Addendum, 2026-12-28 (ADR 0261, CY-1) — a count

A count comes with a count: `A count's page chunk` at **8.7 kB** (8.6 measured) with `A count's styles` at **2.5 kB** (2.47), and `A count's records and its Help chunk` at **2.6 kB** (2.2). Each has a row outside `every JS chunk`, and the styles are outside `every CSS file`. What the Calendar and a count both use, how days are written, left the Calendar's chunk (10.69 kB, was under its 12) for the one named after the posts: `The Campaign's posts, Help and Arabic chunk` moves from **7 kB** to **8.7 kB** (8.61).

On-demand rows that move: `Where each type's parts are chunk` from **800 B** to **1.1 kB** (1.08), which now joins a page's parts to its type's; the New project window from **1.45 kB** to **1.47 kB** (1.46) and on a phone from **770 B** to **820 B** (805), for the second group; `Properties on a phone chunk` to **9.7 kB** (9.66). `Version history page chunk` moves from **7 kB** to **7.15 kB** (7.13): a version of a document whose page is its own is drawn by that page.

One total moves, `every JS chunk` from **490 kB** to **490.3 kB** (490.22), by what a document with a page of its own weighs in the parts every project shares: its commands, its place in New project, the tree and the Inspector, and its versions. No first-download limit moves: `entry JS` stands at 192.7 of 196 kB and everything a writer loads at 346.95 of 347. `every CSS file` stands at 40.99 of 41.

## Addendum, 2026-12-28 (ADR 0261, CY-2) — what a count came to

On-demand rows that move: `A count's page chunk` from **8.7 kB** to **11.7 kB** (11.59) and `A count's styles` from **2.5 kB** to **2.85 kB** (2.76), for the repeats, the sentence, Copy and further piles; `A count's records and its Help chunk` from **2.6 kB** to **2.85 kB** (2.78); `Every place a word stands, and a number with its noun chunk` from **6.6 kB** to **6.7 kB** (6.63), which reads a count's places too; and `Where each type's parts are chunk` to **1.2 kB** (1.15), measured over its row once Find in project had landed beside it. One is new: `A place found on a page of its own chunk` at **310 B** (255), which Find in project and a count share.

The first download stood 204 B over its row where Find in project and a count met. The form a held beat is written in now comes with the press that opens it, `A held beat's form chunk` at **850 B** (764), and everything a writer loads stands at 346.91 of 347 kB. Of the totals, `every JS chunk` moves from **490.3 kB** to **490.7 kB** (490.61), which is where the two units met and what a count's places weigh in the editor's commands. `every CSS file` stands at 40.99 of 41.

## Addendum, 2026-12-28 (ADR 0261, CY-3) — a piece written from a count

Everything Write from it needs comes with the press. New rows, each outside `every JS chunk`, and the styles outside `every CSS file`: `Write from it chunk` at **3.2 kB** (3.12 measured), `A count written out chunk` at **1.7 kB** (1.63), `A count beside the writing chunk` at **550 B** (496) with its styles at **350 B** (334), and `A count in a piece's folder chunk` at **550 B** (472), which Hand off fetches only where something was counted.

Making a project, from its name to the documents its type declares and their order, left the entry for `What a new project starts with chunk` at **1.1 kB** (1.05), on the press that makes one. That paid for a project that can become a type after it is made.

On-demand rows that move: `Material reader chunk` from **7.6 kB** to **7.8 kB** (7.76), which reads a proof and does not type in it; `New project window chunk` from **1.47 kB** to **1.5 kB** (1.49), the same code compressed apart from what Write from it now shares with it; `A count's page chunk` from **11.7 kB** to **12.2 kB** (12.15) for the button; and `A count's records and its Help chunk` from **2.85 kB** to **3.3 kB** (3.22) for Help and the folder's row.

One total moves, `every JS chunk` from **490.7 kB** to **492 kB** (491.86): what the editor's page, Hand off and the materials weigh so that any type's piece can rest on a count. No limit of the start moves: `entry JS` stands at 192.66 of 196 kB, everything a writer loads at 346.83 of 347, `CSS a writer loads` at 29.71 of 30 and `every CSS file` at 40.99 of 41.

### Addendum, 2026-12-28: Count it yourself meets the client's answer, and the command palette comes on its press

On one build with C10-7 and C10-8, a count left the first download 8 B over its row. The command palette was in it, and it shows on ⌘K alone. It is fetched on that press now, as Preferences is, and gives the keyboard back to where the shell remembers it was (ADR 0189). `entry JS` goes from 192.76 to 191.58 kB, and everything a writer loads from 347.01 to 346.2 of 347, now with `fuzzyMatch-*.js`, which the "@" menu and the palette share. `patch-*.js` and `ladders-*.js`, 5.2 kB, load at the start too and that row still does not count them.

New row: `Command palette chunk` at **1.9 kB** (1.8 measured), outside `every JS chunk`, which stands at **491 kB** (490.79). The palette on a phone goes from **0.95** to **1.05 kB** (989 B). `Shared projects` goes from **51.2** to **51.3 kB** (51.21) and `Phone studio` from **155.3** to **155.9 kB** (155.8), both by the two units together. The rest move by a few bytes, because their files name one part more: Version history **7.2 kB**, a document's phone screen **4.05 kB**, an episode's facts on a phone **1.4 kB**, a template's rows on a phone **1.1 kB**, a post as its feed draws it **3.15 kB**, the feed beside a post **800 B**, the Calendar's file **2.05 kB** and Find in project **8.7 kB**.

### Addendum, 2026-12-28: a Campaign's documents in Arabic get a file of their own (C9-13)

The Arabic parts of the Campaign's ten documents took `The Campaign's records` past its 7.7 kB. They are in `campaignInArabic.ts` now, fetched with the records. New row: `A Campaign's documents in Arabic chunk` at **1.2 kB** (1,067 B measured), outside `every JS chunk`. The records are 7.17 kB. With the Message's own name in Arabic `every JS chunk` goes from **491** to **491.1 kB** (491.02), and `Dubbing script chunk`, whose file names one part more, from **1.8** to **1.85 kB** (1.81).

### Addendum, 2026-12-28: Same idea and Feed (C10-9a, ADR 0258 point 16)

No limit of the start or of a total moves. Each view is fetched when it is first turned to: `Same idea chunk` at **1.5 kB** (1.45 measured), `The month as its feed chunk` at **1.05 kB** (1.03), and what both draw a post with, `A post among others, whole chunk` at **0.5 kB** (487 B) with its styles at **0.8 kB** (740 B).

Rows that move: the Campaign's Calendar from **12 kB** to **12.8 kB** (12.64), for the choice of view, the ways to Same idea and what the Inspector shows beside it; the Calendar on a phone from **3.05 kB** to **3.45 kB** (3.39); a post as its feed draws it from **3.1 kB** to **3.15 kB** (3.12); and the Campaign's posts, Help and Arabic from **9.4 kB** to **9.6 kB** (9.44).

### Addendum, 2026-12-28: the accounts' bios (C10-9b, ADR 0258 point 17)

No limit of the start or of a total moves: with Count it yourself in it, `every JS chunk` stands at 490.93 of 491 kB and `every CSS file` at 40.99 of 41. Three rows are new and outside the totals: `The bios of a Campaign's accounts chunk` at **1.55 kB** (1.47 measured) with its styles at **560 B** (532), and `An account as it looks chunk` at **1.15 kB** (1.11). An account and a post share the sheet they are drawn with now, so it left the one for a post alone and has a row, `What a post and an account are drawn with, styles` at **700 B** (593).

Rows that move: the Campaign's Calendar from **12.8 kB** to **14.2 kB** (14.11), for the card of the day bios change, moved, undone and opened as a post is; the Calendar on a phone from **3.45 kB** to **3.6 kB** (3.55); the Campaign's posts, Help and Arabic from **9.6 kB** to **10.1 kB** (10.02); the sheet somebody posts from from **5.85 kB** to **6.1 kB** (6.03); Published coming home from **1.75 kB** to **1.9 kB** (1.84); the Calendar's file from **2 kB** to **2.2 kB** (2.15); and a post as its feed draws it from **3.15 kB** to **3.2 kB** (3.16), where shared code was cut in another place.

### Addendum, 2026-12-28: Replies (C10-9c, ADR 0258 point 18)

No limit of the start or of a total moves: `every JS chunk` stands at 490.99 of 491 kB, and `every CSS file` at 40.79 of 41 once Send a page's own styles, which come with its window, have their row at **260 B** (244). New rows, each outside the totals and fetched when a page of replies is made: `Replies as a page chunk` at **1 kB** (836 B measured), `What a page of replies does chunk` at **2 kB** (1.52), `The replies of a project chunk` at **1 kB** (667 B) and `Replies chosen for one link chunk` at **1.65 kB** (1.58). What the three sheets on a link are laid with is one file now that a third uses it, `What every sheet on a link is laid with chunk` at **1.4 kB** (1.27).

Rows that move: the Campaign's posts, Help and Arabic from **10.1 kB** to **10.4 kB** (10.37); its Calendar from **14.2 kB** to **14.4 kB** (14.29); the Calendar's file from **2.2 kB** to **2.5 kB** (2.41), which makes the replies' two files as well; pages chosen for one link from **4.95 kB** to **5.1 kB** (5.03); what goes on a sheet to post from from **1.95 kB** to **2 kB** (1.97); and what an open page on a link does from **1.2 kB** to **1.4 kB** (1.35), for Copy, which two pages share.

### Addendum, 2026-12-28: the creator's page (C10-9d, ADR 0258 point 19)

`every JS chunk` goes from **491.1** to **491.5 kB** (491.43). What the unit adds to it is 0.43 kB in parts every project shares: the field on a document and its way through a file, a copy and a shared project, and what a link's row says of a page that was sent. `every CSS file` stands at 40.79 of 41 kB. Two rows are new and outside the total: `A creator's page chosen for one link chunk` at **1.7 kB** (1.65) and `A creator's page for the folder chunk` at **1.55 kB** (1.51).

Rows that move: the posts somebody approves from **5 kB** to **5.7 kB** (5.57), for what stands over a creator's posts; the Campaign's posts, Help and Arabic from **10.4 kB** to **11 kB** (10.93); its Calendar from **14.4 kB** to **14.7 kB** (14.62); the Calendar's file from **2.5 kB** to **2.8 kB** (2.79); what goes on a sheet to post from from **2 kB** to **2.2 kB** (2.15); Published coming home from **1.9 kB** to **2.05 kB** (2.03); the bios of a Campaign's accounts, whose list of posts the creator's page shares, and a post's facts on a phone from **1.55 kB** to **1.65 kB** (1.62 each); answers coming home from a link from **1.6 kB** to **1.65 kB** (1.62); the editor's phone screens from **4.95 kB** to **4.96 kB** (4,953 B); the shared project from **26.05 kB** to **26.1 kB** (26,052 B); and the bios' styles from **560 B** to **570 B** (562), for a finger's height on a tablet.

### Addendum, 2026-12-28: the real picture (C10-10, ADR 0258 point 4)

The totals stay: `every JS chunk` at **491.5 kB** (491.13), `every CSS file` at **41 kB** (40.82), `all JS a writer loads` at **347 kB** (346.77). What draws, chooses, copies and sends a picture is fetched when there is one, in nine chunks with a row each, outside the total: `Choosing a post's picture` at **1.3 kB** (1.17), `A post's picture drawn in its frame` at **550 B** (458), `A post's picture among its facts` at **1.8 kB** (1.66), `A picture put in its place` at **1 kB** (870 B), `The small copies of pictures` at **1.1 kB** (977 B), `The pictures of what is sent` at **950 B** (817), `A copy of a picture, made here` at **850 B** (749), `Whose picture stands where` at **650 B** (558) and `The pictures on a page that is sent` at **1.45 kB** (1.32); and `A post's picture, styles` at **950 B** (873). `Send a page's server calls`, which had a row of its own already and is fetched with the window, leaves the total too, and goes from **0.7** to **0.95 kB** (0.93).

Rows that move, each for what it does with a picture: the posts somebody approves from **5.7 kB** to **6.6 kB** (6.56); a post's slides, shots and stories on the page, which a paste goes through, from **8.7 kB** to **9.8 kB** (9.72); a post as its feed draws it from **3.2 kB** to **3.95 kB** (3.9); the Campaign's Calendar from **14.7 kB** to **15.2 kB** (15.1); its posts, Help and Arabic from **11 kB** to **11.4 kB** (11.32); what an answer covers from **2.3 kB** to **2.55 kB** (2.54); the Calendar's file from **2.8 kB** to **3.05 kB** (3.01); what goes on a sheet to post from from **2.2 kB** to **2.4 kB** (2.37); a creator's page for the folder from **1.55 kB** to **1.7 kB** (1.66) and for one link from **1.7 kB** to **1.8 kB** (1.76); answers to a page from **6.5 kB** to **6.6 kB** (6.53); a post's facts on a phone from **1.65 kB** to **1.75 kB** (1.72). By 65 B or less, for the names of the chunks they load: Read lenses to **20.5 kB** (20.32), the run of show to **5.05 kB** (5.01), the month as its feed to **1.1 kB** (1.06), the feed beside a post to **850 B** (814), a post's counts and Copy to **2 kB** (1.96), where each type's parts are to **1.25 kB** (1.21), Hand off on a phone to **4.1 kB** (4,053 B), and what a stage is to **1.15 kB** (1.14).

### Addendum, 2026-12-28: Ask, and Catch up (C9-7, ADR 0259 point 7)

No limit of the start or of a total moves. `all JS a writer loads` stands at 346.95 of 347 kB: the box for a new comment now keeps its own draft, the store in memory reads a page's summary with the function the device's store has, and two acts that opened a comparison are one, which made the room. `every JS chunk` stands at 488.7 of 491.5 kB and `every CSS file` at 40.85 of 41.

Fetched once a project has somebody else in it or a question: `Answers to a page chunk` goes from **6.6** to **11.75 kB** (11.66), for who waits for whom, whom a comment asks and what is open before a hand-off. Fetched when the list is first shown: `Catch up's list chunk` at **4.5 kB** (4.17) with its styles at **740 B** (725). What the parts there before now share with it left the total for rows of their own: `What waits, and for whom` at **1.8 kB** (1.75), `Suggestions read from a page` at **3.3 kB** (3.24), `A day, in the words of a project` at **850 B** (809) with its styles at **400 B** (369), `A button that opens a menu` at **450 B** (419), and `Whom a comment asks, and the answers' notes, styles` at **420 B** (396).

Rows that move: the comment card and box from **6.25** to **7.37 kB** and comments on a phone from **3.65** to **4.34 kB**, for Ask somebody; the sharing client from **4.6** to **4.78 kB**, for its three calls; the shared project from **26.1** to **26.2 kB** and all of shared projects from **51.3** to **51.65 kB**; the Help window from **31.2** to **31.85 kB**, for its page; Phone studio from **155.9** to **156.7 kB**. By 70 B or less, for the names of the chunks they load: Version history **7.25 kB**, what was deleted for good **1.54 kB**, the Account window **4.99 kB**, the account's export **1.29 kB**, the editor's phone screens **4.98 kB**, Duplicate **640 B**, Hand off on a phone **4.16 kB**, a template's rows on a phone **1.12 kB**, the guest's sheet **4.67 kB**, Same idea **1.52 kB**, the bios **1.67 kB**, an account as it looks **1.17 kB**, what goes on a sheet to post from **2.42 kB**, the Calendar on a phone **3.66 kB**, a post's facts on a phone **1.77 kB**, the Calendar's file **3.07 kB**, where each type's parts are **1.27 kB**, Published coming home **2.08 kB** and Find in project on a phone **2.02 kB**.

### Addendum, 2026-12-28: the Notebook (NB-1, ADR 0262)

The Notebook comes on its own press. Its records and Help page (920 B), its list (1.95 kB), a note's page with what the lists share (2.17 kB), its styles (1.04 kB) and the field that holds a phone's keyboard are rows and exclusions of their own.

Opening on it is the start's: the way in, where the writer left off, a search of all writing and a note that is in no store until it is typed in. The first measure was 349.59 of 347 kB. Two parts left the start for it, and it stands at **346.74 of 347 kB**, with Ask and Catch up in it. The words of a file (`core/export.ts`) come with the act that makes one, and the start keeps what the File menu reads of each preset (`core/exportPresets.ts`). The "@" and "/" menus come with the first of either character, in a row of 1.55 kB, and take the matcher they share with the command palette out of the start.

"every JS chunk" goes from 491.5 to **494.5 kB** (491.68 measured, after what Catch up took out of the total). The rows of chunks that import the start's or the provider's moved by 5 to 160 bytes each and are set to what was measured: 34 of them, the largest being "Shared project" (26.1 to 26.5 kB: the Notebook of two devices made one, and every document read at once for a search) and "Phone studio, all on-demand chunks" (156.7 to 157.8 kB). Fifteen of them were set again over Catch up, by 90 bytes or less but for the two totals, "Shared projects" (51.65 to 52.3 kB) being the other.


### Addendum, 2026-12-28: a note turned into something (NB-2, ADR 0262)

The first download stays at 347 kB, and measures **346.72**. Over Catch up this unit came to 347.08, and the one glyph that only the sign-in window draws, Google's G, left the start for that window's chunk (`pages/account/icons.tsx`). What this unit adds there: what the Library says of the Notebook counts what is published, a page that turned kind has its name from the start's own record, and the name goes by the kind's own words. A copy of a document (`core/duplicateDocument.ts`, with `newIds.ts`) is a module of its own, since a note moved off the account makes one; in `document.ts` it would have put 1.6 kB in the start. "every JS chunk" comes down from 494.5 to **492 kB** (490.96), for what this unit and Catch up put in chunks with rows of their own, and "every CSS file" stands at **40.89 of 41**.

The parts of a post are fetched with the first post in the Notebook. New rows: a post written there (3.7 kB, its styles 480 B), moving a note to a project (2.9), another platform's version beside a post (1.05), and the bar's styles (340 B). The Notebook's parts go from 2 to 9.8 kB, for the menus, the bar and every act, with where each kind has its picture; its records and Help from 1 to 1.35; a note's page with what its lists share from 2.2 to 2.95.

What a Campaign and the Notebook's posts both take is in chunks of its own: what reads a Campaign's posts (3.05), the pane and the Inspector's rows of a post (2.4), a table's rows (1.05), and the pages of a project held together (920 B). The Campaign's Calendar goes from 15.2 down to 11.5 kB, and the rows in the Inspector that types share from 2.15 kB to 360 B. The other rows that move do so by 5 to 200 bytes, for the names of the chunks they import, and are set to what was measured.

Nobody is asked in the Notebook (`mayAsk.ts`), which took 30 bytes in the comment box and the phone's sheet. Shared projects go to 53 kB and the phone studio to 158.3, and five small rows by 10 to 50 bytes, since a chunk's name alone had taken them one byte over.

### Addendum, 2026-12-28: what only later parts use leaves the first download

`all JS a writer loads` goes from 346.72 to **345.21 kB**, and its limit stays at **347 kB**. A module goes whole into one chunk, so a function only the Craft tab calls came with the start when another in its file is called there. Five files are parted at that line: the acts on Arabic text from the replacements they make (`core/textEdits.ts`), what the Craft tab reads (`core/craftReading.ts`), a section's takes as a list (`core/takeOptions.ts`), where the Arabic pace comes from (`core/arabicPaceSource.ts`), and the glyphs of a player (`shared/onDemand/playerIcons.tsx`). Nothing a writer sees changes. `every JS chunk` stands at 491.32 of 492. The rows that took these in, or only the new names of the chunks they import, move by 5 to 60 bytes, and the Craft tab from 12 to **12.25 kB** (12.22).

### Addendum, 2026-12-28: an old line put here (NB-3, ADR 0262)

The first download stands at **345.3 of 347 kB**. "every JS chunk" comes down from 492 to **490 kB**: the window a page is sent from, already fetched on its press, has a row of its own (3.8 kB) and left the total. New rows, each fetched on its press: all the writing beside a page (5.05 kB, its styles 760 B), several notes merged (1.45 kB) with the styles of choosing them (820 B), the rows of a long list drawn some at a time (280 B, parted from Find in project), and the search field's styles (490 B). What the Notebook's lists share goes from 2.95 to 5.25 kB, for choosing, and moving notes from 2.9 to 5.65 kB, which now names the stamp of new parts that merging shares. The phone studio goes to 159.3 kB, and the other rows that move do so by 5 to 90 bytes, for the names of the chunks they import.

### Addendum, 2026-12-28: a day on a note (NB-4, ADR 0262)

The first download stands at **342.1 of 347 kB**, and "every JS chunk" at 489.9 of 490. New rows, each fetched on its press: the month a Campaign and the Notebook share (6.4 kB, its styles 1.95, and 1.75 and 550 B for what a page is moved and started with), which left the Campaign's own row (11.55 to 6.45), a note's day with the Notebook's Calendar (3.55 kB), and the days on a phone (1.55 kB, its styles 240 B). What the Notebook's lists share goes from 5.25 to 5.95 kB for the two rows of its menus, and its Help from 1.65 to 1.85. The phone studio goes to 160.6 kB. The other rows that move do so by 10 to 100 bytes, for the names of the chunks they import.

### Addendum, 2026-12-28: points, and several notes in the Teleprompter (NB-5, ADR 0262)

The first download stays at **342.15 of 347 kB**, and "every JS chunk" stands at 489.1 of 490. New rows, each fetched on its press: one line at a time (1.6 kB, its styles 850 B), several notes in the Teleprompter (3.35 kB), and the window for the same project opened twice (1.4 kB), which was already fetched only then and left the total. The phone studio goes to 161 kB. What the Notebook's lists share goes to 6.2 kB, the read lenses to 21, and the Notebook's Help to 1.95; the other rows that move do so by 5 to 50 bytes. The notes chosen in the Library must not import `typeParts.ts`: it is the editor's, and one import of it from there cut the editor's chunk in two and added 11 kB to the total.

### Addendum, 2026-12-28: materials are the project's (C9-2, ADR 0259 point 4)

The first download stands at **341.92 of 347 kB**, less than before. What does things to a material (linking a passage, moving a link back to its words, taking one out) left `core/document.ts` for `materialActs.ts`, fetched when a project opens. "every JS chunk" stands at **489.5 of 490 kB** and "every CSS file" at **40.91 of 41**.

Four rows, outside the total, each fetched with a project: `The project's materials` at **4.2 kB**, which reads them as one list and does every act on one, in place of `Material removal`; `One list of materials for the project` at **2.2 kB**; `What is done to a material` at **1.6 kB**; and `Parts put into another page` at **620 B**, which a cut and a script share.

Rows that move for what they do: Find in project from **8.75** to **9.4 kB**, for materials, titles, the Brief and Cuts, and on a phone from **2.1** to **2.35 kB**; the Material reader from **7.95** to **8.5 kB**, for the other pages that use one; moving a note to a project from **5.65** to **6.3 kB**, since the materials it names and their files go too; words that need a source from **0.9** to **1.15 kB**, for a source on another page. The others move by 150 bytes or less, for the names of the chunks they load, and are set to what was measured.

### Addendum, 2026-12-28: Stand-up (SU-1 and SU-2, ADR 0262)

The first download goes from **341.92** to **343.08 of 347 kB**: the names of the new type and its pages in the list of types, and the three fields a page and a part may hold. "every JS chunk" goes from **490 to 492 kB** and stands at 491.65. The 1.65 kB is what every project has a use for or loads by name: the check that a take, a callback and a set are whole when a project is read, their places in a file, another take among what Find reads, and the names of the new chunks. "every CSS file" stands at **40.92 of 41**.

New rows, outside the totals, each fetched when a Stand-up project is opened or by the press that needs it: the parts of a set (7.9 kB, its styles 1.5 kB), the parts of a page of jokes (2.55), what the two share (2.5, 900 B), other takes of a line (2.5), an order of parts and its times (1.05), Stand-up's records and its Help (1.65), and a note put into a page as a part (1.1). Three were taken out of others and are shared: one line or one name at a time from Points (1.35 kB, 850 B), rows moved by their handle from the podcast (1.2 kB, 750 B), and the materials that go with notes from moving a note (850 B).

Rows that move for what they do: where each type's parts are from **1.9** to **2.5 kB**, Find in project from **9.4** to **9.5** and the places it reads from **6.75** to **6.85**, Duplicate from **670** to **720 B** for a set whose jokes have new ids, and the phone studio from **161.05** to **161.5 kB**. The others move by 100 bytes or less, for the names of the chunks they load.

The wait for a server that does not answer (`useAccountState.ts`, ADR 0262) is 120 bytes of the start and changes no total's limit. Two rows it does not touch passed theirs by 1 and 3 bytes, for the new names of the chunks they load: the comment card and box go from **7.6** to **7.65 kB**, and a creator's page for the folder from **1.8** to **1.85 kB**.

### Addendum, 2026-12-28: tables and recordings open (C9-3, ADR 0259 point 4)

The first download stands at **343.23 of 347 kB**, 60 bytes more than before. "every JS chunk" stands at **491.47 of 492 kB**, less than before, since the two parts a file's reading shares with others have rows of their own now. "every CSS file" goes from **41 to 41.15 kB** and stands at 41.12: the line a recording's controls stand in, whose room the page holds until they come, and the one column a material's name and words share.

Fifteen rows, outside the totals, each fetched when a client's file is read or opened. A spreadsheet: reading it (7.35 kB), what is in a zip (750 B), a text file's letters (250 B), the rows of one kept before (500 B), its place in Materials (1.65 kB, its styles 1.5), the table on its page (4.1), on a phone (3.15), and the words of its cells (2.1). A recording: its controls (1.75 kB, styles 850 B), what plays it (2.85), its transcript (1 kB, 350 B), a linked passage heard (450 B), its length (600 B), and a voice note's length and index (1.3 kB, `core/oggOpus.ts`), which a browser that reads the note rightly takes for the length alone. What a client's file is (500 B) is shared by both.

Rows that move for what they do: the Material reader from **8.55** to **9.55 kB**, for the words of a cell in hand and of a line being said; the acts on a material's file from **1.8** to **2.25**, for what a file says of itself; Sources in the Inspector from **2.4** to **2.7** and Properties on a phone from **10** to **10.15**, for the press that plays a linked passage; Find in project from **9.5** to **9.8**, which has a spreadsheet nobody has opened read; Help from **31.9** to **32.35**; and the phone studio from **161.5** to **166 kB**, for the list of rows, its filter and the player at the foot. The sharing client, Your read on a phone, the acts on words in a source and the answers to a page move by less than 75 bytes, the last two for the new names of the chunks they load. A chunk's name must differ from every other's in more than its capitals: on this Mac `recording-*` measured `Recording-*` with it.

### Addendum, 2026-12-29: gigs (SU-3, ADR 0262)

The first download stands at **343.45 of 347 kB**, 220 bytes more than before: the names of the new page and its chunks, what a night may hold of a part, and the form of a date, made once instead of for each of two hundred gigs. "every JS chunk" stands at **491.98 of 492 kB**, and "every CSS file" at 41.12 of 41.15, as it was.

New rows, outside the totals, each fetched in a Stand-up project: the parts of a gig (2.55 kB), what a gig and a set both draw (5.95, styles 1.8), where a joke has been (1.85), and the record of a night (2.25, `core/nights.ts`).

Rows that move for what they do: the parts of a set from **7.9** to **8.65 kB**, for its next gig and what the room has heard; the parts of a page of jokes from **2.55** to **2.9**, for a joke's gigs and its Published day, and the styles both share from **900 B** to **1.05 kB**; a note put into a page as a part from **1.1** to **1.65 kB**, for an Undo that takes back what the note brought; Stand-up's records and its Help from **1.65** to **2.1**; and the places a word stands from **6.85** to **7.2**, for what an act changes of a part beside its words. The others move by 150 bytes or less.

### Addendum, 2026-12-29: a joke in two languages (SU-4, ADR 0262)

The first download stands at **343.49 of 347 kB**. "every JS chunk" goes from **492 to 492.2 kB** and stands at 492.03: 50 bytes, for the names of two chunks, the tie among what a file may hold, and a phone's sheet that makes way for another. "every CSS file" stays at 41.12 of 41.15.

New rows, outside the totals: a joke beside the page (1.15 kB) and one part in two languages (470 B, `core/inTwoLanguages.ts`). The parts of a page of jokes go from **2.9** to **4.8 kB**, for the card, a phone's list to choose from and the other's name on the page, and the styles it shares with a set from **1.05** to **1.15**. The parts of a set go from **8.65** to **8.75**, and Stand-up's records and its Help from **2.1** to **2.2**. The others move by 50 bytes or less, for the names of the chunks they load. The guest's sheet, 2 bytes over for the same reason, goes from **4.85** to **4.9 kB**.

### Addendum, 2026-12-29: the small forms (C9-10, ADR 0259)

The first download stands at **343.77 of 347 kB**, 280 bytes more than before: the room a string has and who gets a page, among what a file may hold, and a pane that waits to be opened. "every JS chunk" goes from **492.2 to 494 kB** and stands at 493.74: the room under a translation, its columns in the strings' file, the email's facts in the Sequence, and the names of the new chunks. "every CSS file" goes from **41.15 to 41.2 kB** and stands at 41.17, for the words on an ad's picture.

New rows, outside the totals, each fetched with a page that is sent or a Campaign: what such a page adds (2 kB, styles 200 B), its day, hour and names (2.05, 200 B), its pane (800 B), an inbox and a phone (1.95, styles 850 B), what a message is charged as (1.4), the room of a string (950 B), another page beside the open one (1.35, styles 350 B), and the line under a part (500 B, styles 300 B).

Rows that move for what they do: the Campaign's posts, Help and Arabic from **11.45** to **12.45 kB**, for a new Format and a second page of Help; its Calendar, where the parts of its pages are, from **6.45** to **7.4**; what draws the Sequence from **5.6** to **5.85** and on a phone from **1.25** to **1.4**; where each type's parts are from **2.65** to **2.87**; the read lenses from **21** to **21.2**, for the picture's words; the Inspector's rows of a post from **2.55** to **2.7**; the phone's own total from **166** to **166.4**; and the shared projects' total from **53.15** to **53.2**, for a page's readers, a string's room, and the project's senders and field words, each a property of its own. The others move by 100 bytes or less.

### Addendum, 2026-12-29: facts, and what each piece owes (C9-6, ADR 0259 points 5 and 6)

The first download goes from **343.8** to **344.87 of 347 kB**: Must say as a line to a row beside the Brief's other fields, Facts among the parts a type may have, the two commands in the Edit menu, and the names of the new chunks. "every JS chunk" goes from **494 to 496 kB** and stands at 495.84. The 2 kB is what every project loads or loads by name: the facts of a project read whole from a file and from a shared project, a passage linked to one kept with its words through every change, the first download's part above, and the chunks' names. "every CSS file" stands at **41.17 of 41.2**.

Twenty-six rows, outside the totals. Fetched with Facts or a fact's own part: the list and a fact's page (3.65 kB), its cards (2.9), its screens on a phone (3.75), the facts ticked for a link (3.75) and the page a lawyer reads (2.95), the card in Properties (1.3), the acts on a source's words (850 B), what is done to a fact (1.25), its places on the screen (1.55), where these parts are (2.3), words kept when they are finished (350 B), its styles (1.35), and in the core what a fact is (2.2) and every place it stands (4.4). Fetched with the Brief or the checks: a line to a row (1.65), on a phone (1.5), the pages that owe one (1.2), how the lines are read and written (550 B), what a page is asked for (600 B), its styles (450 B), and which pieces owe a line (1.2). Five are shared since both need them, and were inside other rows: whom a question is for and by when (4.25 kB) from the comment box, whose row of styles goes with it, what a place is called (1.95), what lists of places share (800 B) and the way to one (850 B) from Find in project, and several pages on one link (2 kB) from Send a page.

Rows that move for what they do: Help from **32.35** to **33.25 kB**, for Facts and Must say; the Shared project from **26.8** to **27.3**, and all of them from **53.2** to **53.75**, for a fact's records; the phone studio from **166.4** to **167.25 kB**, and the Brief on a phone from **2.2** to **2.9**, for a line that opens as its own screen; and Project views from **5.85** to **6** for the way to a fact. The others move by 100 bytes or less, for the names of the chunks they load.

### Addendum, 2026-12-29: two languages, and folders (C9-9, ADR 0259)

The first download goes from **344.87** to **346.96 of 347 kB**: the tree with its folders and pairs and what is dragged there, the one order of pages, and the wiring of what is fetched. It came to 347.07 over Facts. The rows of the phone's own project screen are now made in `pages/phone/projectScreenModel.ts`, which comes with that screen and not with the start, and folders, the filter and the other language are reached through one door, `folderParts.ts`. "every JS chunk" goes from **496 to 498.6 kB** and stands at 498.5: the editor's page, the start and the pages of a type, and 750 B for the place between two others in a shared project's order, which the start and the folders now both read and which is a chunk of its own for it. "every CSS file" goes from **41.2 to 41.3 kB** and stands at 41.28, for the two languages at a row's end and a folder's row in the Notebook.

New rows, outside the totals. With a project that has folders, or on a press of a row: folders in the menus, with the door to the rest (1.3 kB), a row's menu in the tree (1.45), a folder asked for (1.2), one of a list to choose (900 B), and moving a page or a folder (600 B) with what puts pages in folders and ties them (1.3, `core/pageFolders.ts`). In a project of 20 pages or more: the filter over the tree (1.15, styles 200 B). With a page that has or may have another language: what it adds (2.45), its rows in Properties (2.2), the two side by side (3, styles 850 B), which part is which (650 B), and a page somebody else is writing in (250 B). Compare's row in the menus left the Campaign's chunk (1.35 kB), since the choice of a page's other language reads the same list of pages.

Rows that move for what they do: Help from **33.25** to **33.5 kB**, for three rows on the tree and one said again; the phone's screens of the editor from **5.2** to **6.7**, for the project screen's rows, and its total from **167.25** to **168.9**, and its Properties from **10.15** to **10.2**, for a folder's list and the two languages of a row; the Notebook's parts from **9.8** to **10**, the lists its page shares from **6.3** to **6.85** and its Help from **2** to **2.05**, for its folders; and Duplicate from **750** to **780 B**, for pairs and folders under new ids. The others move by 100 bytes or less, for the names of the chunks they load.

A note stored with its first letter, the same day (ADR 0262), adds 20 bytes to the first download, which stands at **346.97**. No row moves.

### Addendum, 2026-12-29: sent, what a change passed over, and words with a last day (C9-8, ADR 0259 point 8)

The first download stands at **346.99 of 347 kB**, and was 346.97. What is new in it is some 1.4 kB: a held place moved with its words by every change to a section, the usual words in a file, a copy and a shared project, the act behind Status, an act on several pages sent at once, and the names of the new chunks. It is paid by the six operations on Arabic text and the reading of Arabic they stand on (`core/arabicOperations.ts`, `core/arabicText.ts`), 1.38 kB. They stood in the start because the Edit menu lists them. The list alone stays there now (`core/arabicOperationIds.ts`); what each does comes with the checks and with the first that is run.

"every JS chunk" goes from **498.6 to 500.4 kB** and stands at 500.32, Version history's page counted in it as it was: the same 1.4 kB, and the names of the new chunks in the others. "every CSS file" stays at **41.28 of 41.3**.

Twenty-three rows, outside the totals, each fetched when it is used. A page that went out: on its page (1.9 kB, styles 400 B), in Properties (1.1), marking it (500 B), its word and day (450 B), and in the core whether it has (300 B). Words with a last day: on their page (1.7, styles 550 B), in Properties (1.3), Change until (1.55), a day and its hour (850 B), putting back (650 B), in the hand-off (650 B), and in the core (2.4). What was passed over: in the list (650 B), in Names and terms (1.2), what a rename left (1.05) and its words (400 B). Shared: the row of a place with the way to its words (1.85, styles 1.4), the same on a phone (650 B), a project's days in words (250 B), and two parts of a type on one page (250 B). The rows "To the words of a place" and "Find in project's styles" are in these.

Rows that move for what they do: every place a word stands from **7.2** to **9.15 kB**, for the places in other capitals and those a change leaves; whom a question is for from **4.25** to **6.1**, since the reading Catch up and that card share now stands in it, with words that are over; Catch up's list from **4.5** to **5.45** (styles 740 to 900 B); what a place is called from **1.95** to **2.6**; facts with their places from **1.55** to **2**; Names and terms from **6.25** to **6.55**; where the parts of facts are from **2.3** to **2.6**; the script as a file from **1** to **1.25**; Help from **33.5** to **34.25**, for a page of its own; and the phone studio from **168.9** to **169.8**. The others move by 150 bytes or less.

The same day, for a line that is always drawn under the pointer and an act that says when it cannot load: old lines' styles from **760** to **800 B**, the Brief on a phone from **2950 B** to **3 kB**, two chunks of facts from **3800** to **3850 B**, and the phone studio from **169.8** to **169.9 kB**. The first download stands at **346.98**, every JS chunk at **500.35**.
