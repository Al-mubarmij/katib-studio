# Translations — reshaping "Add a language" into a list, grounding pass

_2026-08-22. Docs-only grounding pass, no app code touched. The owner tested the shipped
Translations deliverable and reported two things: "can only add one language" and "weirdest
UX I've ever seen." Neither is a bug in the strict sense — the picker refuses no language,
and the data model already holds as many languages as the writer adds — but the SHAPE of the
control earns both complaints. This spec grounds the fix and lays out the two duplicate-
language footguns the audit found along the way, as options for the owner, not a decision._

## 0. What this spec assumes you already know

Read these two corpus entries first if you have not — this spec does not repeat what they
already establish:

- [`docs/studio/research/register-and-language-variety.md`](../research/register-and-language-variety.md)
  — grounds LANG-011 (the "Add a language" picker itself, a `<select>` over curated BCP 47
  pack data) and now, as of today, a new section, **"Managing the languages already added —
  a LIST, not a switcher"** — the direct source for this spec's reshape.
- [`docs/studio/research/transcripts-captions-and-translation.md`](../research/transcripts-captions-and-translation.md)
  — grounds the bilingual source/target pairing grid below the language row (already shipped,
  ADR 0053 addendum, 2026-08-21). This spec does not touch that grid's own layout or its
  full-width reasoning — it explains, in §3 below, exactly how the reshape avoids disturbing it.

## 1. Precedent

**YouTube Studio's Subtitles page — CONFIRMED, high confidence, a direct transcript quote.**
Multiple already-added languages show TOGETHER as a list, each with its own state, not one
at a time behind a picker: "you have two languages displayed there showing Publish
Subtitles," each independently controllable ("viewers... will be able to click the CC
button... and turn the subtitles on and off for any published language"), each with its own
per-row action menu ("click on the three dots next to Automatic Video and delete the
automatic subtitles"). Adding a language is a separate, always-available step: "Click on
your video, click on Subtitles in the left menu, click on Add Language." ([GoTranscript —
How to Add Multilingual Subtitles to Your YouTube Videos Using YouTube
Studio](https://gotranscript.com/public/how-to-add-multilingual-subtitles-to-your-youtube-videos-using-youtube-studio),
fetched 2026-08-22; corroborating [YouTube Help — Add subtitles &
captions](https://support.google.com/youtube/answer/2734796?hl=en), already cited in the
corpus for the ADD step itself.)

**Amara's video page — CONFIRMED, moderate confidence.** Two named lists, "Completed
Subtitles" and "Incomplete Subtitles," each listing the languages worked on for that video,
with an "Add/Edit subtitles" control set apart from the lists — the "Add/Edit subtitles
button on the right side of the video page" line is a direct quote ([Amara Support — Create
captions and
translations](https://support.amara.org/support/solutions/articles/195345-create-captions-and-translations),
fetched 2026-08-22); the "two named lists" framing itself is corroborated by two independent
web searches over Amara's own support content that converge on identical wording, but no
single fetch produced that exact passage verbatim — held at the same "mixed confidence" flag
the corpus already uses elsewhere (e.g. the OmegaT stacking-order detail).

