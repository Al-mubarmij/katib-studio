/**
 * WHAT THE FORMATTING COMMANDS ARE CALLED, WHAT KEY RUNS THEM, AND WHY THEY GREY.
 *
 * Read by BOTH the command registry (`app/commands.ts`, for the Edit menu, the palette
 * and the right-click menu) and the persistent formatting toolbar in
 * `pages/editor/canvas` — kept here, below both, because FSD layering (ADR 0002)
 * forbids a `pages/` file importing from `app/`.
 *
 * One label, one key and one sentence per command, in one place either side can reach,
 * rather than copies drifting apart. F5's review found exactly that drift: the toolbar
 * had grown its own verbatim copy of the registry's five labels.
 *
 * This file was `formatCommandReasons.ts` while it held only the two sentences.
 */
import { type TermRenamePlace, type TextMarkKind } from '@katib/core'

/**
 * A control's availability, in the shape ADR 0047 made the registry use: a control
 * either says nothing about being greyed, or it says BOTH whether it is live and the
 * sentence a writer reads when it is not. Passing the pair as one value is what stops
 * a surface greying a button and leaving it silent.
 */
export interface ControlAvailability {
  enabled: boolean
  /** What would make this available — Apple HIG's shape, never what is wrong. */
  whyDisabled: string
}

/**
 * Why a project-view command — Brief, Packaging, Deliverables — is greyed once a
 * project is open (ADR 0137). The condition is the project TYPE's own declaration
 * (the same pack data the Navigator tree reads to decide whether the row exists at
 * all), so the sentence names the type, exactly as `HANDOFF_NO_RECIPE_WHY` below
 * does: nothing here is the writer's to fix, so it does not instruct them to fix it.
 * Read by the registry's `view.brief`/`view.packaging`/`view.deliverables` rows AND
 * by the status bar's view rail, which is not a menu and would otherwise write its
 * own wording.
 *
 * The sentence that used to live in this slot — `NEEDS_MANUSCRIPT_WHY`, "Go back to
 * the script first." — was retired by the same ADR: a view-switch has no "why
 * disabled", because pressing a lens now GOES to the script and applies the lens
 * (the go-there contract real view rails ship — Resolve's page bar, Premiere's
 * header tabs; `research/view-switchers-and-window-chrome.md`, third addendum).
 */
export const NO_BRIEF_WHY = 'This kind of project has no brief to fill in.'
export const NO_PACKAGING_WHY = 'This kind of project has no packaging to prepare.'
export const NO_DELIVERABLES_WHY = 'This kind of project has no deliverables to derive.'

/**
 * Why the three cull rows are greyed in a kind of project that has no live document
 * (ADR 0231) — the same shape and the same restraint as the three above: the condition
 * is the project TYPE's own declaration, nothing here is the writer's to fix, so the
 * sentence states the fact rather than instructing them.
 *
 * It lives here rather than in `commands.ts` because the three sentences above set the
 * precedent that a "this kind of project has no…" reason has one home, and a second
 * surface reading the same fact must not spell it a second way.
 */
export const NO_LIVE_DOCUMENT_WHY = 'This kind of project hands off every document in it.'

/** Why Side by side is greyed: the page has no other to stand beside, and Properties is where it is given
 *  one (ADR 0259 point 12). In a campaign there are always its alternatives. */
export const NO_OTHER_LANGUAGE_WHY = 'Choose this document’s other language in Properties first.'

/**
 * Why the Preview lens is greyed (ADR 0233). The condition is the FORMAT's own
 * declaration this time, not the project type's: a video frame through
 * `Format.aspectRatio`, or a card through `previewFrameFor` — either is a frame, and
 * the lens draws the piece inside whichever one the Format declares.
 *
 * The sentence it replaces said "no video frame to preview", which was the video type
 * standing in for the studio: it asked for a video frame when the question is whether
 * the Format declares any frame at all. It was also spelled twice, once in the registry
 * and once on the status bar's chip, which is the drift this file exists to stop.
 */
