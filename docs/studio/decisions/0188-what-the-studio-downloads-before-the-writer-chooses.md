# ADR 0188 — What the studio downloads before the writer chooses anything

- **Status:** Accepted Superseded in part by ADR 0250 (2026-09-27): the read lenses chunk holds the Outline in place of Skim and Coverage.
- **Date:** 2026-09-04
- **Numbering:** 0188, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it. This unit was written under the old scanning
  rule and had taken 0185 by hand; the ledger landed on `main` while it was in flight and
  0185 went to the ADR that created the ledger, so the number was reclaimed properly and
  the file renamed — which is the renumbering cost ADR 0185 exists to end.
- **Authority:** the owner's standing directive of 2026-09-04 (keep the studio being
  enhanced and fixed, in parallel) and the decision rule of the same morning. Amends
  **ADR 0129** (the bundle budget) and its addendum **ADR 0143** (the row that excludes an
  on-demand chunk); extends **ADR 0130**'s lazy seam to five more surfaces.
- **Grounding:** `research/code-splitting-and-bundle-budgets.md`; the measurements below,
  taken from this repository with the studio's own `size` gate step and from Rollup's own
  per-module output.

## The three questions

**Does it augment the writer?** Yes, in the plainest way a change can: every writer who
opens the studio waits for less. The startup script fell by 14.2 kB gzipped and everything
a writer downloads to write fell by 74.3 kB, and no surface changed, moved or lost a
control. The second half is for the writer too, indirectly and immediately: the budget was
spent to within a kilobyte, so the six features waiting in the queue could not ship at all.

**Does it follow the studio's soul and purpose?** The rule this unit applies is the
studio's own: the page is what the writer is doing, and everything else waits until they
ask for it. A writer drafting a script does not need the hand-off engine, the teleprompter
or the Craft instruments in memory, any more than the canvas needs a mode. Nothing here
decides what the studio does — only when it arrives.

**Is it verified and grounded?** Every number below is from a build in this repository:
the gate's own `size` step for the budgets, and Rollup's `chunk.modules` metadata for what
each chunk holds, module by module. The cause was not guessed either — it was read off the
module graph, and the fix is proved by the same measurement repeated.

## What was wrong

On `main` at `05820bc`, the two budgets ADR 0129 set stood at:

| row | limit | measured | left |
|---|---|---|---|
| entry JS (gzip) | 195 kB | **194.3 kB** | 0.7 kB |
| all JS a writer loads (gzip) | 385 kB | **384.24 kB** | 0.76 kB |

Six feature branches were waiting behind that. One of them (paragraph direction) already
measured 195.26 kB and 385.99 kB — over both, by 260 and 986 bytes. The instruction in
CLAUDE.md is to fix the cause rather than raise the number, so the question was not "what
can be trimmed" but "what is in the startup chunk that a writer has not asked for yet".

## The cause

The entry chunk held 1,537,723 rendered bytes. `react-dom` is 552,879 of that and is not
negotiable. The largest first-party occupants were the studio's state hub and its command
registry, which every screen needs — and then this, which nothing at startup needs at all:

| module | rendered bytes | what it is |
|---|---|---|
| `core/publish.ts` | 34,768 | the hand-off packet engine |
| `core/deliverableExports.ts` | 29,698 | every deliverable's CSV/HTML/text writer |
| `core/deliverables.ts` | 24,797 | the production-packet registry and its preflight |
| `packs/publishRecipes.ts` | 15,734 | the two hand-off recipes |
| `packs/deliverables.ts` | ~3,000 | the deliverable-set registry |

None of it is reachable from the library screen or from writing a sentence. It was in the
startup chunk because of three statements at the bottom of `packages/packs/src/deliverables.ts`:

```ts
const FIRST_PARTY_DELIVERABLE_SETS = [
  publishSetDefinition(LONG_VIDEO_PUBLISH_RECIPE),
  publishSetDefinition(CAMPAIGN_PUBLISH_RECIPE),
]
const firstPartyResult = createDeliverableSetRegistry(FIRST_PARTY_DELIVERABLE_SETS)
if (!firstPartyResult.ok) throw new Error('Invalid first-party Deliverable Set registry')
```

A function call at module scope is a side effect a bundler may not remove, so those three
lines pinned `publish.ts` — and everything `publish.ts` imports — into the entry, for
every writer, on every cold load. The pack is data (ADR 0002); building the registry at
import time made it code that runs before anything asks.

The same shape, one layer up, put whole surfaces in chunks every writer downloads: the
Packaging, deliverables and Hand off pages sat inside the editor's chunk, the read lenses
too, the Shelf too, the Craft tab too, and the Preferences window sat in the entry itself.

