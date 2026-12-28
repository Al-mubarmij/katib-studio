/**
 * The living editor: one ProseMirror view over the whole manuscript (ADR 0014).
 *
 * This is the only file that knows an editor engine exists. Everything above it still
 * talks to the studio the way it always did — `editSection`, `renameActive`, save, the
 * crash backup — which is the whole point: the canvas changed, the studio did not.
 *
 * TWO DIRECTIONS, AND THE GUARD BETWEEN THEM
 *
 *  · OUT (the writer typed). Every change the editor makes is read straight back into
 *    plain `{id, title, body}` sections and handed to the provider on each change. So
 *    dirty/save/crash-backup/version history
 *    all keep working with no provider changes at all.
 *
 *  · IN (something else changed the document — a take swap, a restored version, a section
 *    added, removed or moved in the binder). Since stage 3 the page is PATCHED, section by
 *    section, instead of being rebuilt: only what actually changed is replaced, and the
 *    caret stays exactly where it was whenever its own section came through untouched —
 *    including when that section merely moved. A wholesale re-parse is still the fallback
 *    for changes not worth patching. All of that lives in `patch.ts`.
 *
 *  · THE GUARD. Pushing OUT makes the provider hand the document straight back, which
 *    would trigger IN, which would rebuild the page under the writer's cursor on every
 *    keystroke. So the canvas remembers what it wrote out and has not yet seen come back;
 *    when the document comes back matching one of those it is our own echo and nothing
 *    happens. Anything else is a real outside change and is rebuilt. Every write is
 *    remembered, not only the last (D-B12): the page can take a second change before React
 *    has shown it the first, and the first one coming back then is an echo that is late,
 *    never an outside change. Taken for one, it put the page back a change and the caret at
 *    the start of the paragraph. `prosemirror-collab` keeps its unconfirmed steps the same
 *    way, and drops them from the head as they come back.
 *
 *  · THE THIRD THING, added in stage 2: what the studio wants DRAWN over the page (find
 *    highlights, the Focus lens, each section's tool row) changes far more often than
 *    the writing does, and for quite different reasons. Rebuilding the page for any of
 *    it would throw the cursor away, so it travels in a small box the editor reads on
 *    redraw, and the studio just nudges the editor when the box changes. See chrome.ts.
 *
 * WHAT IS DELIBERATELY NOT HERE (ADR 0014):
 *  - no structural edits by KEY: no merging or splitting SECTIONS from the keyboard.
 *    `keymap.ts` refuses those moves and says why. Adding and removing a section are
 *    real, named actions — the tool row's "+" and "×" — and they go out through the
 *    provider, so they land in the Cuts tray and the undo toast like every other one.
 *  - undo is NOT bound in here. Since stage 3 there is ONE visible undo: ⌘Z goes to the
 *    app's command registry like every other shortcut, and the studio decides whether the
 *    last thing that happened was typed in the canvas (this history) or done outside it
 *    (its own stack) — see `features/session/undoRoute.ts`. The canvas simply hands its
 *    history up through `onHistory` and answers when asked.
 */
import { languageOfText, type ParagraphDirection, type TextMarkKind } from '@katib/core'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { closeHistory, isHistoryTransaction, redo, redoNoScroll, undo, undoNoScroll } from 'prosemirror-history'
import { type Node as PMNode, type ResolvedPos } from 'prosemirror-model'
import { EditorState, TextSelection, type Transaction } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { type CanvasHistory } from '@/features/session/undoRoute'
import type { LiveManuscript } from '@/shared/persistence/studioStorage'
import {
  atMenuTrigger,
  cancelTransaction,
  commitTransaction,
  enterEntryTransaction,
  type AtMenuBox,
} from './atTrigger'
import { firstBodyPos, placeCaretNear as placeCaretAtPoint } from './caret'
import { hearTheCaret } from '@/shared/hearTheCaret'
import { caretStays } from './caretBack'
import { keepCaretSide } from './caretSide'
import { chromeSignature, type CanvasChrome } from './chrome'
import { FIND_CURRENT_CLASS } from './find'
import { bodyPointPosition, matchRanges } from './find'
import { canvasPlugins, canvasRedoDepth, canvasUndoDepth, selectTheWriting } from './keymap'
import { lineDirectionKey } from './headingLine'
import { passageLanguageKey } from './passageLanguage'
import { buildCanvasPatch, planCanvasPatch } from './patch'
import { SYNC_META } from './syncMeta'
import { attrString, boundaryLength, canvasSchema, CANVAS_MARK_NAMES, writtenLength } from './schema'
import { dropKeyboard, keyboardHeld } from '@/shared/phone/heldKeyboard'
import { headingMarkersPlugin } from './headingMarkers'
import { NO_COLOUR } from './swatches'
import {
  canvasDocFromSnapshot,
  canvasSnapshotsMatch,
  docToProse,
  snapshotProse,
  type CanvasDoc,
  type CanvasSectionInput,
  type CanvasSnapshot,
} from './sync'

/** What the canvas needs of a document. `StudioDocument` satisfies it as-is. */
export interface CanvasSource {
  id: string
  title: string
  sections: readonly CanvasSectionInput[]
}

export interface ProseCanvasWiring {
  /**
   * The live document. Pass `null` when there is nothing to edit (no document open, or
   * a page with no sections yet) — the editor is then simply not mounted.
   */
  doc: CanvasSource | null
  /** The scene marker to print beside a section heading. Display only. */
  marker: (section: { role?: string; title: string }) => string
  /** Push a canvas document change back into the studio. */
  onChange: (next: CanvasDoc, meta: CanvasChangeMeta) => void
  /** Notice a plain-text paste into one unambiguous section body. */
  onPaste?: (sectionId: string, text: string) => void
  /** Follow the caret, so the Inspector still knows which section is being worked in. */
  onSelectSection?: (id: string) => void
  /** Keep command eligibility honest as the writer changes or collapses the selection. */
  onBodySelectionChange?: (selection: CanvasBodySelection | null) => void
  /**
   * Which formatting the buttons should draw as pressed, PUSHED by the engine rather
   * than pulled by the page (F5). It has to be a push: pressing ⌘B at a caret changes
   * the answer without moving the selection or the document, so a page watching either
   * of those would keep drawing the old state. Reported only when it actually changes,
   * the same way `onHistory` is, so ordinary typing costs no extra render.
   */
  onActiveMarksChange?: (marks: readonly { kind: TextMarkKind; value?: string }[]) => void
  /**
   * What the caret's paragraph is set to, PUSHED the same way and for the same reason the
   * active marks are (ADR 0175): the answer changes when the caret moves between
   * paragraphs, which is not a document change, so nothing else would notice.
   */
  onParagraphChange?: (state: ParagraphState) => void
  /** Which Arabic the script is in (ADR 0257 VD-18), for the browser's own spelling check. */
  scriptVariety?: string
  /** The way the document's lines run, which the ones with no letters take (`headingLine.ts`). */
  lineDirection?: ParagraphDirection
  /**
   * How far the current selection REACHES, which is a different question from whether a
   * command may act on it. A selection that crosses a section boundary carries none of
   * the three anchored actions — but it is a real selection the writer made, and the
   * bar has to say so rather than vanish (QA 4).
   */
  onSelectionSpanChange?: (span: CanvasSelectionSpan, anchorToken: string) => void
  /**
   * Put the caret in the writing when this document opens. Every editor does it; this
   * one did not, so a writer started every session with a wasted click (QA 9). Passed
   * as false while the manuscript is not the thing on screen.
   */
  autoFocus?: boolean
  /** A page with no headings is a text field to a screen reader; with them it is read as a page. */
  oneField?: boolean
  /**
   * `false`: the page cannot be typed into — a viewer's or a commenter's shared project
   * (S-6b; ADR 0236 §1.8), ProseMirror's own `editable` prop. Words can still be selected,
   * so a commenter can comment on them.
   */
  editable?: boolean
  /**
   * How far from the scroller's edges the caret is kept when the page brings it into view
   * (ProseMirror's own `scrollMargin`): a phone's page scrolls the window under a top bar
   * and, while writing, over the bar on the keyboard. Absent: the engine's default.
   */
  scrollMargin?: { top: number; bottom: number }
  /** Hand each section's element up, for the binder's jump-to and the scroll-spy. */
  registerSection?: (id: string, el: HTMLElement | null) => void
  /**
   * What the studio wants drawn OVER the page right now — find highlights, the Focus
   * lens, each section's tool row (see chrome.ts). It changes for reasons the editor
   * knows nothing about, so it is kept in a small box the editor reads on redraw
   * instead of being folded into the document.
   */
  chrome: CanvasChrome
  /**
   * Hand the canvas's own undo history up to the studio (and null on the way out), so
   * ⌘Z can reach it. Called again whenever the history's depth changes, which is what
   * keeps Edit ▸ Undo greyed out exactly when there is nothing to take back.
   */
  onHistory?: (handle: CanvasHistory | null) => void
  /** What `CanvasHistory.keep` gave for this document, when it was left open and is shown again. */
  keptPage?: (documentId: string) => unknown
  /** Route native editing-history gestures through the same app-wide undo command. */
  onHistoryUndo: () => void
  /** Route native editing-history gestures through the same app-wide redo command. */
  onHistoryRedo: () => void
  /**
   * The "@" menu's own small box (ADR 0145) — the way the open menu answers a
   * navigation key while the caret stays in the writing. Same idiom as `chrome`: the
   * page updates it in place, the plugin reads it.
   */
  atMenu?: AtMenuBox
  /**
   * The "@" menu opened, moved or closed. Pushed, not pulled, for the same reason
   * `onActiveMarksChange` is: the answer changes on a keystroke that does not move the
   * selection, so a page watching the selection would draw the wrong thing.
   */
  onAtMenuChange?: (open: AtMenuOpen | null) => void
  /**
   * The manuscript of a document in a shared project (S-6a, ADR 0236 §4), or nothing for the
   * writer's own. When it is given, the page is built on its state rather than on `doc`,
   * every transaction goes through it (so the text is sent as it is typed), and every change
   * it reports (someone else's, or one the studio made outside the page) is shown as it is.
   * The studio's own changes reach it through the storage door, never through the patch
   * below, so a section that only moved is never sent as a delete and an insert.
   */
  manuscript?: LiveManuscript | null
}

