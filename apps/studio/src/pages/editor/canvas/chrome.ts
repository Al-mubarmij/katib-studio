/**
 * Everything the canvas DRAWS that is not the writing (ADR 0014, stage 2).
 *
 * Find highlights, the Focus lens's lit paragraph, the per-section tool row, the lane
 * dim — four small things that all answer the same question: "what does the studio want
 * shown over the page right now?". They live together because they share one mechanism
 * (decorations) and one problem (they change for reasons the editor knows nothing
 * about).
 *
 * HOW THE STUDIO TALKS TO THE EDITOR HERE. React state — the find bar's matches, the
 * Focus switch, how many takes a section has — changes far more often, and for quite
 * different reasons, than the document does. Rebuilding the editor for any of it would
 * throw the writer's cursor away. So the studio keeps ONE small box (`CanvasChrome`)
 * that it updates in place, and the editor reads that box whenever it redraws. When the
 * box changes, the studio nudges the editor to redraw — nothing more.
 *
 * The arithmetic behind the drawing lives in `find.ts` and `focus.ts`, both pure and
 * both tested. This file only assembles.
 */
import { type Node as PMNode } from 'prosemirror-model'
import { Plugin, Selection } from 'prosemirror-state'
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view'
import { onMac } from '@/shared/shortcutLabel'
import { placeCaretNear } from './caret'
import { bodyPointPosition, findHighlights, matchRanges, type CanvasMatch } from './find'
import { FOCUS_LIT_CLASS, FOCUS_ON_CLASS, litBlockAt } from './focus'
import { type SectionToolsSpec } from './headingLine'
import { attrString } from './schema'
import {
  buildSectionTools,
  buildBreathMarkMarker,
  buildDeliveryMarker,
  buildHeldBeatBadge,
  buildPromiseBadge,
  buildPronunciationMarker,
  breathMarkKey,
  deliveryMarkerKey,
  heldBeatBadgeKey,
  promiseBadgeKey,
  pronunciationMarkerKey,
  sectionToolsKey,
  type PhoneSectionLine,
  type SectionToolsHandlers,
  type SectionToolsInfo,
} from './sectionTools'

/** What the find bar is asking for. `null` means the bar is closed — draw nothing. */
export interface CanvasFind {
  matches: readonly CanvasMatch[]
  /** Index of the hit the writer is standing on, or -1. */
  current: number
}

/**
 * Which anchored kinds are currently DRAWN (View ▸ Marks).
 *
 * Show/hide only. Hiding a kind never touches the record under it or the command that
 * made it: a comment that is not drawn is still open, still counted in Coverage, still
 * in Findings and the Inspector — which is Google Docs' own stated behaviour for the
 * same switch ("won't remove them from the document") and what the durable-range model
 * already promises (ADR 0019/0020/0025). Find highlights are not here: they are already
 * governed by whether the find bar is open.
 */
export interface CanvasMarkVisibility {
  comments: boolean
  sourceLinks: boolean
  screenNotes: boolean
  /** Shot-list passages (ADR 0054) — the fourth anchored kind finally drawn (B9(1)). */
  shotPassages: boolean
  /** Do-not-translate passages (ADR 0072) — the fifth anchored kind. */
  doNotTranslate: boolean
}

/** Marks are shown by default — every tool surveyed that ships a toggle starts here. */
export const ALL_MARKS_SHOWN: CanvasMarkVisibility = {
  comments: true,
  sourceLinks: true,
  screenNotes: true,
  shotPassages: true,
  doNotTranslate: true,
}

/**
 * One anchored record a drawn mark points at (ADR 0054): the KIND names its one home
 * (a comment card, a Sources row, a screen-note card, a shot-list row) and the id names
 * the record in it. This is what a click on a marked range resolves to — the page above
 * decides where each kind opens; the canvas only says what was under the pointer.
 */
export type AnchoredRecordKind = 'comment' | 'sourceLink' | 'screenNote' | 'shotRow' | 'doNotTranslate'
export interface AnchoredRecordRef {
  kind: AnchoredRecordKind
  id: string
}

