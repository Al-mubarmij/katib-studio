/**
 * Precedent: reference/patterns/the-reading-pane-beside-the-editor.md, the pane beside
 * the writing (Scrivener's copyholder: one document, its title on a header bar that
 * stays, the body scrolling alone under it, an open-in-full and a close on the header);
 * reference/patterns/a-materials-own-page.md, the material's own page (its name renamed
 * in place, the document read, where it came from below it, then the keywords and the
 * links taken from it); reference/patterns/linking-a-passage-to-the-writing.md, the
 * studio's exact link and its states; reference/patterns/an-attached-file-in-a-list.md,
 * the acts on a material behind its ⋮; reference/patterns/the-window-splitter.md, the
 * divider; reference/patterns/a-claim-that-needs-its-source.md, its
 * kind; and reference/patterns/acting-on-words-selected-in-a-source.md, the acts that
 * appear at words selected in the source (Zotero's reader popup). ADR 0244 rebuilt this
 * file from those records, and every word it shows is in one of them (ADR 0237).
 */
/**
 * THE RESEARCH READING SURFACE (ADR 0031; ADR 0040; rebuilt by ADR 0244 §3).
 *
 * One material, in two places:
 *
 *  - **`MaterialView`**, the material's own page in the middle of the editor, opened from
 *    its row in the tree or by "Open in full".
 *  - **`PaneMaterial`**, one material in the pane beside the writing. The pane itself,
 *    its divider, its list of every material and its empty state, is `ReadBesidePane.tsx`,
 *    which is fetched with this and hands the list in as the `switcher` (the owner,
 *    2026-09-26: the Materials button opens the materials without the Navigator).
 *
 * THE FRAME IS THE DOCKS' FRAME. The pane never scrolls: a dock's header that stays (the
 * material's name, Open in full, its ⋮ and Close) over one
 * scrolling body, with the divider a sibling of both (`materials.css`). While a link
 * waits for its words, its band sits between the header and the body, outside the
 * scroll, so the button that finishes it is in view wherever the writer has scrolled to.
 *
 * THE ACTS ON WORDS ARE AT THE WORDS (`actsOnWords.tsx`, fetched the first time they
 * show): select words in the source and "+ keyword" and "Insert into the writing" appear
 * beside them, Zotero's reader popup (`patterns/acting-on-words-selected-in-a-source.md`).
 * No bar holds them.
 *
 * THE BODY IS A PAGE, NOT A TEXT BOX (`MaterialPage`). It is read, and words in it are
 * selected with the mouse or, since the page takes a caret, with the keyboard; nothing
 * typed changes it. "Edit" (on its ⋮) makes it editable, Scrivener's "While you can edit
 * text in copyholders, that's not their primary usage" as an act rather than a resting
 * state. The edit ends the way any text field's does, with no button of its own: a click
 * away, or Escape. Text pasted into an empty material is the page at once, so its words
 * can be selected and acted on with no step between (the owner, 2026-09-26). A selection is a DOM range, and `pageText.ts` turns it
 * into the offsets into `material.body` every anchor has always been measured in, by the
 * grapheme rule the `<textarea>` used (ADR 0020).
 *
 * Nothing here imports, fetches, clips, matches or checks anything.
 */
import { alphabetical } from '@/shared/words'
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import {
  isolateAuto,
  sourcesOf,
  type MarkedPassage,
  type MaterialItem,
  type MaterialPassageLink,
  type MaterialSource,
} from '@katib/core'
import { MATERIAL_KINDS } from '@katib/packs'
import { autoDir, Bidi, cn, fieldDir, quotesApart, sideOf, whole, Words } from '@katib/ui'
import type { PageNaming } from '@/features/session/materialsHere'
import { ChoiceRow } from '../InspectorTab'
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  CloseSmallIcon,
  MoreIcon,
  OpenInFullIcon,
} from '@/shared/icons'
import { chooseFile } from '@/shared/chooseFile'
import { isTableFile, recordingType } from '@/shared/clientFile'
import { useKebabMenu, withoutOrphanSeparators } from '@/shared/overflowCollapse'
import { Tooltip } from '@/shared/Tooltip'
import { useProjectWrites, useWrites } from '@/shared/projectLimit'
import { OfMaterial } from './ofMaterial'
import { useInlineRename } from '@/shared/useInlineRename'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { ContextMenu } from '../ContextMenu'
import type { MenuBarItem } from '../MenuBar'
import type { DraggedSource } from '../sourceDrag'
import { useType } from '../typeParts'
import { FactsDot } from '@/shared/FactsDot'
import { graphemeSafe, linkedInPage, useLinkPress, withFound } from './drawnWords'
import { withEveryPage, type PageOf } from './everyPage'
import { fileFacts } from './fileFacts'
import { InsertPassageButton } from './InsertPassageButton'
import { materialName } from './materialName'
import { plainTextOf, selectInPage, selectionIn } from './pageText'
import { useWordsPart } from './wordsPart'
import { webAddressHref } from './webAddress'
import './materials.css'

export { materialName }

/** The acts on words selected in the source and the band a waiting link takes them in:
 *  fetched the first time either shows (`actsOnWords.tsx`, ADR 0129's budget). */
const SelectionActs = lazy(() => import('./actsOnWords').then((m) => ({ default: m.SelectionActs })))
/** A spreadsheet's rows, and a recording's controls (ADR 0259 point 4), each fetched with the first of them. */
const MaterialTable = lazy(() => import('./MaterialTable'))
const LiveWords = lazy(() => import('../compare/LiveWords'))
const RecordingPlayer = lazy(() => import('./RecordingPlayer'))
const LinkingBanner = lazy(() => import('./actsOnWords').then((m) => ({ default: m.LinkingBanner })))
/** What the editor page hands a material's page on a phone (ADR 0247 P2G). */
export interface PhoneMaterialSeam {
  /** The page's Back: the list it was opened from, the document, or the project. */
  back: TopBarBack
  /** Opened over the document ("Open in full" from the sheet beside it): the page holds its
   *  own history entry, so the system's Back returns to the document, as its Back does. */
  pushed: boolean
  /** The bar's second line, the project's state words ("View only", "Offline"), while any. */
  subtitle?: string
  /** "Read beside the script": the document's screen, this material in its sheet. */
  readBeside: (materialId: string) => void
  /** Why this person may not change the project, or null (`roleLimits.ts`). */
  editLimit: string | null
  /** The field a material just added opens with the keyboard in (ADR 0244 §2). */
  takeFocus?: 'body' | 'address' | null
  onFocusTaken?: () => void
}