## The rule that decided what moves

**A surface is fetched when the writer opens it, never before.** Applied honestly, which
means the test is what a writer has DONE, not what they might do:

| moved | it arrives when | before | now |
|---|---|---|---|
| Packaging, Deliverables, Hand off (`handoffSurfaces.ts`) | a project-node page is opened | in the entry and the editor's chunk | `handoffSurfaces-*.js`, 24.16 kB |
| Skim, Coverage, Reels, teleprompter, Preview (`readLenses.ts`) | a lens is pressed | the editor's chunk | `readLenses-*.js`, 10.02 kB |
| the Shelf, its findings list and timeline lanes | ⌘J, or Tools ▸ Review writing | the editor's chunk | `Shelf-*.js`, 5.91 kB |
| the Craft tab | the Craft tab is chosen in the Properties dock | the editor's chunk | `CraftTab-*.js`, 3.47 kB |
| the Help window (already lazy since ADR 0130) | Help is opened | counted as always-loaded | its own row, 21.24 kB |

A sixth was tried and **moved back**: the Preferences window. It is 3.62 kB and it broke
something, which is written up below and in `reference/open-questions-archive-2026-09.md` §B25 (archived 2026-09-05)
because the same shape sits under Help today.

The Shelf's default is closed and the Properties dock's default tab is the Inspector, so
those two are not guesses about behaviour; they are the studio's own defaults.

**What stays, and what it costs.** The floor is the app: `react-dom` and `react`
(571,200 rendered bytes together), the studio's state hub (`StudioProvider`, 102,362), the
command registry (`commands.ts`, 93,364 — the menus, the palette and every keyboard
shortcut read from it), the document model, the persistence layer, the icons, the pack
data the chrome names Formats from, and the library screen a session opens on. That is
what 180.13 kB gzipped now buys, and the largest single thing in it is React.

## The numbers

Measured by `pnpm --filter @katib/studio run size`, before on `main` at `05820bc`, after on
this branch:

| row | before | after | limit |
|---|---|---|---|
| entry JS (gzip) | 194.3 kB | **183.05 kB** | 195 kB |
| all JS a writer loads (gzip) | 384.24 kB | **312.86 kB** | 340 kB |
| every JS chunk (gzip) | — | 537.4 kB | 580 kB |
| Word export chunk | 99.86 kB | 99.86 kB | 110 kB |
| Arabic stem list chunk | 48.54 kB | 48.54 kB | 60 kB |
| Hand-off surfaces chunk | — | 24.15 kB | 28 kB |
| Help window chunk | (inside all-JS) | 21.24 kB | 24 kB |
| Read lenses chunk | — | 10.02 kB | 12 kB |
| Shelf chunk | — | 5.91 kB | 8 kB |
| Craft tab chunk | — | 3.47 kB | 5 kB |
| CSS a writer loads (gzip) | 29.84 kB | 26.84 kB | 30 kB |
| every CSS file (gzip) | 29.84 kB | 31.6 kB | 36 kB |

**The entry limit stays at 195 kB and is not re-tightened, which is deliberate.** ADR
0129's method is to sit about ten per cent above the measured size, and 183.05 kB is close
to that. The 11.95 kB of room is the point of the unit: the feature branches behind this
one need it. What stops the entry drifting back is not a tighter
number, it is the guard below.

## The budget rows, turned the other way up

ADR 0143 wrote `all JS a writer loads` as a subtraction — every chunk, minus the ones
named with `!`. That held while there were two exclusions. There are now seven, and a
subtraction of seven is a list somebody eventually forgets to add to; a forgotten `!`
charges the always-loaded total for a chunk nobody fetches, and the number stops meaning
what its name says. So the row now NAMES what it measures: the entry, the editor and the
service-worker helper. Three things keep that honest:

1. `every JS chunk (gzip)` sums `dist/assets/*.js` with a limit of its own, so nothing
   escapes measurement, whatever else changes. ADR 0143's rule that "excluded is not
   unwatched" is now structural rather than per-row.
2. Every on-demand chunk has a row with its own limit, as the Word encoder does.
3. `startupChunks.test.ts` decides what may be in the always-loaded chunks at all.

Two chunks Rollup names for itself — the shared code between the hand-off surfaces and the
read lenses (`ScreenNotesView-*.js`, 10.5 kB) and a small shared core module
(`derivedSpans-*.js`, 0.8 kB) — carry no row of their own on purpose: the names are the
bundler's choice and a row pinned to one would go stale without saying so. Both consumers
are on-demand, so both chunks are, and the total row measures them.

## The guard