/** An open caret menu, as the page needs it: what opened it, what to filter by, where to draw. */
export interface AtMenuOpen {
  /** WHICH character opened it — `@` (sources and acts) or `/` (the command registry). */
  char: '@' | '/'
  /** What the writer has typed after the trigger. */
  query: string
  /**
   * True when the trigger is HOLDING a selection rather than sitting at a caret (ADR
   * 0145 addendum 2). The surface needs it for one thing only: Escape's promise. At a
   * caret, Escape keeps the typed character; over held words there is no typed character
   * to keep — the words simply stay.
   */
  held: boolean
  /**
   * The `@` character's own box in VIEWPORT coordinates — the menu hangs from the
   * trigger, not from the moving caret, so it does not crawl sideways as the writer
   * types (Google Docs' and Notion's shared behaviour).
   */
  caret: { left: number; top: number; bottom: number }
}

/** Why a changed canvas document is coming back through the provider seam. */
export interface CanvasChangeMeta {
  /** True for a transaction generated by ProseMirror undo/redo, false for new input. */
  historyNavigation: boolean
}

/** Public-history-API classification, kept as one seam and directly regression-tested. */
export function canvasChangeMeta(tr: Transaction): CanvasChangeMeta {
  return { historyNavigation: isHistoryTransaction(tr) }
}

/**
 * Browsers also expose undo/redo as `beforeinput` events (for example from a native
 * Edit menu). ProseMirror's history plugin handles those directly unless the editor
 * claims them first, which would bypass the studio's two-ledger ordering and redo
 * boundary. Claim only those two standard input types and route them through the same
 * provider commands as the app menu and keyboard shortcuts.
 */
export function routeNativeHistoryInput(
  event: InputEvent,
  onUndo: () => void,
  onRedo: () => void,
): boolean {
  const run =
    event.inputType === 'historyUndo'
      ? onUndo
      : event.inputType === 'historyRedo'
        ? onRedo
        : null
  if (!run) return false
  event.preventDefault()
  run()
  return true
}

/**
 * After an undo, put the writer back in the writing — the change happened there, and
 * ⌘Z may well have come from the menu bar. The one exception is a writer who is typing
 * somewhere else (the find field, a panel): taking their focus away mid-search would be
 * a worse surprise than the caret not moving.
 */
