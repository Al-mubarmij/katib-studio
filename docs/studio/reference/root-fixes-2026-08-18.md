# N10 — Fixed at the root (2026-08-18)

**Status: evidence, not authority.** What an owner-led look at the running studio found
after N9, what was done about it, and — the part worth keeping — **what each fix found
that it was not sent to find**. Recorded so nobody re-derives it.

The owner's instruction shaped the whole pass: *"not patching, i need solution, i need you
working with roots and patterns not hardcoding."* So each item below is the RULE that was
missing, not the instances that were wrong. Every one of them then found more than it was
sent for, which is the argument for working this way.

## Where the items came from

The owner selected eight elements in the running studio and asked, in effect, "justify
these". Seven were real; one was not, and that matters as much:

- **`— HOOK  Payoff beat`** — reported as a suspected defect. It was **not one**. Reading
  the crash backup for that document showed `role: hook` genuinely stored on the section
  titled "Payoff beat", plus an extra section the owner had added: they had changed the
  role by hand through the marker button. **Worth recording because the instinct to
  "fix" it would have broken working behaviour.** Check the stored record before believing
  a screenshot.
- One thing it did surface: the Video script Format declares `hook` with `max: 1`, and the
  Inspector's Role select offers the role anyway. **Two Hooks are reachable and nothing
  says so.** Not fixed, not a defect on any written rule, recorded here.

## The five fixes, and what each one found

### 1. The token guard (`shared/designTokens.test.ts`)

**Sent for:** 16 references to `--w-space-5/7`, tokens that never existed, recorded as an
open finding since N3 and never fixed.

**Found:** three more, all shipped in N7 and all invisible to every walkthrough:

| Broken token | What it actually did |
| --- | --- |
| `--w-weight-bold` | **The Bold button in the selection bar was not bold.** |
| `--w-text`, `--w-text-muted` | The delivery marker had no colour of its own and **no hover state at all**. |
| `--w-radius-panel` | The teleprompter and transcripts panels had **square corners** where every other panel is round. |

**Why nothing caught them:** CSS custom properties fail silently. An undefined one with no
fallback makes the whole declaration compute to its *initial* value — `gap` becomes no gap,
`block-size` becomes `auto`, `font-weight` becomes normal. No error, no warning, stylelint
passes (it lints syntax, not resolution), and jsdom applies no stylesheet at all, so no
rendered assertion can see it either.

**Why it is a test and not a lint rule:** whether `--w-space-6` exists is a question about
the whole token set — defined in `packages/ui`, referenced in `apps/studio`, redefined per
theme inside media queries. Only a pass over every sheet at once can answer it.

**The rung was not a guess.** The scale is stepped on purpose (4 · 8 · 12 · 16 · 24 · 32 ·
48 · 64). Adding `--w-space-5` would have made every past mistake compile and turned a
chosen scale into a continuous one. Every site took the nearest rung that exists, which is
`--w-space-6` — and for the four small square controls that is also **WCAG 2.2's 24×24
minimum target size**, so the same number is right for two independent reasons. A second
test pins the scale's shape so the easy wrong fix stays refused.

**Also:** the recorded count was 18. It is **16** — two of the hits were comments *about*
the finding. A small lesson about counting by grep.

### 2. The heading's leading rule

**Sent for:** the owner asked whether the red role marker's style should be given to the
plain section title.

**Answered no, with reasons**, and then found the real problem. The marker is `uppercase`
with `letter-spacing: 0.14em`, and it gets away with it because its text is always the
Format's English label. **Letter-spacing breaks Arabic** — the script is cursive and the
spacing forces gaps into the joins — and `text-transform: uppercase` does nothing to Arabic
at all, so the same design would read as two different designs by language. The accent
colour is also spoken for: N7 ships text colour as a formatting mark with a Red swatch.

