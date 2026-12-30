/**
 * MATERIALS ON A PHONE (ADR 0247 P2G; the phone design's §6.15 and §7.14, mocks 29, 61 to 64).
 * Three places, each the desk's material in the phone's form, fetched only at a phone's size:
 *
 *  - **`PhoneMaterials`**, the list the project screen's Materials row pushes (mock 61): a row
 *    of 64 a material, its name, then "Used" when a section cites it and where it came from
 *    (the web address's host, or the file's name); the row's ⋯ and a held finger give "Read
 *    beside the script" and Remove, a swipe removes it, and a notice offers Undo. The create
 *    button's sheet adds one the desk's three ways (mock 62), each opening its page.
 *  - **`PhoneMaterialPage`**, one material's own page (mock 63): its name in the bar (renamed
 *    there), "Sources and passages" (▤) and More; under the bar the address as a link; the text
 *    at 17 in the reading face. Words selected in it bring the docked toolbar, "Keyword" and
 *    "Insert into the writing" (mock 63b); a link that waits for its words takes the toolbar's
 *    place. Sources and passages is a sheet (mock 64): the sources as fields, the passages
 *    marked in it, the links taken from it and the sections it is linked to.
 *  - **`PhoneMaterialBeside`**, a material read beside the writing (mock 29): a panel sheet at
 *    medium height over the page's lower half, the page live above it; its More holds "Open in
 *    full" and every material, the one shown ticked. With the keyboard up it drops to its bar.
 *
 * The text, the words in hand and the edit are the desk's own (`MaterialReader.tsx`'s
 * `MaterialPage` and `useReaderState`): a phone reads the page without a caret, so a held finger
 * and the system's handles select its words and no keyboard rises. Nothing here reaches the desk:
 * the editor page draws all three through one door (`EditorPage.tsx`'s `phoneMaterials`), the
 * page and the sheet in the desk page's and pane's places with their own props, so the desk's
 * reader and pane chunks carry no door of their own (ADR 0129's P2G addendum).
 *
 * Precedent: `reference/patterns/materials-on-a-phone.md` (Ulysses on iPhone, Apple's sheets,
 * Material's supporting pane), with the desk's records it carries onto the phone:
 * `reference/patterns/a-materials-own-page.md`, `reference/patterns/adding-a-material.md`,
 * `reference/patterns/acting-on-words-selected-in-a-source.md`,
 * `reference/patterns/linking-a-passage-to-the-writing.md`,
 * `reference/patterns/the-reading-pane-beside-the-editor.md`,
 * `reference/patterns/reading-a-second-document-beside-the-writing.md`, and the phone's parts'
 * own: `reference/patterns/the-instruments-on-a-phone.md`,
 * `reference/patterns/swipe-actions-on-a-row.md`, `reference/patterns/a-sheet-and-its-heights.md`.
 */