function focusBackIntoWriting(view: EditorView): void {
  const active = document.activeElement
  const typingElsewhere =
    active instanceof HTMLElement &&
    !view.dom.contains(active) &&
    (active.isContentEditable || active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')
  if (!typingElsewhere) view.focus()
}

/** A page of the writer's own with its history, for when its document is shown again. */
interface KeptPage {
  state: EditorState
  forgotten: number
  invalidRedo: number
}

/**
 * Build the deliberately narrow history handle shared with the provider. Kept as a
 * factory so the adapter's public-API branch and redo-floor behavior can be exercised
 * against a real EditorView without exposing the view through the React component.
 */
export function createCanvasHistoryHandle(
  viewRef: RefObject<EditorView | null>,
  invalidRedoRef: RefObject<number>,
  forgottenRef: RefObject<number>,
  land: CanvasHistory['land'],
): CanvasHistory {
  return {
    land,
    forgotten: () => forgottenRef.current,
    goTo: (position) => {
      const view = viewRef.current
      let moved = false
      // No scroll and no focus: a step of the studio's came from a panel, a menu or a key, and
      // the page stays where the writer is reading.
      for (let away; view && (away = canvasUndoDepth(view.state) + forgottenRef.current - position); moved = true) {
        const { state } = view
        ;(away > 0 ? undoNoScroll : redoNoScroll)(state, (tr) => view.dispatch(tr.setMeta(SYNC_META, true)))
        // Nothing that way, or nothing of it left on the page.
        if (view.state === state) break
      }
      return moved
    },
    keep: (): KeptPage | null => viewRef.current && { state: viewRef.current.state, forgotten: forgottenRef.current, invalidRedo: invalidRedoRef.current },
    undoDepth: () => (viewRef.current ? canvasUndoDepth(viewRef.current.state) : 0),
    redoDepth: () => (viewRef.current ? Math.max(0, canvasRedoDepth(viewRef.current.state) - invalidRedoRef.current) : 0),
    startBranch: () => {
      const view = viewRef.current
      if (!view) return
      invalidRedoRef.current = canvasRedoDepth(view.state)
      // Public ProseMirror API: closes the current typing event so text entered after
      // the provider action gets a new depth and cannot undo across that action.
      view.dispatch(closeHistory(view.state.tr))
    },
    undo: () => {
      const view = viewRef.current
      if (!view) return
      undo(view.state, (tr) => view.dispatch(tr))
      focusBackIntoWriting(view)
    },
    redo: () => {
      const view = viewRef.current
      if (!view || canvasRedoDepth(view.state) <= invalidRedoRef.current) return
      redo(view.state, (tr) => view.dispatch(tr))
      focusBackIntoWriting(view)
    },
  }
}

/** Which section contains a resolved document position. */
function sectionIdAtPosition($pos: ResolvedPos): string | null {
  const node = $pos.depth ? $pos.node(1) : null
  return node?.type.name === 'section' ? attrString(node, 'id') || null : null
}

/** Which section the caret is in, so the Inspector can follow it. */
export function sectionIdAt(state: EditorState): string | null {
  return sectionIdAtPosition(state.selection.$from)
}

/**
 * Observe a paste without taking ownership of it. A cautious Material↔Section match is
 * possible only when both ends of the selection are body paragraphs in the same section.
 * Title, heading, and cross-section selections still paste normally, but are not matched.
 */
export function handleCanvasPaste(
  state: EditorState,
  event: ClipboardEvent,
  onPaste?: (sectionId: string, text: string) => void,
): boolean {
  const { $from, $to } = state.selection
  if ($from.parent.type.name === 'paragraph' && $to.parent.type.name === 'paragraph') {
    const fromSection = sectionIdAtPosition($from)
    const toSection = sectionIdAtPosition($to)
    const text = event.clipboardData?.getData('text/plain') ?? ''
    if (fromSection && fromSection === toSection && text.length > 0) {
      onPaste?.(fromSection, text)
    }
  }
  // ProseMirror owns insertion, selection replacement, parsing, and the eventual
  // preventDefault. Returning false is how a prop explicitly leaves that path alone.
  return false
}

/** Whether this browser exposes a clipboard the menu could even try to read from — a
 *  feature check only, never a promise the read will succeed (see `pasteIntoCanvas`
 *  below): a menu Paste greys out where this is false, and stays offered, best-effort,
 *  everywhere else (`the-edit-menu.md`'s own note on what "most browsers" allow). */
export function canReadClipboard(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.clipboard?.readText === 'function'
}

/**
 * `canReadClipboard`, and false once the browser says this page may not read the
 * clipboard (the Permissions API's `clipboard-read`, where the browser names one), so
 * a menu Paste the person has refused greys with its reason instead of doing nothing
 * (ADR 0236 §2a). It follows the permission if the person changes it later.
 */
export function useClipboardReadable(): boolean {
  const [readable, setReadable] = useState(canReadClipboard)
  useEffect(() => {
    if (!canReadClipboard() || typeof navigator.permissions?.query !== 'function') return
    let status: PermissionStatus | null = null
    let live = true
    const follow = () => {
      if (live && status) setReadable(status.state !== 'denied')
    }
    navigator.permissions
      .query({ name: 'clipboard-read' as PermissionName })
      .then((granted) => {
        status = granted
        follow()
        granted.addEventListener('change', follow)
      })
      .catch(() => {
        // Firefox and Safari name no such permission; the row stays offered.
      })
    return () => {
      live = false
      status?.removeEventListener('change', follow)
    }
  }, [])
  return readable
}

/**
 * CUT AND COPY, THROUGH THE BROWSER'S OWN CLIPBOARD COMMAND (`the-edit-menu.md`,
 * `the-text-context-menu.md`). `execCommand('cut'|'copy')` reads the DOM's live text
 * selection, not the hook's own retained `state.selection` — and by the time a MENU
 * row's `run` reaches here, the click has already moved keyboard focus to the menu bar
 * or the context menu's own DOM, taking the browser's selection with it. `view.focus()`
 * re-syncs the DOM selection to match `state.selection` first — the same step
 * `toggleMark` leans on — so the clipboard command that follows, in the same
 * synchronous call, acts on the words the writer actually chose.
 *
 * Exported standalone, like `handleCanvasPaste` and `markToggleTransaction` below, so
 * each can be proved against a real `EditorView` without going through React.
 */
export function copyCanvasSelection(view: EditorView | null): void {
  if (!view || view.state.selection.empty) return
  view.focus()
  document.execCommand('copy')
}

export function cutCanvasSelection(view: EditorView | null): void {
  if (!view || view.state.selection.empty) return
  view.focus()
  document.execCommand('cut')
}

/** Remove the selection without touching the clipboard — the Delete key's own act
 *  (`the-edit-menu.md` row 7). */
export function deleteCanvasSelection(view: EditorView | null): void {
  if (!view || view.state.selection.empty) return
  view.dispatch(view.state.tr.deleteSelection())
  view.focus()
}

/**
 * SELECT EVERYTHING, ONE PRESS (`the-edit-menu.md` row 8). Distinct from the
 * keyboard's own progressive Mod-A (`progressiveSelectAll`, `shared/canvas/keymap.ts`),
 * which widens block → writing over repeated presses — a keyboard-only convenience
 * with no menu equivalent in either record. A menu click is a single, one-shot
 * request, so it jumps straight to the whole writing: every section, and never the
 * document's name, which is not a line of the page (`titleOffPage.ts`).
 */
export function selectAllOnCanvasView(view: EditorView | null): void {
  if (!view) return
  view.dispatch(view.state.tr.setSelection(selectTheWriting(view.state.doc)))
  view.focus()
}

/**
 * PASTE, AS FAR AS THE BROWSER ALLOWS (`the-edit-menu.md`'s own citation: "for
 * security reasons, most browsers don't allow web apps... to use your computer's
 * clipboard through menus"). `execCommand('paste')` is specified as disabled for web
 * content outright (MDN); the Clipboard API is the only route left, and it is a best
 * effort — Chromium may ask the person to grant it once, Firefox and Safari open their
 * own small "Paste" affordance rather than complete on the spot. Either way this never
 * throws upward: a refusal leaves the writing exactly as it was, and Ctrl+V/⌘V — native,
 * never claimed by this app's own shortcut dispatch, see `commands.ts` — is the route
 * that always works.
 *
 * What was read goes through ProseMirror's own paste path (`pasteHTML`/`pasteText`),
 * the one the keyboard's paste takes: the same parsing into paragraphs, the same
 * `handleCanvasPaste` observation, the same undo step. Paste keeps the clipboard's
 * formatting where the browser hands over its HTML (`clipboard.read()`); `plain` is
 * Paste without formatting (row 6), text only, as Shift+Ctrl+V/⇧⌘V already is.
 */
export function pasteIntoCanvas(view: EditorView | null, { plain = false }: { plain?: boolean } = {}): void {
  if (!view || !canReadClipboard()) return
  view.focus()
  readClipboard(plain)
    .then((content) => {
      if (!content || view.isDestroyed) return
      const event = pasteEventCarrying(content)
      if (content.html) view.pasteHTML(content.html, event)
      else view.pasteText(content.text, event)
    })
    .catch(() => {
      // Refused, silently — the record's own answer is the keyboard shortcut.
    })
}

type ClipboardContent = { text: string; html?: string }

/** One read, so a browser that asks the person asks once: the HTML and the plain text
 *  from the same clipboard item where `read()` exists, `readText()` otherwise. */
async function readClipboard(plain: boolean): Promise<ClipboardContent | null> {
  const clipboard = navigator.clipboard
  if (!plain && typeof clipboard.read === 'function') {
    for (const item of await clipboard.read()) {
      const text = item.types.includes('text/plain') ? await (await item.getType('text/plain')).text() : ''
      const html = item.types.includes('text/html') ? await (await item.getType('text/html')).text() : ''
      if (html || text) return { text, html: html || undefined }
    }
    return null
  }
  const text = await clipboard.readText()
  return text ? { text } : null
}

/** The paste event ProseMirror hands its `handlePaste` props, carrying what was read so
 *  `handleCanvasPaste` sees the same text a keyboard paste gives it. A plain Event where
 *  the browser (or jsdom) has no `DataTransfer` to build one from. */
function pasteEventCarrying({ text, html }: ClipboardContent): ClipboardEvent {
  if (typeof ClipboardEvent !== 'function' || typeof DataTransfer !== 'function') {
    return new Event('paste') as ClipboardEvent
  }
  const data = new DataTransfer()
  data.setData('text/plain', text)
  if (html) data.setData('text/html', html)
  return new ClipboardEvent('paste', { clipboardData: data })
}

export interface ProseCanvasHandle {
  /** The page's own view, or null with none: Read Aloud puts its mark on it (ADR 0257 VD-7). */
  viewRef: RefObject<EditorView | null>
  /** Put this on the element the editor should live in. */
  mountRef: RefObject<HTMLDivElement | null>
  /**
   * Put the writer INTO a section — the caret lands at its heading and the page scrolls
   * there. What a "Reel" or "3 takes" chip does, and what leaving a read lens on a
   * chosen row does: place the caret in that section. `least` scrolls only as far as the
   * heading needs to be seen, and not at all when it already is (ADR 0242 §4).
   */
  focusSection: (id: string, options?: FocusSectionOptions) => void
  readBodySelection: () => CanvasBodySelection | null
  /** The nearest insertion POINT — the caret, or a live selection's end. See `readInsertPoint`. */
  readInsertPoint: () => { sectionId: string; position: number } | null
  focusBodyRange: (sectionId: string, start: number, end: number) => void
  /**
   * Where a body range's words are on the screen, in viewport coordinates, or null when the
   * range has no place on the page. The margin's box for a new comment stands beside the
   * selected words this way (ADR 0237 C-4, `comments/CommentMargin.tsx`); a comment already
   * posted is found through its own mark's element instead.
   */
  measureBodyRange: (sectionId: string, start: number, end: number) => { top: number; bottom: number } | null
  /**
   * Put the caret at the nearest place in the writing to a point on the screen —
   * clicking the gap between sections, or the page under the last one. Answers whether
   * it found somewhere to go, so the caller can leave an unhandled click alone.
   */
  placeCaretNear: (x: number, y: number) => boolean
  /**
   * Turn one of the six formatting marks on or off (ADR 0035).
   *
   * Over a selection it marks those words. At a COLLAPSED CARET in the writing it arms
   * the mark for whatever is typed next (F5) — the standard behaviour of every editor,
   * which this studio used to refuse. See the implementation for why that is
   * ProseMirror's `storedMarks` and not a pending-state store of our own.
   *
   * Unlike the three ANCHORED kinds, a mark may cross a section boundary — each section
   * keeps its own spans over its own string, so there is nothing for a boundary to break.
   *
   * `quiet`: set the mark and leave the keyboard where it is. The phone's Format sheet
   * stands in the keyboard's place (the phone design's §6.6), and taking the focus back
   * would raise the keyboard under it; the caret goes back when the sheet closes.
   */
  toggleMark: (kind: TextMarkKind, value?: string, options?: { quiet?: boolean }) => void
  /**
   * Clear text formatting (ADR 0245 §3): all seven kinds off the selection, or off the
   * next letters at a caret. Focus is handled as `toggleMark` handles it. `quiet` is
   * `toggleMark`'s own.
   */
  clearFormatting: (options?: { quiet?: boolean }) => void
  /**
   * Set — or clear, with `null` — the text direction of every body paragraph the
   * selection touches (ADR 0175).
   *
   * It lives on the engine rather than in the page for the reason `toggleMark` does:
   * ProseMirror owns the paragraph nodes, so the direction is a node attribute it
   * carries through a split, a join and a paste with nothing here having to track it.
   * `quiet` is `toggleMark`'s own.
   */
  setParagraph: (settings: ParagraphChange, options?: { quiet?: boolean }) => void
  /** The writing takes the keyboard back, the selection where it was (a phone's sheet closed). */
  focusWriting: () => void
  /** Bring the caret into the page's view, while the writing has the keyboard. */
  revealCaret: () => void
  /**
   * The "@" menu was used (ADR 0145): take the typed `@` and its filter back out of the
   * writing, and close. True when there really was a menu open — the page runs the
   * chosen command only then, so a stale click can never fire one.
   */
  takeAtMenu: () => boolean
  /** The "@" menu was dismissed: close and leave the typed characters exactly as they are. */
  leaveAtMenu: () => void
  /**
   * The menu's Tab route (unit 2, ADR 0145 addendum 3): close the list and start the
   * inline entry for this act — the annotation is then typed in the line, and the
   * plugin's own keys finish or abandon it.
   */
  enterAtEntry: (actId: string) => void
  /** Cut the selection to the clipboard (`the-edit-menu.md`, `the-text-context-menu.md`). */
  cut: () => void
  /** Copy the selection to the clipboard. */
  copy: () => void
  /** Insert the clipboard at the selection, as far as the browser allows; `plain` drops its formatting. */
  paste: (plain?: boolean) => void
  /** Remove the selection without touching the clipboard. */
  deleteSelection: () => void
  /** Select the whole document, title included, in one press. */
  selectAll: () => void
}

export interface CanvasBodySelection {
  sectionId: string
  start: number
  end: number
  quote: string
}

/**
 * What the writer's current selection REACHES across.
 *
 *  · `none`   — nowhere in the writing at all: the title, a heading, or no caret.
 *  · `caret`  — a collapsed caret sitting in a body paragraph. No words in hand, but a
 *    real place in the writing, which is enough to arm the FIVE FORMATTING MARKS and
 *    nothing else (F5). See `toggleMark` for why that is the standard behaviour.
 *  · `single` — a real body range inside ONE section: everything is available.
 *  · `cross`  — a real body range that crosses a section boundary. Comments, on-screen
 *    text and quote cards are all single-Section by their own models (ADR 0019/0025),
 *    so none of them applies — but the selection is real and the studio must say why
 *    rather than silently drawing nothing (QA 4).
 */
export type CanvasSelectionSpan = 'none' | 'caret' | 'single' | 'cross'

/** The caret, when it is collapsed inside a body paragraph and could take a mark. */
function bodyCursor(state: EditorState): ResolvedPos | null {
  const { selection } = state
  if (!(selection instanceof TextSelection)) return null
  const $cursor = selection.$cursor
  return $cursor && bodyOffsetAt(state, $cursor.pos) ? $cursor : null
}

/** How far the current selection reaches, told apart from whether it is usable. */
export function readCanvasSelectionSpan(state: EditorState, source: CanvasSource): CanvasSelectionSpan {
  if (state.selection.empty) return bodyCursor(state) ? 'caret' : 'none'
  const from = bodyOffsetAt(state, state.selection.from)
  const to = bodyOffsetAt(state, state.selection.to)
  if (!from || !to) return 'none'
  if (from.sectionId !== to.sectionId) return 'cross'
  return readCanvasBodySelection(state, source) ? 'single' : 'none'
}

export function bodyOffsetAt(state: EditorState, pos: number): { sectionId: string; offset: number } | null {
  const $pos = state.doc.resolve(pos)
  let sectionDepth = -1
  for (let depth = $pos.depth; depth > 0; depth -= 1) {
    if ($pos.node(depth).type.name === 'section') { sectionDepth = depth; break }
  }
  if (sectionDepth < 0 || $pos.parent.type.name !== 'paragraph') return null
  const section = $pos.node(sectionDepth)
  const sectionPos = $pos.before(sectionDepth)
  let bodyBase = 0
  let result: number | null = null
  section.forEach((block, offset) => {
    if (result !== null || block.type.name === 'heading') return
    const textStart = sectionPos + 1 + offset + 1
    // Suggested text is on the page but not in the writing (S-17).
    if (pos >= textStart && pos <= textStart + block.content.size) result = bodyBase + writtenLength(block, pos - textStart)
    bodyBase += writtenLength(block) + boundaryLength(block)
  })
  const sectionId = attrString(section, 'id')
  return result === null || !sectionId ? null : { sectionId, offset: result }
}

export function readCanvasBodySelection(state: EditorState, source: CanvasSource): CanvasBodySelection | null {
  if (state.selection.empty) return null
  const from = bodyOffsetAt(state, state.selection.from)
  const to = bodyOffsetAt(state, state.selection.to)
  if (!from || !to || from.sectionId !== to.sectionId || to.offset <= from.offset) return null
  const section = source.sections.find((candidate) => candidate.id === from.sectionId)
  if (!section) return null
  const boundaries = new Set<number>([0, section.body.length])
  for (const item of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(section.body)) {
    boundaries.add(item.index)
  }
  if (!boundaries.has(from.offset) || !boundaries.has(to.offset)) return null
  return { sectionId: from.sectionId, start: from.offset, end: to.offset, quote: section.body.slice(from.offset, to.offset) }
}

/**
 * Put the caret at the start of one section's heading, and bring that section into view
 * — ONE reveal mechanism, the same one EditorPage's own locator rows use on a real
 * `.pc-section` element (`scrollToSection`, ADR 0028), not the transaction's own minimal
 * scroll (C-016). `tr.scrollIntoView()` only nudges the page the smallest distance that
 * makes the SELECTION itself visible, which for a freshly added section pins the heading
 * to the very bottom of the viewport with the whole body left below the fold — the
 * production run hit this on nearly every added section. So the transaction here carries
 * no scroll of its own, and the section's DOM element is scrolled to the top of the view
 * instead, exactly as a binder jump or a Findings pick already does.
 *
 * Exported standalone (the hook's `focusSection` below is a thin ref wrapper around it)
 * so the reveal can be asserted on a real `EditorView` without going through React.
 *
 * `least` is the other scroll, for a section the writer made where they already were: a
 * split's new part or a moved section (ADR 0242 §4, §5). Its heading is usually on
 * screen, and the page taking it to the top would pull the writer away from the place
 * they were working; so the transaction's own minimal scroll carries it, which moves
 * nothing when the heading is in view and the least distance when it is not.
 */
export interface FocusSectionOptions {
  least?: boolean
}

export function focusSectionOn(view: EditorView, id: string, options?: FocusSectionOptions): void {
  let at = -1
  view.state.doc.forEach((node, offset) => {
    if (at >= 0) return
    if (node.type.name === 'section' && attrString(node, 'id') === id) at = offset
  })
  if (at < 0) return
  const selection = TextSelection.near(view.state.doc.resolve(at + 1), 1)
  if (options?.least) {
    view.dispatch(view.state.tr.setSelection(selection).scrollIntoView())
    view.focus()
    return
  }
  view.dispatch(view.state.tr.setSelection(selection))
  view.focus()
  for (const el of view.dom.querySelectorAll<HTMLElement>('[data-section-id]')) {
    if (el.getAttribute('data-section-id') !== id) continue
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    break
  }
}

/**
 * DOM attributes ProseMirror sets on the contenteditable manuscript root.
 *
 * `class`/`aria-label` are the studio's own long-standing values. The two virtual-keyboard
 * hints are ADR 0110 Phase 6a (AC-4.5): per MDN, `autocapitalize` and `enterkeyhint` affect
 * ONLY on-screen keyboards and voice input — a desktop PHYSICAL keyboard ignores both — so
 * desktop typing is untouched by construction, and the hints only shape the phone experience.
 * `autocapitalize="sentences"` starts each sentence capitalised (an English concern; Arabic
 * has no casing), and `enterkeyhint="enter"` labels the Enter key as a newline for a
 * multi-line manuscript. `spellcheck`/`autocorrect` are DELIBERATELY OMITTED here: those two
 * DO change desktop rendering/behaviour, so setting them would break desktop-untouched — they
 * stay at the browser default. Exported so its guard test asserts the real value in use.
 */
export const CANVAS_EDITOR_ATTRIBUTES: Readonly<Record<string, string>> = {
  class: 'pc-editor',
  'aria-label': 'Manuscript',
  autocapitalize: 'sentences',
  enterkeyhint: 'enter',
}

/**
 * Mount the canvas and keep it in step with the studio.
 */
export function useProseCanvas(wiring: ProseCanvasWiring): ProseCanvasHandle {
  const mountRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)

  // The latest wiring, reachable from the editor's own callbacks. Held in a ref so the
  // view is built ONCE per document instead of on every render — rebuilding it would
  // throw the writer's cursor away several times a second.
  const wiringRef = useRef(wiring)
  useEffect(() => {
    wiringRef.current = wiring
  })

  // The live box the drawing plugins read (find, Focus, the section tool rows). One
  // object for the life of the canvas, updated in place — see chrome.ts.
  const chromeBox = useRef<CanvasChrome>(wiring.chrome)

  // The feedback-loop guard's memory (ADR 0153, Unit 3): the patch effect compares the
  // returning document against these snapshots field by field (`canvasSnapshotsMatch`),
  // so the ordinary-typing echo is recognised WITHOUT serializing the whole document.
  // In the order written: what the canvas wrote out and has not yet seen come back, the
  // last one being what the page holds now (D-B12). It starts as the page a document
  // opens on, so one test answers from the first render on. The whole-document
  // fingerprint that used to answer for the open alone is gone: the snapshot comparison
  // is its exact equal (`sync.ts`), and the patch effect has always ended on a snapshot of
  // the page, the same thing an open now starts from.
  const writtenRef = useRef<CanvasSnapshot[]>([])
  // Set to one snapshot alone wherever the page is set from outside (an open, a patch, the
  // shared state): what it holds now, with nothing written before it owed an echo.
  // ProseMirror has no public command that clears redo without making a document edit.
  // When a studio-side action starts a new branch, remember how much of the editor's
  // actual redo pile was abandoned and stop reporting or navigating into that prefix.
  // A later new canvas edit clears ProseMirror's redo itself and resets this mask.
  const invalidRedoRef = useRef(0)
  // How many steps the editor's history has let go of, so a step's place in the writer's one
  // timeline is the same number for as long as the document is open: the oldest, past the
  // history's cap (over 120 it cuts back to 100, `prosemirror-history`), a step of a shared page
  // whose words others have since replaced, and all of them when the page is built anew.
  // `depthRef` is how many it held when last asked.
  const forgottenRef = useRef(0)
  const depthRef = useRef(0)
  // Which section elements the page currently has a handle on, so they can be handed
  // back when they go away.
  const registeredRef = useRef<Set<string>>(new Set())
  const selectedRef = useRef<string | null>(null)

  // Bring a document of the studio's onto the page, now: as a step of its own in the page's
  // history when it is one of the studio's recorded acts (`act`), with no step otherwise.
  const land = useCallback((source: CanvasSource, act = false) => {
    const view = viewRef.current
    const { doc, marker } = wiringRef.current
    // A shared document's page is never patched from here: the studio's own changes reach the
    // shared state through the storage door, and the page follows that state (S-6a).
    if (!view || sharedRef.current || doc?.id !== source.id || source.sections.length === 0) return false
    const tr = buildCanvasPatch(view.state, planCanvasPatch(snapshotProse(view.state.doc), source, { marker }), { marker }, act)
    if (tr) view.dispatch(tr)
    return tr !== null
  }, [])
  // The canvas's own undo history, as the studio may read it and drive it (see
  // `undoRoute.ts`). ONE object for the life of the canvas, reading the live view each time,
  // so the studio never holds a stale answer.
  const historyHandle = useRef<CanvasHistory>(
    createCanvasHistoryHandle(viewRef, invalidRedoRef, forgottenRef, land),
  )

  // What the studio was last told the history could do. Telling it again on every
  // keystroke would re-render the menu bar for nothing.
  const historySignature = useRef<string | null>(null)
  const publishHistory = useCallback((navigated = false) => {
    const view = viewRef.current
    const history = historyHandle.current
    const before = depthRef.current
    const depth = (depthRef.current = history.undoDepth())
    // Fewer, and nobody undid: they were let go of. At the cap, the one just made is counted too.
    if (!navigated && depth < before) forgottenRef.current += before - depth + (view && before === 120 ? 1 : 0)
    // New input clears the editor's own redo, and the abandoned part of it with the rest.
    if (view) invalidRedoRef.current = Math.min(invalidRedoRef.current, canvasRedoDepth(view.state))
    const signature = view && `${depth}/${history.redoDepth()}`
    if (signature === historySignature.current) return
    historySignature.current = signature
    wiringRef.current.onHistory?.(view && history)
  }, [])

  const publishBodySelection = useCallback(() => {
    const view = viewRef.current
    const source = wiringRef.current.doc
    wiringRef.current.onBodySelectionChange?.(
      view && source ? readCanvasBodySelection(view.state, source) : null,
    )
    wiringRef.current.onSelectionSpanChange?.(
      view && source ? readCanvasSelectionSpan(view.state, source) : 'none',
      // The selection's own positions, so anything anchored to it re-anchors when the
      // writer drags the selection somewhere else.
      view ? `${view.state.selection.from}:${view.state.selection.to}` : '',
    )
  }, [])

  // What the studio was last told the formatting buttons should show. Same shape, and
  // for the same reason, as `historySignature` above: this is asked on every single
  // transaction, and re-rendering the toolbar on every keystroke for an unchanged answer
  // would be waste.
  const activeMarksSignature = useRef<string | null>(null)
  const publishActiveMarks = useCallback(() => {
    const report = wiringRef.current.onActiveMarksChange
    if (!report) return
    const view = viewRef.current
    const marks = view ? readActiveMarks(view.state) : []
    const signature = marks.map((mark) => `${mark.kind}:${mark.value ?? ''}`).join('|')
    if (signature === activeMarksSignature.current) return
    activeMarksSignature.current = signature
    report(marks)
  }, [])

  // What the studio was last told the paragraph's controls should show. Same signature
  // discipline as `publishActiveMarks` above, for the same reason.
  const paragraphSignature = useRef<string | null>(null)
  const publishParagraph = useCallback(() => {
    const report = wiringRef.current.onParagraphChange
    if (!report) return
    const view = viewRef.current
    const state = view ? readParagraphState(view.state) : NO_PARAGRAPH
    const signature = JSON.stringify(state)
    if (signature === paragraphSignature.current) return
    paragraphSignature.current = signature
    report(state)
  }, [])

  /**
   * The "@" menu's own push (ADR 0145). Same discipline as `publishActiveMarks` above —
   * a signature so ordinary typing outside a trigger costs no render — with the caret's
   * geometry read from `coordsAtPos`, ProseMirror's own answer to "where on screen is
   * this position", which is the only thing that knows where an RTL caret really sits.
   */
  const atMenuSignature = useRef<string | null>(null)
  const publishAtMenu = useCallback(() => {
    const report = wiringRef.current.onAtMenuChange
    if (!report) return
    const view = viewRef.current
    const live = view ? atMenuTrigger(view.state) : null
    // An open ENTRY (unit 2) reports as CLOSED: the list is gone, the combobox ARIA
    // comes off the manuscript, and the plugin's own ghost is all there is to see. The
    // plugin answers the keys itself in that mode, so the page has nothing to hold.
    const trigger = live?.entry ? null : live
    const signature = trigger
      ? `${trigger.char}:${trigger.held ? 'held' : 'caret'}:${trigger.from}:${trigger.to}:${trigger.query}`
      : null
    if (signature === atMenuSignature.current) return
    atMenuSignature.current = signature
    if (!view || !trigger) {
      report(null)
      return
    }
    // jsdom has no layout, so `coordsAtPos` can throw there; a menu with nowhere to
    // hang is simply not opened rather than taking the page down with it.
    let caret: { left: number; top: number; bottom: number }
    try {
      // At a caret the menu hangs from the trigger character; over HELD words it hangs
      // from the END of the range, which is where the writer's eye is and where the dim
      // trigger is drawn (ADR 0145 addendum 2).
      const at = view.coordsAtPos(trigger.held ? trigger.to : trigger.from)
      caret = { left: at.left, top: at.top, bottom: at.bottom }
    } catch {
      report(null)
      return
    }
    report({ char: trigger.char, query: trigger.query, held: trigger.held === true, caret })
  }, [])

  const publishSectionElements = useCallback(() => {
    const view = viewRef.current
    const register = wiringRef.current.registerSection
    if (!view || !register) return
    const seen = new Set<string>()
    for (const el of view.dom.querySelectorAll<HTMLElement>('[data-section-id]')) {
      const id = el.getAttribute('data-section-id')
      if (!id) continue
      seen.add(id)
      register(id, el)
    }
    for (const id of registeredRef.current) if (!seen.has(id)) register(id, null)
    registeredRef.current = seen
  }, [])

  /** What every change of the page or its caret can move: the history, the words selected, and what
   *  the formatting and direction buttons show. */
  const publish = useCallback((navigated?: boolean) => {
    publishHistory(navigated)
    publishBodySelection()
    publishActiveMarks()
    publishParagraph()
  }, [publishHistory, publishBodySelection, publishActiveMarks, publishParagraph])

  // A shared document's page is built on the shared state, never patched from `doc`.
  const sharedRef = useRef<LiveManuscript | null>(null)
  // The caret of a page taken down while it had the keyboard, for the page built next for the
  // same document (it became the account's page, ACCT-2): the writer types on where they were.
  // And a page of the writer's own with its history (`page`): with its only section cut the
  // document has no page, and the page that comes back with the section is the one it was.
  const carriedRef = useRef<{
    documentId: string
    page: KeptPage | null
    anchor: { sectionId: string; offset: number } | null
    head: { sectionId: string; offset: number } | null
  } | null>(null)

  // One view per open document. Keyed on the document id (empty when there is nothing
  // to edit), so opening another document builds a fresh page and a fresh history; and on
  // whether it is a shared document's page, which is built another way (S-6a).
  const mountKey = `${wiring.doc?.id ?? ''}${wiring.manuscript ? ':shared' : ''}`
  useEffect(() => {
    const mount = mountRef.current
    const source = wiringRef.current.doc
    if (!mount || !source) return
    const history = historyHandle.current
    const shared = wiringRef.current.manuscript ?? null
    sharedRef.current = shared
    const carried = carriedRef.current?.documentId === source.id ? carriedRef.current : null
    carriedRef.current = null
    // A page left open for another (`openPages.ts`) comes back whole, and a change made to it
    // meanwhile is patched in after it, below.
    const left = carried || shared ? null : (wiringRef.current.keptPage?.(source.id) as KeptPage | null | undefined)
    const kept = left ?? (!shared && carried?.page && canvasSnapshotsMatch(snapshotProse(carried.page.state.doc), source) ? carried.page : null)
    if (kept) forgottenRef.current = kept.forgotten
    invalidRedoRef.current = kept?.invalidRedo ?? 0

    // The role's word beside each heading follows its title as it is typed, on every page
    // (`headingMarkers.ts`).
    const plugins = [...canvasPlugins(chromeBox, wiringRef.current.atMenu), headingMarkersPlugin(() => wiringRef.current.marker)]
    const pick = (state: EditorState) => {
      const sectionId = sectionIdAt(state)
      if (sectionId) wiringRef.current.onSelectSection?.((selectedRef.current = sectionId))
    }
    const stays = caretStays()
    const view = new EditorView(mount, {
      state: shared
        ? shared.attach(plugins)
        : (kept?.state.reconfigure({ plugins }) ?? EditorState.create({ doc: docToProse(source, { marker: wiringRef.current.marker }), plugins })),
      // Prose-favourable virtual-keyboard hints on the contenteditable root — see
      // CANVAS_EDITOR_ATTRIBUTES (ADR 0110 Phase 6a, AC-4.5). Mobile-only effect; desktop
      // physical typing and spellcheck/autocorrect are untouched.
      attributes: { ...CANVAS_EDITOR_ATTRIBUTES, ...(wiringRef.current.oneField ? { role: 'textbox', 'aria-multiline': 'true' } : {}) },
      // A shared page in Viewing, or previewing its suggestions, takes no typing (S-17).
      editable: () => wiringRef.current.editable !== false && shared?.editable() !== false,
      ...(wiringRef.current.scrollMargin
        ? { scrollMargin: { top: wiringRef.current.scrollMargin.top, bottom: wiringRef.current.scrollMargin.bottom, left: 5, right: 5 } }
        : {}),
      // Direct EditorView props run before state-plugin props. Claiming native history
      // input here keeps prosemirror-history's own beforeinput handler from bypassing
      // the studio's unified router (and, in particular, its abandoned-redo floor).
      handleDOMEvents: {
        ...stays.events,
        beforeinput: (_view, event) =>
          routeNativeHistoryInput(
            event,
            wiringRef.current.onHistoryUndo,
            wiringRef.current.onHistoryRedo,
          ),
      },
      // A click where the caret already stands moves nothing, so no transaction says so. One in
      // another section is said by the caret's own move there, and not before it.
      handleClick: (view, at) => {
        stays.click(view, at)
        const { state } = view
        if (state.doc.resolve(at).node(1) === state.selection.$from.node(1)) pick(state)
      },
      handlePaste: (editor, event) =>
        handleCanvasPaste(editor.state, event, wiringRef.current.onPaste),
      dispatchTransaction: (tr: Transaction) => {
        const live = viewRef.current
        if (!live) return
        const was = live.state.doc
        const next = shared ? shared.dispatch(tr) : live.state.apply(tr)
        live.updateState(next)

        // A step added after this one can change what it did not (`TypeOnPage.settle`).
        if (next.doc !== was) {
          // ONE walk of the document (ADR 0153, Unit 3): the outgoing sections and
          // what the guard remembers both derive from the same snapshot — this used to
          // be two independent `snapshotProse` passes over the identical document.
          // The guard keeps the SNAPSHOT, not what goes out: the snapshot
          // carries each section's role, and the guard has to compare like with like
          // or every keystroke would look like a role change to the patch effect.
          const snapshot = snapshotProse(next.doc)
          // The page holds this now, with the writes before it still on their way
          // back. A shared document's page is never patched from `doc`, so its writes
          // are owed no echo.
          if (!shared) writtenRef.current.push(snapshot)
          // A change the studio just handed IN is not news to the studio: pushing it
          // back would be a pointless round trip (and, before the echo guard caught up,
          // an edit racing its own arrival).
          if (tr.getMeta(SYNC_META) !== true) wiringRef.current.onChange(canvasDocFromSnapshot(snapshot), canvasChangeMeta(tr))
          publishSectionElements()
        }

        // Every caret put down says its section, for another may have been picked since (a row of
        // the tree, a section moved) while the caret stood where it is.
        if (tr.selectionSet || sectionIdAt(next) !== selectedRef.current) pick(next)
        // After the section, because a mark at the caret is a fact ABOUT where the
        // caret now is. Every route that can change the answer lands here: typing, a
        // click, ⌘B, an undo, and the patch effect's own dispatch.
        publish(isHistoryTransaction(tr))
        // And the "@" menu, for exactly the same reason and by the same route: it is a
        // fact about the caret and the text just before it (ADR 0145).
        publishAtMenu()
      },
    })

    // The caret keeps its side of a seam between Arabic and English (`caretSide.ts`).
    keepCaretSide(view)
    viewRef.current = view
    // What the page holds as it opens, so the patch effect's first run finds the
    // document it was built from and leaves it alone.
    writtenRef.current = [snapshotProse(view.state.doc)]
    // A shared document's page follows the shared state: someone else's change, or one the
    // studio made outside the page. The provider reads the same change through the door,
    // so nothing goes back out; the guard is told what the page now holds.
    const stopFollowing = shared?.subscribe((state) => {
      if (viewRef.current !== view) return
      view.updateState(state)
      writtenRef.current = [snapshotProse(state.doc)]
      publishSectionElements()
      publish()
    })
    selectedRef.current = null
    publishSectionElements()
    publish()

    // THE CARET LANDS IN THE WRITING (QA 9). Opening a document left focus on `<body>`
    // with no caret anywhere, so every session began with a wasted click before a word
    // could be typed — which no editor does. It is deliberately conditional: if
    // something else already holds focus (a field, a panel, the project-name box the
    // first save opens) taking it away would be a far worse surprise than a caret that
    // did not move.
    const anchor = carried?.anchor ? bodyPointPosition(view.state.doc, carried.anchor.sectionId, carried.anchor.offset) : null
    const head = carried?.head ? bodyPointPosition(view.state.doc, carried.head.sectionId, carried.head.offset) : null
    if (anchor !== null && head !== null) {
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, anchor, head)))
      view.focus()
    } else if (wiringRef.current.autoFocus !== false) {
      const active = document.activeElement
      const held = keyboardHeld()
      const idle = held || active === null || active === document.body
      const at = firstBodyPos(view.state.doc)
      if (idle && at >= 0) {
        // A page that came back with its history has its caret too.
        if (!kept) view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(at), 1)))
        view.focus()
        const typed = held ? dropKeyboard() : ''
        if (typed) {
          const { tr } = view.state
          typed.split('\n').forEach((line, n) => (n > 0 && tr.split(tr.selection.from), line && tr.insertText(line)))
          view.dispatch(tr.scrollIntoView())
        }
      }
    }

    return () => {
      const anchorAt = view.hasFocus() ? bodyOffsetAt(view.state, view.state.selection.anchor) : null
      const headAt = anchorAt ? bodyOffsetAt(view.state, view.state.selection.head) : null
      carriedRef.current = { documentId: source.id, page: shared ? null : (history.keep() as KeptPage), anchor: anchorAt, head: headAt }
      const register = wiringRef.current.registerSection
      if (register) for (const id of registeredRef.current) register(id, null)
      registeredRef.current = new Set()
      viewRef.current = null
      stopFollowing?.()
      view.destroy()
      shared?.detach()
      sharedRef.current = null
      // The history goes with the page: nothing outside may hold a handle to a view
      // that no longer exists.
      publishHistory()
      wiringRef.current.onBodySelectionChange?.(null)
      // A menu cannot outlive the page it was hanging over.
      atMenuSignature.current = null
      wiringRef.current.onAtMenuChange?.(null)
    }
  }, [
    mountKey,
    publishSectionElements,
    publishHistory,
    publish,
    publishAtMenu,
  ])

  // A role that changes while the page is up (S-6b) is read again at once.
  const editable = wiring.editable !== false
  useEffect(() => {
    viewRef.current?.setProps({})
  }, [editable])

  // Which Arabic the script is in, told to the page as it opens and as the writer changes it.
  const script = wiring.scriptVariety
  useEffect(() => {
    const view = viewRef.current
    if (view && passageLanguageKey.getState(view.state)?.script !== script && hearTheCaret()) view.dispatch(view.state.tr.setMeta(passageLanguageKey, { script }))
  }, [mountKey, script])

  // The way the document's lines run, told the same way.
  const lines = wiring.lineDirection ?? 'ltr'
  useEffect(() => {
    const view = viewRef.current
    if (view && lineDirectionKey.getState(view.state) !== lines && hearTheCaret()) view.dispatch(view.state.tr.setMeta(lineDirectionKey, lines))
  }, [mountKey, lines])

  // Something OUTSIDE the canvas changed the document. Bring the change in section by
  // section, so the writer's cursor survives it — see `patch.ts` for the rules, including
  // when a wholesale re-parse is still the right answer. The studio's own undoable acts do not
  // wait for this: they land as they are made (`CanvasHistory.land`), each a step of the
  // editor's history, and come back here as echoes. What is left is a change with no step of
  // its own: another tab's, or the project's language.
  //
  // Ordinary typing must never come through here at all: that is the echo guard's job.
  const source = wiring.doc
  const marker = wiring.marker
  // The markers are drawn from `marker`, so a new one (the project's language moved,
  // ADR 0243 §2) redraws them even when the document itself did not change.
  const drawnMarkerRef = useRef(marker)
  useEffect(() => {
    const view = viewRef.current
    // A shared document's page is never patched from here: the studio's own changes reach
    // the shared state through the storage door, and the page follows that state (S-6a).
    if (!view || !source || sharedRef.current) return
    const markerMoved = drawnMarkerRef.current !== marker
    drawnMarkerRef.current = marker
    // The guard (ADR 0153, Unit 3): on an ordinary keystroke the returning document
    // matches the snapshot the dispatch just pushed out, field by field, and nothing
    // below runs. Anything else — a replace, a take swap, a restore, a role change —
    // mismatches and is patched in.
    //
    // The document that comes back is looked for among every write still on its way, the
    // newest first (D-B12). The writes before the one it matches have been passed, and go.
    // One limit, known and left: an outside change that puts back, letter for letter, a
    // write the page has since moved past, in the same React update as that later write,
    // reads as that write's late echo.
    if (!markerMoved) {
      const written = writtenRef.current
      for (let at = written.length; at--; ) {
        if (canvasSnapshotsMatch(written[at]!, source)) {
          written.splice(0, at)
          // Words selected before the studio had the document the page shows are read again.
          if (!view.state.selection.empty) publishBodySelection()
          return
        }
      }
    }
    hearTheCaret()
    // A new rule for the role's word redraws the markers even when nothing else moved.
    if (!land(source) && markerMoved) view.dispatch(view.state.tr)
    // The snapshot is taken from the PAGE, not from what arrived: it has to say what
    // the canvas is actually holding, or the next echo test would be answering about a
    // document nobody is looking at.
    writtenRef.current = [snapshotProse(view.state.doc)]
  }, [source, marker, land, publishBodySelection])

  // The caret's margin from the window's edges follows the phone's bars as they come and go.
  const marginTop = wiring.scrollMargin?.top
  const marginBottom = wiring.scrollMargin?.bottom
  useEffect(() => {
    const view = viewRef.current
    if (!view || marginTop === undefined || marginBottom === undefined) return
    view.setProps({ scrollMargin: { top: marginTop, bottom: marginBottom, left: 5, right: 5 } })
  }, [marginTop, marginBottom])

  /**
   * THE CARET COMES BACK OVER THE KEYBOARD (`phone-keyboard-findings.md` §4 point 6). A
   * phone's keyboard shrinks only the visual viewport, and the line the writer tapped or is
   * writing can end up under it. ProseMirror measures against the visual viewport, so bringing
   * the selection into view puts the caret above the new foot, the `scrollMargin` above clear
   * of the bars. Only where the page keeps such a margin (a phone's page, which scrolls the
   * window); the desk's page has its own scroller.
   *
   * Asked when the keyboard rises (the visual viewport's resize) and when the caret moves
   * (`selectionchange`): the keyboard can rise as the tap's focus lands, before the tap has
   * put the caret where the finger was. A frame later, and only while the caret is outside
   * the room, so typing in view dispatches nothing.
   */
  const keepsMargin = marginTop !== undefined
  useEffect(() => {
    const viewport = window.visualViewport
    if (!keepsMargin || !viewport) return
    let frame = 0
    const reveal = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const view = viewRef.current
        if (!view?.hasFocus()) return
        const margin = wiringRef.current.scrollMargin ?? { top: 0, bottom: 0 }
        // The room as ProseMirror measures it (`windowRect`): the visual viewport from 0.
        const caret = view.coordsAtPos(view.state.selection.head)
        if (caret.bottom > viewport.height - margin.bottom || caret.top < margin.top) {
          view.dispatch(view.state.tr.scrollIntoView())
        }
      })
    }
    viewport.addEventListener('resize', reveal)
    document.addEventListener('selectionchange', reveal)
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener('resize', reveal)
      document.removeEventListener('selectionchange', reveal)
    }
  }, [keepsMargin])

  // The studio changed what it wants DRAWN (a find match moved, Focus went on, a take
  // was recorded). Put the new box in place and nudge the editor with an empty
  // transaction — the writing is untouched, so this only repaints the decorations and
  // never disturbs the caret. Only when the summary actually changed, so an ordinary
  // React render costs nothing.
  const chromeKey = chromeSignature(wiring.chrome)
  useEffect(() => {
    chromeBox.current = wiringRef.current.chrome
    const view = viewRef.current
    if (!view) return
    hearTheCaret()
    view.dispatch(view.state.tr)
  }, [chromeKey])

  // Walk the current match into view, the way every find bar does. The writer's cursor
  // is in the find field, so this must move the PAGE, not the caret — hence scrolling
  // the highlight's own element rather than dispatching a selection.
  //
  // It runs AFTER the repaint above (effects fire in the order they are written, and
  // the nudge redraws synchronously), so the element it looks for is already there.
  const current = wiring.chrome.find?.current ?? -1
  const currentMatch = current >= 0 ? wiring.chrome.find?.matches[current] : undefined
  const currentKey = currentMatch
    ? `${currentMatch.sectionId}.${currentMatch.field}.${currentMatch.start}`
    : ''
  useEffect(() => {
    if (!currentKey) return
    const view = viewRef.current
    if (!view) return
    const el = view.dom.querySelector<HTMLElement>(`.${FIND_CURRENT_CLASS}`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [currentKey])

  const focusSection = useCallback((id: string, options?: FocusSectionOptions) => {
    const view = viewRef.current
    if (!view) return
    focusSectionOn(view, id, options)
  }, [])

  const readBodySelection = useCallback((): CanvasBodySelection | null => {
    const view = viewRef.current
    const source = wiringRef.current.doc
    return view && source ? readCanvasBodySelection(view.state, source) : null
  }, [])

  /**
   * The nearest INSERTION POINT to the writer's current attention — the collapsed
   * caret, or the END of a live selection when one exists. A breath mark (ADR 0091
   * piece 2) is a POINT, not a span, so unlike `readBodySelection` it never refuses a
   * collapsed caret: it is the one gesture in the manuscript that WANTS one.
   */
  const readInsertPoint = useCallback((): { sectionId: string; position: number } | null => {
    const view = viewRef.current
    if (!view) return null
    const at = bodyOffsetAt(view.state, view.state.selection.to)
    return at ? { sectionId: at.sectionId, position: at.offset } : null
  }, [])

  /**
   * Put the writer on a body range — or, when the range is collapsed, put the caret AT
   * that point. `matchRanges` drops a zero-width span on purpose (the same rule a
   * formatting span follows), so a point takes `bodyPointPosition`, the breath mark's
   * own arithmetic. Found by the 2026-09-12 walk of ADR 0230: `focus(id, end, end)` after
   * an inserted passage matched nothing, did nothing, and the next passage landed before
   * the last.
   */
  const focusBodyRange = useCallback((
    sectionId: string,
    start: number,
    end: number,
    // `quiet`: move the selection and nothing else — no scroll, no focus. For a caret
    // advanced behind a project view, where the writer is looking at a source and must
    // keep their place in it; the manuscript's caret still waits after the words.
    // `title`: the offsets are the section's title's, not its body's (a name's place, VD-2).
    options?: { quiet?: boolean; title?: boolean },
  ) => {
    const view = viewRef.current
    if (!view) return
    const land = (tr: Transaction): void => {
      if (options?.quiet) {
        view.dispatch(tr)
        return
      }
      view.dispatch(tr.scrollIntoView())
      view.focus()
    }
    if (end <= start) {
      const pos = bodyPointPosition(view.state.doc, sectionId, start)
      if (pos === null) return
      land(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos)))
      return
    }
    const ranges = matchRanges(view.state.doc, { sectionId, field: options?.title ? 'title' : 'body', start, end })
    const first = ranges[0]
    const last = ranges.at(-1)
    if (!first || !last) return
    land(view.state.tr.setSelection(TextSelection.between(view.state.doc.resolve(first.from), view.state.doc.resolve(last.to))))
  }, [])

  const measureBodyRange = useCallback((sectionId: string, start: number, end: number) => {
    const view = viewRef.current
    if (!view) return null
    const ranges = matchRanges(view.state.doc, { sectionId, field: 'body', start, end })
    const first = ranges[0]
    const last = ranges.at(-1)
    if (!first || !last) return null
    try {
      return { top: view.coordsAtPos(first.from).top, bottom: view.coordsAtPos(last.to).bottom }
    } catch {
      // A DOM with no layout (a test's) cannot say where a position is; the caller falls
      // back to the section's own box.
      return null
    }
  }, [])

  const copySelection = useCallback(() => copyCanvasSelection(viewRef.current), [])
  const cutSelection = useCallback(() => cutCanvasSelection(viewRef.current), [])
  const deleteSelectionOnCanvas = useCallback(() => deleteCanvasSelection(viewRef.current), [])
  const selectAllOnCanvas = useCallback(() => selectAllOnCanvasView(viewRef.current), [])
  const pasteFromClipboard = useCallback((plain?: boolean) => pasteIntoCanvas(viewRef.current, { plain }), [])

  const placeCaretNear = useCallback((x: number, y: number): boolean => {
    const view = viewRef.current
    return view ? placeCaretAtPoint(view, x, y) : false
  }, [])

  // There is deliberately no `activeMarks()` pull on the handle any more. It existed so
  // the page could ask "what is pressed?" after a tick it bumped by hand, and that tick
  // could not see a ⌘B at a caret (which changes the answer without changing the
  // selection or the document). One route now: the engine PUSHES through
  // `onActiveMarksChange`. Two routes to one fact is how they drift.
  /** One formatting act on the words selected, or at the caret. */
  const format = useCallback((make: (state: EditorState) => Transaction | null, options?: { quiet?: boolean }) => {
    const view = viewRef.current
    if (!view) return
    const atCaret = view.state.selection.empty
    const refocus = !options?.quiet
    // Focus FIRST for the caret case, and only if it is genuinely elsewhere.
    // `view.focus()` flushes the DOM observer, which can dispatch a selection
    // transaction — and a selection transaction NULLS `storedMarks`, so focusing after
    // the toggle would sometimes throw the pending mark silently away. Both formatting
    // surfaces preventDefault on mousedown, so this is normally already true.
    if (refocus && atCaret && !view.hasFocus()) view.focus()
    const tr = make(view.state)
    if (!tr) return
    view.dispatch(tr)
    // Over a selection the caret has not moved and the writer is looking at the words
    // they just marked; put them back in the writing. At a caret focus was settled above.
    // Not `quiet`: the phone's Format sheet stands in the keyboard's place, so refocusing
    // would raise the keyboard under it (the caret returns when the sheet closes).
    if (refocus && !atCaret) view.focus()
  }, [])

  const toggleMark = useCallback(
    (kind: TextMarkKind, value?: string, options?: { quiet?: boolean }) => format((state) => markToggleTransaction(state, kind, value), options),
    [format],
  )

  // Clear text formatting (ADR 0245 §3), in the same focus order for the same reason:
  // a focus after the caret case would null the stored marks it has just set.
  const clearFormatting = useCallback((options?: { quiet?: boolean }) => format(clearFormattingTransaction, options), [format])

  /**
   * Set the direction, the Arabic or "Do not check" of every paragraph the selection touches
   * (ADR 0175, ADR 0257 VD-18). A collapsed caret sets the one paragraph it sits in, which is
   * how Word, Docs and Pages all behave: these are paragraph properties, so a caret in the
   * paragraph is enough to name it.
   */
  const setParagraph = useCallback((settings: ParagraphChange, options?: { quiet?: boolean }) => {
    const view = viewRef.current
    if (!view) return
    const tr = paragraphTransaction(view.state, settings)
    if (tr) view.dispatch(tr)
    // The keyboard goes back to the writing either way: a mouse click on the button took
    // it, and a paragraph already set to the pressed direction is still a press. Not from
    // the phone's Format sheet (`quiet`, `toggleMark`'s own reason above).
    if (!options?.quiet) view.focus()
  }, [])

  /**
   * The writing takes the keyboard back, the caret or the selection where it was: a sheet
   * that stood in the keyboard's place has closed (the phone design's §6.6).
   */
  const focusWriting = useCallback(() => {
    viewRef.current?.focus()
  }, [])

  /**
   * Bring the caret into the page's view: the phone's frame has just shrunk to the room
   * above the keyboard, and the line being written may now sit under its foot.
   */
  const revealCaret = useCallback(() => {
    const view = viewRef.current
    if (view?.hasFocus()) view.dispatch(view.state.tr.scrollIntoView())
  }, [])

  /**
   * The two ways an open "@" menu ends (ADR 0145).
   *
   * `take` removes the typed `@` and its filter — the characters were a way of reaching
   * a command, never words in the script — and returns true when there was something to
   * remove, so the page only runs the chosen command on a menu that was really open.
   * Over HELD words (addendum 2) it removes nothing, because nothing was ever typed into
   * the script, and the selection survives on purpose: the row about to run is an act on
   * exactly those words. `leave` closes and touches nothing, which is Escape — the
   * literal-`@` route at a caret, and simply "keep my words" over a held range.
   *
   * Both put the keyboard back in the writing: the menu never held it (that is what an
   * inline menu is), but a mouse click on a row can still have moved it.
   */
  const takeAtMenu = useCallback((): boolean => {
    const view = viewRef.current
    if (!view) return false
    const trigger = atMenuTrigger(view.state)
    if (!trigger) return false
    view.dispatch(commitTransaction(view.state, trigger))
    view.focus()
    return true
  }, [])

  const leaveAtMenu = useCallback(() => {
    const view = viewRef.current
    if (!view) return
    if (atMenuTrigger(view.state)) view.dispatch(cancelTransaction(view.state))
    view.focus()
  }, [])

  const enterAtEntry = useCallback((actId: string) => {
    const view = viewRef.current
    if (!view) return
    if (!atMenuTrigger(view.state)) return
    view.dispatch(enterEntryTransaction(view.state, actId))
    // The keyboard stays in the writing — that is what an inline entry IS — but a
    // mouse could have highlighted the row that Tab then chose.
    view.focus()
  }, [])

  return {
    mountRef,
    viewRef,
    focusSection,
    readBodySelection,
    readInsertPoint,
    focusBodyRange,
    measureBodyRange,
    placeCaretNear,
    toggleMark,
    clearFormatting,
    setParagraph,
    focusWriting,
    revealCaret,
    takeAtMenu,
    leaveAtMenu,
    enterAtEntry,
    cut: cutSelection,
    copy: copySelection,
    paste: pasteFromClipboard,
    deleteSelection: deleteSelectionOnCanvas,
    selectAll: selectAllOnCanvas,
  }
}