/** Words picked out of a material's body: two offsets into `material.body`. */
export interface PageSelection {
  start: number
  end: number
}

/**
 * Words to show in the body: the way back from a link (ADR 0244 §5) or a keyword's "Go
 * to the words". The token is what lets the SAME words be shown twice: the offsets alone
 * would be an unchanged value and nothing would run again.
 */
export interface PageReveal extends PageSelection {
  token: number
}

export interface MaterialReaderProps {
  material: MaterialItem
  /**
   * What this kind of project calls its main document in a sentence: "script" in a
   * video job, "message" in a campaign (`documentWordFor`, pack data).
   */
  documentWord: string
  /** Patch the record: one route, one undo ledger. */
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
  /** The passages of this Material carrying keywords (ADR 0228), and every keyword in hand. */
  markedPassages: readonly MarkedPassage[]
  keywordSuggestions: readonly string[]
  onMarkPassage: (materialId: string, start: number, end: number, keyword: string) => void
  onUnmarkPassage: (passageId: string, keyword: string) => void
  /** Put these words of this Material into the writing, cited (ADR 0230). */
  onInsertPassage: (materialId: string, start: number, end: number) => void
  /** Words of the text were lifted, to be dropped in the writing (ADR 0257 VD-21). A phone's page
   *  does not ask: its way is Insert. */
  onDragSource?: (source: DraggedSource) => void
  /** Why there is nowhere to put them right now, or `null` (ADR 0047). */
  insertUnavailableReason: string | null
  /** The sources this Material rests on, as many as it does (ADR 0170). */
  onAddSource: (materialId: string) => void
  onEditSource: (materialId: string, sourceId: string, text: string) => void
  onRemoveSource: (materialId: string, sourceId: string) => void
  /** Move one source row by `delta` places: −1 up, +1 down. */
  onMoveSource: (materialId: string, sourceId: string, delta: number) => void
  /** Take the material out of the project; ⌘Z brings it back (ADR 0244 §6). */
  onRemove: (materialId: string) => void | Promise<boolean>
  /** Ask to delete it for good (C9-4); left out where the person may not, who has no such act. */
  onDeleteForGood?: (materialId: string) => void
  /** What the project's other pages link and mark in its materials, and the way to one of them. */
  elsewhere?: readonly PageNaming[]
  onOpenPage?: (pageId: string, sectionId: string, words?: { start: number; end: number }) => void
  /** What a material that keeps its file can do with it (ADR 0244 §1). */
  fileActs: MaterialFileActs
  /** Bumped when a link starts, so the body takes the caret. */
  focusToken: number
  /** Words to show in the body, from outside it: the way back (ADR 0244 §5). */
  reveal?: PageReveal | null
}

export interface MaterialPatch {
  title?: string
  body?: string
  /** A material added from a web address: its address (ADR 0244 §2). */
  address?: string
  /** What kind of source it is, or none (ADR 0257 VD-15). */
  kind?: string
}

/** The acts on a kept file (`an-attached-file-in-a-list.md` rows 6, 8 and 9; ADR 0244 §1). */
export interface MaterialFileActs {
  /** Open the file in a new tab, in the browser's own viewer. */
  open: (materialId: string) => void
  /** Save the file back to the computer, as it was received. */
  download: (materialId: string) => void
  /** Take a new file in its place; the old version stays as a material of its own. */
  replace: (materialId: string, file: File) => void
}

/**
 * Whether the writer can change a material's text. A material that keeps the file it was
 * made from is kept as received: its text is what the studio read from the file, and
 * changing it would part the two (ADR 0244 §1 and §3). A recording's is the exception: the
 * studio reads no words from it, so its transcript is the writer's (ADR 0259 point 4). Every
 * other material's text is the writer's own, but for a count written out: it is the proof of a sentence, as it stood on
 * its day (ADR 0261).
 */
export const materialEditable = (material: MaterialItem): boolean => (!material.file || recordingType(material.file) !== null) && !material.proof

/** Where a recording's words are typed or pasted: the studio reads none from it. */
const TRANSCRIPT = 'Transcript'

/* ---- the body: a page read, or edited as an act ------------------------------- */

const NO_LINKS: readonly MaterialPassageLink[] = []

/** A recording's controls, where the material is one: a line at the desk, the foot of a phone's screen or sheet. */
export function MaterialPlayer({ material, place }: { material: MaterialItem; place: 'line' | 'foot' | 'sheet' }) {
  if (!material.file || recordingType(material.file) === null) return null
  return (
    // Its room is held, so the words under it stay where they are when it comes.
    <Suspense fallback={place === 'line' ? <div className="mr-player" aria-hidden="true" /> : null}>
      <RecordingPlayer key={material.file.key} material={material} place={place} />
    </Suspense>
  )
}

export interface MaterialPageProps {
  /** The words in hand were lifted; null where an anchor cannot hold them. */
  onDragWords?: (words: { start: number; end: number; text: string } | null) => void
  /**
   * A phone reads a source without a caret: the read page takes no focus, so selecting words
   * in it never raises the keyboard (ADR 0247 P2G). Its words are selected by a held finger
   * and its handles, the system's own selection.
   */
  phone?: boolean
  /** On a phone, the row of a table that is open, by its number, and the way to open one or go back to the list. */
  row?: number | null
  onRow?: (row: number | null) => void
  /**
   * The links taken from this source (ADR 0020): their source ends are underlined in the
   * text as their script ends are in the writing (`marks.css`'s `.pc-source-passage`), and
   * lead to the other end: a tap on a phone, where the read page has no caret, and ⌘-click
   * or Ctrl+click at the desk, as the writing's own marks open (ADR 0247 P2G).
   */
  links?: readonly MaterialPassageLink[]
  onOpenLink?: (link: MaterialPassageLink) => void
  material: MaterialItem
  /** The mount's own DOM-id prefix, so the pane and the page never share an id. */
  idPrefix: string
  editing: boolean
  onEdit: MaterialReaderProps['onEdit']
  /** Told the words in hand as they change; a stable setter. */
  onSelectionChange: (selection: PageSelection | null) => void
  reveal: PageReveal | null
  focusToken: number
  /** Escape in the read page: let go of the words in hand, and the acts with them. */
  onDismissWords: () => void
  /** A press in the text starts a selection, and its release ends it. */
  onSelecting: (held: boolean) => void
  /** The edit ends: a click away, Escape, or text pasted into an empty material. */
  onEndEditing: () => void
  /** A press on an empty recording's own line begins its transcript. */
  onStartEditing: () => void
  /** Its words are set against the open page's (`compare/LiveWords.tsx`). */
  comparing?: boolean
}

