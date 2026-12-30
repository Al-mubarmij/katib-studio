# ADR 0196 — The tutorial arrives when a writer opens it

- **Status:** Accepted
- **Date:** 2026-09-04
- **Extends:** ADR 0129 (the bundle budget), ADR 0143 ("excluded is not unwatched"),
  ADR 0188 (the startup chunk and its guard), ADR 0190 (the project file). It closes
  ADR 0188's open question §B25 item (2). ADR 0034 addendum 4 still says what the tutorial
  IS and how it teaches; none of that changes here.
- **Authority:** the owner's decision rule, 2026-09-04: "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?"
- **Numbering:** 0196, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.

## The three questions

**Does it augment the user?** Yes. Every writer was downloading a finished tutorial script
about the word for coffee, in two languages, plus the routine that performs eighteen kinds
of mark on it. Most writers open the studio to write, not to read the tutorial. That is
6.39 kB off the page they wait for, and the writer who does open the tutorial gets exactly
what they got before.

**Does it follow the studio's soul and purpose?** Yes, and it keeps the rule the tutorial
was built on. ADR 0034 addendum 4 says the tutorial is pack DATA, not a mode — nothing in
the studio can tell a tutorial project from one the writer made. That is still true: the
seed is still declared on the project type, still says which documents it starts with, and
still lands through `createDocumentAction` like any other. What changed is one word in the
declaration: the type now says how its content ARRIVES, not what it is.

**Is it verified and grounded?** Yes. The numbers are the gate's own `size` step before and
after. The behaviour is two tests in a real Chromium: writing in an ordinary project never
requests either chunk, and Help ▸ Open the YouTube video tutorial project fetches both, lands the script
with its Arabic section, and shows the documents the birth routine derives from it.

## The change

`ProjectTypeDocumentSeed` gains `loadContent?: () => Promise<ProjectTypeSeedContent>`
beside `content`. A type whose seed is small enough carries it; a type whose seed is worth
its own chunk fetches it. Both are DATA on the type, so the rule that feature availability
is declared per project type and never hardcoded (CLAUDE.md, sharpening ADR 0002) holds
either way — a second project type with a large seed declares `loadContent` and gets the
same treatment without a line of new code.

Two modules moved out of the page:

| Was | Is now |
|---|---|
| `TUTORIAL_SECTIONS`, `TUTORIAL_MATERIALS`, `TUTORIAL_BRIEF` inline in `packs/tutorialProject.ts` | `packs/tutorialContent.ts`, reached by `loadContent()` |
| `performTutorialActs` imported at the top of `StudioProvider.tsx` | `await import('./tutorialSeed')` inside the tutorial branch of `createProjectOfType` |

`tutorialProject.ts` keeps every word of WHY — the topic, the two halves and their two
homes, why there is no tutorial mode — because that is where a reader looking for the
tutorial goes. Only the prose data left.

## The numbers

Measured on this branch's base (`69e9f56`) and its head.

| Budget row | Before | After | Limit |
|---|---|---|---|
| entry JS (gzip) | 180.71 kB | **174.32 kB** | 195 kB |
| all JS a writer loads (gzip) | 310.57 kB | **304.19 kB** | 340 kB |
| Tutorial script chunk (gzip, on demand) | — | 2.46 kB | 5 kB (new row) |
| Tutorial worked-example chunk (gzip, on demand) | — | 4.75 kB | 8 kB (new row) |

6.39 kB off the entry. Two rows rather than one, because they are two chunks: the script is
pack data and the routine is app code, and they can grow for different reasons.

## The guard

Both modules take their line in ADR 0188's `startupChunks.test.ts` table, which walks the
static import graph from the entry and from `EditorPage.tsx`. Proved by breaking it: a
plain `import { TUTORIAL_SEED_CONTENT } from './tutorialContent'` added to
`tutorialProject.ts` fails with the table's own message — *"packages/packs/src/tutorialContent.ts
is reachable by plain static imports from the startup path"* — and the file was restored.

`e2e/tutorialOnDemand.spec.ts` is the browser half, two tests as described above.

## Honest limits

- **`content` stays on the type beside `loadContent`.** Nothing forces a new type to pick
  the right one, and a large seed written inline would simply be on the page again. The
  guard catches it only if someone also adds a budget row and a table line, which is the
  wrong order. What would close it: a rule that any seed over a size threshold must use
  the loader, checked where the packs are validated — a bigger change than this unit.
- **The two chunks are fetched one after the other, not together.** The content arrives
  with `createDocumentAction`, the routine after the landing document exists. On a slow
  connection that is two round trips where one would do. It was not worth a shared
  boundary module: the tutorial is opened rarely, and the second fetch overlaps work the
  writer is already waiting on.
- **The birth routine's own correctness is not re-proved here.** `tutorialPerformsAtBirth.test.tsx`
  already asserts every performed record; the browser test checks only that the routine
  arrived and ran.
