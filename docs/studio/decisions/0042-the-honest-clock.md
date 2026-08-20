# 0042 — The honest clock

- **Status:** Accepted (owner-adopted fix sequence, F3 — 2026-08-19; written before the build,
  as ADR 0035 was for N7)
- **Evidence:** the package QA's own biggest finding (QA7–QA13, QA36, QA54, QA88;
  consolidated as C-056/C-057): every duration the studio showed an Arabic writer was
  computed at 150 words a minute — an English speaking rate — silently. The run then padded
  a correct-length script chasing an English word target: "The script was not short. It was
  the right length, and it was made longer for no reason."
- **Builds on, and does not reopen:** ADR 0015 (Two Clocks are the real reading and speaking
  values), ADR 0034/N6 (the pace ladder resolves in ONE place: this script's target →
  the writer's own pace → the Format's clock; **no single Arabic default exists, on
  purpose** — the measured band, ~104–142 wpm across studies, is too wide for one number,
  a decision `pace.ts` already records with its citations), ADR 0004 (honest labelled
  values), ADR 0024 (limits and estimates are separate, source-carrying types).

## The finding, precisely

The arithmetic is right and consistently applied (the QA verified it to the second); the
CONSTANT is borrowed from English and nothing says so. Measured Arabic MSA reads slower —
roughly 12–25% longer real runtime than every number shown. Three surfaces state three
different rates with no shared frame (the format clock's 150, the captions convention's
160–180, the status bar's implied figure). And the QA's own caveat is binding: both Arabic
studies are preliminary and disagree by a third, so **swapping 150 for another single number
would repeat the same mistake with a different digit** (QA88). The fix is not a new constant.
It is killing the silence.

## The decision — four parts

1. **Every pace-bearing figure states its basis, once.** The Format's clock becomes a
   source-carrying value in pack data: `tempoWpm` gains a `tempoSource` sentence (for the
   video formats: 150 sits inside the published English 140–160 band, cited), the same
   posture as ADR 0024's `estimateSource`. Surfaces that show a duration resolved from the
   ladder name the pace and where it came from — "at 150 wpm (your pace)" / "(this script's
   target)" / "(the Format's English clock)" — through one shared readout helper, not
   per-surface prose.
2. **When the words are Arabic and the pace is the English clock, the label says so.**
   Whether a document's body is predominantly Arabic script is a mechanical codepoint fact
   (the same class of fact as the bidi rendering the app already does; the Arabic-script
   test exists in `searchNormalization.ts`), computed by character share with no threshold
   pretence — and it is used ONLY to decide whether to show a caution sentence, **never to
   change a number**: "Counted at 150 words a minute — an English pace. Measured Arabic
   reads at about 110–130; set your own pace to make these times yours." with the existing
   one-click path to the Inspector's pace field / Preferences. The band and citation are the
   ones `pace.ts` already carries. No language field is added to any record, and nothing is
   detected silently into an altered figure — the transcripts field's own refusal ("a
   language tag would imply the studio does something with it") stays true: the studio still
   does nothing to the numbers; it stops hiding what they assume.
3. **The ladder reaches the package.** The Production Packet's runtime projection ignores
   the writer's pace and the script's target entirely (`runtimeProjection` takes no pace —
   found in this fix's recon), so a handed-off package could disagree with every in-app
   surface. `PaceDefaults` is threaded through the packet assembly so the handed-off
   chapters, Shorts durations and runtime lines are the SAME numbers the status bar shows —
   and the artifacts that print times carry the same one-line basis statement (the chapters
   file already warns it is a proxy; it now also names its pace).
4. **One number appears once per surface.** On a run-minutes Format the status strip showed
   "Speaking ≈ 8 min" and "8 min run" as two labels for one fact (the disagreement between
   them was already fixed in N6; the duplication survived). The strip states the speaking
   figure once. ADR 0015's two clocks stand — reading and speaking remain two real values;
   this only stops printing one of them twice.

## Refused, and named

- **No Arabic wpm default, still** — N6's decision holds; the caution cites the band, the
  writer sets the number. No midpoint constant is invented anywhere numbers are computed;
  if a future owner decision wants band-based ranges displayed ("≈ 11–13 min"), that is a
  new ADR.
- **No language detection that changes behaviour** — the script-share fact gates one
  sentence, nothing else. No stored language field.
- **No touching the captions convention** (160–180 is the cited subtitle-reading norm, a
  different fact about a different act — it stays, labelled as it already is).
- **No new rate anywhere in code** — every number a writer sees keeps coming from pack data
  or the writer's own settings through the one ladder.

## Addendum — two surfaces the sweep missed (2026-08-20)

§1 swept the surfaces it could see and listed them by name — status bar, Inspector Two
Clocks, prompter, Shorts lens, Packaging chapters, captions, shorts export, help, handed-off
files — and its guard in `honestClock.test.tsx` checked exactly that list. Two display
surfaces were not on it, and so counted every duration at the bare Format clock while the
rest of the studio honoured the writer's pace:

- the **Shelf's Timeline cards** (`Shelf.tsx`), whose width IS a duration, and
- the **Inspector's per-section Runtime row** (`EditorPage.tsx`).

Both carried `activeFormat?.tempoWpm ?? DEFAULT_WPM` — the exact expression §1's own
status-bar comment records as the fixed bug — so a writer who set a 130-wpm pace saw the
status bar and the Two Clocks move while the Timeline and the per-section Runtime stayed at
150. (Found by the de-personalization audit the owner directed on 2026-08-20; the "WPM is
hardcoded" hypothesis was mostly refuted — the pace ladder is real, settable and dynamic —
and this was the genuine residue.)

**The root was re-derivation, not the two instances.** §1 recomputed the pace at each call
site, which is what let a site be missed and drift. So the fix resolves the pace-aware spoken
tempo ONCE at the top of `EditorPage` (`spokenTempo` — the same `spokenWpm(doc, format, pace)`
value the chapter clock already used) and THREADS that single value to both surfaces (a new
`timelineTempoWpm` prop on the Shelf; `spokenTempo` for the Inspector readout). No surface
re-derives it.

**The guard is now the ROOT rule, not the instance list.** The old `it.each` could only ever
catch the surfaces already named in it — ADR 0039's lesson, and the reason it missed these
two. It is replaced with a walk of the whole `pages/editor` tree asserting **no** display file
references `DEFAULT_WPM` at all: every spoken duration must resolve through the ladder
(`spokenWpm`/`formatClockWpm`/`clockTempos`), where the fallback belongs. Proved by breaking
it — a `DEFAULT_WPM` probe in `Shelf.tsx` failed the build; removing it passed. Gate green:
870 core + 1,308 Studio tests, typecheck, ESLint + Stylelint, build, Feature Register (no row
moved), `studio:a11y`, `git diff --check`. **No `FR-U###` row moved.**