`apps/studio/src/app/startupChunks.test.ts` walks the static import graph from the real
entry (`src/main.tsx`), stopping at every `import()` exactly as the bundler does, and
asserts for each surface in its table: it is not reachable by plain static imports from
the startup path, an `import()` really names it, and it has a budget row. The editor's own
chunk is a second root of that walk, because a surface pulled statically from `EditorPage`
is downloaded by every writer just the same.

Type-only imports are followed correctly rather than counted: `import { type X } from
'./Shelf'` erases at build, and treating it as an edge would report a surface as loaded
when it is not. The walk reads source, not `dist/`, because vitest runs with no build
(ADR 0129) and because the source is where the mistake gets made.

Broken on purpose at adoption, the practice ADR 0046 set: adding one plain
`import { … } from './Shelf'` to `EditorPage.tsx` fails the test with the sentence that
says what to do; removing it passes. The failure message names the module, the surface and
both ways out — move it back behind `import()`, or, if it truly belongs at startup now,
delete its row from the table and from `.size-limit.json` and say why in an ADR.

## What a writer sees

Nothing new, except a line where a fetch happens. Each boundary uses a status the studio
already ships rather than a new one: the project-node views and the read lenses show the
app shell's own `Opening…` line, one implementation in two more render sites (ADR 0046),
and the Shelf and the Craft tab show nothing at all, because the press itself is the
visible response and the chunks are between three and six kilobytes (the bare `<Suspense>`
shape the app shell already uses for Help).

## Honest limits

- **The total CSS grew, from 29.84 kB to 31.6 kB.** Five smaller files gzip less well than
  one. What a writer downloads before the editor opens fell the other way, from 29.84 kB to
  12.6 kB (measured with gzip on the built `index-*.css`), and the lens, Shelf and Craft
  styles now travel with the surfaces they style. The trade is stated rather than hidden,
  and `every CSS file (gzip)` is the row that will catch it if it goes further.
- **The Preferences window was moved and moved back, and that is the unit's one real
  finding.** Behind `import()` it fetches on first open, by which time the shell has
  already gone `inert` for the modal, so `StudioWindow` captures `document.body` as the
  element to give the keyboard back to. Measured in Chromium: on the first open, Escape
  leaves focus on `BODY`; on the second, with the window already mounted, focus returns to
  the File menu correctly. That is ADR 0124's contract broken for 3.62 kB, so Preferences
  stays eager. **The same latch has sat under the Help window since ADR 0130**, whose claim
  that focus return is untouched was never checked in a browser, so it is now a question
  with a measurement behind it rather than an assumption — `reference/open-questions-archive-2026-09.md` §B25 (archived 2026-09-05), with what
  closing it would take (capture the element to return to before the shell goes inert,
  which fixes both and lets Preferences move out after all).
- **The registry's validation now refuses on the first question rather than at import.**
  An invalid first-party deliverable-set registry throws the same error with the same
  message; it throws when Hand off first asks instead of when the page loads. Nothing
  ships an invalid registry, and `productionPacketFoundation.test.ts` still proves the
  validation.
- **Two more surfaces were measured and left in place, on purpose**, and are recorded in
  `reference/open-questions-archive-2026-09.md` §B25 (archived 2026-09-05): the `.ktb` archive reader and writer
  (`core/ktb.ts` 65,259 and `shared/persistence/ktbArchive.ts` 31,129 rendered bytes,
  the largest thing left in the entry after this unit) and the tutorial project's seed
  (19,598 bytes). Both are opened, not started — but the archive is also reached by the
  pending-import recovery that runs at startup and by the backup folder, so moving it is
  its own unit with its own reasoning, not a line in this one.
- **The budget reads built output only.** It says nothing about how fast the studio feels;
  ADR 0127's load timings own that. What this unit can claim is that there is less to
  download before the first keystroke, and that is what was measured.
- **Verifying this in a real browser needed a repair first.** `e2e/helpers.ts`'s
  `newProject()` still clicked "New project" and waited for the canvas, but since the
  Campaign joined the packs (ADR 0158) that control opens a type menu, so every spec in the
  suite failed at its first line. Fixed here, in the same commit, because the browser check
  is this unit's own evidence and the suite is not in the per-commit gate (ADR 0126) where
  it would have been caught. Two suite failures remain and are NOT this unit's: the specs
  press ⌘ chords and shell out to macOS `ditto`, which this Linux container does not have —
  stated rather than quietly skipped.
- **A chunk boundary is a fetch that can fail.** The service worker precaches every chunk
  (ADR 0113), and `registerStudioSw.ts` already handles a failed chunk fetch after a
  deploy, so an offline writer who opens Packaging for the first time gets it from the
  precache rather than the network.