**Crowdin — checked, and set aside as the wrong precedent for this job.** Crowdin's project
`Settings → Languages` page is a two-panel bulk add/remove selector ("select the languages
you want to add... in the left panel, and click on the languages you want to remove... in
the right panel," [Crowdin Docs — Language
Settings](https://support.crowdin.com/project-settings/languages/), fetched 2026-08-22) —
this is PROJECT-WIDE configuration (add/remove many languages at once across an entire
localization project), not a per-document management list. Named here so it is not silently
dropped, not used as a transcription source.

**In-house precedent — the studio already ships this exact shape, in the SAME file.**
Pronunciation (`apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx`, the
`Pronunciation` function, roughly lines 1176–1283) is a list of editable rows — `<ul
className="dl-terms">` / `<li className="dl-term">`, CSS at
`apps/studio/src/pages/editor/deliverables/deliverables.css:289-309` — each row holding
several fields plus a Remove button, with its own "Add a term" control sitting ABOVE the
list, in a `.dl-actions` bar (`deliverables.css:86-91`, `DeliverablesView.tsx:1182-1191`).
This is the closest possible precedent: same file, same author's own established shape for
"a list of things you've added, each removable, with an Add control above it." The
Translations reshape is a direct transcription of THIS pattern, doubly grounded (external
tools confirm the shape is standard; the studio's own Pronunciation view confirms it is
already reachable with zero new CSS vocabulary).

## 2. The defect — exact code, exact reason it reads as "one language"

**File:** `apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx`, function
`Translations`, the `dl-tr-lang-row` block, **lines 903–1004** (confirmed against the file at
HEAD; the file has grown since the corpus's 2026-08-21 pass cited "584–678" — the whole
Translations view is now roughly lines 834–1172, and this specific block is the one crammed
row). CSS: `apps/studio/src/pages/editor/deliverables/deliverables.css:759-802`.

**What is crammed into the one row, and what changes it silently:**

| Control | Shown when | Code |
|---|---|---|
| Language switcher `<select>` | `translations.length > 1` | `DeliverablesView.tsx:908-923` |
| Plain language-name label | `translations.length === 1` | `:926-930` |
| Register `<select>` | selected language is Arabic | `:933-949` |
| Numerals `<select>` + live preview | selected language is Arabic | `:950-972` |
| Remove button | always, once ≥1 language exists | `:973-981` |
| "Add a language" `<select>` | `addable.length > 0` (i.e. not all pack languages added) | `:986-1003` |

**Why this reads as "can only add one language" and "weirdest UX ever":**

1. **Adding a second language does not make it visible.** The picker adds it fine
   (`onAddTranslation`, `StudioProvider.tsx:3048-3054`, always succeeds — see §4), but the row
   keeps showing only ONE language's controls, chosen from a hidden `<select>` the writer has
   to know to operate. There is no visual confirmation "you now have 2 languages" beyond a
   dropdown gaining a second `<option>` — easy to miss, which is exactly what "can only add
   one" describes even though it is not literally true.
2. **The same physical row means different things depending on invisible state.** With one
   language it is a name label; with two it is a switcher. The Remove button always sits at
   the end, but WHICH language it removes depends on whatever the switcher currently points
   at — a control whose target changes without the control itself changing is a real,
   documented usability hazard (this is not from a citation; it is what the owner's "weirdest
   UX" describes, and the code above shows exactly why: `onClick={() =>
   onRemoveTranslation(selected.id)}` where `selected` is derived from hidden switcher state,
   `:877-878`).
3. **No tool surveyed does this.** §1 above is unanimous: real subtitle/localization tools
   show every already-added language at once, in a list, with the picker as a clearly
   separate, always-visible control. None gate a second language's visibility behind a
   dropdown.

## 3. The reshape

**Principle: this is a layout change over the SAME data. `translations.ts` (`Translation[]`
on the document) needs no change — it already holds N languages; nothing here required a new
field.** Confirmed by reading `packages/core/src/translations.ts` in full: `translationsOf`,
`addTranslation`, `removeTranslation`, `setTranslationRegister`, `setTranslationNumerals` all
already operate on the WHOLE list, never assume one. Only the JSX in `DeliverablesView.tsx`'s
`Translations` function and its CSS class need to change.

**What replaces the crammed row — a vertical list, one `<li>` per language, with "Add a
language" moved above it, in the SAME on-page position the current `dl-tr-lang-row` occupies
(before the coverage table and the bilingual grid).**

### Control-by-control mapping — every control names its exact reused source

| New surface control | Reuses (component/class, file:line) | Change needed |
|---|---|---|
| **"Add a language" `<select>`** | The EXACT existing control, unchanged: `.dl-lang__select.dl-tr-add`, `deliverables.css:754-757,800-802`; JSX `DeliverablesView.tsx:986-1002` (the `addable` filter, the `onAddTranslation` call, the `newId`/reveal effect at `:890-897`) | Move it to render ABOVE the list instead of inline in the row — same control, same `.dl-actions`-style position Pronunciation already uses (`DeliverablesView.tsx:1182-1191`, `.dl-actions`, `deliverables.css:86-91`) |
| **List wrapper** | `.dl-terms`'s rules (`deliverables.css:289-297`: `list-style:none`, flex column, `gap: var(--w-space-2)`), transcribed under a new class `.dl-tr-langs` (new NAME because it lives in the Translations section of the sheet, but the RULES are copied from the shipped list, not invented) | New class, reused rules |
| **One language row** | `.dl-term`'s CSS grid + container-query collapse (`deliverables.css:298-309`), transcribed under a new class `.dl-tr-lang` | New class, reused technique (grid columns for name/register/numerals/remove, `@container (max-width: 40rem)` collapsing to one column — same breakpoint value `.dl-term` already uses) |
| **Row's "select for editing" name button** | `.dl-locator`'s exact rules (`deliverables.css:102-117`) — the SAME button class this file already uses for "click a section name to jump to it" in the coverage table (`DeliverablesView.tsx:1037-1043`) | Reused unchanged; add `aria-current="true"` (a standard ARIA state, not a new pattern — see §5) when this row's translation is the one shown in the grid below |
| **Register `<select>`** (Arabic rows only) | `.dl-tr-lang-row__select`, `deliverables.css:777-781`; JSX `DeliverablesView.tsx:933-949` | Unchanged, moved inside the row, gated per-row instead of on the single `selected` |
| **Numerals `<select>` + live preview** (Arabic rows only) | `.dl-tr-numerals`/`.dl-tr-numerals__preview`, `deliverables.css:789-797`; JSX `:950-972` | Unchanged, moved inside the row, gated per-row |
| **Remove button** | `.ed-control.dl-btn.dl-btn--quiet`, `deliverables.css:96-99`; JSX `:973-981` | Unchanged, now scoped to THIS row's `item.id` instead of `selected.id` — this is the exact fix for defect #2 in §2: the button that removes a language now sits ON that language's own row, so there is no more "which one does this remove?" ambiguity |
| **Coverage table, bilingual grid, staleness flag, per-section notes, marks-survive locator, do-not-translate list** | Untouched. All of these already read `selected`/`translations` the same way (`:1013-1169`) — only the SOURCE of `selectedId` changes, from a `<select>`'s `onChange` to a row button's `onClick` | No change |

**What removes complexity, not adds it:** the current `translations.length > 1` /
`translations.length === 1` branch (`:908-930`, two different renders for "the switcher" vs
"just a label") goes away entirely. A list with one `<li>` and a list with five `<li>`s are
the same code path — this is a genuine simplification, not just a reshape.

**No new writer-facing strings.** "Add a language…" (the placeholder option, already
shipped), "Remove" (already shipped), "Register"/"Numerals" labels (already shipped) all
carry over verbatim. The only new thing is which DOM element wraps the language's name (a
`<button>` instead of a switcher `<option>` text or a static `<span>`) — its content is
still `<Bidi>{item.language.trim() || 'Untitled language'}</Bidi>`, the exact expression
already used at `:918` and `:928`.

## 4. Duplicate handling — OWNER DECIDES

The audit (reading `packages/core/src/translations.ts` in full) found two real, live
footguns. Neither is caused by this reshape and neither is fixed by it — a list makes
duplicates more VISIBLE (two rows both saying "Arabic" is obviously wrong in a way a hidden
switcher never surfaces), but visibility is not prevention. These are laid out as options;
this spec recommends but does not decide.

**Footgun 1 — core-level: `addTranslation` dedupes by id only, never by language code.**

```ts
// packages/core/src/translations.ts:170-173
export function addTranslation(list: readonly Translation[], translation: Translation): Translation[] {
  if (!translation.id.trim() || list.some((item) => item.id === translation.id)) return [...list]
  return [...list, translation]
}
```

In normal use this never fires, because the app's own wrapper always mints a fresh id:

```ts
// apps/studio/src/features/session/StudioProvider.tsx:3048-3054
const addTranslation = useCallback((code: string, language: string): string => {
  const id = crypto.randomUUID()
  applyEdit((cur) =>
    withTranslations(cur, addTranslationPure(translationsOf(cur), { id, code, language, sections: {} })),
  )
  return id
}, [applyEdit])
```

So two translations with the SAME `code` ("ar" twice) can exist today only through a path
OTHER than this one control: a hand-edited `.ktb` file, or a future import/merge feature
(none exists yet, but nothing in core would stop one from creating this). `translationsOf`
(`:136-163`) reads such a document tolerantly — it would show both rows without complaint.

**Footgun 2 — UI-level: the "addable" filter can miss a free-text pre-picker language.**

```ts
// DeliverablesView.tsx:861-870
const languageCode = (item: Translation): string | undefined =>
  item.code ??
  profile.languages.find(
    (option) => option.label.toLowerCase() === item.language.trim().toLowerCase(),
  )?.code
const addedCodes = new Set(
  translations.map(languageCode).filter((code): code is string => Boolean(code)),
)
const addable = profile.languages.filter((option) => !addedCodes.has(option.code))
```

A translation authored before LANG-011 shipped (or hand-typed to a name that does not match
a pack label exactly — extra words, different capitalisation after trimming fails, a
regional qualifier) carries no `.code` and does not match any pack `.label` case-
insensitively. Its language is then invisible to `addedCodes`, so the SAME language stays in
the `addable` list and can be picked again from "Add a language" — through the existing,
correct-looking control, not a bypass.

**Options, laid out (not decided here):**

1. **Dedupe by code in `addTranslation` (core).** Refuse a second translation whose `.code`
   matches an existing one's `.code`, the same "same reference on refusal" shape the function
   already uses for `.id` (`:171`). Protects every future caller — a hand-edited file re-read
   through `translationsOf`, or a future import/merge feature calling `addTranslationPure`
   directly — not just this one UI control. Does NOT catch a free-text (code-less) duplicate,
   since there is no code to compare.
2. **Merge-on-load** (in `translationsOf`, or a dedicated migration step). If two
   translations share a code, merge them (e.g. keep the first, union their `sections`) when
   the document is read. Risk: silently discards or reshapes a writer's data with no review
   step — in tension with ADR 0008's tolerant-but-non-destructive posture, and unlike LEX-035's
   fingerprint pattern, a merge here has no "mark reviewed" human-confirmation step to fall
   back on. Not recommended without an explicit conflict-review UI, which would be a much
   bigger feature than this reshape.
3. **Reject-on-add, at the app layer** (`StudioProvider.tsx`'s `addTranslation` wrapper).
   Functionally close to option 1, but scoped only to this one control — a hand-edited file or
   a future import path that calls `addTranslationPure` directly would still be unprotected.
   Worth naming as a cheaper, narrower alternative to option 1, not a replacement for it.
4. **Harden the existing UI-level picker filter** (`addable` in `DeliverablesView.tsx`,
   already shipped). Normalise more aggressively (trim, collapse whitespace, maybe compare
   against BOTH the label and any known aliases) and/or backfill `.code` onto a free-text
   translation the first time the writer touches it, using the exact tolerant-migration
   posture the `Translation.code` field already documents ("filled in only when the writer
   re-picks," `translations.ts:38-39`). This closes footgun 2 specifically but does nothing
   for footgun 1 (a hand-edited file bypasses the picker entirely), and does not retroactively
   clean up an existing duplicate.

**Recommendation, not a decision:** option 1 (core-level dedupe by code) paired with option 4
(harden the picker's free-text matching) — defense in depth, cheap, and consistent with how
this codebase already treats invariants (core does not trust the UI to be the only caller;
see the `id`-dedupe in the same function, and the residue-free posture throughout
`translations.ts`). Option 2 (merge-on-load) is not recommended without a real conflict-
review surface, which is out of scope for this reshape. **The owner decides which of these,
if any, ship alongside the reshape** — the reshape itself (§3) does not require any of them;
it only makes the EXISTING risk more visible (a duplicate would show as two list rows instead
of two identical switcher options), which is arguably already a small improvement on its own.

## 5. Guard obligations

- **`apps/studio/src/app/precedents.test.ts`.** `DeliverablesView.tsx` is already in the
  CENSUS (line 55) with an existing `Precedent:` line in its head comment (lines 1–51 of the
  file today). The guard only requires ONE `Precedent:` match per file, so it technically
  passes already — but for honesty, the build should ADD a specific citation naming the list
  reshape and pointing at `research/register-and-language-variety.md`'s new "Managing the
  languages already added" section, in the same style as the file's existing citations (e.g.
  the LANG-011 sentence at lines 31–37 of the current head comment). Do not remove or
  shorten any existing citation — add to it.
- **`apps/studio/src/app/vocabulary.test.ts`.** Checked: the reserved-word table currently
  holds exactly three rows — `reel`, `thread`, `youtube` (`vocabulary.test.ts:99,112,143`).
  Neither "language," "Add a language," "Translation," nor "Translations" appears in it. No
  collision. Nothing to add — this reshape introduces no new writer-facing NOUN, only a new
  arrangement of existing ones.
- **`apps/studio/src/app/patterns.test.ts`.** Checked in full. The only row relevant here is
  "a single-choice control," which fires on literal `role="radio"`/`role="radiogroup"` markup
  or a hand-rolled ARIA radio. The reshape's row-selection control (§3, the `.dl-locator`
  name button with `aria-current`) carries NEITHER role — it is a plain button, the same shape
  `.dl-locator` already uses elsewhere in this exact file for "click to act on this item," so
  it does not trip this guard and does not need a new pattern row. (Using a real
  `<input type="radio">` here would in fact be the WRONG transcription: no precedent checked
  — YouTube Studio, Amara — uses radio-style selection for its language list; both use a
  clickable row/link that opens that language's own editor, which is what the `.dl-locator`
  button already does elsewhere.) The list/Add-control pair itself is not a "pattern" in this
  guard's sense (it is not one of the five rows: tab strip, single-choice control, floating
  menu, dock splitter, drawn icon, toolbar) — it is a plain list of native form controls, no
  new row needed.
- **Accessibility (`pnpm run studio:a11y`, ESLint `jsx-a11y` at strict).** The build must run
  this after the change (the repo's `PostToolUse` hook already does this automatically for any
  write under `apps/studio`). Two things to get right, both already precedented in this exact
  file: (1) each row's Remove button needs an `aria-label` that names the language it removes
  (the existing Pronunciation Remove button already does this —
  `aria-label={\`Remove ${term.term || 'this term'}\`}`, `:1276` — the Translations Remove
  button should follow the identical shape, `aria-label={\`Remove ${item.language...}\`}`,
  which it does not currently have since today there is only ever one visible Remove button);
  (2) `aria-current="true"` on the selected row's name button is a real, standard ARIA state
  (used for "the current item in a set of related items" — nav breadcrumbs, a currently-
  playing track — not invented for this surface), and needs no `aria-live` or extra
  announcement beyond what a native button + state change already provides.

## 6. Data-gating (ADR 0002)

Confirmed unchanged. The `Translations` node is declared as DATA in the pack, not hardcoded
to always exist: `packages/packs/src/deliverableSpecs.ts:323-327`, inside
`LONG_VIDEO_DELIVERABLES_PROFILE.nodes` (the array of deliverable nodes the "YouTube video"
project-type pack declares). `DeliverablesView.tsx`'s `Translations` component only renders
when a project's chosen `DeliverablesProfile` includes `deliverable.translations` — the
reshape touches nothing about this gating; it only changes what renders INSIDE that already-
gated node. A second project type that does not declare `deliverable.translations` in its
own profile continues to never see this surface at all, exactly as today.

## 7. Summary for the build agent

1. Replace `dl-tr-lang-row`'s JSX (`DeliverablesView.tsx:903-1004`) with: an `.dl-actions`-
   style bar holding the (unchanged) "Add a language" `<select>`, then a `<ul
   className="dl-tr-langs">` of `<li className="dl-tr-lang">` rows — one per
   `translations[]` entry, each row containing the `.dl-locator` name button (sets
   `selectedId`, carries `aria-current` when `item.id === selected?.id`), the Arabic-gated
   register/numerals selects (unchanged controls, per-row gate), and a Remove button
   (unchanged control, per-row `id`, gains an `aria-label`).
2. Add `.dl-tr-langs`/`.dl-tr-lang` to `deliverables.css`, transcribing `.dl-terms`/`.dl-term`'s
   rules (list reset + flex/grid + the `@container (max-width: 40rem)` collapse). Retire
   `.dl-tr-lang-row`, `.dl-tr-lang-row__select`, `.dl-tr-name` if nothing else uses them after
   the change (confirm with a repo-wide grep before deleting).
3. Delete the `translations.length > 1` / `=== 1` branching — the list handles both cases
   with one code path.
4. Add the `Precedent:` citation for the new list shape to the file's head comment.
5. Bring the owner's decision on §4 (duplicate handling) back before or alongside this change
   — it is independent of the reshape but was found during the same read and should not be
   lost.
6. Run the full gate per `CLAUDE.md` (`typecheck`, `@katib/core test`, `@katib/studio test`,
   `@katib/studio lint`, `@katib/studio build`, `studio:feature-register`, `git diff --check`)
   before committing, and commit the code and every touched record (this spec's cross-
   references, the corpus entry, any `FR-U###` row if one moves) together, per the "work ends
   with a commit" rule.