export interface CanvasChrome {
  find: CanvasFind | null
  /** Is the Focus lens on? (Caret-driven, paragraph granularity — see focus.ts.) */
  focus: boolean
  /** What each section is showing in its tool row, keyed by section id. */
  sections: ReadonlyMap<string, SectionToolsInfo>
  handlers: SectionToolsHandlers
  /** Which anchored kinds to draw. Absent means all of them (the default). */
  marks?: CanvasMarkVisibility
  comments?: readonly { id: string; sectionId: string; start: number; end: number; state: 'open' | 'resolved'; attached: boolean }[]
  passageLinks?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean }[]
  /**
   * On-screen text and quote-card anchors (ADR 0025) — the third member of the one
   * anchored family. It reached N1 drawing NOTHING: `CanvasChrome` was never given
   * them, so a writer could spend a range on a lower third and the page never said so
   * (`reference/canvas-markup-conventions-2026-08-17.md`, item 10).
   */
  screenNotes?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean }[]
  /**
   * Shot-list passages (ADR 0025 addendum, drawn by ADR 0054) — the fourth member of
   * the same anchored family, the one B9(1) recorded as deliberately deferred: "a shot
   * anchor has no in-canvas decoration yet". Same shape, same detached gate.
   *
   * `delivery` is the row's own delivery mark as WRITER-FACING WORDS ("To camera 2"),
   * resolved above the canvas (`FR-U264`, on the row per ADR 0058) — the canvas is told
   * the word, never how to find it. Present only when the row has one; it draws the
   * standing per-passage marker at this anchor's line.
   */
  shots?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean; delivery?: string }[]
  /**
   * Do-not-translate passages (ADR 0072) — the fifth member of the anchored family. Same
   * shape and same detached gate: a passage marked "keep as-is" draws its own dashed rung
   * over the words, and a click on it opens the Translations grid where the phrase is
   * listed to keep verbatim.
   */
  doNotTranslate?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean }[]
  /**
   * Inline pronunciation guides (ADR 0073) — NOT a member of the underline family: each is
   * a standing widget after its anchored word (the delivery-marker precedent), so it never
   * competes for a marks-ladder rung and View ▸ Marks does not govern it (it is furniture
   * beside the writing, not paint over it). Drawn only for an ATTACHED anchor with a
   * non-empty `respelling` — an empty pronouncer has nothing to show. `variant` rides the
   * tooltip. Populated above the canvas from the anchored pronunciation terms.
   */
  pronunciation?: readonly {
    id: string
    sectionId: string
    start: number
    end: number
    attached: boolean
    respelling: string
    variant?: string
  }[]
  /**
   * Breath/pause marks (ADR 0091, piece 2 of 3) — the second furniture family beside the
   * writing, drawn exactly like the two above: a POINT widget, never governed by View ▸
   * Marks (that switch hides paint OVER the words; this stands beside them). Unlike a
   * pronunciation guide's `RangeAnchor`, each mark is a plain body OFFSET (`position`) —
   * it never detaches, because there is no quote to lose; a rewrite either keeps it (if
   * the point sits in an untouched part of the body) or drops it (see `breathMarks.ts`).
   */
  breathMarks?: readonly { id: string; sectionId: string; position: number }[]
  /**
   * The story-promise marks' canvas trace (ADR 0133 addendum) — per section, how many
   * promises it SETS UP and how many it PAYS OFF. A SECTION-level fact, not a text
   * range (the grounding's own finding, §T4), so it draws in the `.pc-marker` family:
   * a small badge widget standing in the section's heading line — the word "Setup"
   * when `setups > 0`, "Payoff" when `payoffs > 0`, both when both, nothing when
   * neither. Populated above the canvas from the document's own promise list.
   */
  promises?: readonly { sectionId: string; setups: number; payoffs: number }[]
  /**
   * The Held Beat badges' canvas trace (register row 49) — per section, how many valid
   * Held Beats it holds. A SECTION-level fact, not a text range (`HeldBeat.sectionId`'s
   * own doc comment), so it draws in the `.pc-marker` family beside the promise badge:
   * a small badge widget standing in the section's heading line, count-bearing because a
   * section can hold several beats in an order. Populated above the canvas by folding
   * `validHeldBeats` per section.
   */
  heldBeats?: readonly { sectionId: string; count: number }[]
  /**
   * A plain click landed on a marked range: here is every anchored record whose mark
   * covers that spot, and where the pointer was (ADR 0054). The page routes each kind
   * to its one home — or raises its chooser when several records share the words. The
   * canvas never decides; a canvas mounted without the page simply has inert marks.
   */
  onOpenAnchoredRecords?: (records: readonly AnchoredRecordRef[], at: { x: number; y: number }) => void
  /**
   * The comment whose card the writer has picked in the margin (ADR 0237 C-4;
   * `reference/patterns/comments-in-a-document.md` row 10: picking the card lights the
   * words). Its fill draws stronger than the others'.
   */
  pickedCommentId?: string | null
  /**
   * The words a new comment is being written on, on a phone (the phone design's §6.11, mock
   * 22): the box stands on the keyboard and takes the focus, so the page's own selection no
   * longer shows; the words keep a picked comment's wash until the box closes.
   */
  composing?: { sectionId: string; start: number; end: number } | null
  /**
   * A plain click landed on commented words, or the writer moved the caret into them: pick
   * that comment, so its card lights beside them (the record's row 9). Only observed, never
   * claimed — the caret still lands where the click put it (ADR 0139); nothing opens, and no
   * focus moves.
   */
  onPickComment?: (id: string) => void
  /**
   * The writer moved the caret or the selection out of the picked comment's words: let go of
   * it (the record's Differences row for rows 9, 10, 35 and 38). The page may keep it, when
   * its Reply field holds typed words. No focus moves.
   */
  onReleaseComment?: () => void
  /**
   * The page on a phone (the phone design's §6.3): each heading shows its small line (the
   * role's word, the promise tags and the facts as words, and a ⋯ on the caret's section)
   * above the title, in place of the desk's tool row beside it and the badges inside it.
   */
  phone?: boolean
  /** The small line's code, the phone's own chunk's; until it arrives a phone heading draws
   *  its title alone. */
  phoneLine?: PhoneSectionLine
  /**
   * Reading View (the phone design's §6.16): the page is read, not written, so a tap on a mark
   * opens its place, as the desk's Cmd or Ctrl and a click does, and a tap on the words picks
   * nothing.
   */
  readingView?: boolean
}

