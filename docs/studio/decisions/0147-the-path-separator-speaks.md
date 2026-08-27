# ADR 0147 — the path separator speaks, and the back control has one home

- Status: accepted
- Date: 2026-08-27
- Closes: register found-item F4's two buildable neighbours (owner register
  2026-08-27), and `OPEN-QUESTIONS.md` §B7e's deferred accessible form (the one
  piece ADR 0108 left open on purpose). Records — does not build — the RTL
  icon-mirroring convention, and adds §B15 so it cannot drop.
- Grounding: `reference/continuation-grounding-2026-08-27.md` §Q4. Corpus:
  `research/pointing-at-a-fact-that-lives-elsewhere.md` (Google's accessible
  separator markup; Microsoft's warning), `research/rtl-path-separator-conventions.md`
  (2026-08-24: `>` is Bidi_Mirrored under UAX #9 rule L4 — reused, not re-bought),
  `research/rtl-and-localization.md` 2026-08-27 extension (Material's and Apple's
  icon-mirroring rules; `←`/`→` are NOT Bidi_Mirrored).

## What this unit is

ADR 0108 made every rendered menu path read `File > Export` and deferred one thing:
Google's accessible form, `<span aria-label="and then">></span>`, so a screen reader
does not read "Menu > Go To > Folders" as "Menu Go To Folders" — Microsoft's own
named risk. The same register row (F4) had two neighbours: one Arabic string still
using a hand-mirrored `◀` where the plain `>` mirrors itself, and two hand-written
copies of the identical back control. This unit ships those three pieces and RECORDS
the fourth (the RTL arrow mirror) instead of building it, because the studio has no
RTL UI chrome to build or verify it against — the grounding's own scope verdict.

## 1. The `◀` becomes a plain `>` (packages/packs/src/publishRecipeVocab.ts)

The Arabic "Versions" reason read `(ملف ◀ نسخ هذا المشروع إلى ملف)`. The corpus
proved (primary spec, first-hand browser test, Microsoft's own live Arabic support
prose) that the plain `>` is a registered Bidi_Mirrored character: inside
RTL-resolved Arabic text the renderer flips the glyph itself, so the Arabic string
now reuses its English sibling's exact spaced separator (`publishRecipes.ts`,
"File > Download a copy"). One character changed; the string's WORDING is untouched
on purpose — its staleness against the current English label is register found-item
F8, deliberately left for the §A12 Arabic sitting. Pinned by a new assertion in
`PublishView.test.tsx` (the Arabic reason contains `(ملف > نسخ هذا المشروع إلى ملف)`
and no `◀` survives anywhere in `neverIncluded`).

## 2. The accessible path separator (`shared/PathSeparator.tsx`)

One shared component renders Google's exact markup:

- `PathSeparator` — `<span aria-label="and then">></span>`, nothing else.
- `withPathSeparators(text)` — for sinks whose strings are DATA: wraps each ` > ` in
  a studio-authored string at render time. The visible text is character-identical
  to the input; only the separator gains an accessible name. A string with no
  separator passes through as the same string.

The mechanism was proven in real engines before any site adopted it, and the proof
is kept: `e2e/pathSeparator.spec.ts` carries the positive control — the SAME
`toHaveAccessibleName('and then')` assertion passes on the wrapped bracket and FAILS
on a raw `>` in the same page — then asserts the shipped sites (Help prose,
Preferences prose). **The red run, recorded:** before the sites adopted the
component, the two shipped-site tests failed on all three engines (chromium,
firefox, webkit — 6 failures: no wrapped span existed anywhere) while the control
test passed on all three. After adoption: 9/9, and the full suite is
152 passed / 2 skipped (the two standing §B12 fixmes).

### Where it is adopted — working ADR 0108's 62-occurrence / 11-file table honestly

**Adopted: 49 of the 62 occurrences, through six render sites.** Strings stay data;
the wrap happens where they render (ADR 0002's instinct — do not turn pack/help data
into markup).

| Render site | Covers (from ADR 0108's table) |
|---|---|
| `HelpWindow.tsx` (para, list item, fact term, fact note, source) | all 35 `helpContent.ts` occurrences |
| `PreferencesWindow.tsx` — 5 inline `<PathSeparator />` in its own JSX prose | the 5 Preferences prose occurrences |
| `PreferencesWindow.tsx` — Shortcuts group heading via `withPathSeparators` | `commands.ts` `buildShortcutRows` (1) |
| `NoticeToast.tsx` — the one toast, wrapping `notice.text` | `EditorPage.tsx`'s 4 notice strings + `StudioProvider.tsx`'s "Line saved" (1) |
| `RuntimeTargetPointer.tsx` | its own sentence (1) — the constant stays a plain string; tests read it |
| `ProjectTree.tsx` — EMPTY rows only | `projectTreeModel.ts`'s empty-branch note (1) |
| `PublishView.tsx` — `neverIncluded` reasons | `publishRecipes.ts`'s Versions reason (1) |

Adopting at the SINK also covers, for free, rendered path strings written after ADR
0108 that flow through the same sinks: the quota message and the backup-folder
reminder (`StudioProvider.tsx`, `backupFolderStore.ts` — both surface as notices),
and the Arabic reason this same unit fixed (see the honest edge below).

**Excluded, named, with the reason — 13 occurrences:**

- **`CommandPalette.tsx`'s group label (1) — the one in-app exclusion, found by
  measurement, not assumption.** The label sits inside the palette's
  `role="listbox"` composite, and ARIA constrains a composite's subtree: a generic
  span becomes non-ignorable the moment it carries `aria-label`, and a named generic
  is an INVALID child of a listbox. Tried, and axe flagged it immediately —
  `aria-required-children`, impact critical, on `#cmdk-listbox`, on all three
  engines (`e2e/a11y.spec.ts`'s own palette scan). The accessible form belongs in
  prose and headings, not inside a composite widget; the code comment at the site
  says so, and the e2e spec asserts Preferences prose as its second shipped site
  instead.
- **`EditorPage.tsx`'s Deliverables landmark name (1).** `projectStageLabel` feeds
  an `aria-label` attribute — a plain-text sink by definition; an attribute cannot
  carry markup. (Rewording the label itself would be a label change, which is not
  this unit.)
- **`tutorialProject.ts` (10).** The seeded tutorial's script and material bodies
  are the writer's own editable document text — plain strings inside ProseMirror
  content, also exported. Document text cannot and must not carry UI markup.
- **`commands.ts`'s greyed "Move to" reason (1) — gone, not excluded.** ADR 0135
  cut Move to with its act; the string no longer exists. Recorded so the table's
  arithmetic stays honest: 49 adopted + 12 excluded + 1 gone = 62.

**One honest edge, recorded rather than hidden:** `PublishView`'s wrap applies to
whichever language the recipe shows, so the Arabic reason's separator also announces
Google's English "and then". The Arabic wording for that accessible name is a
translation decision belonging to the §A12 Arabic sitting, noted at the render site.
And `withPathSeparators` treats every spaced ` > ` in a string it is given as a path
separator — exactly what ADR 0108 made that spelling mean in rendered chrome — which
is why `ProjectTree` wraps only its studio-authored empty rows and never a writer's
own title, and why writer content must never pass through the helper (stated in the
component head).

### The guard: a `patterns.test.ts` row, and a new signature kind to carry it

The row "a path separator's accessible form" names `shared/PathSeparator.tsx` the
one home. Its signature is the accessible NAME itself — a new `ariaLabels` kind in
the guard's table (beside roles, classes, styles, elements, key comparisons and
property comparisons), because "and then" is the one literal any hand-rolled copy
must write. The parser records a JSX `aria-label` (and the `setAttribute` escape
hatch) only when the literal is one a row guards; the meta-tests check `ariaLabels`
for uniqueness and count it as a valid signature. A twelfth hand-rolled
`aria-label="and then"` span now fails the build.

## 3. One shared back control (`shared/BackControl.tsx`)

`ProjectBar.tsx` and `TrashPage.tsx` each hand-wrote the identical idiom — Tooltip
whose label is the whole-sentence accessible name, a button with the same sentence
as `aria-label`, an `aria-hidden` `←` glyph, a visible label — and TrashPage's
comment claimed "never a second implementation" while being one. Both now render
`BackControl` (ADR 0046). Nothing looks or behaves differently: each caller keeps
its own classes (`ed-back`/`ed-back__label`, `library__back`/`library__back-label` —
ADR 0039, classes never move) and passes its own label element (the project bar's
stays a `<Bidi>`; the Trash page's stays a plain span). The existing tests for both
surfaces pass unchanged — `wayBackAndMarking.integration.test.tsx` still finds the
`aria-hidden` `←` and the whole-sentence name; `Trash.test.tsx` unchanged. No new
patterns row: the two known copies became one import, and the shared component's
head comment is now the one home for the convention below.

## 4. The RTL arrow convention — recorded, deliberately not built

Material and Apple state the same first-party rule: icons that show direction of
movement (back/forward arrows first among them) mirror under an RTL layout
direction; clocks, physical objects and media-transport glyphs do not. `←`/`→`
(U+2190/U+2192) are NOT Bidi_Mirrored characters — unlike `>`, nothing free happens;
an authored rule is required. The studio's UI chrome is English-only today (no
`document.dir` toggle exists anywhere; only CONTENT goes RTL via `<Bidi>`), so there
is no live RTL state to build the mirror against or verify it with — building it now
would be motion with nothing to test, the exact "improvise before verifying where
the studio stands" the owner's standing rule forbids. **The convention, so the
future fix has one home:** when an RTL UI chrome ships, the flip lands in
`BackControl`, once, as a transform keyed to the resolved UI direction — the same
`scaleX(-1)` mechanism `teleprompter.css`'s `.tp-scroll--mirrored` already ships —
never a second hand-drawn glyph. Recorded in the component head, in the corpus's
2026-08-27 extension, and in `OPEN-QUESTIONS.md` §B15 (what closing it takes: a real
RTL chrome toggle, the shared transform rule, a real-browser test asserting the
computed transform with an un-mirrored positive control, and a `patterns.test.ts`
classes row for the mirroring rule's one home).

## Tests and gate

- New: `shared/PathSeparator.test.tsx` (jsdom: exact markup, visible-text
  invariance, identity pass-through), the Arabic `>` assertion in
  `PublishView.test.tsx`, and `e2e/pathSeparator.spec.ts` (three engines, positive
  control kept permanently; red run recorded above).
- `standingProse.test.ts`: nine `.w-note` rows re-lined (the import and comment
  insertions shifted `PublishView.tsx` by 1, `HelpWindow.tsx` by 7,
  `PreferencesWindow.tsx` by 1 line) — line pins only, no row added or removed.
- No `vocabulary.test.ts` change (no new writer-facing word). No `precedents.test.ts`
  change (the two new shared files are outside the surface-suffix net; both cite
  their corpus entries in their head comments regardless).
- Full gate green: typecheck · core 1179 · studio 1978 (was 1974: +3 PathSeparator,
  +1 Arabic separator) · lint · build · bundle budget · feature register ·
  `git diff --check`. Full e2e: 152 passed, 2 skipped (§B12's standing fixmes),
  three engines plus the Pixel-7 profile.

## Explicitly out of scope (named, not silently dropped)

- **The Arabic string's WORDING** (`نسخ هذا المشروع إلى ملف` vs the current English
  "Download a copy") — register found-item F8, waits for the §A12 Arabic sitting.
- **The CSS mirror rule for directional glyphs** — recorded above and in §B15;
  builds only when an RTL UI chrome exists to verify against.
- **The palette group label's accessible separator** — excluded with measured
  evidence (see the exclusions table); revisit only if the palette's group structure
  ever becomes real `role="group"` rows, which is a design call, not part of this
  unit.
- **Code comments and test labels** using `▸`/`>` as internal shorthand — untouched,
  per ADR 0108's own boundary.