import { alphabetical } from '@/shared/words'
import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import {
  sourcesOf,
  type DocumentMaterialUsage,
  type MarkedPassage,
  type MaterialItem,
  type MaterialPassageLink,
  type MaterialSource,
} from '@katib/core'
import { MATERIAL_KINDS } from '@katib/packs'
import { cn, fieldDir, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { CreateButton } from '@/pages/phone/CreateButton'
import { MoreButton } from '@/pages/phone/MoreButton'
import { chooseFile } from '@/shared/chooseFile'
import { useHelpLink } from '@/shared/helpLink'
import { CloseSmallIcon, LanesIcon } from '@/shared/icons'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { toastFoot } from '@/shared/phone/toastFoot'
import { HistoryLayer, useHistoryLayer } from '@/shared/phone/historyStack'
import { ClipboardIcon, DocumentIcon, GlobeIcon, SourcesIcon } from '@/shared/phone/icons'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList, RowFacts } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { BarIconButton, TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { useLongPress } from '@/shared/phone/useLongPress'
import { DocumentNameField } from '../DocumentNameField'
import { KeywordField } from '../KeywordField'
import {
  compareWithPage,
  inPage,
  linkState,
  markState,
  materialEditable,
  MaterialPage,
  MaterialPlayer,
  useReaderState,
  useTakeFocus,
  type MaterialReaderProps,
  type MaterialViewProps,
  type PageSelection,
  type PhoneMaterialSeam,
  type ReaderState,
} from './MaterialReader'
import { withEveryPage, type PageOf } from './everyPage'
import { fileFacts } from './fileFacts'
import { materialName } from './materialName'
import { materialRows } from './PaneSwitch'
import type { PhoneBesideSeam, ReadBesidePaneProps } from './ReadBesidePane'
import { webAddressHref } from './webAddress'
import './phoneMaterials.css'
import { ProjectLimit, useProjectWrites, useWrites } from '@/shared/projectLimit'
import { OfMaterial, useMaterialLimit } from './ofMaterial'

/** The Navigator branch's own word, the list's title. */
const MATERIALS = 'Materials'
/** A material's Remove row, drawn red. */
const REMOVE_ROW = 'material.remove'
const FOR_GOOD_ROW = 'material.delete-for-good'
const DESTRUCTIVE: readonly string[] = [REMOVE_ROW, FOR_GOOD_ROW]
/** Delete for good, for whoever may (C9-4). */
const forGoodRow = (material: MaterialItem, ask: MaterialReaderProps['onDeleteForGood']): MenuBarItem[] =>
  ask ? [{ kind: 'action', id: FOR_GOOD_ROW, label: `Delete "${materialName(material)}" for good…`, run: () => ask(material.id) }] : []

/** A dimmed row's two fields, from the reason this person may not change the project. */
const limited = (limit: string | null) => (limit === null ? {} : { disabled: true, disabledReason: limit })

/** Studio help, a screen's More's last row, opened on the research page. */
function helpRow(openHelp: ((topic: string) => void) | null): MenuBarItem {
  return { kind: 'action', id: 'help.research', label: 'Studio help', run: () => openHelp?.('research') }
}

/** Where a material came from, as a row's second line shows it: a web address's host, or a kept
 *  file's kind and size ("PNG image · 240 KB"; the name is the row's title). A pasted one shows none. */
function whereFrom(material: MaterialItem): readonly string[] {
  if (material.file) return fileFacts(material.file)
  const host = hostOf(material)
  return host ? [host] : []
}

function hostOf(material: MaterialItem): string | null {
  if (material.address === undefined) return null
  const href = webAddressHref(material.address)
  if (href === null) return material.address.trim() || null
  try {
    return new URL(href).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/**
 * The removal a phone makes, with the notice that offers Undo (Part 9's "Moved to Trash" form),
 * said only once the material has really gone: an Undo after a refusal would take back the
 * writer's last change instead.
 */
function useRemoval(onRemove: MaterialReaderProps['onRemove']): (material: MaterialItem) => void {
  const { showNotice, undo } = useStudio()
  return useCallback(
    (material: MaterialItem) => {
      const name = materialName(material)
      void Promise.resolve(onRemove(material.id)).then((removed) => {
        if (removed === false) return
        showNotice({ ...infoNotice(`Removed "${name}".`), action: { label: 'Undo', run: undo } })
      })
    },
    [onRemove, showNotice, undo],
  )
}

/** The three ways a material comes in (the desk's rows), each with its glyph (mock 62), dimmed
 *  for a person who may not change the project. */
const ADD_GLYPHS: Readonly<Record<string, typeof DocumentIcon>> = {
  'material.add-file': DocumentIcon,
  'material.add-address': GlobeIcon,
  'material.add-paste': ClipboardIcon,
}
function addRowsWithGlyphs(rows: readonly MenuBarItem[], limit: string | null): MenuBarItem[] {
  return rows.map((row) => {
    if (row.kind !== 'action') return row
    const Glyph = ADD_GLYPHS[row.id]
    return { ...row, ...(Glyph ? { icon: <Glyph size={20} /> } : {}), ...limited(limit) }
  })
}

/* ---- the list (mock 61) ---------------------------------------------------------------- */

export interface PhoneMaterialsProps {
  materials: readonly MaterialItem[]
  usage: DocumentMaterialUsage
  documentWord: string
  /** Back to the project's own screen, which pushed the list. */
  back: TopBarBack
  /** Push the material's own page. */
  onOpen: (materialId: string) => void
  /** The document's screen, this material in the sheet beside it. */
  onReadBeside: (materialId: string) => void
  onRemove: MaterialReaderProps['onRemove']
  onDeleteForGood?: MaterialReaderProps['onDeleteForGood']
  /** The desk's three ways a material comes in (`EditorPage`'s `addMaterialRows`). */
  addRows: readonly MenuBarItem[]
  /** Why this person may not change the project, or null (`roleLimits.ts`). */
  editLimit: string | null
}

export function PhoneMaterials({ materials, usage, documentWord, back, onOpen, onReadBeside, onRemove, onDeleteForGood, addRows, editLimit }: PhoneMaterialsProps) {
  const openHelp = useHelpLink()
  const remove = useRemoval(onRemove)
  const used = new Set(usage.materials.filter((entry) => entry.used).map((entry) => entry.materialId))
  return (
    <div className="phone-materials">
      <TopBar title={MATERIALS} back={back} actions={<MoreButton items={[helpRow(openHelp)]} />} />
      {materials.length === 0 ? (
        <p className="w-empty phone-materials__empty">No materials yet</p>
      ) : (
        <PlainList>
          {materials.map((material) => (
            <MaterialRow
              key={material.id}
              material={material}
              used={used.has(material.id)}
              documentWord={documentWord}
              editLimit={editLimit}
              onOpen={() => onOpen(material.id)}
              onReadBeside={() => onReadBeside(material.id)}
              onRemove={() => remove(material)}
              onDeleteForGood={onDeleteForGood}
            />
          ))}
        </PlainList>
      )}
      <CreateButton label="Add a material" menuTitle="Add a material" items={() => addRowsWithGlyphs(addRows, editLimit)} />
    </div>
  )
}

function MaterialRow({
  material,
  used,
  documentWord,
  editLimit,
  onOpen,
  onReadBeside,
  onRemove,
  onDeleteForGood,
}: {
  material: MaterialItem
  used: boolean
  documentWord: string
  editLimit: string | null
  onOpen: () => void
  onReadBeside: () => void
  onRemove: () => void
  onDeleteForGood: MaterialReaderProps['onDeleteForGood']
}) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => setHeld(true))
  const factsId = useId()
  const theirs = useMaterialLimit(material.id)
  const name = materialName(material)
  const facts = [...(used ? ['Used'] : []), ...whereFrom(material)]
  const items: MenuBarItem[] = [
    { kind: 'action', id: 'material.read-beside', label: `Read beside the ${documentWord}`, run: onReadBeside },
    { kind: 'separator', id: 'material.remove-separator' },
    { kind: 'action', id: REMOVE_ROW, label: `Remove "${name}"`, run: onRemove, ...limited(editLimit ?? theirs) },
    ...forGoodRow(material, onDeleteForGood),
  ]
  return (
    <SwipeRow
      className={cn('phone-item', facts.length > 0 ? 'phone-item--2' : 'phone-item--1', 'phone-material-row')}
      fullSwipe
      acts={[{ id: 'remove', label: 'Remove', onAct: onRemove, destructive: true }]}
      rowRef={setRow}
    >
      <button
        type="button"
        className="phone-item__main"
        ref={holdRef}
        aria-describedby={facts.length > 0 ? factsId : undefined}
        onClick={onOpen}
      >
        <span className="phone-item__text">
          <Words className="phone-item__line1">{name}</Words>
          {facts.length > 0 ? <RowFacts id={factsId} facts={facts} /> : null}
        </span>
      </button>
      <span className="phone-item__trailing">
        <MoreButton place="row" items={items} label={`More actions for ${name}`} hint="More actions" menuLabel={name} destructive={DESTRUCTIVE} />
      </span>
      {held ? <ContextMenu label={name} items={items} x={0} y={0} lift={row} destructive={DESTRUCTIVE} onClose={() => setHeld(false)} /> : null}
    </SwipeRow>
  )
}

/* ---- what the page and the sheet beside share: the toolbar at the words ---------------- */

/**
 * At the screen's foot, or the sheet's: while a link waits for its words, the linking bar
 * (Cancel · "Linking from the script" and the words in quotes · Link selection, 88 tall); else,
 * while words are in hand, "Keyword" and "Insert into the writing" (§7.14).
 */
function WordsBar({
  reader,
  state,
  limit,
  inSheet,
  onKeyword,
  onLinked,
}: {
  reader: MaterialReaderProps
  state: ReaderState
  limit: string | null
  inSheet: boolean
  onKeyword: () => void
  onLinked: () => void
}) {
  const { material, passageTarget, documentWord } = reader
  if (passageTarget) {
    const selection = state.selection
    return (
      <DockedToolbar
        inSheet={inSheet}
        className="phone-linking"
        start={{ label: 'Cancel', onPress: reader.onCancelPassageTarget }}
        end={{
          label: 'Link selection',
          disabled: selection === null,
          // The desk's own line under the band (`actsOnWords.tsx`'s `LinkingBanner`).
          reason: 'Select the words in this source that those words rest on, then link them.',
          onPress: () => {
            if (!selection) return
            if (reader.onLinkPassage(material.id, selection.start, selection.end) === null) return
            state.dismissWords()
            onLinked()
          },
        }}
      >
        <span className="phone-linking__title">Linking from the {documentWord}</span>
        <Words className="phone-linking__quote">“{passageTarget.quote}”</Words>
      </DockedToolbar>
    )
  }
  const words = state.wordsInHand
  if (!words) return null
  return (
    <DockedToolbar
      inSheet={inSheet}
      start={{ label: 'Keyword', disabled: limit !== null, reason: limit, onPress: onKeyword }}
      end={{
        label: 'Insert into the writing',
        disabled: limit !== null || reader.insertUnavailableReason !== null,
        reason: limit ?? reader.insertUnavailableReason,
        onPress: () => {
          reader.onInsertPassage(material.id, words.start, words.end)
          state.dismissWords()
        },
      }}
    />
  )
}

/**
 * The Keyword sheet (§7.14): the words in quotes, the keywords already on them as chips, each
 * with its ×, and the field with the keywords in hand as its suggestions (the desk's
 * `KeywordField`, standing open). "Done" keeps what is typed and closes it.
 */
function KeywordSheet({
  reader,
  words,
  idPrefix,
  onDone,
}: {
  reader: MaterialReaderProps
  words: PageSelection
  idPrefix: string
  onDone: () => void
}) {
  const { material } = reader
  const here = reader.markedPassages.find((passage) => passage.material.start === words.start && passage.material.end === words.end)
  const quote = material.body.slice(words.start, words.end)
  // "Done" keeps the keyboard as it is pressed (the sheet's own rule), so the field is let go
  // first: its blur keeps the keyword being typed, as a click away does on the desk.
  const done = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    onDone()
  }
  return (
    <Sheet open modal title="Keyword" heights={['content']} close={null} act={{ label: 'Done', onAct: done }} onClose={done} className="phone-keyword-sheet">
      <Words as="p" className="w-cut phone-keyword-sheet__words">“{quote}”</Words>
      <KeywordField
        open
        keywords={here?.keywords ?? []}
        suggestions={reader.keywordSuggestions}
        subject={`“${quote}”`}
        listId={`${idPrefix}-keywords`}
        onAdd={(keyword) => reader.onMarkPassage(material.id, words.start, words.end, keyword)}
        onRemove={(keyword) => {
          if (here) reader.onUnmarkPassage(here.id, keyword)
        }}
      />
    </Sheet>
  )
}