/** The row that sets a text's words against the page's, for the material's own menu. A table and a recording are no page. */
export const compareWithPage = ({ file, body }: MaterialItem, state: ReaderState, documentWord: string): MenuBarItem[] =>
  state.editing || body.trim() === '' || (file && (isTableFile(file) || recordingType(file) !== null))
    ? []
    : [{ kind: 'action', id: 'material.compare', label: `Compare with the ${documentWord}`, checked: state.comparing, run: () => state.setComparing(!state.comparing) }]

/** A material's text where it is read: a table's rows, or its words. */
export function MaterialPage(props: MaterialPageProps) {
  const { file } = props.material
  if (file && isTableFile(file))
    return (
      <Suspense fallback={null}>
        <MaterialTable {...props} />
      </Suspense>
    )
  if (props.comparing)
    return (
      <Suspense fallback={null}>
        <LiveWords material={props.material} idPrefix={props.idPrefix} />
      </Suspense>
    )
  return <WordsPage {...props} />
}

function WordsPage({
  material,
  idPrefix,
  editing,
  onEdit,
  onSelectionChange,
  reveal,
  focusToken,
  onDismissWords,
  onSelecting,
  onEndEditing,
  onStartEditing,
  links = NO_LINKS,
  onOpenLink,
  onDragWords,
  phone = false,
}: MaterialPageProps) {
  const Own = useType()?.parts.Material
  const edits = useProjectWrites()
  const Drawn = useWordsPart(material)
  const readRef = useRef<HTMLDivElement>(null)
  const editRef = useRef<HTMLDivElement>(null)
  /** The text this page last saved, so an undo from outside is told from the writer's own typing. */
  const typedRef = useRef<string | null>(null)
  /** Remounts the read page if anything typed got past the guard below. */
  const [restored, setRestored] = useState(0)
  const body = material.body

  // Words lifted out of the text are copied, never moved, out of the read page; while the text is
  // edited a drag inside it still moves them.
  const onDragStart = (event: ReactDragEvent<HTMLElement>) => {
    const root = event.currentTarget
    const text = editing ? plainTextOf(root) : body
    const found = selectionIn(root)
    if (!onDragWords || !found) return
    if (!editing) event.dataTransfer.effectAllowed = 'copy'
    const words = graphemeSafe(text, found)
    const taken = words && text.slice(words.start, words.end)
    onDragWords(words && taken?.trim() ? { ...words, text: taken } : null)
  }

  // The words in hand: set by a selection in THIS page, cleared by a caret in it, and
  // kept when the document's selection moves out of it (into the keyword field, onto a
  // button), the way a `<textarea>` kept its own.
  useEffect(() => {
    const onChange = () => {
      const root = editing ? editRef.current : readRef.current
      if (!root) return
      const found = selectionIn(root)
      if (found === undefined) return
      onSelectionChange(graphemeSafe(editing ? plainTextOf(root) : body, found))
    }
    document.addEventListener('selectionchange', onChange)
    return () => document.removeEventListener('selectionchange', onChange)
  }, [editing, body, onSelectionChange])

  // The read page takes a caret, so a keyboard selects words in it the way a mouse does;
  // nothing typed reaches it. `beforeinput` is the one event every way of changing the
  // text passes through (typing, deleting, pasting, dropping, cutting).
  useEffect(() => {
    const root = readRef.current
    if (!root || editing) return
    const refuse = (event: Event) => event.preventDefault()
    root.addEventListener('beforeinput', refuse)
    return () => root.removeEventListener('beforeinput', refuse)
  }, [editing, restored])

  // Editing: the page is the browser's own editable text, not a React child, so the caret
  // stays where the writer puts it. It starts from the body, and takes the body again
  // when it changes from outside (⌘Z).
  useEffect(() => {
    const root = editRef.current
    if (!editing || !root) return
    if (typedRef.current !== body) {
      root.textContent = body
      typedRef.current = body
    }
  }, [editing, body])
  useEffect(() => {
    if (editing) editRef.current?.focus()
    else typedRef.current = null
  }, [editing])

  // Starting a link puts the caret in the page, so the writer's next act is selecting.
  useEffect(() => {
    if (focusToken > 0) (editing ? editRef.current : readRef.current)?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusToken])

  const drawnLinks = useMemo(() => linkedInPage(links, body.length), [links, body.length])
  useLinkPress(readRef, drawnLinks, onOpenLink, phone, editing ? 'edit' : restored)

  // Showing words: the page scrolls them into view and selects them, so the acts on the
  // words in hand act on these (Zotero's "Show on Page").
  useEffect(() => {
    const root = readRef.current
    if (!reveal || editing || !root || reveal.end > body.length) return
    root.focus({ preventScroll: true })
    selectInPage(root, reveal.start, reveal.end)
    onSelectionChange(graphemeSafe(body, reveal))
    root.querySelector('.mr-page__found')?.scrollIntoView({ block: 'center' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal, Drawn])

  // The acts appear when the selection is made, not while it is being dragged out:
  // Zotero's popup comes with the finished selection, and one that appeared mid-drag
  // would stand in the pointer's path.
  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.button !== 0) return
    onSelecting(true)
    const release = () => {
      document.removeEventListener('pointerup', release, true)
      document.removeEventListener('pointercancel', release, true)
      onSelecting(false)
    }
    document.addEventListener('pointerup', release, true)
    document.addEventListener('pointercancel', release, true)
  }

  if (editing)
    return (
      <div
        key="edit"
        ref={editRef}
        id={`${idPrefix}-body`}
        role="textbox"
        aria-multiline="true"
        aria-label={`${materialName(material)} — the source’s text`}
        aria-placeholder={material.file ? TRANSCRIPT : 'Paste the research document here.'}
        tabIndex={0}
        contentEditable="plaintext-only"
        className="w-prose mr-page mr-page--editing"
        {...fieldDir(body, material.file ? TRANSCRIPT : 'Paste the research document here.')}
        onDragStart={onDragStart}
        onPointerDown={onPointerDown}
        onInput={(event) => {
          const text = plainTextOf(event.currentTarget)
          const firstPaste = typedRef.current === '' && event.nativeEvent.inputType === 'insertFromPaste'
          typedRef.current = text
          onEdit(material.id, { body: text })
          if (firstPaste && text) onEndEditing()
        }}
        onBlur={onEndEditing}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          onEndEditing()
        }}
      />
    )

  // A kept file the studio reads no text from (a PDF, an image) says what it is under its name:
  // its kind and size, and its own name only once the material is called something else
  // (`fileFacts.ts`); its ⋮ opens it.
  if (body === '' && material.file)
    return (
      <>
      <p className="w-meta mr-page__file">
        {fileFacts(material.file, materialName(material)).map((fact, index) => (
          <span key={`${index}-${fact}`}>
            {index > 0 ? <FactsDot /> : null}
            <Bidi>{fact}</Bidi>
          </span>
        ))}
      </p>
      {Own ? <Own material={material} phone={phone} /> : null}
      {materialEditable(material) && edits.limit === null ? (
        <button type="button" className="mr-page__transcript" onClick={onStartEditing}>
          {TRANSCRIPT}
        </button>
      ) : null}
      </>
    )
  if (body === '') return <p className="w-empty mr-page__empty">Paste the research document here.</p>

  const found = reveal && reveal.end <= body.length && reveal.end > reveal.start ? reveal : null
  const between = (from: number, to: number) => withFound(body, from, to, drawnLinks, found)
  const words = Drawn ? <Drawn material={material} words={between} /> : between(0, body.length)
  if (phone)
    return (
      <div key="read" ref={readRef} id={`${idPrefix}-body`} className="w-prose mr-page" {...autoDir(body)}>
        {words}
      </div>
    )
  return (
    <div
      key={`read-${restored}`}
      ref={readRef}
      id={`${idPrefix}-body`}
      role="textbox"
      aria-readonly="true"
      aria-multiline="true"
      aria-label={`${materialName(material)} — the source’s text`}
      tabIndex={0}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      className="w-prose mr-page"
      {...autoDir(body)}
      onInput={() => setRestored((count) => count + 1)}
      onDragStart={onDragStart}
      onPointerDown={onPointerDown}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !window.getSelection()?.toString()) return
        event.stopPropagation()
        onDismissWords()
      }}
    >
      {words}
    </div>
  )
}