/**
 * TURN ONE OF THE FIVE MARKS ON OR OFF (ADR 0035), as a transaction and nothing else.
 *
 * Exported standalone for the same reason `focusSectionOn` is: it is the whole of the
 * behaviour, and it can then be proved against a real `EditorView` without going through
 * React. The hook's `toggleMark` is a thin wrapper that adds focus handling.
 *
 * Returns null when there is nowhere to act — no such mark, or a collapsed caret that is
 * not in a body paragraph (the document title and a section heading carry no formatting).
 *
 * ── THE CARET BRANCH IS THE ONE F5 ADDED ───────────────────────────────────────
 *
 * Press B, then write in bold. Until F5 every formatting route in this studio required
 * words already in hand, which is the deviation — six text systems have a NAME for this
 * state, and the studio's own research corpus now lists them.
 *
 * The mechanism is ProseMirror's own `storedMarks`, "a set of marks to apply to the next
 * input", and NOT a pending-marks map of ours. ADR 0035 stores a mark as a SPAN beside
 * the plain body string, which reads as if the engine could not hold one — but
 * `schema.ts` declares all five as real marks and `sync.ts` converts only at the
 * round-trip boundary, so inside the editor ProseMirror already knows the whole answer.
 * A second copy would have to be re-synchronised on every caret move, undo, patch and
 * section swap, and would be wrong the first time one was missed.
 *
 * Two things it gets for free, both of them the standard behaviour:
 *  · It CLEARS ITSELF when the caret moves. ProseMirror keeps a transaction's stored
 *    marks only when the new selection is still a text cursor, and `setSelection` nulls
 *    them outright — so there is no clearing code here, and none to forget.
 *  · Turning a mark OFF inside a run really splits it. `removeStoredMark` writes an
 *    EMPTY stored set (not null), so the next character is plain, and the character
 *    after that inherits from the plain one.
 */
