# ADR 0108 — the `▸` → `>` path-separator sweep

- Status: accepted
- Date: 2026-08-23
- Closes `OPEN-QUESTIONS.md` §B7e (label-only pass; the accessible-form follow-up
  named there stays open, restated below). Grounding:
  `docs/studio/research/pointing-at-a-fact-that-lives-elsewhere.md` (checked
  2026-08-20) — three vendors, no dissent. Builds on the ADR 0050 §6b entry ("As
  shipped — F6 step 8") in that same corpus file, which first found the debt and
  deliberately deferred it as a studio-wide pass rather than patching one pointer.

## Context

The corpus is unambiguous: **Microsoft and Google independently specify the same
separator for a written UI path — the plain right-angle bracket `>`, with a space on
each side, unbolded** ("Include a space before and after each bracket, and don't make
the brackets bold" — Microsoft; the same shape, plus an accessible markup recipe —
Google). Apple's HIG uses the identical `>` in its own worked example. **`▸` and `»`
have zero published backing as a path separator** — no vendor offers either as an
alternative, and this studio's own use of `▸` in Preferences, Help, greyed reasons and
the command palette's computed paths was a house habit adopted with nothing behind it.

## Decision

**Every RENDERED writer-facing path string changes its separator from `▸` to `>`
(spaced, unbolded) — label-only, no ids, fields, or classes moved.** Code comments and
test `describe`/`it` labels that use `▸` as an internal shorthand for "this menu path"
are **left exactly as they are** — they are a developer convention, never seen by a
writer, and the brief that grounded this pass was explicit that touching them would be
scope creep with no reader to serve. One glyph, `MenuBar.tsx`'s submenu disclosure
arrow, was inspected and confirmed to be a **chevron, not a path separator** (it marks
"this row opens a flyout", the same job most OS menus draw with `▸`/`›`), so it is
untouched.

### Surfaces changed, with counts

| Surface | File(s) | Occurrences |
|---|---|---|
| Command palette's computed group path | `apps/studio/src/app/CommandPalette.tsx` (`groupPath`) | 1 (+ 1 in its own doc-comment, see below) |
| Preferences ▸ Shortcuts page rows | `apps/studio/src/app/commands.ts` (`buildShortcutRows`) | 1 (+ 1 in `PreferencesWindow.tsx`'s `ShortcutRow.path` doc-comment) |
| Preferences window prose | `apps/studio/src/pages/preferences/PreferencesWindow.tsx` | 5 |
| Greyed "why this is disabled" reason | `apps/studio/src/app/commands.ts` (`file.moveTo.none`) | 1 |
| Help content (`text`/`note`/`term` fields) | `apps/studio/src/pages/help/helpContent.ts` | 35 |
| Deliverables landmark name + "added under…" notices | `apps/studio/src/pages/editor/EditorPage.tsx` | 5 (1 `aria-label`, 4 notice strings: screen note, shot row, do-not-translate, pronunciation) |
| Runtime-target pointer sentence | `apps/studio/src/pages/editor/RuntimeTargetPointer.tsx` | 1 |
| Empty-documents-branch note | `apps/studio/src/pages/editor/projectTreeModel.ts` | 1 |
| "Line saved" notice | `apps/studio/src/features/session/StudioProvider.tsx` | 1 |
| Tutorial project's seeded script + material body (newly found; see below) | `packages/packs/src/tutorialProject.ts` | 10 |
| Hand-off "never included" reason (Versions), rendered in `PublishView.tsx` | `packages/packs/src/publishRecipes.ts` | 1 |

**Total: 62 rendered occurrences changed** (53 in `apps/studio/src`, 9 in
`packages/packs/src`), across 11 source files.

### Two doc-comments corrected as an exception, and why

`CommandPalette.tsx`'s `groupPath` doc-comment (`for display: ['File', 'Move to'] →
'File ▸ Move to'`) and `PreferencesWindow.tsx`'s `ShortcutRow.path` doc-comment (`'File',
'File ▸ Move to', …`) are not "an internal shorthand referencing a menu path" — they are
**literal worked examples of the exact string the function beside them now returns**.
Leaving them unchanged would make the documentation factually wrong the moment the code
changed. Both were updated to `'File > Move to'` as a narrow, deliberate exception to
"leave comments alone" — every other `▸` comment in the codebase (~240 of them, mostly
`// File ▸ Add document`-style shorthand) is untouched.

### A newly found surface: the tutorial project's own words

The corpus's named surfaces (palette, Preferences, Help, greyed reasons, `MenuBar`/
`LibraryPage`) did not include `packages/packs/src/tutorialProject.ts`, but a full-repo
audit for every rendered `▸` (not only the named list) found it: its `TUTORIAL_SECTIONS`
and `TUTORIAL_MATERIALS` `body` arrays are the literal, editable **script and material
text** the writer reads and types over inside the seeded tutorial project (`Help ▸ Open
the tutorial project`) — this is `Section.body`, the same plain string the writer's own
prose lives in, not documentation. Eight sentences inside it point at real menu paths
("Open View ▸ Shorts…", "File ▸ Hand off writes…") and are exactly the writer-facing
debt this unit exists to close. Changed, same as Help content.

The second newly found surface, `packages/packs/src/publishRecipes.ts`'s "Versions"
`neverIncluded` reason, is consumed only by `PublishView.tsx`
(`recipe.neverIncluded.map(...)`, the on-screen Hand-off tick-list) — confirmed by
checking that `packages/core/src/publish.ts` (the actual ZIP/index-html packet
serializer) never reads `neverIncluded` at all. **So this is app-UI, not packet content
— `PUBLISH_BUILDER_REVISION` is not touched.** No other rendered `▸` was found in any
packet serializer; every other change in this ADR is app-UI or the tutorial project's
own seeded document, never packet output.

### JSX text needed `&gt;`, not a bare `>`

Five of the six `PreferencesWindow.tsx` occurrences sit as literal JSX children (inside
`<p>`/`<dd>` text), where a bare `>` is an invalid token to this project's JSX parser
("Unexpected token. Did you mean `{'>'}` or `&gt;`?" — caught immediately by the
`studio:a11y` PostToolUse hook). Those five use the HTML entity `&gt;`, which renders as
the identical literal `>` character in `textContent` — functionally the same string,
required only because of where it sits in the source. Every other occurrence (plain `.ts`
string literals, template literals, and JSX **expression** children like
`aria-label={projectStageLabel(...)}`) uses a literal `>` — a JS string containing `>`
passed as an expression child is never re-parsed as JSX and carries no such restriction.

### Tests updated in the same commit

Six assertions independently computed or hard-coded the old separator and would have
failed against the new one:

- `apps/studio/src/app/CommandPalette.test.ts` — two `.join(' ▸ ')` calls that
  either compare against the live `group.path` or build a palette search string,
  updated to `.join(' > ')`.
- `apps/studio/src/app/MoveToProject.integration.test.tsx` — the exact `title`
  attribute asserted for the greyed "Move to" row.
- `apps/studio/src/app/wayBackAndMarking.integration.test.tsx` — the exact notice
  text asserted for a screen-note placement.
- `apps/studio/src/pages/editor/mainLandmarkAndBranchRows.test.tsx` — the exact
  accessible name asserted for a Deliverables child page's landmark.
- `apps/studio/src/pages/editor/TargetsAndOutline.test.tsx` — the substring asserted
  against `RUNTIME_TARGET_HOME`.

No other test needed a change: every remaining `▸` in a test file is a `describe`/`it`
label, a `why`-string in test fixture data, or a dead debug-format string never actually
reached by a passing assertion — internal test naming, not a comparison against rendered
UI text, so left alone by the same rule as code comments.

### Left deliberately unaddressed: the Arabic mirror

While auditing every `▸`, one Arabic string was found using a **different** glyph for
the identical job, mirrored for right-to-left reading:
`packages/packs/src/publishRecipeVocab.ts:176` reads "…(ملف ◀ نسخ هذا المشروع إلى
ملف)…" — `◀` (U+25C0) doing for Arabic what `▸` did for English. This is the same
category of unsourced-glyph debt, but the corpus this ADR transcribes from does not
address RTL/Arabic breadcrumb conventions at all, and inventing a fix here would repeat
the exact mistake this ADR exists to close. **Left untouched, on purpose**, and flagged
as its own follow-up research task (spawned this session) rather than guessed at.

