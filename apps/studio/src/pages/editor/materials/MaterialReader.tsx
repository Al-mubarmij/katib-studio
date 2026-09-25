/**
 * Precedent: research/research-materials-and-reference-readers.md — the 2026-08-21
 * audit this file's own owner-report fixes transcribe from: icon-only Add/Close
 * (Material Design 3's icon-button guidance; the studio's own `ProjectTree.tsx` "+"
 * and `NavigatorDock.tsx`/`PropertiesPanel.tsx` hide chevron), one title in the pane
 * with rename by the studio's own `useInlineRename` (no surveyed tool shows an item's
 * name twice in a row — Obsidian/Notion pane-titling, the project bar's own
 * double-click), the derived-stamp legibility fix (Zotero's own citation status and
 * Final Cut's Used/Unused filter agree: computed, never hand-set), and cutting the
 * full page's now-duplicate "Read beside" toggle (Google Docs' and Notion's single
 * open/close control, plus ADR 0039 turned back on this feature — the masthead chip,
 * View ▸ Read beside and the tree row's context menu already carry the same fact).
 *
 * Precedent (ADR 0170): research/many-sources-on-one-research-item.md — the sources
 * LIST below the body transcribes GOV.UK's `add_another` (a stack of identical rows,
 * each with its own remove, one "Add another" button after the last) and Zotero's
 * Creator rows (per-row controls at the row's end, Move Up / Move Down rather than a
 * drag handle, Shift-Enter for the next row); its PLACEMENT below the text is HTML's
 * own rule that a quotation's attribution sits outside the `<blockquote>`, with MDN's
 * worked example and every major citation style putting it after; and the measure now
 * following View ▸ Editor width is WCAG 1.4.8's "mechanism" reading, corroborated by
 * Firefox Reader View and Notion's Full width, which is the same fix
 * research/research-materials-and-reference-readers.md §5 already named in 2026-08-21.
 *
 * Precedent (ADR 0228): research/copywriting-discovery-tools-of-the-trade.md F25 — the
 * mark and its picker transcribe Dovetail's own documented act, in the tool's words as
 * the corpus records them: a writer "highlights part of the text and select[s] from
 * existing or create[s] a new tag". The studio's word for that keyword is Keyword, not
 * Tag, because "Tags" already means a YouTube upload's tags in Packaging and one word
 * carries one thing here (ADR 0039). Two honest notes the same entry forces. Dovetail
 * also groups tags by AI and Enterpret weights them by frequency; both are refused here,
 * because the writer groups and the studio counts (ADR 0004).
 *
 * Precedent (ADR 0230): the same entry's F7, for the half of it that is still alive.
 * Airstory ships two things and the corpus checked both. The WRITING application, whose
 * Cards were dragged into a draft, was sunsetted in February 2019 — SourceForge's own
 * listing, checked 2026-09-06 — so the drag half describes a retired application and
 * there is no live form to transcribe. The Airstory RESEARCHER clipper is still active,
 * and it clips text "WITH its citation automatically attached": that is the form
 * transcribed here. So the act is a BUTTON ON THE PASSAGE, where the passage already is,
 * the same shape "Link selection" takes above — not a drag, and not a menu row (a menu
 * row would need this reader's selection in the command bridge, a channel that does not
 * exist; ADR 0230 records it as a stated limit). The studio's own second half of the
 * same idea is `capturePaste` (`features/session/StudioProvider.tsx`): text pasted into
 * the writing that matches a Material records the attribution by itself. One press does
 * both at once here — the words and their citation, on one undo step.
 *
 * (The Sourcing/Rights fact groups this file used to carry — DACS Acquisition and
 * Conditions Governing Access, First Draft News' named unknowns, Aprimo's licence and
 * expiry, all cited to research/sourcing-disclosure-and-material-facts.md — were
 * retired by ADR 0170 on the owner's report that the section is not needed. Nothing a
 * writer typed into them is lost: `migrateLegacyMaterial` carries each into the sources
 * list under the label it was typed beneath.)
 */