/** The page's body: the desk's `MaterialPage`, read without a caret. */
function PhonePage({ reader, state, idPrefix, row, onRow }: { reader: MaterialReaderProps; state: ReaderState; idPrefix: string; row: number | null; onRow: (row: number | null) => void }) {
  return (
    <MaterialPage
      phone
      row={row}
      onRow={onRow}
      material={reader.material}
      idPrefix={idPrefix}
      editing={state.editing}
      comparing={state.comparing}
      onEdit={reader.onEdit}
      onSelectionChange={state.setSelection}
      reveal={state.shown}
      focusToken={reader.focusToken}
      onDismissWords={state.dismissWords}
      onSelecting={state.setSelecting}
      onEndEditing={() => state.setEditing(false)}
      onStartEditing={() => state.setEditing(true)}
      links={reader.passageLinks}
      onOpenLink={reader.onJumpPassage}
    />
  )
}

/* ---- a material's own page (mocks 63, 63b) ----------------------------------------------- */

type PhonePageProps = MaterialViewProps & { phone: PhoneMaterialSeam; pageOf: PageOf }

/** Drawn by the editor page in the desk page's place, with the desk page's own props. */
export function PhoneMaterialPage(props: MaterialViewProps) {
  return props.phone ? (
    <OfMaterial id={props.material.id}>
      <MaterialScreen {...withEveryPage(props)} phone={props.phone} />
    </OfMaterial>
  ) : null
}