/** Why a reading of the writing is greyed on a page that is a Format's own, a count's (ADR 0261). */
export const NO_WRITING_PAGE_WHY = 'This format has no page of writing.'
export const NO_PREVIEW_FRAME_WHY = 'This format has no frame to preview.'

/**
 * THE EXPORT STEP'S ONE NAME, AND WHY IT CAN BE GREYED (F6, C-044).
 *
 * "Hand off" is the owner's settled word for this act (ADR 0027) and it now has two
 * standing surfaces — the File menu's row and the project bar's trailing control — so
 * the word itself lives here rather than being spelled out twice. The menu adds the
 * "…" every menu row that opens something adds; the bar control does not, because a
 * toolbar button is not a menu row.
 */
export const HANDOFF_LABEL = 'Hand off'

/**
 * What the bar control's tooltip says while it is live. The visible word is the whole
 * accessible NAME (WCAG 2.5.3 is satisfied by the button's own text), so the tooltip is
 * free to be the description: what pressing it will show.
 */
export const HANDOFF_TOOLTIP = 'Hand off — the finished work as one folder to hand over'

/**
 * Why `file.publish` is greyed, once a project is open.
 *
 * IT USED TO SAY "Write something first — a hand-off needs a script.", AND THAT WAS
 * NOT TRUE. The condition is `canPublish`, which is `publishRecipe !== undefined` — the
 * project's TYPE either declares a hand-off recipe (ADR 0027) or it does not. A writer
 * who took that sentence at its word could write a whole script and watch the row stay
 * grey, because writing was never what was missing. It is the exact family the corpus
 * flagged in `research/sub-surfaces-and-the-way-back.md`: an imperative greyed reason is
 * a promise that the named act exists and will work, and this one promised neither.
 *
 * The honest sentence names the project type, which is also what the Hand off view's own
 * honestly-empty card says when a type with no recipe opens it (`ProjectNodeView`).
 * Nothing here is the writer's to fix, so it does not instruct them to fix it.
 */
export const HANDOFF_NO_RECIPE_WHY = 'This kind of project has no hand-off folder to make.'

/** Why `edit.linkSourcePassage` (ADR 0020) is disabled, once a project is open. */
export const LINK_SOURCE_PASSAGE_WHY =
  // Named precisely, because the run found a writer selecting words outside the
  // source's own text and finding nothing armed (F4, C-073 — originally the Material's
  // "Direct quotation" field, cut since by A4/ADR 0077). A passage link is anchored in
  // the source's OWN text by construction — `MaterialRangeAnchor` carries offsets into
  // `material.body` and has no field saying which of a material's strings it means — so
  // selecting anywhere else cannot arm this, and saying which text to select is the fix.
  'Select the words in the source’s own text first — a link points there, not elsewhere on the source.'

/**
 * The condition BOTH anchored manuscript actions share, once a project is open — a
 * comment (ADR 0019) and a passage link (ADR 0020) each need a body range inside one
 * section, which is the very predicate `canAddComment` answers. One sentence, because
 * it is one condition; `edit.addComment`'s menu row and the formatting toolbar's two
 * anchored buttons all say it.
 */
export const SINGLE_SECTION_SELECTION_WHY = 'Select some words inside one section first.'

/**
 * Why Save this line is greyed: there are no words to keep yet. Once the notice that said
 * it after the press (ADR 0237 C-4); now Edit ▸ Save this line and Craft's own button both
 * say it before one.
 */
export const SAVE_LINE_WHY = 'Select the words you want to keep, then save the line.'

/**
 * `edit.addComment`'s key (ADR 0019). Here rather than inline in the registry because the
 * toolbar's Comment button prints it in its own tooltip, and an icon-only control whose
 * tooltip claims the wrong key is worse than one that claims none.
 */
export const ADD_COMMENT_SHORTCUT = 'Mod+Alt+M'

