# ADR 0075 — Translations: the added languages are a LIST, and a duplicate guard

- Status: accepted
- Date: 2026-08-22
- Phase: A fix/reshape pass (not a feature phase), grounded in one on-disk spec —
  `reference/translations-manage-languages-grounding-2026-08-22.md`. Reshapes LANG-011's
  own surface (ADR 0067) after the owner's test pass; it is not a recovered capability.
- Supersedes / relates: reshapes the surface added by ADR 0067 (LANG-011, the language
  picker) and ADR 0068 (LEX-015, the numeral profile); leaves ADR 0053 (translations by
  section) and the grid it drew untouched; follows ADR 0002 (feature availability is pack
  data), ADR 0004 (no invented UI, no scores or colour verdicts), ADR 0008 (nothing on disk
  is rewritten under the writer), ADR 0039 (one word, one thing), ADR 0046 (one pattern,
  one implementation) and its "one surface, one named precedent" addendum.

## Context

The owner tested the shipped Translations deliverable and reported two things: "can only add
one language" and "weirdest UX I've ever seen," in a screen recording (`rec.mov`) that could
not be read in the project sandbox. A read-only code diagnosis found **no hard one-language
cap** — the pack ships 26 languages and the data model (`Translation[]`) already holds as
many as the writer adds. The real fault was the SHAPE of the control.

The added languages were presented as a **one-language-at-a-time SWITCHER crammed into one
row**: a hidden `<select>` chose which single language's controls (name, register, numerals,
Remove) the row displayed, and the same physical row rendered differently depending on
whether one or several languages existed (`translations.length > 1` vs `=== 1`). Adding a
second language did not make it visible — it only added an `<option>` to a dropdown the
writer had to know to operate — which is exactly what "can only add one language" describes
even though it is not literally true. And the Remove button removed whichever language the
hidden switcher currently pointed at, so a control's target changed without the control
itself changing.