/* ---- a material added from a web address: its address (ADR 0244 §2) ------------ */

/**
 * The address a material added from a web address keeps, typed or pasted in place and
 * opened from the ⋮ ("Open in new tab"). Like the material's name, it wears no label over
 * it: its name is for a screen reader. An address reads left to right in either language.
 * Enter ends it, and Escape before anything is given takes the blank material away again.
 */
function MaterialAddress({
  material,
  idPrefix,
  onEdit,
  onRemove,
}: {
  material: MaterialItem
  idPrefix: string
  onEdit: MaterialReaderProps['onEdit']
  onRemove: MaterialReaderProps['onRemove']
}) {
  const edits = useProjectWrites()
  if (material.address === undefined) return null
  const blank = !material.address.trim() && !material.title.trim() && !material.body.trim() && material.sources.length === 0
  return (
    <input
      id={`${idPrefix}-address`}
      className="mr-source__input mr-address"
      type="url"
      inputMode="url"
      dir="ltr"
      spellCheck={false}
      autoComplete="off"
      aria-label="Web address"
      value={material.address}
      {...edits.type((event) => onEdit(material.id, { address: event.target.value }))}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter') event.currentTarget.blur()
        else if (event.key === 'Escape' && blank) void onRemove(material.id)
      }}
    />
  )
}

/**
 * What this Material carries, read by keyword (ADR 0228). The writer does the grouping;
 * the studio counts and lists, and infers nothing (ADR 0004).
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
  pageOf,
}: {
  material: MaterialItem
  documentWord: string
  pageOf: PageOf
  marked: readonly MarkedPassage[]
  links: readonly MaterialPassageLink[]
  onUnmarkPassage: MaterialReaderProps['onUnmarkPassage']
  onGoToPassage: (passage: MarkedPassage) => void
  onInsertPassage: MaterialReaderProps['onInsertPassage']
  insertUnavailableReason: MaterialReaderProps['insertUnavailableReason']
}) {
  const edits = useWrites()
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
  const groups = [...byKeyword.keys()].sort(alphabetical([...byKeyword.keys()])).map((keyword) => [keyword, byKeyword.get(keyword)!] as const)
  return (
    <section className="mr-marks">
      <h3 className="w-card-title mr-marks__title">
        {groups.length} keyword{groups.length === 1 ? '' : 's'} in this source
      </h3>
      {groups.map(([keyword, rows]) => (
        <div key={keyword} className="mr-marks__group">
          <Words as="h4" className="w-label mr-marks__keyword">
            {keyword}
          </Words>
          <ul className="mr-marks__list" aria-label={`Passages marked ${keyword} in ${label}`}>
            {rows.map((passage, index) => (
              <li key={passage.id} className="mr-mark" data-marked-passage-id={passage.id}>
                <Words className="w-prose mr-mark__quote">“{passage.material.quote}”</Words>
                <p className="w-meta mr-mark__state">
                  {quotesApart(markState(passage, links, documentWord, pageOf))}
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
                  <InsertPassageButton
                    words={passage.material.quote}
                    reason={passage.material.state === 'attached' ? insertUnavailableReason : 'These words are not in the source any more.'}
                    onInsert={() => onInsertPassage(material.id, passage.material.start, passage.material.end)}
                  />
                  <button
                    type="button"
                    className="ed-control"
                    aria-label={`Remove keyword ${keyword} from “${passage.material.quote}” in ${label}`}
                    {...edits.press(() => onUnmarkPassage(passage.id, keyword))}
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

/** Where a link's words are: "In the script", or the page of that name. */
export const inPage = (page: string | undefined, documentWord: string): string => (page ? `In “${isolateAuto(page)}”` : `In the ${documentWord}`)

/** A marked passage's state, "Linked to the script" with it where the writing links the same words. */
export function markState(passage: MarkedPassage, links: readonly MaterialPassageLink[], documentWord: string, pageOf: PageOf): string {
  const state = passage.material.state === 'attached' ? 'Attached' : 'Detached'
  const linked = links.find((link) => link.material.start === passage.material.start && link.material.end === passage.material.end)
  if (!linked) return state
  const page = pageOf(linked.id)
  return `${state} · Linked to ${page ? `“${isolateAuto(page)}”` : `the ${documentWord}`}`
}