/**
 * Why the three ANCHORED kinds — a comment, an on-screen note, a passage link — cannot
 * take a selection that crosses a section break. Each is single-Section by its own model
 * (ADR 0019/0025), so the honest answer is about the selection, not about the command.
 * The persistent toolbar's anchored group (Link, Comment) reads this for its own
 * `whyDisabled`; on-screen text and quote cards carry their own sentence in `commands.ts`.
 */
export const CROSS_SECTION_ANCHOR_WHY =
  'These need words inside one section — this selection crosses a section break.'

/**
 * Why `edit.mark.*` is disabled.
 *
 * The sentence used to be "Select some words first." — the studio's own rule that a
 * caret is not a selection, which F5 removed as a deviation from every other editor: a
 * caret in the writing now arms all six marks and the next thing typed carries them.
 * So the only condition left is having a place in the writing at all, and the sentence
 * has to name THAT rather than a selection nobody needs any more.
 *
 * Nothing about a SECTION here either — a mark is not anchored, so a selection crossing
 * a break marks perfectly well (see `toggleMark`). The two anchored actions keep their
 * own, stricter sentence above.
 */
export const FORMAT_MARK_WHY = 'Put the cursor in the writing first.'

/**
 * Why `edit.mark.emphasis` is disabled when the base `FORMAT_MARK_WHY` condition is
 * already met (ADR 0091) — a SECOND, stricter gate the other six marks do not carry:
 * emphasis is a spoken-delivery aid, so it needs a Format with a spoken read
 * (`Format.editorSurface === 'teleprompter'`), the same seam already used to gate the
 * teleprompter script/chapters/shot list (`publish.ts`, 2026-08-23b). Worded exactly
 * like `edit.addHeldBeat`'s own "This format does not use Held Beats." (`commands.ts`)
 * — the studio's law is disabled and never hidden, so a writer on a Newsletter still
 * sees the row and is told why, rather than the row vanishing and teaching nothing.
 */
export const EMPHASIS_SURFACE_WHY = 'This format does not use Emphasis marks.'

/**
 * Why `edit.addBreathMark` is disabled when a section IS selected (ADR 0091 piece 2) —
 * the same second, stricter gate `EMPHASIS_SURFACE_WHY` carries: a breath mark is a
 * spoken-delivery aid, so it needs a Format with a spoken read
 * (`Format.editorSurface === 'teleprompter'`), worded and ordered the same way. The
 * generic "no section at all" sentence is `edit.addHeldBeat`'s own — this command
 * shares its shape (a caret-only gesture gated on `selectedSection`, not a selection).
 */
export const BREATH_MARK_SURFACE_WHY = 'This format does not use Breath marks.'

/**
 * Why `edit.addPronunciation` is disabled when a selection IS in place (ADR 0169) — the
 * third command to carry this same second, stricter gate, and for the same reason the two
 * above carry it: a pronunciation guide is how to SAY a name or a term, for whoever reads
 * the piece aloud (ADR 0073; the deliverable node's own blurb says exactly that). Nobody
 * reads a Newsletter, Thread or Article aloud. Worded and ordered like its two siblings,
 * with the generic "no selection" sentence first and this one second.
 */
export const PRONUNCIATION_SURFACE_WHY = 'This format does not use pronunciation guides.'

/** The seven marks' writer-facing names — the Edit menu's rows and the toolbar's labels. */
export const FORMAT_MARK_LABELS: Record<TextMarkKind, string> = {
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strikethrough: 'Strikethrough',
  // "Emphasis mark", never bare "Emphasis" — the word alone is already a Help-search
  // synonym for this whole page (`helpContent.ts`'s FORMATTING keywords), so the
  // qualified form is what tells the two apart in the one place a writer reads it
  // (`vocabulary.test.ts`'s `emphasis` row licenses exactly this qualified form).
  emphasis: 'Emphasis mark',
  highlight: 'Highlight',
  color: 'Text colour',
}