Every real subtitle/localization tool surveyed shows the languages already added as a **LIST**
— one row per language, each independently visible and removable, with "Add a language" as a
separate, always-available control: YouTube Studio's Subtitles page (multiple languages shown
together, each with its own per-row action), and Amara's video page (named lists of the
languages worked on)
(`research/register-and-language-variety.md`, "Managing the languages already added — a LIST,
not a switcher"). The studio ALREADY ships this exact shape in the SAME file: the Pronunciation
view is a `<ul className="dl-terms">` of removable rows with an "Add a term" control above it.

## Decision

### 1. Reshape the switcher into a LIST (over the same data — no model change)

`translations.ts` is unchanged: `translationsOf`, `addTranslation`, `removeTranslation`,
`setTranslationRegister`, `setTranslationNumerals` all already operate on the whole list.
Only the JSX in `DeliverablesView.tsx`'s `Translations` function and its CSS change.

- The added languages render as a vertical `<ul className="dl-tr-langs">` of
  `<li className="dl-tr-lang">` rows, one per `translations[]` entry. Each row carries:
  - **a name button** — the tree's own `.dl-locator` (`.dl-tr-lang__name`), clicking it
    selects that language for the source/target grid below, and it carries `aria-current="true"`
    when it is the one the grid is showing. It is a plain `<button>`, NOT a radio: no surveyed
    tool selects a caption language with a radio, and a real `<input type="radio">` here would
    be the wrong transcription (and would trip `patterns.test.ts`'s single-choice row);
  - **the Arabic-gated register and numeral `<select>`s** (with the numeral live preview),
    unchanged controls now gated PER ROW on that row's own language code;
  - **its own Remove button**, scoped to that row's `item.id` (no longer the hidden switcher's
    `selected.id`), with an `aria-label` naming the language — Pronunciation's own
    `aria-label={`Remove …`}` shape. This is the direct fix for the "which one does this
    remove?" hazard: the button that removes a language now sits on that language's own row.
- **"Add a language"** moved ABOVE the list, into a `.dl-actions` bar — Pronunciation's own
  "Add a term" position. It is the same unchanged picker (the `addable` filter, the
  `onAddTranslation` call, the reveal effect).
- The `translations.length > 1` / `=== 1` branch is **deleted entirely**: a list with one
  `<li>` and a list with five are one code path. This removes complexity rather than adding it.
- CSS: `.dl-terms`'s list-reset rules are transcribed into `.dl-tr-langs`; `.dl-term`'s
  `@container (max-width: 40rem)` collapse is transcribed into `.dl-tr-lang`. The retired
  `.dl-tr-lang-row` (the old flex wrapper) and `.dl-tr-name` (the one-language label) are
  removed; `.dl-tr-lang-row__select` is KEPT (the register/numeral label wrapper still uses
  it) and `.dl-tr-add` is KEPT (moved into the `.dl-actions` bar), each confirmed still-used
  by a repo-wide grep before retiring anything.

**No new writer-facing strings.** "Add a language…", "Remove", "Register", "Numerals",
"Unspecified" and the language names all carry over verbatim; the Remove `aria-label` is
composed of the already-shipping "Remove" plus the language name (falling back to the
already-shipping "Untitled language"). **No new control type** — every control reuses an
existing studio control.

### 2. A duplicate guard, in two layers (owner-approved; spec §4 options 1 + 4)

A list makes a duplicate language MORE visible (two rows both saying "Arabic" is obviously
wrong in a way a hidden switcher never surfaced), but visibility is not prevention. The audit
found two real, live footguns; the owner approved closing both, and REJECTED merge-on-load.

- **Core (option 1):** `addTranslation` (`packages/core/src/translations.ts`) now ALSO refuses
  a translation whose `code` matches an existing entry's `code`, the same copy-on-refusal
  shape it already uses for a duplicate `id`. Only NON-EMPTY codes dedupe: a blank or absent
  code — a pre-picker free-text translation — never dedupes against another blank, and core
  never invents a code from a name. This protects every caller (a hand-edited `.ktb` re-read
  through `translationsOf`, or a future import/merge path calling `addTranslation` directly),
  not just this one UI control. A focused core test covers the code refusal, the still-working
  id refusal, and the two-code-less-translations case.
- **UI (option 4):** the picker's `addable` filter in `DeliverablesView.tsx` now matches a
  translation's free-text language name to a pack label more tolerantly — trim, collapse
  internal whitespace, case-fold on both sides — so a pre-LANG-011 free-text language (no
  `.code`, name not an exact case-match to a pack label) still resolves to its BCP 47 code and
  so drops out of the "Add a language" list. This uses the tolerant-migration posture
  `Translation.code` already documents; nothing on disk is rewritten (ADR 0008). A `.code`
  backfill (touch-to-fill) was considered and deferred: the aggressive name-matching already
  closes the re-add path, so the backfill was not needed to close the footgun and would have
  reached into mutators that do not currently set `code`.
- **Merge-on-load (option 2) was REJECTED.** Silently merging two same-code translations when
  a document is read would discard or reshape a writer's data with no review step — in tension
  with ADR 0008, and with no "mark reviewed" human confirmation to fall back on. It would need
  a real conflict-review surface, out of scope for this reshape.

### 3. Availability is pack data (ADR 0002) — unchanged

The Translations node is declared as data in the pack
(`packages/packs/src/deliverableSpecs.ts`, `LONG_VIDEO_DELIVERABLES_PROFILE.nodes`), and the
`Translations` component only renders when a project's chosen deliverables profile includes
`deliverable.translations`. The reshape changes only what renders INSIDE that already-gated
node; a second project type that does not declare a translations node never sees this surface,
exactly as before.

## Consequences

- The added languages are now visible all at once, each removable from its own row — the
  standard subtitle-tool shape, and the studio's own Pronunciation shape, reached with zero
  new CSS vocabulary and zero new strings.
- One code path replaces the one-vs-many branch: a genuine simplification.
- A duplicate language is now refused at the core for any caller with a code, and cannot be
  re-added through the picker for a code-less free-text language — defense in depth, without
  ever silently rewriting the writer's file.
- **Guard obligations met.** `vocabulary.test.ts`: no new writer-facing noun, no new row.
  `patterns.test.ts`: the row-select is a plain `<button aria-current>`, not a radio — no new
  pattern row. `precedents.test.ts`: a specific `Precedent:` line for the list reshape was
  ADDED to `DeliverablesView.tsx`'s head comment, citing
  `research/register-and-language-variety.md`'s "Managing the languages already added"
  section (the existing citations were kept). `standingProse.test.ts`: the four pinned
  `DeliverablesView.tsx` line numbers were re-pinned after the edits (the guard's own stated
  maintenance step). `pnpm run studio:a11y` is green.
- **No `FR-U###` row moved** — this reshapes an already-shipped surface (LANG-011), it is not
  a recovered capability.

## Alternatives considered

- **A grid row transcribed literally from `.dl-term`** (Pronunciation's fixed 5-column grid) —
  NOT used for the language row. Pronunciation's rows are uniform (every row has the same fixed
  fields), so a fixed grid template aligns columns down the list. A language row's controls
  VARY (only an Arabic language shows register + numerals), so a fixed column template would
  misplace the Remove button between Arabic and non-Arabic rows. The row is a **flex row**
  instead — the same technique the retired `.dl-tr-lang-row` already used, plus `.dl-term`'s
  own `@container (max-width: 40rem)` collapse and a trailing-`auto` margin so every row's
  Remove aligns down the list. The LIST wrapper (`.dl-tr-langs`) is transcribed directly from
  `.dl-terms`, which is itself flex.
- **A radio group for row selection** — rejected: no surveyed tool selects a caption language
  with a radio; both YouTube Studio and Amara use a clickable row/link that opens that
  language's own editor, which is what the `.dl-locator` name button does. A radio would also
  trip `patterns.test.ts`.
- **Merge-on-load for duplicates** — rejected (see Decision §2): silently reshapes a writer's
  data with no review step.

## Verification

Gate green in the worktree: `pnpm -r typecheck`; `@katib/core` tests (966, incl. the new
`addTranslation` code-dedupe tests); `@katib/studio` tests (1,442, incl. the reshaped
Translations DOM tests — the language list, per-row Remove `aria-label`, `aria-current`
selection, and the free-text-cannot-be-re-added guard); `@katib/studio` lint and build;
`node tools/check-studio-feature-register.mjs`; `pnpm run studio:a11y`; `git diff --check`.
The `rec.mov` screen recording was never watched (the sandbox is confined to the project
directory) — the reshape addresses the switcher-UX the code diagnosis identified; a stated
loose end in `HANDOFF.md` if the owner perceives a hard add-second-language bug beyond it.

## Addendum (2026-08-22) — the flex row was wrong; the row is a GRID

The "Alternatives considered" choice above (a **flex row** over a grid) shipped a visible
regression the owner caught immediately on the live surface, and it is corrected here. The
flex row carried `.dl-term`'s own `@container (max-width: 40rem)` collapse to
`flex-direction: column`. But the Translations language list renders in a container measured
at **302px** with both docks open — far under 640px — so that collapse fired at ALL realistic
pane widths, stacking every language's name ABOVE its own Remove on a separate line. That
stacked shape is not a layout any real product ships; the owner named it directly ("why isn't
it a grid — that's against responsive design; don't invent layouts").

The row is now a **2-column CSS grid**, which is what the original grounding spec (§7) asked
for and what `.dl-term` itself is: `grid-template-columns: minmax(0, 1fr) auto` — a content
column and a trailing `auto` column for Remove, so every row's Remove aligns straight down the
list. The "controls vary" objection that drove the flex choice is answered by a
`.dl-tr-lang__main` flex wrapper INSIDE the content column: the name and (Arabic only) the
register/numeral selects share that column and wrap within it, while Remove stays in its own
column regardless. The Arabic selects' default `min-inline-size: 12rem` is dropped to `0`
*scoped to the row* so they shrink to the content column at narrow widths (the option text
truncates) instead of overflowing the Remove column — the picker's own 12rem elsewhere is
untouched. No `@container` rule is needed at all. Verified on the live DOM (`display: grid`,
name and Remove on one line, Remove right-aligned identically across every row, no overlap on
the Arabic row) at the 302px worst case. Gate re-run green (studio 1,442, core 966, lint,
build, a11y, feature-register, `git diff --check`); `standingProse.test.ts`'s Shorts-export
row re-pinned 1375 → 1379 for the four lines the wrapper added.