/** The state of a link's two ends: "Source attached · Script attached". */
export function linkState(link: MaterialPassageLink, documentWord: string): string {
  const end = (word: string, { state }: { state: 'attached' | 'detached' }) => `${word[0]!.toUpperCase()}${word.slice(1)} ${state}`
  return `${end('source', link.material)} · ${end(documentWord, link.manuscript)}`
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
  pageOf,
}: {
  material: MaterialItem
  documentWord: string
  pageOf: PageOf
  links: readonly MaterialPassageLink[]
  onJumpPassage: (link: MaterialPassageLink) => void
  onUnlinkPassage: (linkId: string) => void
  /** The words in hand, so a DETACHED source end can be re-pinned to them (ADR 0020). */
  selection: PageSelection | null
  onRepinPassage?: (linkId: string, materialId: string, start: number, end: number) => void
}) {
  const edits = useWrites()
  if (links.length === 0) return null
  const label = materialName(material)
  return (
    <section className="mr-links">
      <h3 className="w-card-title mr-links__title">
        {links.length} linked passage{links.length === 1 ? '' : 's'}
      </h3>
      <ul className="mr-links__list" aria-label={`Passage links for ${label}`}>
        {links.map((link, index) => (
          <li key={link.id} className="mr-link" data-passage-link-id={link.id}>
            <p className="mr-link__quote" dir={sideOf([link.material.quote])}>
              <span className="w-label">In this source</span>
              <Words className="w-prose">“{link.material.quote}”</Words>
            </p>
            <p className="mr-link__quote" dir={sideOf([link.manuscript.quote])}>
              <span className="w-label" dir="ltr">{quotesApart(inPage(pageOf(link.id), documentWord))}</span>
              <Words className="w-prose">“{link.manuscript.quote}”</Words>
            </p>
            {/* Both ends detach on their own, and a detached one says so (ADR 0020). */}
            <p className="w-meta mr-link__state">
              {linkState(link, pageOf(link.id) ? 'page' : documentWord)}
            </p>
            <div className="mr-link__actions">
              <button
                type="button"
                className="ed-control"
                aria-label={`Go to the ${pageOf(link.id) ? 'page' : documentWord} words linked from “${link.material.quote}”, link ${index + 1}`}
                onClick={() => onJumpPassage(link)}
              >
                Go to the {pageOf(link.id) ? 'page' : documentWord}
              </button>
              {onRepinPassage && link.material.state === 'detached' && (
                <button
                  type="button"
                  className="ed-control"
                  aria-label={`Reattach source for “${link.manuscript.quote}” in ${label}, link ${index + 1}`}
                  {...edits.press(() => selection && onRepinPassage(link.id, material.id, selection.start, selection.end), !selection)}
                >
                  Reattach source
                </button>
              )}
              <button
                type="button"
                className="ed-control"
                aria-label={`Unlink “${link.material.quote}” in ${label} from the ${pageOf(link.id) ? 'page' : documentWord}, link ${index + 1}`}
                {...edits.press(() => onUnlinkPassage(link.id))}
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
 * A LIST below the body: GOV.UK's `add_another` (identical rows, each with its own
 * remove, one "Add another" after the last) with Zotero's Creator-row controls (move up,
 * move down, Shift-Enter for the next row); below, because a quotation's attribution sits
 * after the words it attributes (`research/many-sources-on-one-research-item.md`).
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
  const edits = useProjectWrites()
  // The row's ordinal is its accessible name, not visible text: one field per row, and
  // the ordinal is what tells a screen reader one row from the next.
  const position = `${index + 1} of ${count}`
  return (
    <li className="mr-source">
      <input
        id={`${idPrefix}-source-${source.id}`}
        className="w-meta mr-source__input"
        value={source.text}
        {...fieldDir(source.text)}
        placeholder="Link or citation"
        aria-label={`Source ${position}`}
        {...edits.type((event) => onEditSource(material.id, source.id, event.target.value))}
        // Zotero's own shortcut on this control: Shift-Enter adds the next row.
        onKeyDown={(event) => {
          if (event.key === 'Enter' && event.shiftKey && edits.limit === null) {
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
          {...edits.press(() => onMoveSource(material.id, source.id, -1), index === 0)}
        >
          <ChevronUpIcon />
        </button>
        <button
          type="button"
          className="ed-move"
          aria-label={`Move source ${position} down`}
          {...edits.press(() => onMoveSource(material.id, source.id, 1), index === count - 1)}
        >
          <ChevronDownIcon />
        </button>
        <button
          type="button"
          className="ed-move"
          aria-label={`Remove source ${position}`}
          {...edits.press(() => onRemoveSource(material.id, source.id))}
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
  onEdit,
  onAddSource,
  onEditSource,
  onMoveSource,
  onRemoveSource,
}: {
  material: MaterialItem
  idPrefix: string
  onEdit: MaterialReaderProps['onEdit']
  onAddSource: MaterialReaderProps['onAddSource']
  onEditSource: MaterialReaderProps['onEditSource']
  onMoveSource: MaterialReaderProps['onMoveSource']
  onRemoveSource: MaterialReaderProps['onRemoveSource']
}) {
  const edits = useProjectWrites()
  const sources = sourcesOf(material)
  return (
    <section className="mr-sources">
      <h3 className="w-label mr-sources__title">Sources</h3>
      {/* What kind of source it is, if the writer says (ADR 0257 VD-15). */}
      <ChoiceRow id={`${idPrefix}-kind`} label="Kind" none="No kind" value={material.kind} choices={MATERIAL_KINDS} onChoose={(kind) => onEdit(material.id, { kind: kind ?? undefined })} />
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
      <button type="button" className="ed-control mr-sources__add" {...edits.press(() => onAddSource(material.id))}>
        Add another source
      </button>
    </section>
  )
}

/* ---- the material's ⋮: its acts (`an-attached-file-in-a-list.md` rows 5 and 11) ---- */

function MaterialMenu({ reader, state, name }: { reader: MaterialReaderProps; state: ReaderState; name: string }) {
  const edits = useProjectWrites()
  const shown = withoutOrphanSeparators(
    menuRows({
      edits,
      material: reader.material,
      compare: compareWithPage(reader.material, state, reader.documentWord),
      editable: state.editable,
      editing: state.editing,
      onStartEditing: () => state.setEditing(true),
      onRemove: reader.onRemove,
      onDeleteForGood: reader.onDeleteForGood,
      fileActs: reader.fileActs,
    }),
  )
  const kebab = useKebabMenu(shown.length > 0)
  return (
    <>
      <Tooltip label="More actions">
        <button
          type="button"
          className="ed-dock-collapse mr-menu"
          ref={kebab.buttonRef}
          aria-label={`More actions for ${name}`}
          aria-haspopup="menu"
          aria-expanded={kebab.at !== null}
          onMouseDown={kebab.onKebabMouseDown}
          onClick={kebab.onKebabClick}
        >
          <MoreIcon />
        </button>
      </Tooltip>
      {kebab.at && (
        // A fresh opening is a fresh menu, the keying rule every `ContextMenu` caller keeps.
        <ContextMenu
          key={`material-menu-${kebab.at.x}-${kebab.at.y}`}
          label={name}
          items={shown}
          x={kebab.at.x}
          y={kebab.at.y}
          onClose={kebab.close}
        />
      )}
    </>
  )
}

/**
 * The rows of a material's ⋮. For a material that keeps its file, the file's own acts:
 * open it, download it, replace it with a new version (`an-attached-file-in-a-list.md`
 * rows 6, 8 and 9). Edit, while the text is the writer's and not being edited. Then, last
 * and after a separator, Remove (`a-material-in-the-project-tree.md` row 4) and, for whoever may,
 * Delete for good (`deleting-a-material-for-good.md` row 1).
 */
function menuRows({
  edits,
  material,
  compare,
  editable,
  editing,
  onStartEditing,
  onRemove,
  onDeleteForGood,
  fileActs,
}: {
  edits: ReturnType<typeof useWrites>
  material: MaterialItem
  compare: MenuBarItem[]
  editable: boolean
  editing: boolean
  onStartEditing: () => void
  onRemove: MaterialReaderProps['onRemove']
  onDeleteForGood: MaterialReaderProps['onDeleteForGood']
  fileActs: MaterialFileActs
}): MenuBarItem[] {
  const fileRows: MenuBarItem[] = material.file
    ? [
        {
          kind: 'action',
          id: 'material.open-file',
          label: `Open "${materialName(material)}"`,
          run: () => fileActs.open(material.id),
        },
        { kind: 'action', id: 'material.download', label: 'Download', run: () => fileActs.download(material.id) },
        edits.row({
          kind: 'action',
          id: 'material.replace',
          label: 'Replace with a new version',
          // The file dialog opens inside the press, which a browser requires.
          run: () =>
            void chooseFile().then((next) => {
              if (next) fileActs.replace(material.id, next)
            }),
        }),
      ]
    : []
  // A material added from a web address opens its page in a new tab, cut from the studio
  // (Figma's "Open in new tab", `a-document-in-the-project-tree.md` row 2). An address a
  // browser cannot open as a web page offers none.
  const href = material.address === undefined ? null : webAddressHref(material.address)
  const addressRows: MenuBarItem[] = href
    ? [
        {
          kind: 'action',
          id: 'material.open-address',
          label: 'Open in new tab',
          run: () => void window.open(href, '_blank', 'noopener,noreferrer'),
        },
      ]
    : []
  return [
    ...addressRows,
    ...fileRows,
    ...(editable && !editing ? [edits.row({ kind: 'action' as const, id: 'material.edit', label: 'Edit', run: onStartEditing })] : []),
    ...compare,
    { kind: 'separator', id: 'material.remove-separator' },
    edits.row({
      kind: 'action' as const,
      id: 'material.remove',
      label: `Remove "${materialName(material)}"`,
      run: () => void onRemove(material.id),
    }),
    ...(onDeleteForGood ? [{ kind: 'action' as const, id: 'material.delete-for-good', label: `Delete "${materialName(material)}" for good…`, run: () => onDeleteForGood(material.id) }] : []),
  ]
}

/* ---- what both places hold: the words in hand, what is shown, whether it is edited ---- */

export function useReaderState(material: MaterialItem, reveal: PageReveal | null | undefined) {
  const editable = materialEditable(material)
  // A new material with nothing in it yet opens ready for its text.
  const [asked, setEditing] = useState(() => editable && !material.file && material.body === '')
  const editing = useProjectWrites().limit === null && asked
  const [compared, setComparing] = useState(false)
  const [selection, setSelection] = useState<PageSelection | null>(null)
  /** A selection being dragged out in the text: its acts wait for the release. */
  const [selecting, setSelecting] = useState(false)
  const [shown, setShown] = useState<PageReveal | null>(reveal ?? null)
  // Words shown from outside (the way back) end any editing, so the page can show them.
  useEffect(() => {
    if (!reveal) return
    setEditing(false)
    setComparing(false)
    setShown(reveal)
  }, [reveal])
  const showWords = useCallback((start: number, end: number) => {
    setEditing(false)
    setComparing(false)
    setShown((previous) => ({ start, end, token: (previous?.token ?? 0) + 1 }))
  }, [])
  /** Let go of the words in hand: the page's own selection collapses, and the acts go. */
  const dismissWords = useCallback(() => {
    const selected = window.getSelection()
    if (selected && selected.rangeCount > 0 && !selected.isCollapsed) selected.collapseToEnd()
    setSelection(null)
  }, [])
  /** The words the acts stand at, read or edited: none while a selection is still being dragged. */
  const wordsInHand = selecting ? null : selection
  return {
    editable,
    editing,
    setEditing,
    /** Its words are set against the open page's. */
    comparing: compared && !editing,
    setComparing,
    selection,
    setSelection,
    setSelecting,
    wordsInHand,
    shown,
    showWords,
    dismissWords,
  }
}

/** What `useReaderState` hands a mount. */
export type ReaderState = ReturnType<typeof useReaderState>

/**
 * THE MATERIAL ITSELF, in the order both mounts show it (`a-materials-own-page.md`, "the
 * order"): where it came from, its text, the acts at words selected in it, its sources,
 * then the passages marked in it and the links taken from it. One implementation for the
 * page and the pane (ADR 0046); only the frame round it differs.
 */
function MaterialBody({
  reader,
  state,
  idPrefix,
  scrollerRef,
  actsShown,
  onRepinPassage,
}: {
  reader: MaterialReaderProps & { pageOf: PageOf }
  state: ReaderState
  idPrefix: string
  /** The element that scrolls the text, which the acts at a selection stand in. */
  scrollerRef: RefObject<HTMLElement | null>
  /** Whether the acts may stand at the words: not in the pane while a link waits for them. */
  actsShown: boolean
  onRepinPassage?: (linkId: string, materialId: string, start: number, end: number) => void
}) {
  const { material, documentWord, onEdit, markedPassages, passageLinks, onUnmarkPassage, onInsertPassage, insertUnavailableReason } =
    reader
  const { onDragSource } = reader
  const drags = onDragSource !== undefined
  // Here before the first drag, which has no time to wait for it.
  useEffect(() => {
    if (drags) void import('../sourceDrag').catch(() => undefined)
  }, [drags])
  return (
    <>
      <MaterialAddress material={material} idPrefix={idPrefix} onEdit={onEdit} onRemove={reader.onRemove} />
      <MaterialPlayer material={material} place="line" />
      <MaterialPage
        material={material}
        idPrefix={idPrefix}
        editing={state.editing}
        comparing={state.comparing}
        onEdit={onEdit}
        onSelectionChange={state.setSelection}
        reveal={state.shown}
        focusToken={reader.focusToken}
        onDismissWords={state.dismissWords}
        onSelecting={state.setSelecting}
        onEndEditing={() => state.setEditing(false)}
        onStartEditing={() => state.setEditing(true)}
        links={passageLinks}
        onOpenLink={reader.onJumpPassage}
        onDragWords={onDragSource && ((words) => onDragSource({ materialId: material.id, words, onLanded: state.dismissWords }))}
      />
      {actsShown && state.wordsInHand && (
        <Suspense fallback={null}>
          <SelectionActs
            material={material}
            idPrefix={idPrefix}
            scrollerRef={scrollerRef}
            selection={state.wordsInHand}
            onDismiss={state.dismissWords}
            marked={markedPassages}
            suggestions={reader.keywordSuggestions}
            onMarkPassage={reader.onMarkPassage}
            onUnmarkPassage={onUnmarkPassage}
            onInsertPassage={onInsertPassage}
            insertUnavailableReason={insertUnavailableReason}
          />
        </Suspense>
      )}
      <MaterialSources
        material={material}
        idPrefix={idPrefix}
        onEdit={reader.onEdit}
        onAddSource={reader.onAddSource}
        onEditSource={reader.onEditSource}
        onMoveSource={reader.onMoveSource}
        onRemoveSource={reader.onRemoveSource}
      />
      <MarkedPassages
        material={material}
        documentWord={documentWord}
        pageOf={reader.pageOf}
        marked={markedPassages}
        links={passageLinks}
        onUnmarkPassage={onUnmarkPassage}
        onInsertPassage={onInsertPassage}
        insertUnavailableReason={insertUnavailableReason}
        onGoToPassage={(passage) => state.showWords(passage.material.start, passage.material.end)}
      />
      <PassageLinks
        material={material}
        documentWord={documentWord}
        pageOf={reader.pageOf}
        links={passageLinks}
        onJumpPassage={reader.onJumpPassage}
        onUnlinkPassage={reader.onUnlinkPassage}
        selection={state.selection}
        onRepinPassage={onRepinPassage}
      />
    </>
  )
}

/** The band a waiting link stands in, the same on the page and in the pane (ADR 0020). */
function MaterialLinking({
  reader,
  state,
  idPrefix,
  containerRef,
  focusLink,
}: {
  reader: MaterialReaderProps
  state: ReaderState
  idPrefix: string
  containerRef: RefObject<HTMLElement | null>
  focusLink: (linkId: string) => void
}) {
  if (!reader.passageTarget) return null
  return (
    <Suspense fallback={null}>
      <LinkingBanner
        documentWord={reader.documentWord}
        target={reader.passageTarget}
        selection={state.selection}
        onLink={(selection) => {
          const linkId = reader.onLinkPassage(reader.material.id, selection.start, selection.end)
          if (linkId) focusLink(linkId)
        }}
        onCancel={() => {
          reader.onCancelPassageTarget()
          containerRef.current?.querySelector<HTMLElement>(`#${idPrefix}-body`)?.focus()
        }}
      />
    </Suspense>
  )
}

/** Put the caret in the field asked for, once this mount shows it (`takeFocus`). */
export function useTakeFocus(idPrefix: string, takeFocus: PaneMaterialProps['takeFocus'], onFocusTaken?: () => void) {
  useEffect(() => {
    if (!takeFocus) return
    const field = document.getElementById(`${idPrefix}-${takeFocus}`)
    if (!(field instanceof HTMLElement)) return
    field.focus()
    field.scrollIntoView({ block: 'nearest' })
    onFocusTaken?.()
  }, [idPrefix, takeFocus, onFocusTaken])
}

/** Focus a link row once it exists: a link just finished, or one asked for from outside. */
function useFocusLinkRow(container: RefObject<HTMLElement | null>, links: readonly MaterialPassageLink[]) {
  const [wanted, setWanted] = useState<string | null>(null)
  useEffect(() => {
    if (!wanted) return
    const row = container.current?.querySelector<HTMLElement>(`[data-passage-link-id="${wanted}"]`)
    if (!row) return
    row.querySelector<HTMLButtonElement>('button')?.focus()
    row.scrollIntoView({ block: 'nearest' })
    setWanted(null)
  }, [wanted, links, container])
  return setWanted
}

/* ---- mount 1: the material's own page ------------------------------------------ */

/**
 * One Material as a page, in the middle of the editor, at the manuscript's own measure
 * (View ▸ Editor width, ADR 0170). Its name is a heading renamed in place
 * (`a-materials-own-page.md` Differences row 1), then the document, then where it came
 * from, then the keywords and the links taken from it.
 *
 * On a phone the editor page draws the phone's own page in its place (`PhoneMaterials.tsx`,
 * fetched only there), with these same props and `phone`.
 */
export function MaterialView(props: MaterialViewProps) {
  return (
    <OfMaterial id={props.material.id}>
      <DeskMaterialView {...props} />
    </OfMaterial>
  )
}

export type MaterialViewProps = MaterialReaderProps & {
  /** The coarse Material↔Section links this Material carries (ADR 0008). */
  sectionLinks?: readonly { linkId: string; sectionId: string; title: string }[]
  onJumpSection?: (sectionId: string) => void
  onUnlinkSection?: (linkId: string) => void
  /** A passage link to focus once this page shows (the Shelf's detached links). */
  sourceJumpLinkId?: string | null
  onSourceJumpHandled?: () => void
  /** Re-pin a DETACHED source end to new words (ADR 0020's recovery route). */
  onRepinPassage?: (linkId: string, materialId: string, start: number, end: number) => void
  /** Under 600, what the phone's page reads (ADR 0247 P2G); absent on the desk. */
  phone?: PhoneMaterialSeam
}

function DeskMaterialView(given: MaterialViewProps) {
  const props = withEveryPage(given)
  const edits = useWrites()
  const ours = useProjectWrites()
  const { material, onEdit, reveal, sectionLinks = [], onJumpSection, onUnlinkSection, sourceJumpLinkId = null, onSourceJumpHandled } =
    props
  const viewRef = useRef<HTMLDivElement>(null)
  const idPrefix = `mv-${material.id}`
  const state = useReaderState(material, reveal)
  const focusLink = useFocusLinkRow(viewRef, props.passageLinks)

  useEffect(() => {
    if (!sourceJumpLinkId) return
    focusLink(sourceJumpLinkId)
    onSourceJumpHandled?.()
  }, [sourceJumpLinkId, focusLink, onSourceJumpHandled])

  return (
    <div className="mr-view" ref={viewRef}>
      <div className="mr-view__head">
        <h2 className="mr-view__heading">
          <input
            id={`${idPrefix}-title`}
            className="w-page-title mr-view__title"
            value={material.title}
            {...fieldDir(material.title)}
            aria-label="Title"
            placeholder="e.g. a report or interview"
            {...ours.type((event) => onEdit(material.id, { title: event.target.value }))}
          />
        </h2>
        <MaterialMenu reader={props} state={state} name={materialName(material)} />
      </div>

      <MaterialLinking reader={props} state={state} idPrefix={idPrefix} containerRef={viewRef} focusLink={focusLink} />

      <MaterialBody
        reader={props}
        state={state}
        idPrefix={idPrefix}
        scrollerRef={viewRef}
        actsShown
        onRepinPassage={props.onRepinPassage}
      />

      {/* Which sections this source feeds: the coarse Material↔Section link (ADR 0008),
          as distinct from the exact passage links above. The name jumps, the × unlinks. */}
      {sectionLinks.length > 0 && (
        <section className="mr-section-links">
          <h3 className="w-card-title mr-section-links__title">
            Linked to {sectionLinks.length} {sectionLinks.length === 1 ? 'section' : 'sections'}
          </h3>
          <ul className="mr-section-links__list">
            {sectionLinks.map((link) => {
              const page = props.pageOf(link.linkId)
              return (
              <li key={link.linkId} className="mr-section-link">
                <button
                  type="button"
                  className={cn('mr-section-link__open', page && 'mr-section-link__open--elsewhere')}
                  {...(page ? undefined : autoDir(link.title))}
                  onClick={() => onJumpSection?.(link.sectionId)}
                >
                  {page ? (
                    <>
                      <Bidi>{page}</Bidi>
                      <FactsDot />
                      <Bidi>{link.title}</Bidi>
                    </>
                  ) : (
                    whole(link.title)
                  )}
                </button>
                <button
                  type="button"
                  className="mr-section-link__remove"
                  aria-label={`Unlink ${materialName(material)} from ${page ? `${page}, ` : ''}${link.title}`}
                  {...edits.press(() => onUnlinkSection?.(link.linkId))}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

/* ---- mount 2: the pane beside the writing -------------------------------------- */

export interface PaneMaterialProps extends MaterialReaderProps {
  /**
   * Where the caret goes as a material just added appears here (every added material
   * opens in the pane, ADR 0244 §2): its text, which a pasted one opens editing, or the
   * address of one added from a web address. The pane takes it itself, because it loads
   * on demand and may arrive after the call that asked (ADR 0129's budget).
   */
  takeFocus?: 'body' | 'address' | null
  onFocusTaken?: () => void
  onClose: () => void
  onOpenFull: (materialId: string) => void
  /** The chevron beside the title, the pane's list of every material (`ReadBesidePane.tsx`). */
  switcher: ReactNode
}

/** One material in the pane beside the writing (ADR 0031, ADR 0244 §3), named by the pane. */
export function PaneMaterial(given: PaneMaterialProps) {
  const props = withEveryPage(given)
  const edits = useProjectWrites()
  const { material, onEdit, passageTarget, onClose, onOpenFull, takeFocus, onFocusTaken, reveal } = props
  const bodyRef = useRef<HTMLDivElement>(null)
  const idPrefix = `mr-pane-${material.id}`
  const state = useReaderState(material, reveal)
  const focusLink = useFocusLinkRow(bodyRef, props.passageLinks)
  useTakeFocus(idPrefix, takeFocus, onFocusTaken)
  // The RAW title, not `materialName`'s fallback: a rename of an untitled material opens
  // an EMPTY field, never the words "Untitled material" as if the writer had typed them.
  const rename = useInlineRename(material.title, (next) => onEdit(material.id, { title: next }))
  const name = materialName(material)

  return (
    <>
      <header className="ed-dock-head mr-pane__head">
        <div className="mr-pane__titles">
          {rename.isEditing ? (
            <input
              ref={rename.inputRef}
              className="w-row-title mr-pane__title-input"
              {...fieldDir(rename.draft)}
              value={rename.draft}
              aria-label="Title"
              placeholder="e.g. a report or interview"
              onChange={(event) => rename.setDraft(event.target.value)}
              onKeyDown={rename.onKeyDown}
              onBlur={rename.commit}
            />
          ) : (
            <Words as="h2" className="w-row-title mr-pane__title" {...edits.twice(rename.start)}>{name}</Words>
          )}
          {props.switcher}
        </div>
        <Tooltip label="Open in full">
          <button
            type="button"
            className="ed-dock-collapse mr-pane__open"
            aria-label="Open in full"
            onClick={() => onOpenFull(material.id)}
          >
            <OpenInFullIcon />
          </button>
        </Tooltip>
        <MaterialMenu reader={props} state={state} name={name} />
        {/* Scrivener's "x at the right of the copyholder's header bar"; Material's close
            icon button. */}
        <button type="button" className="ed-dock-collapse mr-pane__close" aria-label="Close the materials pane" onClick={onClose}>
          <CloseIcon />
        </button>
      </header>

      {/* Outside the scroll, with the header, and only while a link waits for its words:
          the button that finishes it stays in view wherever the body is scrolled to. */}
      {passageTarget && (
        <div className="mr-pane__link">
          <MaterialLinking reader={props} state={state} idPrefix={idPrefix} containerRef={bodyRef} focusLink={focusLink} />
        </div>
      )}

      {/* THE ONE SCROLL AREA (ADR 0244 §4): the docks' own `.ed-dock-head` over
          `.ed-ms-scroll`. */}
      <div className="mr-pane__body" ref={bodyRef}>
        <MaterialBody reader={props} state={state} idPrefix={idPrefix} scrollerRef={bodyRef} actsShown={!passageTarget} />
      </div>
    </>
  )
}