function MaterialScreen(props: PhonePageProps) {
  const ours = useProjectWrites()
  const { material, phone, documentWord, onEdit, fileActs, sourceJumpLinkId = null, onSourceJumpHandled } = props
  const idPrefix = `pm-${material.id}`
  const state = useReaderState(material, props.reveal)
  const openHelp = useHelpLink()
  const remove = useRemoval(props.onRemove)
  const [renaming, setRenaming] = useState(false)
  const [sheet, setSheet] = useState<'sources' | 'keyword' | null>(null)
  const [addressFocused, setAddressFocused] = useState(false)
  /** The row of a table that is open over its list. */
  const [row, setRow] = useState<number | null>(null)
  const limit = phone.editLimit
  useHistoryLayer(phone.pushed, phone.back.onBack)
  useTakeFocus(idPrefix, phone.takeFocus ?? null, phone.onFocusTaken)

  // A link asked for from outside (a detached link's way in): the sheet that lists it opens.
  useEffect(() => {
    if (!sourceJumpLinkId) return
    setSheet('sources')
    onSourceJumpHandled?.()
  }, [sourceJumpLinkId, onSourceJumpHandled])

  const name = materialName(material)
  const rows = pageMenu({
    material,
    name,
    documentWord,
    compare: compareWithPage(material, state, documentWord),
    limit: ours.limit,
    editing: state.editing,
    rename: () => setRenaming(true),
    edit: () => state.setEditing(true),
    fileActs,
    readBeside: () => phone.readBeside(material.id),
    help: helpRow(openHelp),
    remove: () => {
      phone.back.onBack()
      remove(material)
    },
    onDeleteForGood: props.onDeleteForGood,
  })
  const address = material.address
  const href = address === undefined ? null : webAddressHref(address)
  const addressAsField = address !== undefined && (state.editing || addressFocused || href === null)

  return (
    <div className="phone-material phone-list-screen">
      <TopBar
        surface="card"
        title={name}
        subtitle={phone.subtitle}
        back={row === null ? phone.back : { accessibleName: backTo(name), onBack: () => setRow(null) }}
        titleField={
          renaming ? (
            <DocumentNameField
              className="phone-bar__title phone-bar__name-input"
              label="Title"
              name={material.title}
              onDone={(next) => {
                setRenaming(false)
                if (next !== null) onEdit(material.id, { title: next })
              }}
            />
          ) : undefined
        }
        actions={
          <>
            <BarIconButton
              label="Sources and passages"
              icon={<SourcesIcon size={24} />}
              haspopup="dialog"
              expanded={sheet === 'sources'}
              onPress={() => setSheet('sources')}
            />
            <MoreButton items={rows} destructive={DESTRUCTIVE} />
          </>
        }
      />
      {address !== undefined ? (
        addressAsField ? (
          <span className="phone-field__box phone-material__address-box">
            <input
              id={`${idPrefix}-address`}
              className="phone-field__input phone-material__address-field"
              type="url"
              inputMode="url"
              dir="ltr"
              enterKeyHint="done"
              spellCheck={false}
              autoComplete="off"
              aria-label="Web address"
              readOnly={ours.limit !== null}
              value={address}
              {...ours.type((event) => onEdit(material.id, { address: event.target.value }))}
              onFocus={() => setAddressFocused(true)}
              onBlur={() => setAddressFocused(false)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
            />
          </span>
        ) : (
          <a className="phone-material__address" href={href ?? undefined} target="_blank" rel="noopener noreferrer" dir="ltr">
            {address}
          </a>
        )
      ) : null}
      <div className="phone-material__page">
        <PhonePage reader={props} state={state} idPrefix={idPrefix} row={row} onRow={setRow} />
      </div>
      <MaterialPlayer material={material} place="foot" />
      <WordsBar
        reader={props}
        state={state}
        limit={limit}
        inSheet={false}
        onKeyword={() => setSheet('keyword')}
        onLinked={() => setSheet('sources')}
      />
      {sheet === 'keyword' && state.selection ? (
        <KeywordSheet
          reader={props}
          words={state.selection}
          idPrefix={idPrefix}
          onDone={() => {
            const words = state.selection
            setSheet(null)
            // The words go back into view, selected, with their toolbar.
            if (words) state.showWords(words.start, words.end)
          }}
        />
      ) : null}
      {sheet === 'sources' ? <ProjectLimit.Provider value={ours.limit}><SourcesSheet page={props} state={state} idPrefix={idPrefix} limit={limit} onClose={() => setSheet(null)} /></ProjectLimit.Provider> : null}
    </div>
  )
}

/** The page's More (§7.14), in its order: Rename…, Edit, the file's acts, Read beside the
 *  script | Studio help | Remove, red. */
function pageMenu({
  material,
  name,
  documentWord,
  compare,
  limit,
  editing,
  rename,
  edit,
  fileActs,
  readBeside,
  help,
  remove,
  onDeleteForGood,
}: {
  material: MaterialItem
  name: string
  documentWord: string
  compare: MenuBarItem[]
  limit: string | null
  editing: boolean
  rename: () => void
  edit: () => void
  fileActs: MaterialReaderProps['fileActs']
  readBeside: () => void
  help: MenuBarItem
  remove: () => void
  onDeleteForGood: MaterialReaderProps['onDeleteForGood']
}): MenuBarItem[] {
  const fileRows: MenuBarItem[] = material.file
    ? [
        { kind: 'action', id: 'material.open-file', label: `Open "${name}"`, run: () => fileActs.open(material.id) },
        { kind: 'action', id: 'material.download', label: 'Download', run: () => fileActs.download(material.id) },
        {
          kind: 'action',
          id: 'material.replace',
          label: 'Replace with a new version',
          // The picker opens inside the press, which a browser requires.
          run: () =>
            void chooseFile().then((next) => {
              if (next) fileActs.replace(material.id, next)
            }),
          ...limited(limit),
        },
      ]
    : []
  return [
    { kind: 'action', id: 'material.rename', label: 'Rename…', run: rename, ...limited(limit) },
    ...(materialEditable(material) && !editing ? [{ kind: 'action' as const, id: 'material.edit', label: 'Edit', run: edit, ...limited(limit) }] : []),
    ...fileRows,
    { kind: 'action', id: 'material.read-beside', label: `Read beside the ${documentWord}`, run: readBeside },
    ...compare,
    { kind: 'separator', id: 'material.help-separator' },
    help,
    { kind: 'separator', id: 'material.remove-separator' },
    { kind: 'action', id: REMOVE_ROW, label: `Remove "${name}"`, run: remove, ...limited(limit) },
    ...forGoodRow(material, onDeleteForGood),
  ]
}

/* ---- Sources and passages (mock 64) ------------------------------------------------------ */

const SOURCES_AND_PASSAGES = 'Sources and passages'
/** What kind of source it is, if the writer says (ADR 0257 VD-15): the desk's words. */
const KIND = 'Kind'
const NO_KIND = 'No kind'

/**
 * The sheet at the large height: SOURCES (a field a source, "Add another source", and "Edit"
 * in the bar to order them by drag where there are two or more), the passages marked in this
 * source (a tap shows the words), its linked passages (a tap goes to the script's words; the
 * row's ⋯ holds Unlink and, while the source end is detached, Reattach source), and the
 * sections it is linked to.
 */
function SourcesSheet({
  page,
  state,
  idPrefix,
  limit,
  onClose,
}: {
  page: PhonePageProps
  state: ReaderState
  idPrefix: string
  limit: string | null
  onClose: () => void
}) {
  const { material } = page
  const ours = useWrites()
  const sources = sourcesOf(material)
  const [ordering, setOrdering] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const orderable = sources.length >= 2
  const ordered = ordering && orderable
  // One sheet in one place in both, so it stands still as its content changes.
  if (choosing)
    return (
      <>
        <Sheet open title={KIND} heights={['large']} onClose={onClose} back={{ accessibleName: backTo(SOURCES_AND_PASSAGES), onBack: () => setChoosing(false) }} heading>
          <OptionList
            legend={KIND}
            options={[{ id: '', label: NO_KIND }, ...MATERIAL_KINDS]}
            value={material.kind ?? ''}
            onChoose={(kind, how) => {
              page.onEdit(material.id, { kind: kind || undefined })
              if (how === 'tap') setChoosing(false)
            }}
          />
        </Sheet>
        <HistoryLayer onBack={() => setChoosing(false)} />
      </>
    )
  const kind = MATERIAL_KINDS.find(({ id }) => id === material.kind)?.label ?? NO_KIND
  return (
    <>
      <Sheet
        open
        title={SOURCES_AND_PASSAGES}
        heights={['large']}
        onClose={onClose}
        act={orderable ? { label: ordered ? 'Done' : 'Edit', writes: true, onAct: () => setOrdering(!ordered) } : undefined}
        className="phone-material-sources"
      >
        <SourceFields material={material} sources={sources} idPrefix={idPrefix} limit={ours.limit} ordering={ordered} reader={page} />
        <ListGroup>
          <ChoiceRow label={KIND} answer={kind} onPress={() => setChoosing(true)} />
        </ListGroup>
        <MarkedRows
          reader={page}
          limit={limit}
          onGo={(passage) => {
            onClose()
            state.showWords(passage.material.start, passage.material.end)
          }}
        />
        <LinkRows
          links={page.passageLinks}
          documentWord={page.documentWord}
          pageOf={page.pageOf}
          limit={limit}
          selection={state.selection}
          onJump={(link) => {
            onClose()
            page.onJumpPassage(link)
          }}
          onUnlink={page.onUnlinkPassage}
          onReattach={
            page.onRepinPassage
              ? (link, words) => page.onRepinPassage?.(link.id, material.id, words.start, words.end)
              : undefined
          }
        />
        <SectionRows
          links={page.sectionLinks ?? []}
          pageOf={page.pageOf}
          limit={limit}
          onJump={(sectionId) => {
            onClose()
            page.onJumpSection?.(sectionId)
          }}
          onUnlink={(linkId) => page.onUnlinkSection?.(linkId)}
        />
      </Sheet>
    </>
  )
}

function SourceFields({
  material,
  sources,
  idPrefix,
  limit,
  ordering,
  reader,
}: {
  material: MaterialItem
  sources: readonly MaterialSource[]
  idPrefix: string
  limit: string | null
  ordering: boolean
  reader: MaterialReaderProps
}) {
  const edits = useWrites()
  // "Add another source" puts the caret in the row it adds, inside the press.
  const [wantLast, setWantLast] = useState(false)
  const lastId = sources.at(-1)?.id
  useEffect(() => {
    if (!wantLast || !lastId) return
    setWantLast(false)
    document.getElementById(`${idPrefix}-source-${lastId}`)?.focus()
  }, [wantLast, lastId, idPrefix])
  return (
    <section className="phone-material-sources__group">
      <h3 className="phone-group__heading">Sources</h3>
      {sources.length > 0 ? (
        <ul className="phone-material-sources__list">
          {sources.map((source, index) => (
            <SourceField
              key={source.id}
              material={material}
              source={source}
              index={index}
              count={sources.length}
              idPrefix={idPrefix}
              limit={limit}
              ordering={ordering}
              reader={reader}
            />
          ))}
        </ul>
      ) : null}
      {!ordering ? (
        <button
          type="button"
          className="phone-material-sources__add"
          {...edits.press(() => {
            reader.onAddSource(material.id)
            setWantLast(true)
          })}
        >
          Add another source
        </button>
      ) : null}
    </section>
  )
}

function SourceField({
  material,
  source,
  index,
  count,
  idPrefix,
  limit,
  ordering,
  reader,
}: {
  material: MaterialItem
  source: MaterialSource
  index: number
  count: number
  idPrefix: string
  limit: string | null
  ordering: boolean
  reader: MaterialReaderProps
}) {
  const edits = useWrites()
  // The row's place is its name, as on the desk: one field a row, told apart by its ordinal.
  const position = `${index + 1} of ${count}`
  const move = (delta: number) => {
    const to = index + delta
    if (to < 0 || to >= count) return false
    reader.onMoveSource(material.id, source.id, delta)
    return true
  }
  const drag = useDragToMove(move)
  return (
    <li className={cn('phone-material-source', ordering && 'is-ordering')}>
      {ordering ? (
        <button
          type="button"
          className="phone-material-source__remove"
          aria-label={`Remove source ${position}`}
          {...edits.press(() => reader.onRemoveSource(material.id, source.id))}
        >
          <CloseSmallIcon />
        </button>
      ) : null}
      <span className="phone-field__box phone-material-source__box">
        <input
          id={`${idPrefix}-source-${source.id}`}
          className="phone-field__input"
          value={source.text}
          {...fieldDir(source.text)}
          placeholder="Link or citation"
          aria-label={`Source ${position}`}
          enterKeyHint="done"
          readOnly={limit !== null || ordering}
          {...edits.type((event) => reader.onEditSource(material.id, source.id, event.target.value))}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
        />
      </span>
      {ordering ? (
        // The row's handle (iOS's reorder control): a drag moves the source a row at a time,
        // and the arrow keys move it for a keyboard.
        <button
          type="button"
          className="phone-material-source__handle"
          aria-label={`Move source ${position}`}
          onPointerDown={drag}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
            event.preventDefault()
            move(event.key === 'ArrowUp' ? -1 : 1)
          }}
        >
          <LanesIcon />
        </button>
      ) : null}
    </li>
  )
}