/**
 * ⌘B / ⌘I / ⌘U are the three keys every editor carries. Highlight and text colour each
 * need a swatch, so a bare chord would have to pick one for the writer — they stay keyless.
 * Strikethrough had no UNIVERSAL chord (Docs/Slack/GitHub/Discord ⌘⇧X, Notion ⌘⇧S, Word
 * none), so ADR 0035 shipped it keyless and left the choice to the owner; the owner chose
 * **⌘⇧X** (A2b, 2026-08-21 — the most common in the modern web-editor cohort, ADR 0062). It
 * clears BOTH shortcut guards: nothing else claims Mod+Shift+X (`shortcuts.test.ts`
 * one-key-one-command), and X is not a browser-reserved chord (the A2d forbidden-key guard).
 * Platform-neutral, e.g. 'Mod+B' — `shared/shortcutLabel.ts` turns it into ⌘B / Ctrl+B.
 *
 * Emphasis (ADR 0091) stays keyless too: the corpus names no chord for it anywhere, so
 * per the brief's own rule — a shortcut only where the spec assigns one — it gets none.
 */
export const FORMAT_MARK_SHORTCUTS: Partial<Record<TextMarkKind, string>> = {
  bold: 'Mod+B',
  italic: 'Mod+I',
  underline: 'Mod+U',
  strikethrough: 'Mod+Shift+X',
}

/**
 * The one step out of every formatting kind at once (ADR 0245 §3), worded and keyed as
 * `stepping-out-of-a-mark.md` element 2 has it from Docs (GD1): ⌘\ on a Mac, Ctrl+\
 * elsewhere. The record follows Docs over Word's Ctrl+Space because the toolbar already
 * follows Docs (ADR 0048). Nothing else claims Mod+\, and \ is not a browser-reserved key.
 */
export const CLEAR_TEXT_FORMATTING_LABEL = 'Clear text formatting'
export const CLEAR_TEXT_FORMATTING_SHORTCUT = 'Mod+\\'

/* ---- The Arabic operations (ADR 0174) ------------------------------------- */

/**
 * WHAT THE SIX ARABIC OPERATIONS ARE CALLED, AND WHAT THE WRITER IS TOLD AFTERWARDS.
 *
 * Here rather than in `commands.ts` for the same reason the format-mark labels are: the
 * registry names the rows, and the editor page writes the sentence that follows the act.
 * Two places, one wording.
 *
 * ── THE NAMES ────────────────────────────────────────────────────────────────────
 *
 * Plain English, no product's jargon. "Unshape" is Adawat's word for the third one and
 * it says nothing to a writer, so the row is named for what the writer gets back. The
 * two digit rows deliberately do NOT borrow the shipping products' names: Word,
 * LibreOffice and InDesign all call the WESTERN digits "Arabic" and the Arabic-Indic
 * ones "Hindi", which the standards pass records as a naming problem rather than a
 * convention worth following (`research/arabic-script-standards-and-typography.md`
 * quotes ALReq's own preferred names, and those are what these rows use).
 */
export const ARABIC_OPERATION_LABELS: Record<string, string> = {
  'remove-diacritics': 'Remove diacritics',
  'remove-tatweel': 'Remove tatweel',
  'unshape-letters': 'Restore ordinary letters',
  'arabic-punctuation': 'Use Arabic punctuation',
  'digits-arabic-indic': 'Arabic-Indic digits',
  'digits-western': 'Western digits',
}

/**
 * The sentence after the act, naming HOW MANY PLACES changed.
 *
 * "Places", not "words" or "characters", because that is the honest unit: one place is
 * one run the operation rewrote, and a word wearing two marks is one place. A count the
 * writer can check against the Findings panel is the whole point of saying it at all —
 * an operation that swept a whole script silently would be exactly the machine
 * normaliser this studio refuses to be.
 */
