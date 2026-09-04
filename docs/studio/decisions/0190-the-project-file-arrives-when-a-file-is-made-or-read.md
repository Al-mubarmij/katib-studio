# ADR 0190 — The project file arrives when a file is being made or read, not when the studio opens

- **Status:** Accepted
- **Date:** 2026-09-04
- **Extends:** ADR 0129 (the bundle budget), ADR 0130 (the first split, the Word encoder),
  ADR 0143 ("excluded is not unwatched"), ADR 0173 (the Arabic stem list), and ADR 0188,
  whose open question §B25 item (1) this closes. Nothing about
  the `.ktb` format itself changes: ADR 0012 still says what the file is, and ADR 0141
  still says an interrupted Add-a-Copy is finished forward on the next open.
- **Authority:** the owner's decision rule, 2026-09-04: "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?" It does. A writer
  waits for the page to arrive before they can write a word, and 12 kB of that wait was the
  code that reads and writes a file they had not asked for.
- **Numbering:** 0190, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the user?** Yes, and in the only way a bundle change can: the page a
writer waits for on every open is 12.10 kB smaller, and nothing they can do is slower. The
export, the import and the automatic backup each fetch what they need at the moment they
run, which is a network round trip the writer is already waiting on a file dialog for.

**Does it follow the studio's soul and purpose?** Yes. The studio is where writing happens;
the project file is how writing leaves. Loading the second before the first has begun is
backwards, and ADR 0129's budget exists to say so in numbers.

**Is it verified and grounded?** Yes, both halves. The numbers are the gate's own `size`
step before and after. The behaviour is four tests in a real Chromium
(`e2e/projectFileOnDemand.spec.ts`): the studio opens and a line is typed without the chunk
ever being requested; Download a copy fetches it and writes a `.ktb` whose bytes are read
back and checked; an interrupted Add-a-Copy is still rolled back on the next open; and a
saved file is imported back into the library.

## The cause

Two static imports, and the second is the one worth writing down.

The first is ordinary: `StudioProvider.tsx` imported `exportProjectToKtb`, `saveKtb`,
`pickAndReadKtb`, `importKtbIntoLibrary` and `recoverPendingKtbImport` from
`shared/persistence/ktbArchive.ts` at the top of the file, so the archive was part of the
page. `backupFolderStore.ts` — which Preferences reads on every open — imported
`writeKtbToDirectory` from the same module, pinning it a second time.

The second is the trap ADR 0130 already named and this unit met again: **a module is
assigned to a chunk whole.** `StudioProvider.tsx` imports `KtbFormatError` from core to
tell a writer that a file is not a `.ktb`. That class is nine lines. It lived in
`packages/core/src/ktb.ts`, beside `parseKtb`, `serializeKtb` and `validateKtbAggregate` —
1,700 lines of reader, writer and validator. Naming a bad file therefore downloaded the
whole format. Moving the archive out of the provider without splitting that module bought
3.64 kB; splitting it bought the rest.

## What moved

| Was | Is now | Why |
|---|---|---|
| `ktbArchive.ts` imported at the top of `StudioProvider.tsx` | `await import('@/shared/persistence/ktbArchive')` inside the four commands that need it | Nothing on the page needs the archive until a file is being written or read |
| `writeKtbToDirectory` imported at the top of `backupFolderStore.ts` | `await import('./ktbArchive')` inside `writeAndRotateBackup` | The folder's own state is read on every open; what gets written into it is not |
| `suggestedKtbFileName` in `ktbArchive.ts` | `shared/persistence/ktbFileName.ts`, re-exported from where it was | The rotation code needs a NAME synchronously, and a name is not a reason to load a reader |
| the import journal in `ktbArchive.ts` | `shared/persistence/ktbImportJournal.ts`, with `hasPendingKtbImport()` | Startup asks whether an Add-a-Copy was interrupted; that question is one localStorage key |
| the constants, `KtbBundle`, `KtbCut` and `KtbFormatError` in `core/src/ktb.ts` | `core/src/ktbFormat.ts`, both re-exported from the core barrel | Declarations and the code that acts on them must not share a module, or importing one brings the other |

Nothing a writer touches changed shape. No command moved, no string changed, no menu row
appeared or left.

## The recovery path, which is the one that needed care

`recoverPendingKtbImport` runs on every open (ADR 0141): it finishes an interrupted
Add-a-Copy forward rather than leaving half a library behind. Making it lazy without
thought would either fetch the archive on every open — the whole point, lost — or skip
recovery, which loses a writer's work.

So the question is separated from the answer. `hasPendingKtbImport()` reads one
localStorage key and lives in a module with no archive import at all. On an ordinary open
it says no and nothing is fetched. When it says yes, the archive arrives and the rollback
runs exactly as before. The e2e test seeds a journal, reloads and watches the key clear.

## The numbers

Measured with `pnpm --filter @katib/studio run size` on the branch's base (`4719995`, before
ADR 0188 landed) and on its head, which is the honest before-and-after for this change:

| Budget row | Before | After | Limit |
|---|---|---|---|
| entry JS (gzip) | 192.16 kB | **180.06 kB** | 195 kB |
| all JS a writer loads (gzip) | 381.66 kB | **369.57 kB** | 385 kB |
| Project file (.ktb) chunk (gzip, on demand) | — | 12.89 kB | 20 kB (new row) |

12.10 kB back on the entry, and the same on the always-loaded total. ADR 0188 merged while
this unit was being built, so the head numbers on the merged branch are lower again and its
budget rows are ADR 0188's positive-list shape; the 12.10 kB is what THIS change moves, on
either base. The new row follows ADR 0143's rule exactly: the chunk is out of the total AND
measured in its own right, so "excluded" never means "unwatched". `startupChunks.test.ts`
carries its line in ADR 0188's table.

## The guard

`src/app/ktbOnDemand.test.ts`. It scans every non-test source file in the studio and fails
if any of them names `ktbArchive` in a static import; it checks that the two dynamic
imports are really there; it checks that startup asks the cheap question before fetching
the rollback; and it checks that `core/src/ktbFormat.ts` holds the error class and none of
the reader. It was proved by breaking it: adding a static import to `LibraryPage.tsx` fails
with `expected [ 'pages/library/LibraryPage.tsx' ] to deeply equal []`, and the file was
restored.

## Honest limits

- **The guard reads text, not a module graph.** It catches the way this regresses in
  practice — someone adds an import to get one function — but a re-export chain through a
  third module would slip past it. A real static-reachability walk from the entry is the
  stronger check and belongs with the wider startup work, not here.
- **The core split is a seam, not a rule.** Nothing stops a future edit from putting a new
  helper in `ktbFormat.ts` and pulling the reader back in through it. The guard asserts the
  three heavy functions are absent from that file, which is the failure that actually
  happened, not every failure imaginable.
- **The automatic backup's write is not browser-tested.** It needs a granted directory
  handle from a real File System Access dialog, which a headless run cannot produce. Its
  dynamic import is covered by the jsdom guard and by the existing backup unit tests; the
  write itself is unchanged code reached one `await` later.
- **`e2e/helpers.ts` carries a repair that is not this unit's.** `newProject()` has been
  broken on `main` since ADR 0158 gave "New project" a type menu, so every browser spec
  failed at its first line. The same four-line fix is on the two branches ahead of this one
  in the queue, byte for byte, so whichever lands first makes the others a no-op.