/**
 * A drag on a row's handle: each row's height the finger travels moves the row one place,
 * while it has a place to go (`move` says whether it moved).
 */
function useDragToMove(move: (delta: number) => boolean): (event: ReactPointerEvent<HTMLButtonElement>) => void {
  const moveRef = useRef(move)
  useEffect(() => {
    moveRef.current = move
  })
  return (event) => {
    const handle = event.currentTarget
    const step = handle.closest('li')?.getBoundingClientRect().height || 56
    let origin = event.clientY
    handle.setPointerCapture(event.pointerId)
    const onMove = (next: PointerEvent) => {
      const offset = next.clientY - origin
      if (Math.abs(offset) < step * 0.6) return
      const delta = offset > 0 ? 1 : -1
      if (moveRef.current(delta)) origin += delta * step
    }
    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onEnd)
      handle.removeEventListener('pointercancel', onEnd)
    }
    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onEnd)
    handle.addEventListener('pointercancel', onEnd)
  }
}

/**
 * The passages marked in this source, by keyword as the desk groups them: under each keyword a
 * row per passage, its words (two lines, then cut) and its state. A tap is "Go to the words":
 * the sheet closes and the page shows them selected. The row's ⋯ holds "Insert into the
 * writing" and "Remove keyword".
 */
function MarkedRows({
  reader,
  limit,
  onGo,
}: {
  reader: MaterialReaderProps & { pageOf: PageOf }
  limit: string | null
  onGo: (passage: MarkedPassage) => void
}) {
  const { material, markedPassages: marked, passageLinks, documentWord } = reader
  if (marked.length === 0) return null
  const byKeyword = new Map<string, MarkedPassage[]>()
  for (const passage of marked)
    for (const keyword of passage.keywords) byKeyword.set(keyword, [...(byKeyword.get(keyword) ?? []), passage])
  const groups = [...byKeyword.keys()].sort(alphabetical([...byKeyword.keys()])).map((keyword) => [keyword, byKeyword.get(keyword)!] as const)
  return (
    <section className="phone-material-sources__group">
      <h3 className="phone-group__heading">
        {groups.length} {groups.length === 1 ? 'keyword' : 'keywords'} in this source
      </h3>
      {groups.map(([keyword, rows]) => (
        <ListGroup key={keyword} heading={keyword} className="phone-material-sources__marks">
          {rows.map((passage) => {
            const attached = passage.material.state === 'attached'
            const items: MenuBarItem[] = [
              {
                kind: 'action',
                id: 'material.insert-passage',
                label: 'Insert into the writing',
                run: () => reader.onInsertPassage(material.id, passage.material.start, passage.material.end),
                ...(limit !== null
                  ? limited(limit)
                  : !attached
                    ? { disabled: true, disabledReason: 'These words are not in the source any more.' }
                    : reader.insertUnavailableReason !== null
                      ? { disabled: true, disabledReason: reader.insertUnavailableReason }
                      : {}),
              },
              { kind: 'action', id: 'material.remove-keyword', label: 'Remove keyword', run: () => reader.onUnmarkPassage(passage.id, keyword), ...limited(limit) },
            ]
            return (
              <ListRow
                key={passage.id}
                title={`“${passage.material.quote}”`}
                titleWraps
                detail={markState(passage, passageLinks, documentWord, reader.pageOf)}
                onPress={attached ? () => onGo(passage) : undefined}
                trailing={<MoreButton place="row" items={items} label={`More actions for “${passage.material.quote}”`} hint="More actions" />}
              />
            )
          })}
        </ListGroup>
      ))}
    </section>
  )
}