/** What to set on a paragraph. A value of its own default ('' and false) takes the setting off. */
export interface ParagraphChange {
  dir?: 'rtl' | 'ltr' | ''
  /** Which Arabic it is in: a tag of the pack's `ARABIC_REGISTERS`. */
  lang?: string
  /** "Do not check". */
  unchecked?: boolean
}

/** What the paragraphs the selection touches are set to: each value where it is true of all of
 *  them (`lang`, of all the Arabic ones), and its default where they differ. */
export interface ParagraphState {
  dir: 'rtl' | 'ltr' | null
  lang: string
  unchecked: boolean
  /** One of them is Arabic, so there is something to say the variety of. */
  arabic: boolean
  /** False where there is no body paragraph to set: the title and a section heading carry none. */
  available: boolean
}

export const NO_PARAGRAPH: ParagraphState = { dir: null, lang: '', unchecked: false, arabic: false, available: false }

const isArabic = (node: PMNode) => languageOfText(node.textContent, '') === 'ar'

/**
 * Set, or take off, what `settings` names on every paragraph the selection touches (ADR 0175;
 * ADR 0257 VD-18), as a transaction the caller dispatches. Which Arabic is said of the Arabic
 * ones alone. Exported and pure for the same
 * reason `markToggleTransaction` below is: the interesting behaviour is which nodes it
 * touches and when it declines to make one, and that is testable without a view.
 *
 * A collapsed caret sets the one paragraph it sits in, which is how Word, Docs and Pages
 * all behave: direction is a paragraph property, so a caret inside the paragraph is
 * enough to name it. Null when nothing would change, so a press on a paragraph already
 * set that way costs no history step.
 */