### Deferred: the accessible form

Google's own accessible rendering — wrapping the separator in
`<span aria-label="and then">></span>` so a screen reader does not read "Menu > Go To >
Folders" as "Menu Go To Folders" (Microsoft's own stated risk) — is a **rendering
refactor** (turning a plain string into markup with a wrapped span at each separator),
not a label change, and is explicitly **not built in this pass**. `OPEN-QUESTIONS.md`
§B7e keeps this as the one open item.

## Consequences

- **No vocabulary/pattern/precedent row.** A separator-character change inside already
  shipped strings adds no new writer-facing noun, control, or surface —
  `vocabulary.test.ts`, `patterns.test.ts` and `precedents.test.ts` all pass unchanged.
- **No `standingProse.test.ts` re-lining needed.** Every edit was a same-line character
  substitution (`git diff --numstat` shows equal insertions/deletions per file, so line
  counts are unchanged in every touched file) — no line-number reference in that guard
  shifted.
- **No `FR-U###` row moved.** `node tools/check-studio-feature-register.mjs` reports the
  same 60 Bucket B + 40 Bucket D rows as before this pass.
- **`PUBLISH_BUILDER_REVISION` unchanged.** Confirmed above: the one packages/packs
  string that feeds the Hand-off surface is on-screen UI, not packet content.
- **Tests:** core 1100 → 1100 (unaffected — no `packages/core` test asserts a rendered
  `▸`). Studio 1556 → 1556 (six assertions edited in place, no test added or removed).
- **`OPEN-QUESTIONS.md` §B7e → CLOSED** for the label-only pass this ADR completes; the
  aria-label accessible form stays open there as the named remaining follow-up.

## Explicitly out of scope (named, not silently dropped)

- **The aria-label accessible rendering** (Google's `<span aria-label="and then">`) —
  named above, stays in `OPEN-QUESTIONS.md` §B7e as the one remaining piece.
- **The Arabic `◀` mirror** in `publishRecipeVocab.ts:176` — flagged as its own
  research task, not fixed here (no source read in this pass covers RTL convention).
- **Code comments and test `describe`/`it` labels** that use `▸` as an internal
  shorthand — deliberately untouched, per the brief's own scope boundary. Roughly 180
  such occurrences remain in the codebase, unchanged on purpose.