/** The box itself: one object the studio mutates and the editor reads. */
export interface ChromeBox {
  current: CanvasChrome
}

/** A section the chrome has nothing to say about yet — the calm default. */
const UNKNOWN_SECTION: SectionToolsInfo = {
  label: 'Untitled section',
  reel: false,
  takes: 0,
  sources: [],
  offLane: false,
}

/**
 * A short summary of what the chrome is currently asking for. The studio compares this
 * between renders and only nudges the editor when it actually changed — so a redraw
 * happens when a match moves or a take is recorded, and not on every React render.
 */
export function chromeSignature(chrome: CanvasChrome): string {
  const find = chrome.find
    ? `${chrome.find.current}/${chrome.find.matches
        .map((m) => `${m.sectionId}.${m.field}.${m.start}.${m.end}`)
        .join(',')}`
    : ''
  const sections = [...chrome.sections]
    .map(
      ([id, s]) =>
        `${id}.${s.label}.${s.reel ? 1 : 0}.${s.takes}.${JSON.stringify(s.sources)}.${s.offLane ? 1 : 0}.${s.roleWord ?? ''}.${s.capLine ?? ''}`,
    )
    .join(',')
  const comments = (chrome.comments ?? []).map((comment) => `${comment.id}.${comment.sectionId}.${comment.start}.${comment.end}.${comment.state}.${comment.attached ? 1 : 0}`).join(',')
  const passageLinks = (chrome.passageLinks ?? []).map((link) => `${link.id}.${link.sectionId}.${link.start}.${link.end}.${link.attached ? 1 : 0}`).join(',')
  const screenNotes = (chrome.screenNotes ?? []).map((note) => `${note.id}.${note.sectionId}.${note.start}.${note.end}.${note.attached ? 1 : 0}`).join(',')
  // A shot's delivery rides in the fingerprint (ADR 0058): changing a row's mark must
  // redraw its per-passage marker, exactly as the per-section signature once did.
  const shots = (chrome.shots ?? []).map((shot) => `${shot.id}.${shot.sectionId}.${shot.start}.${shot.end}.${shot.attached ? 1 : 0}.${shot.delivery ?? ''}`).join(',')
  const doNotTranslate = (chrome.doNotTranslate ?? []).map((mark) => `${mark.id}.${mark.sectionId}.${mark.start}.${mark.end}.${mark.attached ? 1 : 0}`).join(',')
  // The pronunciation guide's respelling and variant ride the fingerprint (ADR 0073):
  // editing the respelling must redraw the inline widget, the way a shot's delivery does.
  const pronunciation = (chrome.pronunciation ?? []).map((g) => `${g.id}.${g.sectionId}.${g.start}.${g.end}.${g.attached ? 1 : 0}.${g.respelling}.${g.variant ?? ''}`).join(',')
  // The breath marks' own fingerprint (ADR 0091 piece 2): a set of ids and positions —
  // adding, removing or remapping one must redraw, the same posture pronunciation takes.
  const breathMarks = (chrome.breathMarks ?? []).map((mark) => `${mark.id}.${mark.sectionId}.${mark.position}`).join(',')
  // The promise counts ride the fingerprint (ADR 0133 addendum): marking a setup or a
  // payoff must draw its badge, and removing the last one must take it away.
  const promises = (chrome.promises ?? []).map((p) => `${p.sectionId}.${p.setups}.${p.payoffs}`).join(',')
  // The Held Beat counts ride the fingerprint too (register row 49): adding or removing
  // a beat must redraw its section's badge, count and all.
  const heldBeats = (chrome.heldBeats ?? []).map((h) => `${h.sectionId}.${h.count}`).join(',')
  // Turning a kind of mark off changes what is drawn, so it belongs in the fingerprint
  // — otherwise the editor would keep painting the marks the writer just hid.
  const marks = chrome.marks ?? ALL_MARKS_SHOWN
  const shown = `${marks.comments ? 1 : 0}${marks.sourceLinks ? 1 : 0}${marks.screenNotes ? 1 : 0}${marks.shotPassages ? 1 : 0}${marks.doNotTranslate ? 1 : 0}`
  // The picked comment rides the fingerprint (ADR 0237 C-4): picking a card must redraw
  // its words stronger, and picking another must take that back.
  const picked = chrome.pickedCommentId ?? ''
  const composing = chrome.composing ? `${chrome.composing.sectionId}.${chrome.composing.start}.${chrome.composing.end}` : ''
  return `${chrome.phone ? 'p' : ''}${chrome.phoneLine ? 'l' : ''}${chrome.readingView ? 'r' : ''}${chrome.focus ? 1 : 0}|${find}|${sections}|${comments}|${passageLinks}|${screenNotes}|${shots}|${doNotTranslate}|${pronunciation}|${breathMarks}|${promises}|${heldBeats}|${shown}|${picked}|${composing}`
}

/** Which section the caret is standing in, as a document position (or -1). */
export function caretSectionPos(doc: PMNode, headPos: number): number {
  const $head = doc.resolve(Math.max(0, Math.min(headPos, doc.content.size)))
  for (let depth = $head.depth; depth > 0; depth -= 1) {
    if ($head.node(depth).type.name === 'section') return $head.before(depth)
  }
  return -1
}