/**
 * THE RESEARCH READING SURFACE (ADR 0031, reworked by ADR 0040) — a Material's body at
 * the size a research document actually is, in two shapes over one field stack.
 *
 * The problem this answers, measured rather than assumed (QA finding 16, then the
 * 2026-08-18 production run's C-001): a Material's Notes field was a card field in a
 * 232px dock column, and a 522-word note rendered 3,024px tall and pushed the whole
 * project tree below the fold. N1 bounded that field; ADR 0031 built the other half —
 * the place where the length is supposed to live — and the run then measured that place
 * rendering its own 28,235-character body at 0px computed height. This file is both
 * fixes: the reading surface, and why it now actually shows what it holds.
 *
 * R1 found that every tool solving this does the same two things: the long document is
 * a real addressable document inside the project (Scrivener's Research folder, Ulysses'
 * sheet), and the editor can show it beside the draft (Scrivener's split editor,
 * Ulysses' Split View / Second Editor, Word's View Side by Side). ADR 0040 adds the
 * third thing every one of those tools also does — several references open together,
 * each collapsed to a title until asked for (Scrivener's Copyholder and merged Quick
 * Reference panels, VS Code's stacked views, DEVONthink's inspectors, Apple Notes'
 * collapsible sections) — which is the WAI-ARIA APG Accordion pattern the left dock has
 * used since N2, not a second invented shape.
 *
 * ADR 0040's SECOND addendum (the owner tried the first shape at the keyboard) removed
 * the two remaining differences between the pane and the full page:
 *
 *  1. **The pane is EDITABLE.** Read-only was ADR 0031's own caution, not an industry
 *     pattern — Scrivener's Copyholder, Word's View Side by Side and Obsidian's panes
 *     all present the reference surface as a real editor, and every Materials field
 *     already rides the provider's edit ledger wherever it is mounted (ADR 0024), so
 *     there was never a "whose caret owns ⌘Z" question to answer. So there is now
 *     exactly ONE editable field stack — Title · body · Sources, plus the passage-links
 *     block — mounted twice: `MaterialView`'s full page, and each expanded section of
 *     the pane's accordion. (A4, ADR 0077, cut Direct quotation and Rights — neither had
 *     a real consumer worth the promise of rigor they made. P5, ADR 0080, re-scoped
 *     Rights from scratch as a small named set and added Sourcing alongside it. ADR 0170
 *     retired both of those groups again on the owner's own report, turned the single
 *     Source line into a LIST, and moved it BELOW the body where a citation belongs.)
 *  2. **The dock's Materials section is gone.** A material is now LISTED only in the
 *     project tree (`ProjectTree.tsx`), EDITED in `MaterialView` or the pane, and READ
 *     beside the script in the pane. The pane's own header carries the usage filter
 *     (All · Used · Unused) that used to live on the dock, and an "Add material" action
 *     that used to be the dock's own button.
 *
 * So there are two mounts and one shared field stack now:
 *
 *  - **`MaterialView`** — the full view in the Centre, opened from the Material's own
 *    row in the project tree. Editable, because this is where a 10,000-word document is
 *    PASTED IN (R1: "paste-in is enough, import can follow").
 *  - **`ReadBesidePane`** — the Centre's ONE companion pane (ADR 0031/0013 still cap it
 *    at one pane), an accordion of every material in the project, each collapsed to a
 *    title-only row and expanded to the SAME editable field stack `MaterialView` uses.
 *    The manuscript stays the only ProseMirror canvas, so ADR 0003 is untouched.
 *  - **`MaterialFieldStack`** — the shared field stack both mounts render: Title, the
 *    body (`MaterialBody`), the sources list, and the passage-links list. An `idPrefix`
 *    keeps the two mounts' DOM ids apart — the full page and the
 *    pane can both hold the SAME material at once (one `hidden` behind the other while
 *    a project view is showing), and a bare `document.getElementById` could otherwise
 *    focus the wrong mount's field.
 *
 * THE SURFACE IS STILL A `<textarea>`, and that is a decision, not laziness. R1's own
 * smallest conventional design is that "the content model does not change, only how
 * much of it is shown at once"; what changes here is the shape and size, not the text
 * engine. Keeping the control means a selection is `selectionStart`/`selectionEnd` into
 * the very string the anchor is measured against, so ADR 0020's link-completion path is
 * LITERALLY the same code it already was — rendering prose nodes and mapping DOM ranges
 * back to UTF-16 offsets would have been a second, subtly different way to measure one
 * selection, which is the duplication ADR 0025 refused when it kept one anchor lifecycle
 * for two note kinds.
 *
 * ── WHY THE PANE RENDERED AT 0px, AND THE FIX (ADR 0040 §2) ────────────────────────
 *
 * The old pane was a column flexbox in which every section competed for the pane's own
 * height, and `.mr-body` was the only member allowed to shrink (`flex: 1;
 * min-block-size: 0` — every other child kept `min-block-size: auto`). The moment the
 * header, source line, quotation and links outgrew the pane, the flexbox took ALL of the
 * shortfall out of the one shrinkable child: the reading body — the document the pane
 * exists to show was structurally the first thing it sacrificed. The fix is not a taller
 * floor; it is refusing the competition. Nothing between the pane's own edge and the
 * text is `flex`-shrinkable or height-capped: the pane's per-material bodies grow to
 * their real content height (`useAutoGrow`) and the PANE ITSELF is the one scrolling
 * document (`.mr-pane { overflow-y: auto }`). `materials.css`'s stylesheet guard test
 * enforces that no reading-surface rule reintroduces the competition.
 *
 * A later owner-directed look at `MaterialView` found the SAME shape one level up: its
 * body sat in a fixed `block-size: 60vh; resize: vertical` box that scrolled INSIDE the
 * page that itself scrolls (`.mr-view { overflow: auto }`) — a second scroll container
 * competing with the first, precisely what the pane fix above refuses. `useAutoGrow` now
 * runs unconditionally for every mount, so the full page reads a research document at
 * its real length the same way the pane does.
 *
 * Nothing here imports, fetches, clips, matches or checks anything.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import {
  graphemeBoundaries,
  hasGraphemeBoundary,
  sourcesOf,
  type DocumentMaterialUsage,
  type MarkedPassage,
  type MaterialItem,
  type MaterialPassageLink,
  type MaterialSource,
} from '@katib/core'
import { Bidi, cn, autoDir } from '@katib/ui'
import { useAutoGrow } from '@/shared/autoGrow'
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CloseSmallIcon,
  PlusIcon,
} from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import { useInlineRename } from '@/shared/useInlineRename'
import { ChipRadioGroup } from '../ChipRadioGroup'
import { KeywordField } from '../KeywordField'
import { Resizer } from '../Resizer'
import './materials.css'

export interface MaterialReaderProps {
  material: MaterialItem
  /**
   * What this kind of project calls its main document in a sentence — "script" in a
   * video job, "message" in a campaign (`mainDocumentWordFor`, pack data). Every line
   * here that names the writing reads it, so a copywriter's sources stop saying the
   * video's word (the surface audit of 2026-09-25).
   */
  documentWord: string
  /** Patch the record — the one route the dock card already uses; one undo ledger. */
  onEdit: (id: string, patch: MaterialPatch) => void
  /** Every exact passage link this Material owns (ADR 0020). */
  passageLinks: readonly MaterialPassageLink[]
  /** The pending manuscript target, when `Link source passage` is waiting for a source. */
  passageTarget: { sectionId: string; start: number; end: number; quote: string } | null
  onCancelPassageTarget: () => void
  /** Complete the link from a selection in this Material. Returns the new link's id. */
  onLinkPassage: (materialId: string, start: number, end: number) => string | null
  onJumpPassage: (link: MaterialPassageLink) => void
  onUnlinkPassage: (linkId: string) => void
  /**
   * The passages of this Material the writer has marked with keywords (ADR 0228), and
   * every keyword already in the document, so the picker offers what exists before it
   * makes anything new.
   */
  markedPassages: readonly MarkedPassage[]
  keywordSuggestions: readonly string[]
  /** Put a keyword on the words selected in this Material's body. */
  onMarkPassage: (materialId: string, start: number, end: number, keyword: string) => void
  /** Take one keyword off a marked passage; the last one takes the mark with it. */
  onUnmarkPassage: (passageId: string, keyword: string) => void
  /**
   * Put these words of this Material into the writing, cited (ADR 0230). Where they go
   * is `EditorPage`'s to decide, because only it can see the writing.
   */
  onInsertPassage: (materialId: string, start: number, end: number) => void
  /**
   * Why there is nowhere to put them right now, or `null` when there is somewhere. The
   * one condition this surface cannot see for itself, so it arrives already said rather
   * than left to be guessed (ADR 0047).
   */
  insertUnavailableReason: string | null
  /** Open this Material beside the manuscript (or close the pane, from the pane). */
  onReadBeside: (materialId: string) => void
  /**
   * The sources this Material rests on — as many as it does (ADR 0170). Four acts, one
   * per thing the writer can do to the list, each landing its own undo step through the
   * provider's one door.
   */
  onAddSource: (materialId: string) => void
  onEditSource: (materialId: string, sourceId: string, text: string) => void
  onRemoveSource: (materialId: string, sourceId: string) => void
  /** Move one source row by `delta` places — −1 up, +1 down. */
  onMoveSource: (materialId: string, sourceId: string, delta: number) => void
}

export interface MaterialPatch {
  title?: string
  body?: string
}

/**
 * The name a Material shows under. Never an id — ADR 0013's "internal names never
 * render".
 *
 * It takes the TITLE and not the whole record, because ADR 0229's keyword board names
 * sources it has only read out of the store: its rows carry a title and no `MaterialItem`
 * to hand over. Every existing caller passes a whole Material and still satisfies this,
 * and the fallback word stays in one place rather than being written a second time.
 */
export const materialName = (material: Pick<MaterialItem, 'title'>): string =>
  material.title.trim() || 'Untitled material'

/* ---- the shared body: read it, and select in it to finish a link -------------- */

interface BodyProps {
  material: MaterialItem
  documentWord: MaterialReaderProps['documentWord']
  /** The mount's own DOM-id prefix, so the two mounts' bodies never share an id. */
  idPrefix?: string
  onEdit: MaterialReaderProps['onEdit']
  passageTarget: MaterialReaderProps['passageTarget']
  onCancelPassageTarget: () => void
  onLinkPassage: MaterialReaderProps['onLinkPassage']
  /** Focus the body when a link is started while this surface is showing. */
  focusToken: number
  /**
   * True only for `ReadBesidePane`'s mount, where several sections can be open at once
   * (ADR 0040 §1/§4): the full "Linking from the script" banner does not render here —
   * the pane hoists ONE instance of it to its own header, because with several sections
   * open at once a writer must first choose WHICH source. What shows instead, only
   * while a target is pending, is a compact "Link selection" button under the text.
   */
  compact?: boolean
  /**
   * Report the body's own live selection to the parent — `MaterialView` uses it to
   * enable "Reattach source" on a detached passage link (`PassageLinks`, below)
   * without a second selection mechanism: ADR 0020's decision to keep this surface a
   * `<textarea>` was exactly so a selection is always `selectionStart`/`selectionEnd`
   * into the one string every link measures against.
   */
  onSelectionChange?: (selection: { start: number; end: number } | null) => void
  /**
   * Called with the new link's id right after `onLinkPassage` succeeds, so a keyboard
   * writer who just finished a link lands ON it rather than losing focus to the banner
   * that just unmounted.
   */
  onLinked?: (linkId: string) => void
  /**
   * Words to put the selection back on — what the marked-passage list's "Go to the
   * words" does (ADR 0228). The token is what makes the SAME range reveal twice: the
   * offsets alone would be an unchanged value and the effect would not run again. The
   * same reason `focusToken` above is a number rather than a boolean.
   */
  reveal?: { start: number; end: number; token: number } | null
}