export function paragraphTransaction(state: EditorState, settings: ParagraphChange): Transaction | null {
  const { from, to } = state.selection
  const tr = state.tr
  let touched = false
  state.doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name !== 'paragraph') return
    if (settings.lang && !isArabic(node)) return
    if (Object.entries(settings).every(([name, value]) => node.attrs[name] === value)) return
    tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...settings })
    touched = true
  })
  return touched ? tr : null
}

export function markToggleTransaction(
  state: EditorState,
  kind: TextMarkKind,
  value?: string,
): Transaction | null {
  const type = canvasSchema.marks[kind]
  if (!type) return null
  // A colour menu's "No colour" row (ADR 0245 §4): not a toggle, a removal — the colour
  // comes off the words, or off the next letters at a caret, whatever it was.
  if (value === NO_COLOUR) {
    if (state.selection.empty) return bodyCursor(state) ? state.tr.removeStoredMark(type) : null
    return state.tr.removeMark(state.selection.from, state.selection.to, type).scrollIntoView()
  }
  // The same question either way: is this mark ALREADY what the next characters would
  // carry? For a valued kind a different swatch answers no, which is what turns "green
  // over blue" into a swap rather than a removal.
  const on = readActiveMarks(state).some(
    (mark) => mark.kind === kind && (value === undefined || mark.value === value),
  )
  const mark = value === undefined ? type.create() : type.create({ value })

  if (state.selection.empty) {
    if (!bodyCursor(state)) return null
    const pending = state.tr
    // No `scrollIntoView`: nothing moved, and no editor scrolls the page when you
    // merely arm a format.
    return on ? pending.removeStoredMark(type) : pending.addStoredMark(mark)
  }

  const { from, to } = state.selection
  const tr = state.tr
  // Always clear first. For a VALUED mark that is what makes one swatch over another a
  // swap rather than two marks fighting over the same characters; for the four plain
  // kinds it costs nothing.
  tr.removeMark(from, to, type)
  if (!on) tr.addMark(from, to, mark)
  return tr.scrollIntoView()
}