export const arabicOperationDone = (op: string, count: number): string => {
  const places = count === 1 ? 'one place' : `${count} places`
  switch (op) {
    case 'remove-diacritics':
      return `Removed the diacritics in ${places}.`
    case 'remove-tatweel':
      return `Removed the tatweel in ${places}.`
    case 'unshape-letters':
      return `Restored ordinary letters in ${places}.`
    case 'arabic-punctuation':
      return `Changed the punctuation in ${places}.`
    case 'digits-arabic-indic':
      return `Changed ${places === 'one place' ? 'one number' : `${count} numbers`} to Arabic-Indic digits.`
    case 'digits-western':
      return `Changed ${places === 'one place' ? 'one number' : `${count} numbers`} to Western digits.`
    default:
      return `Changed ${places}.`
  }
}

/** What a writer is told when the operation found nothing of its own to change. */
export const arabicOperationFoundNothing = (op: string): string => {
  switch (op) {
    case 'remove-diacritics':
      return 'No diacritics to remove.'
    case 'remove-tatweel':
      return 'No tatweel to remove.'
    case 'unshape-letters':
      return 'No shaped letters to restore.'
    case 'arabic-punctuation':
      return 'The punctuation is already the Arabic form.'
    case 'digits-arabic-indic':
      return 'No numbers to change.'
    case 'digits-western':
      return 'No numbers to change.'
    default:
      return 'Nothing to change.'
  }
}

/**
 * Why the six rows are greyed. The condition is the real one — has-Arabic-content, the
 * universal gate CLAUDE.md's feature-availability rule asks for — not a project type and
 * not a pack declaration: a bidi hygiene operation belongs to any script with Arabic in
 * it, and to no script without. The document's word is the kind of project's own
 * (`documentWordFor`, pack data): "script" in a video job, "message" in a campaign.
 */
export const noArabicTextWhy = (documentWord: string): string =>
  `There is no Arabic in this ${documentWord} yet.`

/**
 * Why the two paragraph-direction buttons are greyed (ADR 0175). Direction is a
 * PARAGRAPH property in every product that ships it, so the condition is having a body
 * paragraph in reach: the document title and a section heading are not paragraphs and
 * carry none. Worded like `FORMAT_MARK_WHY` above, which answers the same shape of
 * question on the same bar.
 */
export const PARAGRAPH_DIRECTION_WHY = 'Put the cursor in a paragraph first.'

/** Why the rows that say which Arabic a passage is in are greyed (ADR 0257 VD-18). */
export const ARABIC_PARAGRAPH_WHY = 'Put the cursor in an Arabic paragraph first.'

/**
 * What the writer is told when a finding's fix could not be applied (ADR 0176). Findings
 * are a snapshot: the writer keeps typing after Run, and by the time a button is pressed
 * the offsets it carried can name different words. `applyFindingFix` refuses rather than
 * rewriting the wrong ones, and this is the sentence for that — the alternative, a button
 * that silently does nothing, is the one thing a control must never do.
 */
export const FINDING_MOVED_ON =
  'Those words have changed since the checks ran. Run them again to see where things stand.'

/* ---- the project's own names and terms (ADR 0186) --------------------------- */

/**
 * WHAT THE ROW AND THE MENU ROW SAY, in one place because they are one act.
 *
 * The words are the same in both, so a writer who has used the menu recognises the
 * control on a finding row as the same thing. Every product that ships this route names
 * the destination in the control itself — Word's "Add to Dictionary", Google Docs'
 * "Add to personal dictionary", Arabic Word's «إضافة إلى القاموس», the same string
 * localised (research/writers-own-words-dictionaries-and-glossaries.md §1, §5.1). This
 * studio's destination is not a dictionary, so it says which list instead.
 */
export const ADD_TO_TERMS_LABEL = 'Add to Names and terms'

/** Said once the word is in the list, naming the word so a mis-press is visible. */
export function addedToTerms(word: string): string {
  return `Added “${word}” to Names and terms.`
}

/** Said when the word is already there — never silence, and never a second copy of it. */
export function alreadyInTerms(word: string): string {
  return `“${word}” is already in Names and terms.`
}

/** Why the menu row is greyed with a project open but nothing chosen to add. */
export const ADD_TO_TERMS_WHY = 'Select the word you want to add.'