**The real problem** was that the short rule leading the heading was `.pc-marker::before` —
structure hanging off a label that only sometimes exists. A marker is suppressed whenever a
section's title already matches its role label (or the line would read "— HOOK Hook"), so
**whether a heading got its structural mark was decided by an accident of naming**: every
heading in a Script was bare, because every beat there is titled after its role, while every
heading in the Newsletter seeded from that same script had one, because those beats' role is
`section` and their titles are not. Two documents holding the same words looked designed to
two different standards.

The rule now belongs to the heading and the accent stays the role's (`:has(.pc-marker)`), so
the colour means "this beat has a named role" instead of meaning nothing.

### 3. The empty fallback project shelf

The library drew a full card for the default project when it held nothing — a name, "No
documents", an **Open** into nothing, a **Save a copy** of nothing, and an empty-state box.

The rule already existed one level down: ADR 0023's project tree "never grows a node with
nothing behind it". Applied up: `projectIsWorthShowing` in core, so any surface listing
projects gets one answer. A project the writer MADE still shows when empty, for the reason
already written down — and **naming the default project counts as making it**, read through
the same `projectIsNamed` record that decides whether the studio asks for a name at all.

### 4. The Cuts tray's restore position

The undo toast restored a removed section to its original index; the Cuts tray appended to
the end. One act, two outcomes, and **the durable door was the one that lost the position**.

The cause was not a bug in `restoreCut` — the `Cut` record never carried an index, so it
could not have known. It records one now. Optional and never backfilled: a Cut taken before
this reads as "put it at the end", which is the lossless-migration posture ADR 0023 set for
`projectTypeId` and ADR 0037 for the brief.

### 5. The word collision, and the guard that could not see it (ADR 0039)

Fully written up in the ADR. The part worth repeating here: **the root was not the word.**
N3 built a parser-based guard for exactly this class of defect and it could never have
caught this one, because the word was a constant inside it — `const BANNED = /\breels?\b/i`.
Written for one word, so it protected one word.

Running the generalised guard found **a third meaning of "thread" nobody knew about**: a
craft beat sheet entry named "The second thread". Its own note already said "line", so it
became "The second line" — the word removed rather than excused.

## Records corrected rather than defects fixed

**ADR 0030 and the N3 walkthrough both still said Packaging's chapter clock ignores the
writer's pace override.** N6's pace ladder closed that; `PackagingView.tsx` reads
`clockTempos(format, pace)`. The code was right and three records were stale — which is
exactly the failure the working rules exist to catch, so both were corrected in place with
the reason.

## Housekeeping

`.claude/launch.json` held **ten** studio entries on ten ports — every phase had added a
throwaway (`studio-n2` … `studio-n9`) and none had ever removed one. Collapsed to the dev
server plus one spare. An orphaned N5 server was still listening on port 5180 from a
previous session and was stopped.

## Acceptance

`pnpm -r typecheck` · **844 core** · **880 Studio** · ESLint + Stylelint · production build ·
Feature Register guard · `git diff --check` — all green. Browser-checked on the owner's own
real script: the heading rule in both its states, the Keywords card, chip, add button and
aria labels, the masthead menu, the Timeline lane, and the library front door with the
fallback shelf gone.

**One thing to know about that browser check:** it was run against the owner's real writing.
Two keyword tags were added to demonstrate the feature and then undone; the stored document
was read back afterwards to confirm it was untouched. **Never save while demonstrating on
real work.**

## Left open, deliberately

- **`Format.previewLenses` is dead pack data** — the masthead hardcodes five lens chips, so
  a Thread document offers "Shorts" and "Teleprompter". The same disease `repurposeTargets`
  had before N9. Fixing it properly means a real lens registry, which revises ADR 0013's
  lens wording and needs its own ADR.
- **The library's front-door tiles list every registered Format** — five now, and one more
  every time a Format is added. Needs a pack field saying whether a Format is a starting
  point or only a destination, which narrowly touches ADR 0007's presentation.
- **The missing half of Keywords** — a place to GO and read a strand, and any way to rename,
  merge or delete a keyword across a document. Named in ADR 0039 so it cannot be lost by
  omission.
- **Two Hooks are reachable** (see the top of this file).