/**
 * CLEAR TEXT FORMATTING (ADR 0245 §3; `stepping-out-of-a-mark.md` element 2, Docs' ⌘\):
 * every one of the seven formatting kinds comes off, as a transaction the caller
 * dispatches, pure and exported for the reason `markToggleTransaction` above is.
 *
 * Over a selection the kinds come off its words. At a caret in the writing they come off
 * the next letters: the stored marks lose all seven, so the next thing typed is plain and
 * every pressed button lets go. A record about words (a comment and its kin) is not a mark
 * here, so it is never touched. Null where there is no writing to act on, as a toggle is.
 */
export function clearFormattingTransaction(state: EditorState): Transaction | null {
  const tr = state.tr
  if (state.selection.empty) {
    if (!bodyCursor(state)) return null
    for (const name of CANVAS_MARK_NAMES) tr.removeStoredMark(canvasSchema.marks[name])
    return tr
  }
  const { from, to } = state.selection
  for (const name of CANVAS_MARK_NAMES) tr.removeMark(from, to, canvasSchema.marks[name])
  return tr.scrollIntoView()
}

/**
 * WHAT THE FORMATTING BUTTONS DRAW AS PRESSED — two questions, one answer (F5).
 *
 * Over a SELECTION: the marks that cover EVERY character of it — the familiar rule that
 * a partly-bold selection reads as "not bold", so the first press makes all of it bold.
 * `doc.rangeHasMark` answers "any", which is the other question.
 *
 * At a CARET: `state.storedMarks ?? $cursor.marks()`. That is not a lookalike of the
 * engine's own rule, it is LITERALLY the expression `Transaction.insertText` and
 * `replaceSelectionWith` use to decide what to mark the next inserted text with
 * (prosemirror-state 1.4.4). Reading the same expression the engine will act on is what
 * makes it impossible for the button to claim one thing and typing to do another — and
 * it is why there is no second pending-state store anywhere in this file.
 */