/**
 * The plugin that draws all of it.
 *
 * One plugin rather than four, because all four read the same box and every one of them
 * has to be recomputed on the same events (the caret moved, the writing changed, the
 * studio nudged us). Splitting them would mean four walks of the document per redraw
 * for no gain in clarity.
 */
/**
 * The section a DOM node belongs to, read off the element the schema already stamps
 * (`data-section-id`). Exported so the marker's own handler can be tested without a
 * browser.
 */
export function sectionIdOfElement(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  return target.closest('[data-section-id]')?.getAttribute('data-section-id') ?? null
}

/**
 * The four anchored rungs as decorations (ADR 0028's ladder; the fourth added by
 * ADR 0054). ONE builder rather than four inline loops, because two callers need the
 * same answer: the `decorations` prop draws them, and the click handler asks which
 * records sit under a press — and two hand-copies of "which anchors draw" is exactly
 * how one of them would come to lie about the other.
 *
 * Every kind obeys the same two gates: the writer is showing this kind (View ▸ Marks),
 * and this anchor still has a range to draw over. A detached anchor draws nothing here
 * — it has no place left on the page, which is what "detached" means — and is answered
 * in Findings instead.
 *
 * Each spec carries the record's ID, not a bare flag, so a decoration is a pointer
 * that can be FOLLOWED (`anchoredRecordsAt`), the way the role marker and the delivery
 * marker already are — the range marks were the only pointer-shaped things on the page
 * that went nowhere (`research/annotated-text-interaction.md`).
 */
/**
 * The mark's own hover hint — how a writer finds the modifier route now that a plain
 * click no longer opens the record (ADR 0139). Word's own convention: the standing cue
 * is the tint/underline itself, and the instruction rides a native tooltip ("Ctrl+Click
 * to follow link"); the corpus's evidenced pair of spellings, per platform
 * (`research/annotated-text-interaction.md`, 2026-08-27 G9).
 */
export const markOpenHint = (): string => (onMac() ? '⌘-click to open' : 'Ctrl+click to open')

export function anchoredMarkDecorations(doc: PMNode, chrome: CanvasChrome): Decoration[] {
  const decorations: Decoration[] = []
  const marks = chrome.marks ?? ALL_MARKS_SHOWN
  const title = markOpenHint()
  if (marks.comments) {
    for (const comment of chrome.comments ?? []) {
      // A resolved comment's card leaves the margin and its words lose their fill (the
      // comments record, row 15 and Steps 7: Docs and Word drop the highlight); it is found
      // in the Comments tab under Resolved. A detached one has no words to draw on.
      if (!comment.attached || comment.state !== 'open') continue
      const picked = comment.id === chrome.pickedCommentId
      for (const range of matchRanges(doc, { sectionId: comment.sectionId, field: 'body', start: comment.start, end: comment.end })) {
        decorations.push(
          Decoration.inline(
            range.from,
            range.to,
            // `data-comment-id` is how the margin finds the words a card stands beside
            // (`comments/CommentMargin.tsx`); `is-picked` is the stronger fill of the
            // picked one (row 10).
            { class: picked ? 'pc-comment is-picked' : 'pc-comment', title, 'data-comment-id': comment.id },
            { comment: comment.id },
          ),
        )
      }
    }
  }
  const composing = chrome.composing
  if (marks.comments && composing) {
    for (const range of matchRanges(doc, { sectionId: composing.sectionId, field: 'body', start: composing.start, end: composing.end })) {
      decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-comment is-picked' }))
    }
  }
  if (marks.sourceLinks) {
    for (const link of chrome.passageLinks ?? []) {
      if (!link.attached) continue
      for (const range of matchRanges(doc, { sectionId: link.sectionId, field: 'body', start: link.start, end: link.end })) {
        decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-source-passage', title }, { passageLink: link.id }))
      }
    }
  }
  if (marks.screenNotes) {
    for (const note of chrome.screenNotes ?? []) {
      if (!note.attached) continue
      for (const range of matchRanges(doc, { sectionId: note.sectionId, field: 'body', start: note.start, end: note.end })) {
        decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-screen-note', title }, { screenNote: note.id }))
      }
    }
  }
  if (marks.shotPassages) {
    for (const shot of chrome.shots ?? []) {
      if (!shot.attached) continue
      for (const range of matchRanges(doc, { sectionId: shot.sectionId, field: 'body', start: shot.start, end: shot.end })) {
        decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-shot-passage', title }, { shotRow: shot.id }))
      }
    }
  }
  if (marks.doNotTranslate) {
    for (const mark of chrome.doNotTranslate ?? []) {
      if (!mark.attached) continue
      for (const range of matchRanges(doc, { sectionId: mark.sectionId, field: 'body', start: mark.start, end: mark.end })) {
        decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-do-not-translate', title }, { doNotTranslate: mark.id }))
      }
    }
  }
  return decorations
}

/** The first and the last range of a comment's words as the page draws them, or null. */
function drawnWords(doc: PMNode, chrome: CanvasChrome, comment: { sectionId: string; start: number; end: number; state: string; attached: boolean }): { from: number; to: number } | null {
  if (!(chrome.marks ?? ALL_MARKS_SHOWN).comments || !comment.attached || comment.state !== 'open') return null
  const ranges = matchRanges(doc, { sectionId: comment.sectionId, field: 'body', start: comment.start, end: comment.end })
  const first = ranges[0]
  const last = ranges.at(-1)
  return first && last ? { from: first.from, to: last.to } : null
}

