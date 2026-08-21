# ADR 0071 — A translator's note, one per section, source-side (LEX-036)

- Status: accepted
- Date: 2026-08-22
- Phase: Phase 3 — Arabic & translation, wave 1 (Atlas **LEX-036**, eighth item)
- Supersedes / relates: extends ADR 0053 (translations aligned by section), reuses ADR 0021's
  packet-revision discipline for the hand-off packet, follows ADR 0004 (no invented UI, no
  AI, plain text only) and ADR 0008 (nothing on disk is rewritten under the writer). Sits
  beside ADR 0069 (LEX-035, the same whole-section grain) and ADR 0070 (LEX-038, the most
  recent addition to the same Translations grid).

## Context

The owner adopted the Atlas's Arabic/translation wave-1 set, in a stated build order ending
COMIC-010 → LANG-011 → LEX-035 → LEX-038 → **LEX-036** → LEX-035 → LEX-038 → LEX-037 (the
grounding spec's recorded order; LEX-036 is the eighth item actually built, after LEX-038).
A writer working the Translations grid sometimes needs to leave the translator a short
instruction about the SOURCE — how a name should be said, a joke that will not survive
translation, a brand to leave alone — that is not itself a translation and does not belong
inside the target text field.

The trade's own tooling answers "where does such a note live" consistently. XLIFF 2.0's
`<note>` element is a per-unit note attached to the unit (the source segment), with an
optional `appliesTo` that can scope it further but defaults to the unit itself. gettext PO's
`#.` "extracted comment" sits above the `msgid` (the source string), read by every
`msgstr` (every target language) built from that file. Crowdin's "context" field and
memoQ/Trados segment comments are the same idea under a product's own name. None of the four
checked sources offers a "note per language" mode — a note is authored once, against the
source, and read beside every target language
(`research/translator-notes-and-non-translatables.md`, checked 2026-08-22).

## Decision

Add a plain per-section note the writer leaves for the translator, document-owned, shown
in the Translations grid regardless of which language is selected, and carried into the
hand-off packet.

1. **Grain: WHOLE SECTION** (owner decision, 2026-08-21, unchanged by this pass) — one note
   per section, keyed by the stable `sectionId` every other cross-reference in the document
   already uses (comments, shot rows, screen notes, exact source links, LEX-035's own
   staleness fingerprint). No per-paragraph or per-phrase identity; an honest, stated limit
   rather than an attempt at finer alignment nothing in the feature needs.

2. **Document-owned, not per-Translation.** `StudioDocument` gains `translatorNotes?:
   Record<string, string>` (`packages/core/src/document.ts`), a sibling of `translations?`
   rather than a field inside one `Translation` — the direct consequence of the research
   above: a note that attaches to the source is read beside every language, so it cannot live
   inside any one language's own record without either duplicating it per language or leaving
   a second language silently without it. New core file `packages/core/src/translatorNotes.ts`
   holds the shape (`TranslatorNotes = Record<string, string>`), a tolerant reader
   (`translatorNotesOf`), a plain accessor (`translatorNoteFor`) and the one mutator
   (`setTranslatorNote`) — residue-free like `setTranslationSection`/`setChapterLabel`: a
   blank note deletes the section's key rather than storing `''`. There is no separate
   add/remove pair, unlike a translation's own language list: a document-owned map keyed by
   an id that already exists (the section) needs only set-or-clear, and set-with-blank
   already is clear. `document.ts` gains `withTranslatorNotes`, the same no-op-returns-the-
   same-reference contract `withTranslations` already has; `ktb.ts` reads the field through
   the tolerant reader on import, the same posture `translations`/`brief`/`target` already
   take (a damaged value reads as no notes, never a reason the document fails to open). Core
   never reads or interprets the text.

3. **The form reuses shipped controls only — no new control.** The Translations grid's
   section GROUP row (`.dl-tr-group`, already carrying the section title and LEX-035's stale
   flag) gains a third piece: closed, a plain "Add a note" button in Pronunciation's own "Add
   a term" shape (`.ed-control.dl-btn`); opened (by that click, or already, when the section
   already carries a note), the SAME `<textarea className="ed-input …">` the target-language
   field already uses, labelled "Note for the translator" — the unambiguous noun the
   vocabulary table's overloaded "note" (`ScreenNote`, the shot list's "Notes" column,
   `.dl-note`) requires (`apps/studio/src/app/vocabulary.test.ts` checked; "note" is not a
   row in that table today, and this feature does not add one — every existing use already
   coexists as a qualified phrase, and "Note for the translator" is one more). No
   comment-thread, no popover — a plain reveal-then-edit field, exactly Pronunciation's own
   shape.

4. **Shown for the section regardless of the selected language.** Because the note lives on
   the document rather than inside the selected `Translation`, switching the language
   `<select>` at the top of the grid never touches it — the same fact the data-model choice
   in (2) makes true by construction, proved by a DOM test that changes the selected language
   and asserts the note's own textarea value is unchanged.

5. **Travels to the hand-off, and bumps the packet revision.** `handoffSectionHtml`
   (`packages/core/src/deliverableExports.ts`) states a section's note, when it has one,
   right under its script text — `<p class="note"><strong>Note for the translator:</strong>
   …</p>`, reusing the `.note` paragraph style the untimed-captions note already uses, no new
   stylesheet rule. This changes the handed-off packet's bytes for any script that carries a
   note, so `PUBLISH_BUILDER_REVISION` (`packages/core/src/publish.ts`) moves
   `2026-08-21` → `2026-08-22` per ADR 0021's own rule that a revision must track behaviour
   whether or not every writer sees the difference.

## Consequences

- A writer can leave guidance about a section's source once, and it is read beside every
  language they translate that section into and inside the file they hand to a translator —
  nothing to retype per language, nothing to keep in step by hand.
- No AI, no scores, no colour verdicts (ADR 0004): a plain textarea, pull-only, exactly the
  posture every other per-section record on this page already takes.
- Content is EN + Arabic with real bidi: the textarea carries `dir="auto"`, the hand-off
  paragraph wraps the note in `<bdi dir="auto">`.
- **No `FR-U###` row moves** — this is new writer-facing structure (Atlas LEX-036 adopted),
  not a recovered capability.

## Verification

Gate green (`pnpm -r typecheck`, `@katib/core` + `@katib/studio` tests, lint, build, Feature
Register, `studio:a11y`, `git diff --check`). Core: `translatorNotesOf`/`setTranslatorNote`
proved residue-free in both directions, a tolerant read of a damaged/missing field, and
`editorHandoffHtml` proved to carry a section's note when it has one and to omit it (no
stray heading, no empty paragraph) for a section that does not. Studio: a DOM test proves
"Add a note" reveals the textarea, a section that already carries a note opens with the
field shown and no "Add a note" button, typing calls `onSetTranslatorNote` with the section
id and the typed text, and — the feature's own central claim — switching the selected
language leaves the note's value unchanged. `standingProse.test.ts`'s four `DeliverablesView.tsx`
row line numbers were re-pinned after the file's edits (the guard's own stated maintenance
step, not a new exception).