/**
 * WHAT THE PARAGRAPH'S CONTROLS SHOULD SHOW (ADR 0175, ADR 0257 VD-18).
 *
 * `available` is false wherever there is no body paragraph in reach — the document
 * title and a section heading are not paragraphs and carry no direction of their own, so
 * the buttons grey there rather than acting on something out of view.
 *
 * Over a selection spanning paragraphs set differently, `dir` is null: no single value is
 * true of all of them, so neither button draws as pressed, and pressing one sets them
 * all — the same answer Word gives for a mixed selection.
 */
export function readParagraphState(state: EditorState): ParagraphState {
  const { from, to } = state.selection
  const all: PMNode[] = []
  state.doc.nodesBetween(from, to, (node) => {
    if (node.type.name === 'paragraph') all.push(node)
  })
  const arabic = all.filter(isArabic)
  const shared = (nodes: PMNode[], name: string): unknown => {
    const value: unknown = nodes[0]?.attrs[name]
    return nodes.every((node) => node.attrs[name] === value) ? value : undefined
  }
  const dir = shared(all, 'dir')
  return {
    dir: dir === 'rtl' || dir === 'ltr' ? dir : null,
    lang: (shared(arabic, 'lang') as string | undefined) ?? '',
    unchecked: shared(all, 'unchecked') === true,
    arabic: arabic.length > 0,
    available: all.length > 0,
  }
}

export function readActiveMarks(state: EditorState): { kind: TextMarkKind; value?: string }[] {
  const { from, to, empty } = state.selection
  if (empty) {
    const $cursor = bodyCursor(state)
    if (!$cursor) return []
    const pending = state.storedMarks ?? $cursor.marks()
    const caretMarks: { kind: TextMarkKind; value?: string }[] = []
    for (const kind of CANVAS_MARK_NAMES) {
      const type = canvasSchema.marks[kind]
      const found = type && type.isInSet(pending)
      if (!found) continue
      const attr = typeof found.attrs.value === 'string' ? found.attrs.value : undefined
      caretMarks.push(attr ? { kind, value: attr } : { kind })
    }
    return caretMarks
  }
  const out: { kind: TextMarkKind; value?: string }[] = []
  for (const kind of CANVAS_MARK_NAMES) {
    const type = canvasSchema.marks[kind]
    if (!type) continue
    let covered = true
    let value: string | undefined
    state.doc.nodesBetween(from, to, (node, pos) => {
      if (!covered || !node.isText) return
      // Only the part of this text node actually inside the selection counts.
      if (pos + node.nodeSize <= from || pos >= to) return
      const found = node.marks.find((mark) => mark.type === type)
      if (!found) {
        covered = false
        return
      }
      const attr = typeof found.attrs.value === 'string' ? found.attrs.value : undefined
      if (value === undefined) value = attr
      else if (value !== attr) value = ''
    })
    if (covered) out.push(value ? { kind, value } : { kind })
  }
  return out
}