/**
 * WHAT THE FIX CONTROL ON A FINDING ROW SAYS (ADR 0176).
 *
 * Two shapes, and which one a fix gets is derived from the fix itself rather than
 * hand-tagged per check, so a seventh class added later cannot be labelled inconsistently.
 *
 * A fix that only DELETES characters says **Remove**. Showing the result would be
 * useless or actively misleading there: for a tatweel the result is nothing at all, and
 * for a space before a closing mark it is the mark alone — a button reading "،" beside a
 * message about a SPACE reads as if pressing it would change nothing. No surveyed product
 * faces this case, because a spelling suggestion is always a word
 * (`research/fix-from-a-findings-list.md`), so the word here is the studio's own, from the
 * six Arabic operations' labels (ADR 0174: "Remove tatweel", "Remove diacritics").
 *
 * Every other fix shows the RESULT — the words the writer will have — which is what Word's
 * Editor pane, Google Docs, Grammarly and ProWritingAid all do, and none of them shows a
 * strikethrough-and-underline diff inside a list row. The accessible name adds the verb,
 * because "مدرسة" alone does not say what pressing it does; "Accept" is Google Docs' and
 * Grammarly's own word for this control.
 */
export function findingFixLabel(fix: { was: string; replacement: string }): {
  text: string
  accessibleName: string
} {
  return deletesOnly(fix.was, fix.replacement)
    ? { text: 'Remove', accessibleName: 'Remove' }
    : { text: fix.replacement, accessibleName: `Accept “${fix.replacement}”` }
}

/** Is `after` just `before` with characters taken out — nothing added, nothing changed? */
function deletesOnly(before: string, after: string): boolean {
  // 1190 to 109 is another number, though every figure of it was there.
  if (after.length >= before.length || before.replace(/\P{N}/gu, '') !== after.replace(/\P{N}/gu, '')) return false
  let at = 0
  for (const character of before) {
    if (at < after.length && after[at] === character) at += 1
  }
  return at === after.length
}

/* ---- what a job-wide change counts, and what it says afterwards ------------- */

/**
 * THE TWO COUNTS AND THE ONE SENTENCE A JOB-WIDE ACT REPORTS, in one place because two
 * surfaces now report them: Names and terms' rename (ADR 0225) and the Keywords board's
 * rename and merge (ADR 0229). They were written once in `TermsView.tsx` and moved here
 * when the board became the second caller, which is the rule the format-mark labels
 * above already follow.
 *
 * "Places", not "words" or "sections": one place is one thing the act changed, which is
 * what the writer can go and look at. It is the same unit the Arabic operations report
 * in, for the same reason.
 */

/** "one place" / "3 places". */
export const placesChanged = (count: number): string =>
  count === 1 ? 'one place' : `${count} places`

/** "one document" / "3 documents". */
export const documentsChanged = (count: number): string =>
  count === 1 ? 'one document' : `${count} documents`

/** "3 places in 2 documents" — how far one word reaches across the job. */
export const placesInDocuments = (places: number, documents: number): string =>
  `${placesChanged(places)} in ${documentsChanged(documents)}`

/**
 * What the writer is told once the act has run: how many documents changed, and — when
 * one of them was not the document they have open — that ⌘Z reaches only the open one.
 *
 * That second sentence is ADR 0225's own undo statement, and it is the honest half: the
 * open document goes through the edit door and is still dirty, every other document in
 * the job is saved through the repository and History is the way back to it. Said only
 * when it is true, so a change confined to the open document does not read a warning
 * about documents nothing touched.
 */
export function changedInTheJob(
  changed: readonly TermRenamePlace[],
  openDocumentId?: string,
): string {
  const sentence = `Changed in ${documentsChanged(changed.length)}.`
  return changed.some((place) => place.id !== openDocumentId)
    ? `${sentence} Every one but the document you have open is saved, so Undo takes back the open one only.`
    : sentence
}