/**
 * The comment whose drawn words hold a caret at `pos` strictly inside them, or null: the one a
 * caret moved into picks (ADR 0237 C-4). Only the comments of the caret's own section are
 * asked, so a move costs one section's worth of lookups.
 */
export function commentAtCaret(doc: PMNode, chrome: CanvasChrome, pos: number): string | null {
  const at = caretSectionPos(doc, pos)
  const section = at >= 0 ? doc.nodeAt(at) : null
  const sectionId = section ? attrString(section, 'id') : ''
  if (!sectionId) return null
  for (const comment of chrome.comments ?? []) {
    if (comment.sectionId !== sectionId) continue
    const words = drawnWords(doc, chrome, comment)
    if (words && words.from < pos && pos < words.to) return comment.id
  }
  return null
}

/** Whether a comment's drawn words hold the whole of a selection, either edge included. */
export function commentHolds(doc: PMNode, chrome: CanvasChrome, id: string, from: number, to: number): boolean {
  const comment = (chrome.comments ?? []).find((candidate) => candidate.id === id)
  const words = comment ? drawnWords(doc, chrome, comment) : null
  return words !== null && words.from <= from && to <= words.to
}

/**
 * Every anchored record whose drawn mark covers this document position — what a click
 * on marked words means (ADR 0054). Pure, so the answer is testable without a browser
 * (the house pattern, per `scrollSpy.ts`): the handler below only finds the position
 * and hands the result up.
 *
 * De-duplicated by kind+id because one record can decorate several ranges (its anchor
 * split across paragraphs), and a press exactly on the seam would otherwise report the
 * same record twice.
 */
export function anchoredRecordsAt(set: DecorationSet, pos: number): AnchoredRecordRef[] {
  const records: AnchoredRecordRef[] = []
  const seen = new Set<string>()
  const add = (kind: AnchoredRecordKind, id: unknown): void => {
    if (typeof id !== 'string') return
    const key = `${kind}:${id}`
    if (seen.has(key)) return
    seen.add(key)
    records.push({ kind, id })
  }
  for (const decoration of set.find(pos, pos)) {
    const spec = decoration.spec as Record<string, unknown>
    add('comment', spec.comment)
    add('sourceLink', spec.passageLink)
    add('screenNote', spec.screenNote)
    add('shotRow', spec.shotRow)
    add('doNotTranslate', spec.doNotTranslate)
  }
  return records
}

/** The caret at a click the engine resolved (`handleClick`). */
function landCaret(view: EditorView, pos: number): void {
  view.dispatch(view.state.tr.setSelection(Selection.near(view.state.doc.resolve(pos))))
}