function MaterialBody({
  material,
  idPrefix,
  onEdit,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  focusToken,
  compact,
  onSelectionChange,
  onLinked,
  reveal,
  documentWord,
}: BodyProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null)

  /**
   * A valid source selection, by exactly the rule the dock card used: non-empty and
   * grapheme-aligned at both ends, so a link can never be pinned inside a combining
   * sequence or half an emoji.
   */
  const readSelection = (): { start: number; end: number } | null => {
    const field = bodyRef.current
    if (!field) return null
    const { selectionStart: start, selectionEnd: end } = field
    const boundaries = graphemeBoundaries(material.body)
    return end > start && hasGraphemeBoundary(boundaries, start) && hasGraphemeBoundary(boundaries, end)
      ? { start, end }
      : null
  }

  // THE DETERMINISTIC FOCUS ORDER (ADR 0019's own practice, applied to this route):
  // starting `Link source passage` while this surface is showing puts the caret in the
  // text, so the writer's next act is selecting the words — never hunting for where the
  // studio put them.
  useEffect(() => {
    if (focusToken > 0) bodyRef.current?.focus()
  }, [focusToken])

  // THE 0px ROOT FIX (ADR 0040 §2), extended to the full page: EVERY mount of this body
  // renders at its real content height, never a flex-shrunk fraction or a fixed box
  // scrolling inside a page that itself scrolls. `useAutoGrow` is the SAME shared
  // observer, not a second growth mechanism invented for this surface.
  useAutoGrow(bodyRef, [material.body])

  // Reveal a marked passage: the studio's ONE jump into a Material body is this
  // selection, the same `selectionStart`/`selectionEnd` pair every anchor here is
  // measured in, so nothing new has to be invented to point at words.
  useEffect(() => {
    if (!reveal) return
    const field = bodyRef.current
    if (!field) return
    field.focus()
    field.setSelectionRange(reveal.start, reveal.end)
    const next = { start: reveal.start, end: reveal.end }
    setSelection(next)
    onSelectionChange?.(next)
    field.scrollIntoView({ block: 'nearest' })
    // `onSelectionChange` is the parent's own stable setter; listing it would re-run
    // this on every parent render and steal the caret back mid-typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal])

  return (
    <div className="mr-body">
      {!compact && passageTarget && (
        <div className="mr-target" role="status">
          <p className="w-label mr-target__label">Linking from the {documentWord}</p>
          <p className="mr-target__quote">
            <Bidi className="w-prose">“{passageTarget.quote}”</Bidi>
          </p>
          <p className="w-note mr-target__how">
            Select the words in this source that those words rest on, then link them.
          </p>
          <div className="mr-target__actions">
            <button
              type="button"
              className="ed-control ed-control--accent"
              disabled={!selection}
              onClick={() => {
                if (!selection) return
                const linkId = onLinkPassage(material.id, selection.start, selection.end)
                if (linkId) onLinked?.(linkId)
              }}
            >
              Link selection
            </button>
            {/* Cancelling removes the banner this button sits in, so focus needs
                somewhere to land rather than falling out to the page (the same reason
                a completed link focuses ITS row, above) — back into the reading
                surface itself, since that is where the writer's attention already was. */}
            <button
              type="button"
              className="ed-control"
              onClick={() => {
                onCancelPassageTarget()
                bodyRef.current?.focus()
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <textarea
        ref={bodyRef}
        /* The mount's own id for this body — what "add a material, then put me in it"
           focuses in the pane (`EditorPage`'s `pendingMaterialFocus`), and prefixed the
           same way every other field here is so the two mounts cannot collide. */
        id={idPrefix ? `${idPrefix}-body` : undefined}
        className="w-prose mr-text"
        aria-label={`${materialName(material)} — the source’s text`}
        {...autoDir(material.body)}
        value={material.body}
        // Only an EMPTY body gets a placeholder — a walkthrough found the hint still
        // sitting on the attribute at 15,000 characters, which a browser never shows
        // over real text but assistive tech can still surface, contradicting the value
        // it is reading.
        placeholder={
          material.body ? undefined : 'Paste the research document here.'
        }
        onChange={(event) => {
          setSelection(null)
          onSelectionChange?.(null)
          onEdit(material.id, { body: event.target.value })
        }}
        onSelect={() => {
          const next = readSelection()
          setSelection(next)
          onSelectionChange?.(next)
        }}
      />
      {/* The pane's compact equivalent of the banner's own button (ADR 0040 §4) — the
          banner itself lives once, at the pane's own header. */}
      {compact && passageTarget && (
        <button
          type="button"
          className="ed-control ed-control--accent mr-body__link"
          disabled={!selection}
          onClick={() => {
            if (!selection) return
            onLinkPassage(material.id, selection.start, selection.end)
          }}
        >
          Link selection
        </button>
      )}
    </div>
  )
}

/* ---- putting a source's words into the writing (ADR 0230) --------------------- */

/**
 * ONE INSERT BUTTON, TWO PLACES (ADR 0230) — the selection bar beside `+ keyword`, and
 * every row of the marked-passage list below. Both do the same thing to the same kind of
 * range, so they are one control written once rather than two that drift.
 *
 * "The writing" is the studio's own generic word for the writer's text, and it is the
 * right one here: "the script" belongs to the video type, and a copywriter putting an
 * interview phrase into an email is not writing a script (ADR 0039).
 *
 * Greyed through the shared `Tooltip`, never a native `title`: a `title` shows nothing on
 * keyboard focus and nothing on touch, which is the whole finding ADR 0142 exists for and
 * the one the ADR 0228 merge had to correct on the control beside this one.
 */
function InsertPassageButton({
  words,
  reason,
  onInsert,
}: {
  /** The words this press would put into the writing — the button's own subject. */
  words: string
  /** Why it cannot run, or `null` when it can. */
  reason: string | null
  onInsert: () => void
}) {
  return (
    <Tooltip label={reason ?? undefined}>
      <button
        type="button"
        className="ed-control"
        disabled={reason !== null}
        // With no words in hand the visible label IS the whole name; naming the source
        // instead would promise an act on the whole document.
        aria-label={words ? `Insert “${words}” into the writing` : undefined}
        onClick={onInsert}
      >
        Insert into the writing
      </button>
    </Tooltip>
  )
}

/* ---- marking a passage with a keyword (ADR 0228) ------------------------------ */

/**
 * The mark, anchored to the selection the way this surface's other selection act is:
 * directly under the text, naming the words in hand, unavailable until there are any.
 * `MaterialBody` keeps this body a `<textarea>` on purpose (ADR 0020), so a selection
 * here is a plain offset pair and the control needs no measuring of its own.
 *
 * The field is the studio's one keyword picker (`KeywordField`), so the keywords already
 * in the document are offered before a new one is made, and a passage keyword and a
 * section keyword stay one word.
 */
function MarkSelection({
  material,
  idPrefix,
  selection,
  marked,
  suggestions,
  onMarkPassage,
  onUnmarkPassage,
  onInsertPassage,
  insertUnavailableReason,
}: {
  material: MaterialItem
  /** The mount's own DOM-id prefix — the pane and the full page can show ONE material at
   *  the same moment, and two `<datalist id>`s of the same name would be one id twice. */
  idPrefix: string
  selection: { start: number; end: number } | null
  marked: readonly MarkedPassage[]
  suggestions: readonly string[]
  onMarkPassage: MaterialReaderProps['onMarkPassage']
  onUnmarkPassage: MaterialReaderProps['onUnmarkPassage']
  onInsertPassage: MaterialReaderProps['onInsertPassage']
  insertUnavailableReason: MaterialReaderProps['insertUnavailableReason']
}) {
  // The mark already on these exact words, if there is one — so selecting them again
  // shows what they carry, with each keyword's own remove.
  const here = selection
    ? marked.find((passage) => passage.material.start === selection.start && passage.material.end === selection.end)
    : undefined
  const words = selection ? material.body.slice(selection.start, selection.end) : ''
  return (
    <div className="mr-mark-selection">
      <KeywordField
        keywords={here?.keywords ?? []}
        suggestions={suggestions}
        subject={words ? `“${words}”` : materialName(material)}
        listId={`ed-threads-${idPrefix}`}
        onAdd={(keyword) => {
          if (selection) onMarkPassage(material.id, selection.start, selection.end, keyword)
        }}
        onRemove={(keyword) => {
          if (here) onUnmarkPassage(here.id, keyword)
        }}
        disabled={!selection}
        disabledReason="Select words in this source first."
      />
      {/* Beside the keyword, because it is the other thing a writer does with words they
          have just picked out of a source (ADR 0230). Same selection, same sentence when
          there is none, so the two controls never disagree about what is in hand. */}
      <InsertPassageButton
        words={words}
        reason={selection ? insertUnavailableReason : 'Select words in this source first.'}
        onInsert={() => {
          if (selection) onInsertPassage(material.id, selection.start, selection.end)
        }}
      />
    </div>
  )
}

/**
 * What this Material carries, read by keyword (ADR 0228). The writer does the grouping
 * — the studio counts and lists, and infers nothing (ADR 0004): Dovetail's own AI
 * clustering is recorded in the corpus entry and refused here.
 */
function MarkedPassages({
  material,
  marked,
  links,
  onUnmarkPassage,
  onGoToPassage,
  onInsertPassage,
  insertUnavailableReason,
  documentWord,
}: {
  material: MaterialItem
  documentWord: MaterialReaderProps['documentWord']
  marked: readonly MarkedPassage[]
  links: readonly MaterialPassageLink[]
  onUnmarkPassage: MaterialReaderProps['onUnmarkPassage']
  onGoToPassage: (passage: MarkedPassage) => void
  onInsertPassage: MaterialReaderProps['onInsertPassage']
  insertUnavailableReason: MaterialReaderProps['insertUnavailableReason']
}) {
  if (marked.length === 0) return null
  const label = materialName(material)
  const byKeyword = new Map<string, MarkedPassage[]>()
  for (const passage of marked) {
    for (const keyword of passage.keywords) {
      const rows = byKeyword.get(keyword)
      if (rows) rows.push(passage)
      else byKeyword.set(keyword, [passage])
    }
  }
  const groups = [...byKeyword.entries()].sort(([a], [b]) => a.localeCompare(b))
  // A marked passage the writer has ALSO linked into the script says so — the same fact
  // the links list below already carries, read from the same record rather than stored
  // twice.
  const linked = new Set(
    marked
      .filter((passage) =>
        links.some(
          (link) => link.material.start === passage.material.start && link.material.end === passage.material.end,
        ),
      )
      .map((passage) => passage.id),
  )
  return (
    <section className="mr-marks">
      <h3 className="w-card-title mr-marks__title">
        {groups.length} {groups.length === 1 ? 'keyword' : 'keywords'} in this source
      </h3>
      {groups.map(([keyword, rows]) => (
        <div key={keyword} className="mr-marks__group">
          <h4 className="w-label mr-marks__keyword" {...autoDir(keyword)}>
            {keyword}
          </h4>
          <ul className="mr-marks__list" aria-label={`Passages marked ${keyword} in ${label}`}>
            {rows.map((passage, index) => (
              <li key={passage.id} className="mr-mark" data-marked-passage-id={passage.id}>
                <Bidi className="w-prose mr-mark__quote">“{passage.material.quote}”</Bidi>
                <p className="w-meta mr-mark__state">
                  {passage.material.state === 'attached' ? 'Attached' : 'Detached'}
                  {linked.has(passage.id) ? ` · Linked to the ${documentWord}` : ''}
                </p>
                <div className="mr-mark__actions">
                  <button
                    type="button"
                    className="ed-control"
                    disabled={passage.material.state !== 'attached'}
                    aria-label={`Go to “${passage.material.quote}” in ${label}, ${keyword} ${index + 1}`}
                    onClick={() => onGoToPassage(passage)}
                  >
                    Go to the words
                  </button>
                  {/* The act the marking was for (ADR 0230): these words, in the
                      writing, carrying their citation. A detached passage has no words
                      left to take, which is the same condition "Go to the words" greys
                      on — said here rather than left to be guessed. */}
                  <InsertPassageButton
                    words={passage.material.quote}
                    reason={
                      passage.material.state === 'attached'
                        ? insertUnavailableReason
                        : 'These words are not in the source any more.'
                    }
                    onInsert={() => onInsertPassage(material.id, passage.material.start, passage.material.end)}
                  />
                  <button
                    type="button"
                    className="ed-control"
                    aria-label={`Remove keyword ${keyword} from “${passage.material.quote}” in ${label}`}
                    onClick={() => onUnmarkPassage(passage.id, keyword)}
                  >
                    Remove keyword
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

/* ---- the passage links this Material already owns ---------------------------- */

function PassageLinks({
  material,
  links,
  onJumpPassage,
  onUnlinkPassage,
  selection,
  onRepinPassage,
  documentWord,
}: {
  material: MaterialItem
  documentWord: MaterialReaderProps['documentWord']
  links: readonly MaterialPassageLink[]
  onJumpPassage: (link: MaterialPassageLink) => void
  onUnlinkPassage: (linkId: string) => void
  /**
   * The body's own live selection, so a DETACHED source endpoint can be re-pinned to
   * new words without leaving this list (ADR 0020's own recovery route). Absent (the
   * pane's accordion has no reattach route of its own) simply hides the action.
   */
  selection?: { start: number; end: number } | null
  onRepinPassage?: (linkId: string, materialId: string, start: number, end: number) => void
}) {
  // The word at the head of a sentence: "Script attached", "Message detached".
  const Word = documentWord.charAt(0).toLocaleUpperCase() + documentWord.slice(1)
  if (links.length === 0) return null
  const label = materialName(material)
  return (
    <section className="mr-links">
      <h3 className="w-card-title mr-links__title">
        {links.length} {links.length === 1 ? 'linked passage' : 'linked passages'}
      </h3>
      <ul className="mr-links__list" aria-label={`Passage links for ${label}`}>
        {links.map((link, index) => (
          <li key={link.id} className="mr-link" data-passage-link-id={link.id}>
            <p className="mr-link__quote">
              <span className="w-label">In this source</span>
              <Bidi className="w-prose">“{link.material.quote}”</Bidi>
            </p>
            <p className="mr-link__quote">
              <span className="w-label">In the {documentWord}</span>
              <Bidi className="w-prose">“{link.manuscript.quote}”</Bidi>
            </p>
            {/* Both endpoints detach independently, and a detached one says so rather
                than pretending it still points somewhere (ADR 0020). */}
            <p className="w-meta mr-link__state">
              {link.material.state === 'attached' ? 'Source attached' : 'Source detached'} ·{' '}
              {link.manuscript.state === 'attached' ? `${Word} attached` : `${Word} detached`}
            </p>
            <div className="mr-link__actions">
              <button
                type="button"
                className="ed-control"
                aria-label={`Go to the ${documentWord} words linked from “${link.material.quote}”, link ${index + 1}`}
                onClick={() => onJumpPassage(link)}
              >
                Go to the {documentWord}
              </button>
              {onRepinPassage && link.material.state === 'detached' && (
                <button
                  type="button"
                  className="ed-control"
                  disabled={!selection}
                  aria-label={`Reattach source for “${link.manuscript.quote}” in ${label}, link ${index + 1}`}
                  onClick={() => selection && onRepinPassage(link.id, material.id, selection.start, selection.end)}
                >
                  Reattach source
                </button>
              )}
              <button
                type="button"
                className="ed-control"
                aria-label={`Unlink “${link.material.quote}” in ${label} from the ${documentWord}, link ${index + 1}`}
                onClick={() => onUnlinkPassage(link.id)}
              >
                Unlink
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---- the sources this material rests on (ADR 0170) ---------------------------
 * A material can rest on more than one place, so its sources are a LIST, and the list
 * sits BELOW the body rather than above it.
 *
 * Both halves are transcribed, not composed —
 * `research/many-sources-on-one-research-item.md`, checked 2026-09-03:
 *
 *  - **The form of "one more of these"** is the GOV.UK Design System family's own
 *    `add_another`: a stacked set of identical field groups, each carrying its own
 *    Remove control, with ONE "Add another" button after the last of them. Zotero's
 *    Creators rows — the most precisely documented repeatable-row control the pass
 *    found — are the same shape, and supply the REORDER half: Zotero moves a row with
 *    Move Up / Move Down commands, not a drag handle, and GOV.UK offers no reorder at
 *    all. So this list moves rows with two buttons and no drag, which is the honest
 *    reading of the precedent rather than the fancier one.
 *  - **Below the body** is a spec-level confirmation rather than a preference: HTML
 *    requires a quotation's attribution to sit OUTSIDE the `<blockquote>`, and MDN's own
 *    worked example puts it after; APA, MLA, Chicago, Harvard and IEEE all put a block
 *    quotation's citation after the quote. A Material holds someone else's long text —
 *    it is a reading surface wearing a form's clothes — so the citation follows the
 *    words it attributes. The Title stays on top: it NAMES the thing, and MDN's example
 *    keeps the work's name in the trailing line too, so both placements are precedented
 *    for a title and only the trailing one is precedented for a citation.
 *
 * What was here before was ADR 0080's Sourcing and Rights block — six named single
 * fields (how you got this · access limits · what you don't know · licence ·
 * restrictions · expires). ADR 0170 retires all six on the owner's own report that the
 * section is not needed. Nothing a writer typed into them is lost: `migrateLegacyMaterial`
 * (`@katib/core`) carries each non-empty one into this list as its own row, under the
 * label it was typed beneath, where the writer can read, edit and delete it.
 */

/**
 * One source row: the line itself, then move up · move down · remove.
 *
 * The three buttons wear `.ed-move` — the studio's OWN shipped quiet 24px icon button,
 * the one `Binder.tsx`'s section-reorder row already uses, down to the same
 * `ChevronUpIcon`/`ChevronDownIcon`, the same "Move X up/down" accessible names and the
 * same disabled-at-either-end rule. It is reused by composing the class, never copied
 * into a second rule, which is exactly what this file already does with
 * `ed-dock-collapse` on the pane's own Close button (ADR 0046: one pattern, one
 * implementation). A class carries the LOOK; each button's own `aria-label` carries what
 * it does, which is why Remove can wear the same metric without the row going ragged.
 */
function MaterialSourceRow({
  material,
  source,
  index,
  count,
  idPrefix,
  onAddSource,
  onEditSource,
  onMoveSource,
  onRemoveSource,
}: {
  material: MaterialItem
  source: MaterialSource
  index: number
  count: number
  idPrefix: string
  onAddSource: MaterialReaderProps['onAddSource']
  onEditSource: MaterialReaderProps['onEditSource']
  onMoveSource: MaterialReaderProps['onMoveSource']
  onRemoveSource: MaterialReaderProps['onRemoveSource']
}) {
  // The row's ordinal is its accessible name, not visible text: GOV.UK's own pattern
  // gives each repeated group a visible heading, which for a ONE-field row would double
  // the height of the very panel the owner reported as too airy. The ordinal is what a
  // screen reader needs to tell one row from the next and to make "Move up" mean
  // something, so it lives where that is its whole job.
  const position = `${index + 1} of ${count}`
  return (
    <li className="mr-source">
      <input
        id={`${idPrefix}-source-${source.id}`}
        className="w-meta mr-source__input"
        value={source.text}
        {...autoDir(source.text)}
        placeholder="Link or citation"
        aria-label={`Source ${position}`}
        onChange={(event) => onEditSource(material.id, source.id, event.target.value)}
        // Zotero's own documented shortcut on this exact control: Shift-Enter in a
        // creator field adds the next one. A writer entering six citations should not
        // have to leave the keyboard five times, and plain Enter is left alone because
        // it submits nothing here and a writer may well press it by habit.
        onKeyDown={(event) => {
          if (event.key === 'Enter' && event.shiftKey) {
            event.preventDefault()
            onAddSource(material.id)
          }
        }}
      />
      <div className="mr-source__actions">
        <button
          type="button"
          className="ed-move"
          aria-label={`Move source ${position} up`}
          disabled={index === 0}
          onClick={() => onMoveSource(material.id, source.id, -1)}
        >
          <ChevronUpIcon />
        </button>
        <button
          type="button"
          className="ed-move"
          aria-label={`Move source ${position} down`}
          disabled={index === count - 1}
          onClick={() => onMoveSource(material.id, source.id, 1)}
        >
          <ChevronDownIcon />
        </button>
        <button
          type="button"
          className="ed-move"
          aria-label={`Remove source ${position}`}
          onClick={() => onRemoveSource(material.id, source.id)}
        >
          <CloseSmallIcon />
        </button>
      </div>
    </li>
  )
}

function MaterialSources({
  material,
  idPrefix,
  onAddSource,
  onEditSource,
  onMoveSource,
  onRemoveSource,
}: {
  material: MaterialItem
  idPrefix: string
  onAddSource: MaterialReaderProps['onAddSource']
  onEditSource: MaterialReaderProps['onEditSource']
  onMoveSource: MaterialReaderProps['onMoveSource']
  onRemoveSource: MaterialReaderProps['onRemoveSource']
}) {
  const sources = sourcesOf(material)
  return (
    <section className="mr-sources">
      <h3 className="w-label mr-sources__title">Sources</h3>
      {sources.length > 0 && (
        <ul className="mr-sources__list">
          {sources.map((source, index) => (
            <MaterialSourceRow
              key={source.id}
              material={material}
              source={source}
              index={index}
              count={sources.length}
              idPrefix={idPrefix}
              onAddSource={onAddSource}
              onEditSource={onEditSource}
              onMoveSource={onMoveSource}
              onRemoveSource={onRemoveSource}
            />
          ))}
        </ul>
      )}
      {/* GOV.UK's own control, in its own place: ONE button after the last row, named
          for what it adds. It is the only text button in the group — the per-row acts
          are icon-only for the same Material Design 3 reason this file's Add and Close
          already are (frequent, compact, repeated). */}
      <button
        type="button"
        className="ed-control mr-sources__add"
        onClick={() => onAddSource(material.id)}
      >
        Add another source
      </button>
    </section>
  )
}

/* ---- the shared field stack: Title · Source · body --------------------------
 * ADR 0040's second addendum made the pane editable, so there is now exactly ONE
 * rendering of a Material's editable fields — this one — mounted twice: `MaterialView`
 * below, and each expanded `PaneSection` in the companion pane. `idPrefix` is what keeps
 * their DOM ids apart when both mounts hold the SAME material at once (the full page
 * open in the Centre while the pane sits `hidden` behind it): a global
 * `document.getElementById` lookup could otherwise land on the wrong mount's field.
 *
 * Returns a Fragment rather than a wrapping element on purpose: both mounts' parents
 * (`.mr-view` and `.mr-pane-section__body`) are already the flex columns that give this
 * stack's own children their gap and, on the full page, their centred 70ch measure — a
 * wrapper here would put a second box between them and break both.
 */
function MaterialFieldStack({
  material,
  idPrefix,
  titleClassName = 'w-page-title',
  showTitle = true,
  onEdit,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  passageLinks,
  onJumpPassage,
  onUnlinkPassage,
  focusToken,
  compact,
  selection,
  onSelectionChange,
  onLinked,
  onRepinPassage,
  markedPassages,
  keywordSuggestions,
  onMarkPassage,
  onUnmarkPassage,
  onInsertPassage,
  insertUnavailableReason,
  onAddSource,
  onEditSource,
  onMoveSource,
  onRemoveSource,
  documentWord,
}: {
  material: MaterialItem
  documentWord: MaterialReaderProps['documentWord']
  idPrefix: string
  titleClassName?: string
  /**
   * The 2026-08-21 audit's (c): expanding a pane section used to show the material's
   * name TWICE in immediate succession — once as the accordion toggle's own heading
   * text, once again as this Title input right below it. No surveyed tool repeats an
   * item's name like that (Obsidian/Notion pane-titling name it once). The full page
   * has no other place the name renders, so it keeps the field; the pane omits it and
   * the accordion header itself becomes the one place to read AND rename the title
   * (`PaneSection`'s own `useInlineRename`, below).
   */
  showTitle?: boolean
  onEdit: MaterialReaderProps['onEdit']
  passageTarget: MaterialReaderProps['passageTarget']
  onCancelPassageTarget: () => void
  onLinkPassage: MaterialReaderProps['onLinkPassage']
  passageLinks: readonly MaterialPassageLink[]
  onJumpPassage: MaterialReaderProps['onJumpPassage']
  onUnlinkPassage: MaterialReaderProps['onUnlinkPassage']
  focusToken: number
  compact?: boolean
  selection?: { start: number; end: number } | null
  onSelectionChange?: (selection: { start: number; end: number } | null) => void
  onLinked?: (linkId: string) => void
  onRepinPassage?: (linkId: string, materialId: string, start: number, end: number) => void
  markedPassages: MaterialReaderProps['markedPassages']
  keywordSuggestions: MaterialReaderProps['keywordSuggestions']
  onMarkPassage: MaterialReaderProps['onMarkPassage']
  onUnmarkPassage: MaterialReaderProps['onUnmarkPassage']
  onInsertPassage: MaterialReaderProps['onInsertPassage']
  insertUnavailableReason: MaterialReaderProps['insertUnavailableReason']
  onAddSource: MaterialReaderProps['onAddSource']
  onEditSource: MaterialReaderProps['onEditSource']
  onMoveSource: MaterialReaderProps['onMoveSource']
  onRemoveSource: MaterialReaderProps['onRemoveSource']
}) {
  const titleId = `${idPrefix}-title`
  // Kept here rather than in the body, because the marked-passage list below is what
  // asks for a reveal and the body is what performs it.
  const [reveal, setReveal] = useState<{ start: number; end: number; token: number } | null>(null)
  /**
   * The body's own live selection, held HERE as well as reported upward. `MaterialView`
   * needs it one level higher (a detached link's "Reattach source" sits beside the links
   * list), and the pane does not pass the pair at all — so the mark control reads this
   * copy and works the same in both mounts, rather than being dead in one of them.
   */
  const [stackSelection, setStackSelection] = useState<{ start: number; end: number } | null>(null)
  return (
    <>
      {showTitle && (
        <div className="mr-field">
          <label className="w-label mr-field__label" htmlFor={titleId}>
            Title
          </label>
          <input
            id={titleId}
            className={cn('mr-field__input', titleClassName)}
            value={material.title}
            {...autoDir(material.title)}
            placeholder="e.g. a report or interview"
            onChange={(event) => onEdit(material.id, { title: event.target.value })}
          />
        </div>
      )}

      <MaterialBody
        material={material}
        documentWord={documentWord}
        idPrefix={idPrefix}
        onEdit={onEdit}
        passageTarget={passageTarget}
        onCancelPassageTarget={onCancelPassageTarget}
        onLinkPassage={onLinkPassage}
        focusToken={focusToken}
        compact={compact}
        onSelectionChange={(next) => {
          setStackSelection(next)
          onSelectionChange?.(next)
        }}
        onLinked={onLinked}
        reveal={reveal}
      />

      <MarkSelection
        material={material}
        idPrefix={idPrefix}
        selection={stackSelection}
        marked={markedPassages}
        suggestions={keywordSuggestions}
        onMarkPassage={onMarkPassage}
        onUnmarkPassage={onUnmarkPassage}
        onInsertPassage={onInsertPassage}
        insertUnavailableReason={insertUnavailableReason}
      />

      <MaterialSources
        material={material}
        idPrefix={idPrefix}
        onAddSource={onAddSource}
        onEditSource={onEditSource}
        onMoveSource={onMoveSource}
        onRemoveSource={onRemoveSource}
      />

      <MarkedPassages
        material={material}
        documentWord={documentWord}
        marked={markedPassages}
        links={passageLinks}
        onUnmarkPassage={onUnmarkPassage}
        onInsertPassage={onInsertPassage}
        insertUnavailableReason={insertUnavailableReason}
        onGoToPassage={(passage) =>
          setReveal((previous) => ({
            start: passage.material.start,
            end: passage.material.end,
            token: (previous?.token ?? 0) + 1,
          }))
        }
      />

      <PassageLinks
        material={material}
        documentWord={documentWord}
        links={passageLinks}
        onJumpPassage={onJumpPassage}
        onUnlinkPassage={onUnlinkPassage}
        selection={selection}
        onRepinPassage={onRepinPassage}
      />
    </>
  )
}

/* ---- mount 1: the full view -------------------------------------------------- */

/**
 * One Material as a page: its record's fields around one reading column at the
 * manuscript's own measure. This is where a long document is pasted in.
 */
export function MaterialView({
  material,
  documentWord,
  onEdit,
  passageLinks,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  markedPassages,
  keywordSuggestions,
  onMarkPassage,
  onUnmarkPassage,
  onInsertPassage,
  insertUnavailableReason,
  focusToken,
  sectionLinks = [],
  onJumpSection,
  onUnlinkSection,
  sourceJumpLinkId = null,
  onSourceJumpHandled,
  onRepinPassage,
  onAddSource,
  onEditSource,
  onMoveSource,
  onRemoveSource,
}: MaterialReaderProps & {
  focusToken: number
  /**
   * Kept for the caller's own shape (`EditorPage`'s masthead chip, View ▸ Read beside
   * and the tree row's context menu still read/write these), but no longer rendered
   * here — the 2026-08-21 audit's (k): this page's own "Read beside the script" button
   * was a SECOND, look-alike control for the exact fact those three already carry
   * (Google Docs' and Notion's own toggles are each exactly ONE control, never two;
   * ADR 0039, "one word, one thing", turned back on this feature). Deliberately not
   * destructured below, so nothing here reads a value it no longer uses.
   */
  besideOpen: boolean
  /**
   * The coarse Material↔Section links this Material carries (ADR 0008) — a material is
   * inspected on its own page, not in a sidebar card. Optional, defaulting to none, so
   * a caller that only wants the reading/editing surface owes nothing new.
   */
  sectionLinks?: readonly { linkId: string; sectionId: string; title: string }[]
  onJumpSection?: (sectionId: string) => void
  onUnlinkSection?: (linkId: string) => void
  /** A passage link to focus and scroll to once this page is showing (the Inspector's
   *  and the Shelf's "go to the source" findings). */
  sourceJumpLinkId?: string | null
  onSourceJumpHandled?: () => void
  /**
   * Re-pin a DETACHED source endpoint to new words (ADR 0020's recovery route). This
   * page is the only surface left that edits a Material's own selection at all.
   */
  onRepinPassage?: (linkId: string, materialId: string, start: number, end: number) => void
}) {
  const viewRef = useRef<HTMLDivElement>(null)
  const [bodySelection, setBodySelection] = useState<{ start: number; end: number } | null>(null)
  /** A link just completed HERE (below) — focus its own row the same way a jump from
   *  elsewhere does, once it exists in `passageLinks`. */
  const [justLinkedId, setJustLinkedId] = useState<string | null>(null)

  /** Focus and reveal one passage-link row, scoped to THIS mount's own subtree (a
   *  `ref`, not a bare `document.querySelector`): the pane can hold a
   *  `[data-passage-link-id]` row for the very same link at the very same moment (it
   *  stays mounted, merely `hidden`, while a project view is showing — `EditorPage`'s
   *  `.ed-centre`), and a global selector could focus the wrong one. */
  const focusLinkRow = useCallback((linkId: string): boolean => {
    const row = viewRef.current?.querySelector<HTMLElement>(`[data-passage-link-id="${linkId}"]`)
    if (!row) return false
    row.querySelector<HTMLButtonElement>('button')?.focus()
    row.scrollIntoView({ block: 'nearest' })
    return true
  }, [])

  useEffect(() => {
    if (!sourceJumpLinkId) return
    if (focusLinkRow(sourceJumpLinkId)) onSourceJumpHandled?.()
  }, [sourceJumpLinkId, passageLinks, onSourceJumpHandled, focusLinkRow])

  useEffect(() => {
    if (!justLinkedId) return
    if (focusLinkRow(justLinkedId)) setJustLinkedId(null)
  }, [justLinkedId, passageLinks, focusLinkRow])

  return (
    <div className="mr-view" ref={viewRef}>
      <MaterialFieldStack
        material={material}
        documentWord={documentWord}
        idPrefix={`mv-${material.id}`}
        titleClassName="w-page-title"
        onEdit={onEdit}
        passageTarget={passageTarget}
        onCancelPassageTarget={onCancelPassageTarget}
        onLinkPassage={onLinkPassage}
        passageLinks={passageLinks}
        onJumpPassage={onJumpPassage}
        onUnlinkPassage={onUnlinkPassage}
        focusToken={focusToken}
        selection={bodySelection}
        onSelectionChange={setBodySelection}
        onLinked={setJustLinkedId}
        onRepinPassage={onRepinPassage}
        markedPassages={markedPassages}
        keywordSuggestions={keywordSuggestions}
        onMarkPassage={onMarkPassage}
        onUnmarkPassage={onUnmarkPassage}
        onInsertPassage={onInsertPassage}
        insertUnavailableReason={insertUnavailableReason}
        onAddSource={onAddSource}
        onEditSource={onEditSource}
        onMoveSource={onMoveSource}
        onRemoveSource={onRemoveSource}
      />

      {/* Which sections this source feeds — the coarse Material↔Section link (ADR 0008),
          as distinct from the exact passage links above. Same chip grammar the old dock
          card used: the name jumps, the × unlinks. */}
      {sectionLinks.length > 0 && (
        <section className="mr-section-links">
          <h3 className="w-card-title mr-section-links__title">
            Linked to {sectionLinks.length}{' '}
            {sectionLinks.length === 1 ? 'section' : 'sections'}
          </h3>
          <ul className="mr-section-links__list">
            {sectionLinks.map((link) => (
              <li key={link.linkId} className="mr-section-link">
                <button
                  type="button"
                  className="mr-section-link__open"
                  {...autoDir(link.title)}
                  onClick={() => onJumpSection?.(link.sectionId)}
                >
                  <Bidi>{link.title}</Bidi>
                </button>
                <button
                  type="button"
                  className="mr-section-link__remove"
                  aria-label={`Unlink ${materialName(material)} from ${link.title}`}
                  onClick={() => onUnlinkSection?.(link.linkId)}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/* ---- mount 2: one accordion section in the pane ------------------------------- */

/**
 * Reused verbatim from the Help glossary's own "Used and unused" entry
 * (`pages/help/helpContent.ts`, the Research page's facts list) — the 2026-08-21
 * audit's fix for (a): the mark was already correct (derived, never a toggle, the same
 * shape Zotero's citation status and Final Cut's Used/Unused filter both take), the
 * actual gap was that nothing on the mark itself SAID so. One sentence, two homes,
 * ADR 0039's rule working as intended rather than a second, drifting explanation.
 */
const USAGE_STAMP_TITLE =
  'The Materials panel filters to what you have drawn on and what you have not, with a count.'

/**
 * ONE material's row in the pane's accordion, mirroring `NavigatorDock`'s `DockSection`
 * markup and ARIA exactly (ADR 0040 §1) — the same APG Accordion pattern, its second
 * surface: a heading whose only content is the toggle button, then the region that
 * button controls, genuinely `hidden` while collapsed. The used/unused mark (ADR 0040
 * second addendum: it left the dock's own rows) sits beside the toggle, inside the same
 * heading, as a plain sibling — never inside the button, which stays named for the
 * material alone.
 *
 * THE NAME MOVED OUT OF THE TOGGLE BUTTON (the 2026-08-21 audit's (c) and (e)): the
 * pane omits the field stack's own Title row now (`showTitle={false}` below), so the
 * heading is the ONE place left to read AND rename a material in the pane. A rename
 * field cannot live inside a `<button>` — invalid content model, the same reason
 * `DockSection`'s own × sits BESIDE its toggle rather than inside it — so the name is a
 * sibling too, double-click-renameable through the studio's own `useInlineRename`
 * (`ProjectBar.tsx`'s exact call shape: a plain element with `onDoubleClick`, no
 * separate keyboard affordance invented beyond what that shipped call site already
 * carries), committing through the same `onEdit(id, { title })` route the field used.
 * The toggle button keeps `aria-expanded`/`aria-controls` and now carries the material's
 * name as its `aria-label` instead of visible text, so its accessible name is unchanged.
 */
function PaneSection({
  material,
  expanded,
  used,
  onToggle,
  onEdit,
  registerSection,
  children,
}: {
  material: MaterialItem
  expanded: boolean
  /** Has this source made it into the writing? Derived, never ticked (ADR 0026). */
  used: boolean
  onToggle: () => void
  onEdit: MaterialReaderProps['onEdit']
  /** Hands the section's own element up so the pane can scroll it into view (reveal). */
  registerSection: (el: HTMLElement | null) => void
  children: ReactNode
}) {
  const buttonId = `mr-pane-${material.id}-toggle`
  const regionId = `mr-pane-${material.id}-region`
  const nameId = `mr-pane-${material.id}-name`
  // The RAW title, not `materialName`'s fallback: starting a rename on an untitled
  // material must open an EMPTY field (matching the Title input it replaces), never
  // pre-fill the literal words "Untitled material" as if the writer had typed them —
  // committing an unchanged draft would otherwise write that placeholder text in for real.
  const rename = useInlineRename(material.title, (next) => onEdit(material.id, { title: next }))
  return (
    <section
      className={cn('mr-pane-section', !expanded && 'mr-pane-section--collapsed')}
      ref={registerSection}
    >
      <h3 className="mr-pane-section__heading">
        <button
          type="button"
          id={buttonId}
          className="mr-pane-section__toggle"
          aria-expanded={expanded}
          aria-controls={regionId}
          aria-label={materialName(material)}
          onClick={onToggle}
        >
          <ChevronRightIcon className="mr-pane-section__twisty" />
        </button>
        {rename.isEditing ? (
          <input
            ref={rename.inputRef}
            id={nameId}
            className="w-card-title mr-pane-section__name-input"
            {...autoDir(rename.draft)}
            value={rename.draft}
            aria-label="Title"
            placeholder="e.g. a report or interview"
            onChange={(event) => rename.setDraft(event.target.value)}
            onKeyDown={rename.onKeyDown}
            onBlur={rename.commit}
          />
        ) : (
          <span id={nameId} className="w-card-title mr-pane-section__name" onDoubleClick={rename.start}>
            <Bidi>{materialName(material)}</Bidi>
          </span>
        )}
        <span className="w-stamp mr-pane-section__usage" title={USAGE_STAMP_TITLE}>
          {used ? 'Used' : 'Unused'}
        </span>
      </h3>
      <div
        id={regionId}
        role="region"
        aria-labelledby={buttonId}
        className="mr-pane-section__body"
        hidden={!expanded}
      >
        {children}
      </div>
    </section>
  )
}

/**
 * Which sources the pane is showing. The names and the shape are Final Cut Pro's — its
 * browser Filter menu offers "All Clips" and "Unused" ("clips … not used in a project"),
 * and Premiere and Resolve carry the same idea as a usage column. Moved here from the
 * dock's own `MaterialsTab` (ADR 0040 second addendum: the dock's Materials section is
 * gone, and the pane — the survey surface — is where Final Cut keeps its own filter).
 */
type UsageFilter = 'all' | 'used' | 'unused'

const USAGE_FILTERS: { id: UsageFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'used', label: 'Used' },
  { id: 'unused', label: 'Unused' },
]

/* ---- mount 3: the pane beside the manuscript ---------------------------------- */

export interface ReadBesidePaneProps {
  /** What this kind of project calls its main document — see `MaterialReaderProps`. */
  documentWord: MaterialReaderProps['documentWord']
  /** The project's materials, in project order — one accordion section each (ADR 0040). */
  materials: readonly MaterialItem[]
  /** Which materials are expanded right now. Any number, independently. */
  expandedIds: ReadonlySet<string>
  /** Expand or collapse one material — the same act its tree row and menu row do. */
  onToggleExpanded: (materialId: string) => void
  onEdit: MaterialReaderProps['onEdit']
  /** One material's own passage links — mirrors how `EditorPage` resolves them today. */
  passageLinksFor: (materialId: string) => readonly MaterialPassageLink[]
  passageTarget: MaterialReaderProps['passageTarget']
  onCancelPassageTarget: () => void
  onLinkPassage: MaterialReaderProps['onLinkPassage']
  onJumpPassage: MaterialReaderProps['onJumpPassage']
  onUnlinkPassage: MaterialReaderProps['onUnlinkPassage']
  /** One material's own marked passages, resolved the way its links are (ADR 0228). */
  markedPassagesFor: (materialId: string) => readonly MarkedPassage[]
  keywordSuggestions: MaterialReaderProps['keywordSuggestions']
  onMarkPassage: MaterialReaderProps['onMarkPassage']
  onUnmarkPassage: MaterialReaderProps['onUnmarkPassage']
  onInsertPassage: MaterialReaderProps['onInsertPassage']
  insertUnavailableReason: MaterialReaderProps['insertUnavailableReason']
  onAddSource: MaterialReaderProps['onAddSource']
  onEditSource: MaterialReaderProps['onEditSource']
  onMoveSource: MaterialReaderProps['onMoveSource']
  onRemoveSource: MaterialReaderProps['onRemoveSource']
  onClose: () => void
  onOpenFull: (materialId: string) => void
  /**
   * Which sources have made it into the writing (ADR 0026) — read the same way the
   * dock's own list used to; the mark now lands on each accordion header row instead
   * (ADR 0040 second addendum: the dock's Materials section is gone).
   */
  usage: DocumentMaterialUsage
  /**
   * Create a material, expand it here and focus ITS OWN Title field in the pane — the
   * header action and the empty state's way in (ADR 0040 second addendum, replacing
   * "Open Materials" now that there is nowhere left for that to open).
   */
  onAddMaterial: () => void
  /** Bumped to steal the caret into the reading surface a link starts from. */
  focusToken: number
  /** Scroll this material's header into view once the pane reflects it, then it clears
   *  itself — the state-flag-plus-effect reveal N1 used for a freshly added section,
   *  applied here instead of a timer. */
  revealId: string | null
  onRevealed: () => void
  /** Drag to resize the pane — the same pointer-event pattern the dock resizers use. */
  onResizeStart: (e: ReactPointerEvent) => void
  /** The pane's own width, and its bounds — arrow keys and Home/End resize it too. */
  resizerValue: number
  resizerMin: number
  resizerMax: number
  onResizerChange: (next: number) => void
}

/**
 * The Centre's ONE companion pane (ADR 0031/0013 cap the Centre at one pane), an
 * accordion of every material the project holds (ADR 0040), fully editable since its
 * second addendum: the manuscript stays the only ProseMirror canvas, but every
 * Materials field rides the provider's own edit ledger wherever it is mounted (ADR
 * 0024), so there was never a real reason to hold this one read-only.
 */
export function ReadBesidePane({
  documentWord,
  materials,
  expandedIds,
  onToggleExpanded,
  onEdit,
  passageLinksFor,
  passageTarget,
  onCancelPassageTarget,
  onLinkPassage,
  onJumpPassage,
  onUnlinkPassage,
  markedPassagesFor,
  keywordSuggestions,
  onMarkPassage,
  onUnmarkPassage,
  onInsertPassage,
  insertUnavailableReason,
  onAddSource,
  onEditSource,
  onMoveSource,
  onRemoveSource,
  onClose,
  onOpenFull,
  usage,
  onAddMaterial,
  focusToken,
  revealId,
  onRevealed,
  onResizeStart,
  resizerValue,
  resizerMin,
  resizerMax,
  onResizerChange,
}: ReadBesidePaneProps) {
  const sectionEls = useRef(new Map<string, HTMLElement>())
  const [filter, setFilter] = useState<UsageFilter>('all')

  useEffect(() => {
    if (!revealId) return
    const el = sectionEls.current.get(revealId)
    if (!el) return
    el.scrollIntoView({ block: 'nearest' })
    onRevealed()
  }, [revealId, onRevealed])

  // With several materials open at once there is no single "the" reading surface for
  // `Link source passage` to steal the caret into, so it does so only when exactly one
  // is expanded — a deliberate, documented narrowing of the single-material focus-steal
  // ADR 0031 shipped. With more than one open, the writer clicks into whichever body
  // they mean and uses that body's own "Link selection" button.
  const soleExpandedId = expandedIds.size === 1 ? [...expandedIds][0]! : null

  const usedIds = new Set(usage.materials.filter((entry) => entry.used).map((entry) => entry.materialId))
  const shown = materials.filter((material) =>
    filter === 'all' ? true : usedIds.has(material.id) === (filter === 'used'),
  )

  return (
    <aside className="mr-pane" aria-label={`Materials beside the ${documentWord}`}>
      <Resizer
        edge="start"
        label="Resize materials pane"
        value={resizerValue}
        min={resizerMin}
        max={resizerMax}
        onChange={onResizerChange}
        onResizeStart={onResizeStart}
      />
      <header className="mr-pane__head">
        <h2 className="w-view-title mr-pane__title">Materials</h2>
        {/* The two totals and the filter, moved here from the dock's own list (ADR
            0040 second addendum) — this is the survey surface now, which is where
            Final Cut keeps its own used/unused filter. */}
        {materials.length > 0 && (
          <ChipRadioGroup
            legend="Show sources"
            name="materials-filter"
            options={USAGE_FILTERS}
            value={filter}
            onChange={setFilter}
          />
        )}
        {/* Icon-only "+" (the 2026-08-21 audit's (b)): Material Design 3's own guidance
            reserves a text button for a low-priority action and an icon button for a
            frequent, compact one — a list pane's own "add one more" is the latter, and
            the studio already ships this exact shape one file away
            (`ProjectTree.tsx`'s `.pt-add-btn`, `<PlusIcon />`, `aria-label="Add
            material"`). The word survives in `aria-label` and the tooltip, never on
            screen. */}
        <Tooltip label="Add material">
          <button type="button" className="mr-pane__add" aria-label="Add material" onClick={onAddMaterial}>
            <PlusIcon />
          </button>
        </Tooltip>
        {/* Icon-only chevron (the audit's (h)): no surveyed tool spends a labelled text
            button on closing this kind of panel — Google Docs and Notion each use ONE
            icon that opens and closes, Obsidian falls back to a bare collapse arrow.
            The studio's own two docks already ship the exact idiom this reuses
            (`NavigatorDock.tsx`'s and `PropertiesPanel.tsx`'s `.ed-dock-collapse` +
            chevron); this pane sits on the manuscript's trailing side the same way
            Properties does, so it takes Properties' own `ChevronRightIcon`. The
            accessible name is unchanged. */}
        <button
          type="button"
          className="ed-dock-collapse mr-pane__close"
          aria-label="Close the materials pane"
          onClick={onClose}
        >
          <ChevronRightIcon />
        </button>
      </header>

      {/* ONE VOICE for one state (ADR 0031, carried through ADR 0040): the pane states
          the pending target in the same words the dock's own banner used, hoisted here
          rather than repeated per section — with several sections open, the writer must
          first choose WHICH source, which is what the per-section "Link selection"
          button below is for. */}
      {passageTarget && (
        <div className="mr-target" role="status">
          <p className="w-label mr-target__label">Linking from the {documentWord}</p>
          <p className="mr-target__quote">
            <Bidi className="w-prose">“{passageTarget.quote}”</Bidi>
          </p>
          <p className="w-note mr-target__how">
            Select the words in the source that those words rest on, then link them.
          </p>
          <button type="button" className="ed-control" onClick={onCancelPassageTarget}>
            Cancel
          </button>
        </div>
      )}

      {materials.length === 0 ? (
        <div className="mr-pane__empty">
          <p className="w-empty">
            No materials yet — research you add appears here to read beside the script.
          </p>
          <Tooltip label="Add material">
            <button type="button" className="mr-pane__add" aria-label="Add material" onClick={onAddMaterial}>
              <PlusIcon />
            </button>
          </Tooltip>
        </div>
      ) : shown.length === 0 ? (
        <p className="w-empty mr-pane__filter-empty">
          {filter === 'used' ? 'No sources are used yet.' : 'Every source is used.'}
        </p>
      ) : (
        shown.map((material) => (
          <PaneSection
            key={material.id}
            material={material}
            expanded={expandedIds.has(material.id)}
            used={usedIds.has(material.id)}
            onToggle={() => onToggleExpanded(material.id)}
            onEdit={onEdit}
            registerSection={(el) => {
              if (el) sectionEls.current.set(material.id, el)
              else sectionEls.current.delete(material.id)
            }}
          >
            <MaterialFieldStack
              material={material}
              documentWord={documentWord}
              idPrefix={`mr-pane-${material.id}`}
              titleClassName="w-card-title"
              // ONE title in the pane (the audit's (c)): the accordion header above
              // already names and renames the material, so the field stack's own Title
              // row would repeat the identical string right below it.
              showTitle={false}
              onEdit={onEdit}
              passageTarget={passageTarget}
              onCancelPassageTarget={onCancelPassageTarget}
              onLinkPassage={onLinkPassage}
              passageLinks={passageLinksFor(material.id)}
              onJumpPassage={onJumpPassage}
              onUnlinkPassage={onUnlinkPassage}
              focusToken={material.id === soleExpandedId ? focusToken : 0}
              compact
              markedPassages={markedPassagesFor(material.id)}
              keywordSuggestions={keywordSuggestions}
              onMarkPassage={onMarkPassage}
              onUnmarkPassage={onUnmarkPassage}
              onInsertPassage={onInsertPassage}
              insertUnavailableReason={insertUnavailableReason}
              onAddSource={onAddSource}
              onEditSource={onEditSource}
              onMoveSource={onMoveSource}
              onRemoveSource={onRemoveSource}
            />
            <button
              type="button"
              className="ed-link mr-pane-section__open"
              onClick={() => onOpenFull(material.id)}
            >
              Open in full
            </button>
          </PaneSection>
        ))
      )}
    </aside>
  )
}