function LinkRows({
  links,
  documentWord,
  pageOf,
  limit,
  selection,
  onJump,
  onUnlink,
  onReattach,
}: {
  links: readonly MaterialPassageLink[]
  documentWord: string
  pageOf: PageOf
  limit: string | null
  selection: PageSelection | null
  onJump: (link: MaterialPassageLink) => void
  onUnlink: (linkId: string) => void
  onReattach?: (link: MaterialPassageLink, words: PageSelection) => void
}) {
  if (links.length === 0) return null
  return (
    <section className="phone-material-sources__group">
      <h3 className="phone-group__heading">
        {links.length} {links.length === 1 ? 'linked passage' : 'linked passages'}
      </h3>
      <ul className="phone-items phone-items--plain">
        {links.map((link) => {
          const items: MenuBarItem[] = [
            { kind: 'action', id: 'material.unlink', label: 'Unlink', run: () => onUnlink(link.id), ...limited(limit) },
            ...(onReattach && link.material.state === 'detached'
              ? [
                  {
                    kind: 'action' as const,
                    id: 'material.reattach',
                    label: 'Reattach source',
                    // Re-pinned to the words in hand, as on the desk's page.
                    run: () => {
                      if (selection) onReattach(link, selection)
                    },
                    ...(limit === null ? { disabled: selection === null } : limited(limit)),
                  },
                ]
              : []),
          ]
          return (
            <li key={link.id} className="phone-item phone-material-link" data-passage-link-id={link.id}>
              <button type="button" className="phone-item__main phone-material-link__main" onClick={() => onJump(link)}>
                <span className="phone-material-link__label">In this source</span>
                <Words className="phone-material-link__quote">“{link.material.quote}”</Words>
                <span className="phone-material-link__label">{inPage(pageOf(link.id), documentWord)}</span>
                <Words className="phone-material-link__quote">“{link.manuscript.quote}”</Words>
                <span className="phone-material-link__state">{linkState(link, pageOf(link.id) ? 'page' : documentWord)}</span>
              </button>
              <span className="phone-item__trailing">
                <MoreButton place="row" items={items} label={`More actions for “${link.material.quote}”`} hint="More actions" />
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function SectionRows({
  links,
  pageOf,
  limit,
  onJump,
  onUnlink,
}: {
  links: readonly { linkId: string; sectionId: string; title: string }[]
  pageOf: PageOf
  limit: string | null
  onJump: (sectionId: string) => void
  onUnlink: (linkId: string) => void
}) {
  if (links.length === 0) return null
  return (
    <section className="phone-material-sources__group">
      <h3 className="phone-group__heading">
        Linked to {links.length} {links.length === 1 ? 'section' : 'sections'}
      </h3>
      <PlainList>
        {links.map((link) => (
          <ListRow
            key={link.linkId}
            title={link.title}
            detail={pageOf(link.linkId)}
            onPress={() => onJump(link.sectionId)}
            trailing={
              <MoreButton
                place="row"
                items={[{ kind: 'action', id: 'material.unlink-section', label: 'Unlink', run: () => onUnlink(link.linkId), ...limited(limit) }]}
                label={`More actions for ${link.title}`}
                hint="More actions"
              />
            }
          />
        ))}
      </PlainList>
    </section>
  )
}

/* ---- a material beside the writing (mock 29) --------------------------------------------- */

type PhoneBesideProps = ReadBesidePaneProps & { phone: PhoneBesideSeam }

/** Drawn by the editor page in the desk pane's place, with the desk pane's own props; up only
 *  while the document's page shows and no other sheet is. */
export function PhoneMaterialBeside(props: ReadBesidePaneProps) {
  return props.phone?.shown ? <BesideScreen {...(props.material ? withEveryPage({ ...props, material: props.material }) : props)} phone={props.phone} /> : null
}

function BesideScreen(props: PhoneBesideProps) {
  const { material } = props
  if (!material) return <EmptyBeside {...props} />
  // A material shown in another's place is a fresh reading: its own words, its own edit.
  return <BesideSheet key={material.id} {...props} material={material} />
}

/** The sheet's close, the desk pane's own name for it. */
const CLOSE_PANE = { label: 'Close the materials pane' }

function EmptyBeside({ addRows, onClose, phone }: PhoneBesideProps) {
  return (
    <Sheet open title={MATERIALS} heights={['medium', 'large']} onClose={onClose} close={CLOSE_PANE} className="phone-material-beside">
      <p className="w-empty phone-materials__empty">No materials yet</p>
      <PlainList>
        {addRowsWithGlyphs(addRows, phone.editLimit).map((row) =>
          row.kind === 'action' ? (
            <ListRow
              key={row.id}
              title={row.label}
              glyph={row.icon}
              tone="act"
              disabled={row.disabled}
              reason={row.disabledReason}
              onPress={row.run}
            />
          ) : null,
        )}
      </PlainList>
    </Sheet>
  )
}

function BesideSheet(props: PhoneBesideProps & { material: MaterialItem }) {
  const { material, materials, onShow, onOpenFull, onClose, focusToken, passageTarget, phone, otherRows } = props
  const idPrefix = `pmb-${material.id}`
  const state = useReaderState(material, props.reveal)
  const [keyword, setKeyword] = useState(false)
  const [row, setRow] = useState<number | null>(null)
  const takeFocus = props.takeFocus === 'body' || props.takeFocus === 'address' ? props.takeFocus : null
  useTakeFocus(idPrefix, takeFocus, props.onFocusTaken)

  // A link started from the writing lets the keyboard go, so the sheet rises and the source's
  // words can be chosen; a sheet opened for the link does the same as it opens.
  const seenToken = useRef(passageTarget ? -1 : focusToken)
  useEffect(() => {
    if (focusToken === seenToken.current) return
    seenToken.current = focusToken
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }, [focusToken])

  const name = materialName(material)
  const more: MenuBarItem[] = [
    { kind: 'action', id: 'material.open-full', label: 'Open in full', run: () => onOpenFull(material.id) },
    ...compareWithPage(material, state, props.documentWord),
    { kind: 'separator', id: 'material.show-separator' },
    ...(otherRows ?? []),
    ...materialRows(materials, material.id, onShow),
  ]
  return (
    <>
      <Sheet
        open
        title={name}
        heights={['medium', 'large']}
        onClose={onClose}
        close={CLOSE_PANE}
        className="phone-material-beside"
        barEnd={<MoreButton items={more} menuLabel={name} />}
        back={row === null ? undefined : { accessibleName: backTo(name), onBack: () => setRow(null) }}
        foot={
          <div ref={toastFoot} className="phone-material-beside__foot">
            <WordsBar
              reader={props}
              state={state}
              limit={phone.editLimit}
              inSheet
              onKeyword={() => setKeyword(true)}
              onLinked={() => undefined}
            />
            <MaterialPlayer material={material} place="sheet" />
          </div>
        }
      >
        <PhonePage reader={props} state={state} idPrefix={idPrefix} row={row} onRow={setRow} />
      </Sheet>
      {keyword && state.selection ? (
        <KeywordSheet
          reader={props}
          words={state.selection}
          idPrefix={idPrefix}
          onDone={() => {
            const words = state.selection
            setKeyword(false)
            if (words) state.showWords(words.start, words.end)
          }}
        />
      ) : null}
    </>
  )
}