export function chromePlugin(box: ChromeBox): Plugin {
  // Each section's tool row as last drawn, by section id, so an unchanged row keeps its
  // identity from one redraw to the next (`headingLine.ts` rebuilds a row when its key
  // changes). Its buttons call the studio's handlers as they are when pressed.
  let toolRows = new Map<string, SectionToolsSpec>()
  const liveHandlers: SectionToolsHandlers = {
    onAddAfter: (id) => box.current.handlers.onAddAfter(id),
    onRemove: (id) => box.current.handlers.onRemove(id),
    onPick: (id) => box.current.handlers.onPick(id),
    onOpenSectionMenu: (id, button) => box.current.handlers.onOpenSectionMenu?.(id, button),
  }
  return new Plugin({
    /**
     * THE CARET AND THE PICKED COMMENT (ADR 0237 C-4). A caret the writer moves into a
     * comment's words picks it, as a click on them does; a caret or a selection moved out of
     * the picked comment's words lets go of it (the record's Differences row for rows 9, 10,
     * 35 and 38). Only a move the writer made in the writing counts: typing carries the caret
     * with the words (their anchors catch up after), and a move made while the page is not
     * focused (Find walking its matches, a jump to a comment) is not the writer turning away.
     * A caret already inside the words it stays in picks nothing again.
     */
    view: () => ({
      update: (view, previous) => {
        const { doc, selection } = view.state
        if (doc !== previous.doc || selection.eq(previous.selection) || !view.hasFocus()) return
        const chrome = box.current
        const picked = chrome.pickedCommentId ?? null
        const entered = selection.empty ? commentAtCaret(doc, chrome, selection.head) : null
        const was = previous.selection.empty ? commentAtCaret(doc, chrome, previous.selection.head) : null
        if (entered !== null && entered !== picked && entered !== was) {
          chrome.onPickComment?.(entered)
          return
        }
        if (picked !== null && !commentHolds(doc, chrome, picked, selection.from, selection.to)) chrome.onReleaseComment?.()
      },
    }),
    props: {
      /**
       * TWO THINGS A PRESS ON THE PAGE MEANS, both claimed here because the editor's own
       * DOM is where they happen (N1).
       *
       * The ROLE MARKER is a way in, not just a label (QA 8 / GAP 18c). It is drawn by
       * the schema's `toDOM` rather than by a widget, so there is no React handler to
       * hang on it — the press is caught here and handed to the studio, which puts the
       * writer in the Inspector's existing Role select. Prevented, for the same reason
       * every tool-row button prevents its own: reaching for a tool must not throw the
       * caret out of the sentence.
       *
       * A press that MISSED THE WRITING — the gap between two sections, the editor's own
       * padding — puts the caret in the nearest body (ADR 0003, QA 9). It has to be
       * claimed here rather than left to a handler further out: ProseMirror settles its
       * own mouse selection on mouse-UP, so anything an ancestor did on mouse-down would
       * be quietly overwritten a moment later by the engine's answer, which for the gap
       * between two sections is the heading below it. Returning true is how a prop says
       * "handled" and stops that.
       */
      handleDOMEvents: {
        mousedown: (view, event) => {
          const target = event.target
          if (!(target instanceof Element)) return false
          if (target.closest('.pc-marker')) {
            const id = sectionIdOfElement(target)
            if (!id) return false
            event.preventDefault()
            box.current.handlers.onEditRole?.(id)
            return true
          }
          // Only a plain press. A modifier or a second button means something else
          // (extend the selection, the platform menu) and is the engine's to answer.
          if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) {
            return false
          }
          if (target.closest('.pc-para, .pc-heading-text, .ed-section-tools')) return false
          if (!placeCaretNear(view, event.clientX, event.clientY)) return false
          event.preventDefault()
          return true
        },
      },

      /**
       * A Cmd/Ctrl+CLICK ON A MARKED RANGE OPENS ITS RECORD — and the caret still lands
       * (ADR 0139, reversing ADR 0054's plain-click half on the owner's 2026-08-27
       * ruling). Marked words are WRITING first: a plain click only places the caret,
       * exactly as on unmarked text, and the record opens behind the LINK convention —
       * Word's own "Use CTRL + Click to follow hyperlink" and VS Code's Ctrl/Cmd+Click
       * go-to-definition (`research/annotated-text-interaction.md`, 2026-08-27 G9).
       * `metaKey` is Cmd on a Mac, `ctrlKey` is Ctrl on Windows/Linux — the platform
       * split every source checked uses. Shift stays the engine's (extend the
       * selection — Apple's own Pages help fixes its meaning) and Alt stays refused,
       * both unchanged from ADR 0054's own modifier rule.
       *
       * `handleClick` rather than the mousedown funnel above, decided against the
       * engine's own contract: the mousedown funnel fires before ProseMirror settles
       * its mouse selection on mouse-UP, and it fires at the START of a drag too — so
       * a writer selecting words that begin inside a comment would have "opened" the
       * comment mid-gesture. `handleClick` is the engine's own "this was a click, not
       * a drag, and here is the resolved position", delivered after the caret has been
       * placed. A plain click is only observed: `false`, and the engine's caret stands.
       *
       * THE CHORD IS CLAIMED once it has opened a record (CX-1). Cmd on a Mac and Ctrl
       * elsewhere are also ProseMirror's own select-the-node modifier: a chorded click the
       * handlers leave unclaimed goes on to `selectClickedNode`, which selects the whole
       * paragraph around the words. The caret never lands, a letter typed next replaces
       * the paragraph, and the picked comment lets go, because its words no longer hold
       * the selection. So the chord on marked words lands the caret itself and returns
       * `true`; on unmarked words it stays the engine's.
       *
       * THE CARET FIRST, WHERE THE ENGINE RESOLVED THE CLICK, whenever the click then asks
       * for something (C-4 round 5). The engine leaves a plain click's caret to the browser
       * and reads it from the `selectionchange` that follows, which can arrive after this
       * mouse-up. What the click asks for redraws the page (a picked comment's words draw
       * stronger); a redraw before the engine has read the browser's caret writes the old
       * one back over it, and the caret stayed where it was. ProseMirror's own mouse-up
       * does the same where it cannot trust the browser (`updateSelection`).
       */
      handleClick: (view, pos, event) => {
        // Only the follow-the-link chord asks for the record: Cmd (Mac) or Ctrl
        // (Windows/Linux) held, nothing else. A plain click falls through to the caret
        // the engine already placed; Shift and Alt keep meaning something else.
        if (event.button !== 0 || event.shiftKey || event.altKey) return false
        // In Reading View a plain tap is the way in (the phone design's §6.16).
        const follows = event.metaKey || event.ctrlKey || box.current.readingView === true
        if (!follows) {
          // A plain click on commented words PICKS the comment (ADR 0237 C-4; the comments
          // record, row 9: "A click on them opens or lights the card"): its card lights in
          // the margin beside them. The caret lands where the click put it, nothing opens
          // and no focus moves, so ADR 0139's rule holds; the record's own home is one
          // glance away.
          const pick = box.current.onPickComment
          const span = event.target instanceof Element ? event.target.closest('[data-comment-id]') : null
          const id = span?.getAttribute('data-comment-id')
          if (!pick || !id || !view.dom.contains(span)) return false
          landCaret(view, pos)
          pick(id)
          return false
        }
        const open = box.current.onOpenAnchoredRecords
        if (!open) return false
        // The same builder the `decorations` prop draws from, so the click can never
        // see a mark the page is not showing (a hidden kind, a detached anchor).
        const records = anchoredRecordsAt(
          DecorationSet.create(view.state.doc, anchoredMarkDecorations(view.state.doc, box.current)),
          pos,
        )
        if (records.length === 0) return false
        landCaret(view, pos)
        open(records, { x: event.clientX, y: event.clientY })
        return true
      },

      /**
       * While Focus is on, the editor as a whole is marked — the stylesheet dims the
       * page and the lit block wins it back. Marking the CONTAINER (rather than dimming
       * every other block one by one) is what keeps this to a single decoration and one
       * class, and it is what makes "never all-dim" easy to guarantee: no lit block, no
       * class, nothing dimmed.
       */
      attributes: (state): Record<string, string> => {
        const chrome = box.current
        if (!chrome.focus) return {}
        return litBlockAt(state.doc, state.selection.head) ? { class: FOCUS_ON_CLASS } : {}
      },

      decorations: (state) => {
        const chrome = box.current
        const { doc } = state
        const decorations: Decoration[] = []
        const drawnRows = new Map<string, SectionToolsSpec>()

        // ---- find: every hit quietly, the current one brightly ----------------
        if (chrome.find) {
          decorations.push(...findHighlights(doc, chrome.find.matches, chrome.find.current))
        }
        // ---- the anchored marks, each rung only while it is SHOWN --------------
        // The gates (View ▸ Marks, and the detached-draws-nothing rule) live in the
        // shared builder, because the click handler below must see exactly what is
        // drawn — no more, no less.
        decorations.push(...anchoredMarkDecorations(doc, chrome))

        // ---- the delivery markers, one per marked passage that has one ----------
        // The marker is its OWN widget, standing, never revealed on hover: "To camera
        // 2" that you have to hover to read is not a cue (ADR 0036 §2). Since ADR 0058
        // it stands at its ROW's passage — the widget sits at the anchor's start, the
        // same resolution the dashed underline draws from (`matchRanges`), so a section
        // with three marked rows of two deliveries shows each at its own line. It is
        // furniture beside the writing, like the tool row — View ▸ Marks does not
        // govern it (that switch hides what is painted OVER the writer's words) — but a
        // DETACHED row draws none, the underline's own gate: no range, no line to
        // stand at.
        for (const shot of chrome.shots ?? []) {
          const delivery = shot.delivery ?? ''
          if (!delivery || !shot.attached) continue
          const range = matchRanges(doc, {
            sectionId: shot.sectionId,
            field: 'body',
            start: shot.start,
            end: shot.end,
          })[0]
          if (!range) continue
          decorations.push(
            Decoration.widget(
              range.from,
              () => buildDeliveryMarker(shot.id, delivery, chrome.handlers.onOpenDelivery),
              {
                key: deliveryMarkerKey(shot.id, delivery),
                side: -1,
                stopEvent: () => true,
                ignoreSelection: true,
              },
            ),
          )
        }

        // ---- the inline pronunciation guides (ADR 0073) -----------------------
        // The trade prints the pronouncer in parentheses right AFTER the word, at first
        // mention — an eyes-only annotation, never voiced. So the widget stands at the
        // anchor's END (`range.to`, `side: 1`), the same resolution the other marks draw
        // from (`matchRanges`). It is furniture like the delivery marker — View ▸ Marks
        // does not govern it — but a detached anchor or an empty respelling draws none:
        // there is nothing to show.
        for (const guide of chrome.pronunciation ?? []) {
          if (!guide.attached || !guide.respelling.trim()) continue
          const range = matchRanges(doc, {
            sectionId: guide.sectionId,
            field: 'body',
            start: guide.start,
            end: guide.end,
          })[0]
          if (!range) continue
          decorations.push(
            Decoration.widget(
              range.to,
              () =>
                buildPronunciationMarker(
                  guide.id,
                  guide.respelling,
                  guide.variant,
                  chrome.handlers.onOpenPronunciation,
                ),
              {
                key: pronunciationMarkerKey(guide.id, `${guide.respelling}|${guide.variant ?? ''}`),
                side: 1,
                stopEvent: () => true,
                ignoreSelection: true,
              },
            ),
          )
        }

        // ---- the breath marks (ADR 0091 piece 2) ------------------------------
        // A POINT, not a range: resolved via `bodyPointPosition` (the single-offset
        // sibling of `matchRanges`, which refuses a zero-width match on purpose). Drawn
        // right AFTER the offset (`side: 1`, the pronunciation guide's own convention) —
        // furniture, like the guide and the delivery marker: View ▸ Marks does not
        // govern it. A stale offset that no longer resolves (a section gone, an offset
        // past the end) simply draws nothing rather than throwing.
        for (const mark of chrome.breathMarks ?? []) {
          const at = bodyPointPosition(doc, mark.sectionId, mark.position)
          if (at === null) continue
          decorations.push(
            Decoration.widget(
              at,
              () => buildBreathMarkMarker(mark.id, chrome.handlers.onRemoveBreathMark),
              {
                key: breathMarkKey(mark.id),
                side: 1,
                stopEvent: () => true,
                ignoreSelection: true,
              },
            ),
          )
        }

        // ---- focus: the one paragraph that stays lit --------------------------
        if (chrome.focus) {
          const lit = litBlockAt(doc, state.selection.head)
          if (lit) {
            // The class is what the writer sees; the spec is what the code can ask
            // about afterwards (how "exactly one block is lit" is tested).
            decorations.push(
              Decoration.node(lit.from, lit.to, { class: FOCUS_LIT_CLASS }, { lens: 'focus' }),
            )
          }
        }

        // ---- per-section: the tool row, the lane dim, the caret's section -----
        const caretSection = caretSectionPos(doc, state.selection.head)
        const promiseBySection = new Map((chrome.promises ?? []).map((p) => [p.sectionId, p]))
        const heldBeatCountBySection = new Map((chrome.heldBeats ?? []).map((h) => [h.sectionId, h.count]))
        doc.forEach((node, offset) => {
          if (node.type.name !== 'section') return
          const id = attrString(node, 'id')
          if (!id) return
          const info = chrome.sections.get(id) ?? UNKNOWN_SECTION

          const classes: string[] = []
          if (info.offLane) classes.push('is-off-lane')
          // The caret lives in the editor, not in the section box, so `:focus-within`
          // never fires on a section — the editor has to say which one holds it. This
          // is what reveals the tool row while you are typing in a section, exactly as
          // the section tools reveal while the writer is typing.
          if (offset === caretSection) classes.push('is-caret')
          if (classes.length > 0) {
            decorations.push(
              Decoration.node(
                offset,
                offset + node.nodeSize,
                { class: classes.join(' ') },
                { section: id },
              ),
            )
          }

          // The tool row stands in the heading's own line, after the title, at the line's
          // end (ADR 0242 §1): the heading's node view draws it from this decoration
          // (`headingLine.ts`), so it follows the heading's direction and covers nothing.
          // The row keeps its identity while its key does, so the page redraws it only
          // when a take is recorded or a mark comes off, and it swallows its own presses.
          const heading = node.firstChild
          const promise = promiseBySection.get(id)
          const heldBeatCount = heldBeatCountBySection.get(id) ?? 0
          // On a phone the row is the heading's small line, drawn above the title by the
          // phone's own code (`pages/phone/sectionLine.ts`), and it carries the promise tags
          // and the Held Beats itself; until that code arrives the title stands alone.
          const line = chrome.phone ? chrome.phoneLine : undefined
          if (heading && heading.type.name === 'heading' && (line || !chrome.phone)) {
            const lineMarks = {
              setup: (promise?.setups ?? 0) > 0,
              payoff: (promise?.payoffs ?? 0) > 0,
              heldBeats: heldBeatCount,
            }
            const withMenu = chrome.handlers.onOpenSectionMenu !== undefined
            const key = line ? `${line.key(id, info, lineMarks)}:${withMenu ? 1 : 0}` : sectionToolsKey(id, info)
            let row = toolRows.get(id)
            if (!row || row.key !== key) {
              row = {
                key,
                build: line
                  ? () => line.build(id, info, lineMarks, withMenu ? liveHandlers : { ...liveHandlers, onOpenSectionMenu: undefined })
                  : () => buildSectionTools(id, info, liveHandlers),
              }
            }
            drawnRows.set(id, row)
            decorations.push(Decoration.node(offset + 1, offset + 1 + heading.nodeSize, {}, { sectionTools: row }))
          }
          // The badges below are the desk's; a phone's small line says the same words.
          if (chrome.phone) return

          // ---- the promise badges (ADR 0133 addendum) -------------------------
          // A widget at the HEADING'S CONTENT START (`offset + 2`, side −1): the
          // heading's contentDOM is `.pc-heading-text`, so the badge renders inside
          // it at the start of the line — right beside the `.pc-marker` the schema's
          // toDOM draws outside it, with no positioning CSS at all. Chosen over the
          // tool row's own spot (`offset + 1`, before the `<h2>`), which would have
          // needed absolute positioning into a corner the tool row already claims.
          // Same furniture posture as every widget above; the DOM placement is pinned
          // by canvas.dom.test.ts.
          if (promise) {
            for (const kind of ['setup', 'payoff'] as const) {
              const count = kind === 'setup' ? promise.setups : promise.payoffs
              if (count <= 0) continue
              decorations.push(
                Decoration.widget(
                  offset + 2,
                  () => buildPromiseBadge(id, kind, chrome.handlers.onOpenPromises),
                  {
                    key: promiseBadgeKey(id, kind),
                    side: -1,
                    stopEvent: () => true,
                    ignoreSelection: true,
                  },
                ),
              )
            }
          }

          // ---- the Held Beat badge (register row 49) --------------------------
          // Same heading spot as the promise badge (`offset + 2`), pushed AFTER it —
          // so a section carrying both reads them in one line, narrative order (what
          // happens, what is promised, what is held). Same furniture posture as every
          // widget above: never in the writing, never on the Tab path.
          if (heldBeatCount > 0) {
            decorations.push(
              Decoration.widget(
                offset + 2,
                () => buildHeldBeatBadge(id, heldBeatCount, chrome.handlers.onOpenHeldBeats),
                {
                  key: heldBeatBadgeKey(id, heldBeatCount),
                  side: -1,
                  stopEvent: () => true,
                  ignoreSelection: true,
                },
              ),
            )
          }
        })
        toolRows = drawnRows

        if (decorations.length === 0) return null
        return DecorationSet.create(doc, decorations)
      },
    },
  })
}
