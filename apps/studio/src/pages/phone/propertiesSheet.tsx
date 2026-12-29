/**
 * PROPERTIES ON A PHONE (ADR 0247; the phone design's §6.12, mocks 23, 23b, 23c, 24 and 24b):
 * the desk's right dock as a panel sheet over the page, medium first. Its bar holds the
 * segmented control "Inspector · Craft" and the close glyph "Hide properties". It opens from
 * More ▸ Properties or the section's menu, at the section the caret is in (else the first
 * section on screen), as the desk's dock does.
 *
 * INSPECTOR: plain rows under group headings, the section's groups first. The section's own
 * group is headed by its title: Role and Awareness as choices, Short as a switch, then its
 * facts. TAKES, KEYWORDS (with CARRIED IN, the desk's card beside it), SOURCES, PROMISES,
 * HELD BEATS and the hand-off note follow, then DOCUMENT last. A choice, the takes, a
 * keyword's sections, a source link and a Held Beat each push a page inside the sheet, with
 * Back to where it came from; the browser's Back leaves the page first.
 *
 * CRAFT: three rows, Method, Ideate and Memory, each pushing its page (`propertiesCraft.tsx`).
 *
 * Every act is the desk's own (`useStudio()`), one ⌘Z step as there. The desk's method notes
 * and standing sentences ("Counted from your words…") are Help's, and do not stand here.
 *
 * Its own module, fetched the first time a phone opens Properties (ADR 0129's budget), so the
 * desk downloads none of it.
 *
 * Precedent: `reference/patterns/a-sheet-and-its-heights.md` (the Inspector's sheet), with
 * `reference/patterns/the-navigation-stack.md` for a page pushed inside it,
 * `reference/patterns/rows-and-lists-on-a-phone.md`, `reference/patterns/controls-on-a-phone.md`
 * (the segmented control: "switch views in a toolbar or inspector pane"),
 * `reference/patterns/swipe-actions-on-a-row.md` and
 * `reference/patterns/reordering-in-a-list-by-touch.md`.
 */
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  anchorForSection,
  chromeCount,
  clockTempos,
  countWords,
  cutTakesFor,
  DOC_STATUSES,
  documentThreads,
  formatFrontTime,
  formatHeldSeconds,
  formatMinutes,
  formatSeconds,
  formatTwoClocks,
  handoffNoteOf,
  partTitle,
  partWord,
  rowSlotOf,
  hasHandoffNote,
  heldBeatIntegrity,
  heldBeatsForSection,
  isSpokenSurface,
  plansLengths,
  keptPromisesOf,
  lostTakes,
  MAX_TARGET_MINUTES,
  MAX_TARGET_WPM,
  MIN_TARGET_WPM,
  openPromises,
  orderedTakesFor,
  paidOffPromises,
  promisesSetUpIn,
  runtimeMinutesForText,
  runtimeTargetOf,
  sectionFrontTimeSeconds,
  sectionsWithThread,
  setTargetMinutes,
  setTargetWpm,
  sourceNeedsOf,
  statesAPace,
  statusOf,
  takePreview,
  targetReadout,
  toggleSectionThread,
  type MaterialPassageLink,
  type Section,
  type StudioDocument,
  type Take,
  languageOfPage,
} from '@katib/core'
import { ladderFor } from '@katib/packs'
import { autoDir, Bidi, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { KeywordField } from '@/pages/editor/KeywordField'
import { roleInLists, roleLabel, rolesToChoose, shortCommentText, TypeRows, useLaneCarriers } from '@/pages/editor/InspectorTab'
import { useTypeFacts, type TypePage } from '@/pages/editor/typeParts'
import { type MenuBarAction, type MenuBarItem } from '@/pages/editor/MenuBar'
import { useExactQuotes } from '@/pages/editor/useExactQuotes'
import { useCapSentence } from '@/pages/editor/capSentence'
import { useFetched } from '@/pages/editor/useFetched'
import { startPulse } from '@/pages/editor/pulse'
import { TabPanel, type TabSpec } from '@/pages/editor/TabStrip'
import { type CanvasBodySelection } from '@/pages/editor/canvas/useProseCanvas'
import { ChoiceRow, FactRow, OptionList, PhoneField, SwitchRow } from '@/shared/phone/controls'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { ReorderIcon } from '@/shared/phone/icons'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useRowReorder } from '@/shared/phone/rowReorder'
import { useHasRecording } from '@/shared/persistence/studioStorage'
import { Sheet, type SheetHeight } from '@/shared/phone/Sheet'
import { SwipeRow, type SwipeAct } from '@/shared/phone/SwipeRow'
import { ActsRow } from './ActsRow'
import { MoreButton } from './MoreButton'
import { SegmentedControl } from './SegmentedControl'
import './propertiesSheet.css'
import { useWrites } from '@/shared/projectLimit'
import { DAY_AND_TIME, relativeTime, when } from '@/shared/when'

/** Craft's pages, fetched the first time a phone opens one, as the desk's drawer is. */
const CraftPage = lazy(() => import('./propertiesCraft').then((m) => ({ default: m.CraftPage })))

const KeptRead = lazy(() => import('./phoneYourRead'))

/** A kept read (ADR 0257 VD-8), of the section or of the whole, and the recording of it (VD-9),
 *  fetched where there is one. */
function Read({ of, section }: { of: StudioDocument; section?: Section }) {
  const recorded = useHasRecording(of.id)
  return !recorded && !(section ?? of.sections.find(({ read }) => read))?.read ? null : (
    <Suspense>
      <KeptRead section={section} />
    </Suspense>
  )
}

/** The dock's two views on a phone (§6.12): the desk's tab names. */
export type PhonePropertiesTab = 'inspector' | 'craft'
const SEGMENTS: readonly TabSpec<PhonePropertiesTab>[] = [
  { id: 'inspector', label: 'Inspector' },
  { id: 'craft', label: 'Craft' },
]

/** A panel's heights: about half the screen first, then the full height (§6.12). */
const HEIGHTS: readonly SheetHeight[] = ['medium', 'large']

/** The dock's close, the desk's word (`PropertiesPanel.tsx`). */
const HIDE_PROPERTIES = 'Hide properties'

/** What the page asked the sheet to show: the desk's reveals (`EditorPage`'s `revealInProperties`). */
export type PhonePropertiesReveal =
  | { kind: 'role'; page?: TypePage; token: number }
  | { kind: 'runtime-target'; token: number }
  | { kind: 'source-link'; id: string; token: number; focus?: boolean }
  | { kind: 'promises'; token: number }
  | { kind: 'held-beats'; token: number }
  | { kind: 'worries'; token: number }

/** Craft's three pages and a method's own. */
export type CraftPageId = 'method' | 'ideate' | 'memory' | { method: string }

/** A page pushed inside the sheet. */
type Page =
  | { kind: 'role' }
  | { kind: 'awareness' }
  | { kind: 'status' }
  | { kind: 'takes' }
  | { kind: 'why'; takeId: string }
  | { kind: 'need'; needId: string; focus: boolean }
  | { kind: 'motif'; motifId: string }
  | { kind: 'keyword'; keyword: string }
  | { kind: 'source'; linkId: string }
  | { kind: 'translate'; linkId: string }
  | { kind: 'held'; beatId: string | null }
  | { kind: 'craft'; page: CraftPageId; title: string }
  | { kind: 'type'; page: TypePage }

export interface PhonePropertiesProps {
  onClose: () => void
  tab: PhonePropertiesTab
  onTab: (tab: PhonePropertiesTab) => void
  section: Section | null
  /** The document's length figure, the desk's Length row. */
  readout: string
  /** The speaking clock the section's Runtime is counted at. */
  tempo: number
  /** The promise the project pins (the desk's promise strip), joined; empty for a type with none. */
  promise: string
  /** What that line is called, where it is not Promise. */
  promiseLabel?: string
  /** The note this project's hand-off recipe declares for a section, if any (ADR 0195). */
  sectionNote?: { label: string; blurb: string; hint: string }
  /** Insert ▸ Held Beat asked for the box: the Add Held Beat page. */
  heldBeatComposerOpen: boolean
  onHeldBeatComposerOpenChange: (open: boolean) => void
  onJumpPassage: (link: MaterialPassageLink) => void
  onJumpSourcePassage: (link: MaterialPassageLink) => void
  /** For words that need a source (ADR 0257 VD-15): go to them, or begin a link from them. */
  onGoToWords: (words: CanvasBodySelection) => void
  onLinkWords: (words: CanvasBodySelection) => void
  /** Go to a section on the page: its heading at the top, with no caret, as the Outline's rows go. */
  onJumpToSection: (sectionId: string) => void
  passageSelection: CanvasBodySelection | null
  reveal: PhonePropertiesReveal | null
  onRevealed: () => void
}

const capitalize = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const titleOfSection = (section: Pick<Section, 'title'>): string => section.title.trim() || 'Untitled section'

/** A take as the desk's menu names it: the writer's name for it, else when it was left and its words. */
const takeLabel = (take: Take): string =>
  take.name.length > 0 ? take.name : `${relativeTime(take.createdAt)} · ${shortCommentText(take.preview, 40) || '—'}`

export function PhoneProperties(props: PhonePropertiesProps) {
  const { onClose, tab, onTab, section, reveal, onRevealed, heldBeatComposerOpen, onHeldBeatComposerOpenChange } = props
  const { activeDocument, addHeldBeat, editHeldBeat } = useStudio()
  const [pages, setPages] = useState<readonly Page[]>([])
  const page = pages[pages.length - 1] ?? null
  const push = (next: Page) => setPages((was) => [...was, next])
  const pop = () => setPages((was) => was.slice(0, -1))
  const bodyRef = useRef<HTMLDivElement>(null)
  // The two fields of a Held Beat's page, held here so the bar's act can add them (§6.12).
  const [held, setHeld] = useState({ duration: '1', intention: '' })
  const [worryToken, setWorryToken] = useState<number | null>(null)

  const materialTitle = (linkId: string): string => {
    const link = activeDocument?.passageLinks?.find((candidate) => candidate.id === linkId)
    const material = link ? activeDocument?.materials?.find((item) => item.id === link.material.materialId) : undefined
    return material?.title.trim() || 'Untitled material'
  }
  const titleOf = (at: Page): string => {
    switch (at.kind) {
      case 'role':
        return 'Role'
      case 'awareness':
        return 'Awareness'
      case 'status':
        return 'Status'
      case 'takes':
        return 'Takes'
      case 'why':
        return 'Say why'
      case 'keyword':
        return `Sections tagged “${at.keyword}”`
      case 'source':
        return materialTitle(at.linkId)
      case 'need':
        return 'Needs a source'
      case 'motif':
        return 'Motifs'
      case 'translate':
        return 'Add a translation'
      case 'held':
        return at.beatId === null ? 'Add Held Beat' : 'Edit Held Beat'
      case 'craft':
        return at.title
      case 'type':
        return at.page.title
    }
  }
  const rootTitle = tab === 'craft' ? 'Craft' : 'Inspector'
  const below = pages.length > 1 ? titleOf(pages[pages.length - 2]!) : rootTitle

  /** A Held Beat's page, new or one to change: its fields filled from what it holds. */
  const openHeld = (beatId: string | null) => {
    const beat = beatId ? activeDocument?.heldBeats?.find((candidate) => candidate.id === beatId) : undefined
    setHeld({ duration: String(beat?.durationSeconds ?? 1), intention: beat?.intention ?? '' })
    push({ kind: 'held', beatId })
  }

  // Insert ▸ Held Beat: the Add Held Beat page, pushed over what shows; the request is then
  // put down, so the next one pushes it again.
  useEffect(() => {
    if (!heldBeatComposerOpen) return
    if (section) openHeld(null)
    onHeldBeatComposerOpenChange(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heldBeatComposerOpen])

  // The desk's reveals (a role marker, a badge, a marked passage, Edit ▸ Park a worry): the
  // phone's place for each, then the request is put down.
  const revealToken = reveal?.token ?? null
  useEffect(() => {
    if (!reveal) return
    if (reveal.kind === 'role') {
      onTab('inspector')
      setPages([reveal.page ? { kind: 'type', page: reveal.page } : { kind: 'role' }])
      onRevealed()
      return
    }
    if (reveal.kind === 'worries') {
      onTab('craft')
      setPages([{ kind: 'craft', page: 'memory', title: 'Memory' }])
      setWorryToken(reveal.token)
      onRevealed()
      return
    }
    onTab('inspector')
    // Words that need a source have a page of their own, and the reason is on it (VD-15); a motif
    // has one too (VD-16).
    const own: Page[] =
      reveal.kind !== 'source-link'
        ? []
        : activeDocument?.sections.some((each) => each[`need:${reveal.id}`])
          ? [{ kind: 'need', needId: reveal.id, focus: reveal.focus === true }]
          : activeDocument?.motifs?.some(({ id }) => id === reveal.id)
            ? [{ kind: 'motif', motifId: reveal.id }]
            : []
    setPages(own)
    if (own.length > 0) {
      onRevealed()
      return
    }
    const frame = requestAnimationFrame(() => {
      const body = bodyRef.current
      const target =
        reveal.kind === 'runtime-target'
          ? body?.querySelector<HTMLElement>('#ed-insp-target-minutes')
          : reveal.kind === 'promises'
            ? body?.querySelector<HTMLElement>('.ed-promise-add button')
            : reveal.kind === 'source-link'
              ? body?.querySelector<HTMLElement>(`[data-passage-link-id="${CSS.escape(reveal.id)}"]`)
              : body?.querySelector<HTMLElement>('.phone-properties__held')
      target?.scrollIntoView({ block: 'nearest' })
      if (reveal.kind === 'runtime-target' || reveal.kind === 'promises') target?.focus()
      else if (target) startPulse(target)
      onRevealed()
    })
    return () => cancelAnimationFrame(frame)
    // The token is what changes between two reveals of the same thing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealToken])

  const heldValue = Number(held.duration)
  const heldValid = Number.isFinite(heldValue) && heldValue > 0
  const heldPage = page?.kind === 'held' ? page : null
  const saveHeld = () => {
    if (!heldPage || !heldValid) return
    if (heldPage.beatId === null) {
      if (section) addHeldBeat(section.id, heldValue, held.intention)
    } else {
      editHeldBeat(heldPage.beatId, { durationSeconds: heldValue, intention: held.intention })
    }
    pop()
  }

  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={page ? titleOf(page) : 'Properties'}
        heading={page !== null && heldPage === null}
        modal={false}
        heights={HEIGHTS}
        className="phone-properties phone-dock-sheet"
        close={heldPage ? null : { label: HIDE_PROPERTIES }}
        back={page && !heldPage ? { accessibleName: backTo(below), onBack: pop } : undefined}
        cancel={heldPage ? pop : undefined}
        act={heldPage ? { label: heldPage.beatId === null ? 'Add Held Beat' : 'Save changes', disabled: !heldValid, onAct: saveHeld } : undefined}
        holdOnSwipe={heldPage !== null}
        barContent={page ? undefined : <SegmentedControl container="Properties" segments={SEGMENTS} active={tab} onChange={(next) => onTab(next)} />}
      >
        <div ref={bodyRef} className="phone-dock-sheet__body">
          {page ? (
            <PageBody
              key={pages.length}
              page={page}
              props={props}
              held={held}
              onHeld={setHeld}
              heldValid={heldValid}
              push={push}
              pop={pop}
              worryToken={worryToken}
            />
          ) : tab === 'craft' ? (
            <TabPanel container="Properties" active="craft" flush>
              <ListGroup>
                {(['method', 'ideate', 'memory'] as const).map((id) => {
                  const title = id === 'method' ? 'Method' : id === 'ideate' ? 'Ideate' : 'Memory'
                  return <ListRow key={id} title={title} chevron onPress={() => push({ kind: 'craft', page: id, title })} />
                })}
              </ListGroup>
            </TabPanel>
          ) : (
            <TabPanel container="Properties" active="inspector" flush>
              <Inspector {...props} push={push} openHeld={openHeld} />
            </TabPanel>
          )}
        </div>
      </Sheet>
      {/* One entry a page, after the sheet's own, so the system's Back leaves a page first. */}
      {pages.map((_, index) => (
        <HistoryLayer key={index} onBack={() => setPages((was) => was.slice(0, index))} />
      ))}
    </>
  )
}

/* ---- The Inspector (mocks 23, 23b, 23c) ------------------------------------------------ */

function Inspector(props: PhonePropertiesProps & { push: (page: Page) => void; openHeld: (beatId: string | null) => void }) {
  const { section } = props
  const { activeDocument, activeFormat } = useStudio()
  // What a control says it acts on: a numbered row by its number.
  const named = section && activeDocument && rowSlotOf(activeFormat, section) ? { ...section, title: partTitle(section, activeDocument.sections, activeFormat) } : section
  const motifs = useFetched(!!activeDocument?.motifs && activeFormat?.timelineLanes.includes('motifs') === true, loadMotifs)
  const Facts = useTypeFacts()
  if (Facts) return <Facts push={(page) => props.push({ kind: 'type', page })} />
  if (activeFormat?.ownPage) return <DocumentGroup {...props} />
  return (
    <>
      {section ? <SectionGroup {...props} section={section} /> : (
        <ListGroup>
          <ListRow title="No section selected." className="phone-item--none" />
        </ListGroup>
      )}
      <TypeRows at="card" section={section} tempo={props.tempo} push={(page) => props.push({ kind: 'type', page })} />
      {activeFormat?.timelineLanes.includes('takes') === false ? null : <TakesGroup section={named} push={props.push} />}
      {named ? <KeywordsGroup section={named} push={props.push} /> : null}
      {section ? <CarriedGroup section={section} onClose={props.onClose} /> : null}
      {named ? <SourcesGroup section={named} selection={props.passageSelection} push={props.push} /> : null}
      <PromisesGroup section={named} />
      {motifs && <motifs.MotifRows onOpen={(motifId) => props.push({ kind: 'motif', motifId })} />}
      {named ? <HeldBeatsGroup section={named} openHeld={props.openHeld} /> : null}
      {section && props.sectionNote && !activeFormat?.structureTemplate.some(({ role, meaning }) => meaning && role === section.role) ? <NoteGroup section={{ ...section, title: named!.title }} spec={props.sectionNote} /> : null}
      <DocumentGroup {...props} />
    </>
  )
}

/** The section's own group, headed by its title: what it is, then its facts (mock 23). */
function SectionGroup({ section, tempo, push }: PhonePropertiesProps & { section: Section; push: (page: Page) => void }) {
  const { activeDocument, activeFormat, activeProject, projectLanguage, toggleReel } = useStudio()
  const format = activeFormat
  const roles = rolesToChoose(format, section)
  const ladder = ladderFor(format?.sectionLadderId)
  const rung = ladder?.rungs.find((candidate) => candidate.id === section.stage)
  const cap = format?.structureTemplate.find((slot) => slot.role === section.role)?.cap
  const lengthOf = useCapSentence(cap)
  const marked = section.reel === true
  const reelable = activeFormat?.reelCapable === true
  const shortParts = format?.part !== undefined
  return (
    <ListGroup heading={(activeDocument && partTitle(section, activeDocument.sections, format)) || titleOfSection(section)} typedHeading footer={cap ? cap.limitSource : undefined}>
      {roles ? (
        <ChoiceRow label="Role" answer={section.role ? roleInLists(section.role, format, languageOfPage(activeProject, activeDocument?.id, projectLanguage.language)) : 'No role'} onPress={() => push({ kind: 'role' })} />
      ) : null}
      {ladder ? (
        <ChoiceRow label="Awareness" answer={rung?.label ?? (section.stage ? capitalize(section.stage) : 'Not marked')} onPress={() => push({ kind: 'awareness' })} />
      ) : null}
      {reelable ? <SwitchRow label="Short" checked={marked} onChange={() => toggleReel(section.id)} /> : null}
      {reelable && marked && activeDocument ? (
        <FactRow label="Appears at" value={formatFrontTime(sectionFrontTimeSeconds(activeDocument, section, tempo, activeFormat))} />
      ) : null}
      <TypeRows at="section" section={section} tempo={tempo} push={(page) => push({ kind: 'type', page })} />
      <FactRow label="Words" value={chromeCount(countWords(section.body))} />
      {cap ? <FactRow label="Length" value={lengthOf(section, cap) ?? ''} /> : null}
      {isSpokenSurface(format) && !plansLengths(format) ? <FactRow label="Runtime" value={`≈ ${shortParts ? formatSeconds(runtimeMinutesForText(section.body, tempo) * 60) : formatMinutes(runtimeMinutesForText(section.body, tempo))}`} /> : null}
      {activeDocument ? <Read of={activeDocument} section={section} /> : null}
      <TypeRows at="section-end" section={section} tempo={tempo} push={(page) => push({ kind: 'type', page })} />
    </ListGroup>
  )
}

/** TAKES: which version is in the section, and Add take (§6.12). */
function TakesGroup({ section, push }: { section: Section | null; push: (page: Page) => void }) {
  const { takes, takesForSection, addTake, activeFormat } = useStudio()
  const anchor = section ? anchorForSection(takes, section.id) : undefined
  const alternates = section ? takesForSection(section.id) : []
  const removed = anchor ? cutTakesFor(takes, anchor.id) : []
  const orphaned = lostTakes(takes)
  if (!section && orphaned.length === 0) return null
  const order = anchor ? orderedTakesFor(takes, anchor.id) : []
  const currentIdx = anchor?.currentId ? order.findIndex((take) => take.id === anchor.currentId) : -1
  const count = currentIdx === -1 ? order.length + 1 : order.length
  const position = currentIdx === -1 ? 1 : currentIdx + 1
  const listed = alternates.length > 0 || removed.length > 0 || orphaned.length > 0
  return (
    <ListGroup heading={activeFormat?.part ? `Takes of the whole ${partWord(activeFormat).toLowerCase()}` : 'Takes'}>
      {listed ? (
        <ListRow
          title="Take"
          value={<span dir="ltr">{`${position} of ${count}`}</span>}
          chevron
          label={section ? `Version ${position} of ${count} of ${titleOfSection(section)}` : undefined}
          onPress={() => push({ kind: 'takes' })}
        />
      ) : null}
      {section ? (
        <ListRow title="Add take" tone="act" disabled={section.body.trim().length === 0} writes onPress={() => addTake(section.id)} />
      ) : null}
    </ListGroup>
  )
}

/** KEYWORDS: the desk's chips and "+ keyword"; a chip's name pushes the sections it tags. */
function KeywordsGroup({ section, push }: { section: Section; push: (page: Page) => void }) {
  const { activeDocument, activeFormat, setSectionThreads } = useStudio()
  if (!activeDocument || activeFormat?.timelineLanes.includes('threads') !== true) return null
  const toggle = (thread: string) => setSectionThreads(section.id, toggleSectionThread(section, thread).threads ?? [])
  return (
    <section className="phone-group phone-keywords">
      <h2 className="phone-group__heading">Keywords</h2>
      <KeywordField
        keywords={section.threads ?? []}
        suggestions={documentThreads(activeDocument)}
        subject={titleOfSection(section)}
        listId={`phone-keywords-${section.id}`}
        onAdd={toggle}
        onRemove={toggle}
        renderKeyword={(thread) => (
          <button type="button" className="ed-thread-label" {...autoDir(thread)} onClick={() => push({ kind: 'keyword', keyword: thread })}>
            {thread}
          </button>
        )}
      />
    </section>
  )
}

/** CARRIED IN: every document of the job that carries this lane (ADR 0224), a row each. */
function CarriedGroup({ section, onClose }: { section: Section; onClose: () => void }) {
  const { openDocument } = useStudio()
  const carried = useLaneCarriers(section)
  if (!carried) return null
  return (
    <ListGroup heading="Carried in">
      {carried.carriers.length === 0 ? (
        <ListRow title={`No other document names this ${carried.words.lane.toLowerCase()} as a keyword.`} className="phone-item--none" />
      ) : (
        carried.carriers.map((carrier) => (
          <ListRow
            key={carrier.documentId}
            title={carrier.title.trim() || 'Untitled'}
            chevron
            label={`Open ${carrier.title.trim() || 'Untitled'}`}
            onPress={() => {
              onClose()
              void openDocument(carrier.documentId)
            }}
          />
        ))
      )}
    </ListGroup>
  )
}

const loadNeeds = () => import('./phoneSourceNeeds')
const loadMotifs = () => import('./phoneMotifs')

/** SOURCES: a row a link, the material, its quote and where each end stands (mock 23b). */
function SourcesGroup({ section, selection, push }: { section: Section; selection: CanvasBodySelection | null; push: (page: Page) => void }) {
  const { activeDocument, activeFormat } = useStudio()
  const links = (activeDocument?.passageLinks ?? []).filter((link) => link.manuscript.sectionId === section.id)
  const marked = sourceNeedsOf(section).length > 0
  const needs = useFetched(marked || links.length > 0, loadNeeds)
  if (activeFormat?.part && links.length === 0 && !marked) return null
  return (
    <ListGroup heading="Sources">
      {needs && <needs.NeedRows section={section} selection={selection} onOpen={(needId) => push({ kind: 'need', needId, focus: false })} />}
      {links.length === 0 && !marked ? <ListRow title="No source passages in this Section." className="phone-item--none" /> : null}
      {links.map((link) => {
        const material = activeDocument?.materials?.find((item) => item.id === link.material.materialId)
        return (
          <ListRow
            key={link.id}
            rowRef={(element) => {
              if (element) element.dataset.passageLinkId = link.id
            }}
            title={material?.title.trim() || 'Untitled material'}
            detail={`“${link.material.quote}”`}
            extra={`${link.material.state === 'attached' ? 'Source attached' : 'Source detached'} · ${link.manuscript.state === 'attached' ? 'Manuscript attached' : 'Manuscript detached'}`}
            chevron
            onPress={() => push({ kind: 'source', linkId: link.id })}
          />
        )
      })}
    </ListGroup>
  )
}

/** One of Promises' lists, named by a small line over its rows (mock 23b). */
function SubList({ name, children }: { name: string; children: ReactNode }) {
  return (
    <>
      <p className="phone-properties__sublist" aria-hidden="true">
        {name}
      </p>
      <ul className="phone-items phone-items--grouped" aria-label={name}>
        {children}
      </ul>
    </>
  )
}

/** PROMISES: Mark as setup, then the desk's lists, each row's one act its swipe (§6.12). */
function PromisesGroup({ section }: { section: Section | null }) {
  const {
    activeDocument,
    activeFormat,
    markPromiseSetup,
    markPromisePayoff,
    reopenPromise,
    removePromise,
    jobPromises,
    promisesKeptElsewhere,
    keepPromiseFromElsewhere,
    dropKeptPromise,
  } = useStudio()
  if (!activeDocument || activeFormat?.timelineLanes.includes('promises') !== true) return null
  const keptElsewhere = new Map(promisesKeptElsewhere.map((row) => [row.promiseId, row.byTitle]))
  const open = openPromises(activeDocument).filter((promise) => !keptElsewhere.has(promise.id))
  const keptAway = openPromises(activeDocument).filter((promise) => keptElsewhere.has(promise.id))
  const paid = paidOffPromises(activeDocument)
  const keptHere = keptPromisesOf(activeDocument)
  const keptKeys = new Set(keptHere.map((row) => `${row.sourceDocumentId} ${row.promiseId}`))
  const elsewhere = jobPromises.filter((row) => !keptKeys.has(`${row.sourceDocumentId} ${row.promiseId}`))
  const here = section ? promisesSetUpIn(activeDocument, section.id) : []
  const nameOf = (id: string | undefined): string => {
    if (!id) return ''
    const found = activeDocument.sections.find((candidate) => candidate.id === id)
    return found ? partTitle(found, activeDocument.sections, activeFormat) || 'Untitled section' : 'a section that is gone'
  }
  const payoffHere = (run: () => void): SwipeAct[] => (section ? [{ id: 'payoff', label: 'Payoff here', onAct: run }] : [])
  return (
    <section className="phone-group phone-properties__promises">
      <h2 className="phone-group__heading">Promises</h2>
      {section ? (
        <ul className="phone-items phone-items--grouped">
          <ListRow
            title="Mark as setup"
            detail={here.length === 0 ? undefined : here.length === 1 ? 'This section is marked as a setup.' : `This section is marked as ${here.length} setups.`}
            tone="act"
            className="ed-promise-add"
            label={`Mark ${titleOfSection(section)} as a setup`}
            writes
            onPress={() => markPromiseSetup(section.id)}
          />
        </ul>
      ) : null}
      {open.length > 0 ? (
        <SubList name="Open">
          {open.map((promise) => (
            <ActsRow
              key={promise.id}
              title={promise.setupText || 'Untitled setup'}
              detail={`Set up in ${nameOf(promise.setupSectionId)}`}
              menuLabel={promise.setupText || 'Untitled setup'}
              acts={[
                ...payoffHere(() => section && markPromisePayoff(promise.id, section.id)),
                { id: 'remove', label: 'Remove', destructive: true, onAct: () => removePromise(promise.id) },
              ]}
            />
          ))}
        </SubList>
      ) : null}
      {keptAway.length > 0 ? (
        <SubList name="Kept elsewhere">
          {keptAway.map((promise) => (
            <ActsRow
              key={promise.id}
              title={promise.setupText || 'Untitled setup'}
              detail={`Paid off in ${keptElsewhere.get(promise.id) ?? ''}`}
              menuLabel={promise.setupText || 'Untitled setup'}
              acts={[{ id: 'remove', label: 'Remove', destructive: true, onAct: () => removePromise(promise.id) }]}
            />
          ))}
        </SubList>
      ) : null}
      {elsewhere.length > 0 ? (
        <SubList name="Open elsewhere">
          {elsewhere.map((promise) => {
            const acts = payoffHere(() => section && keepPromiseFromElsewhere(promise, section.id))
            return acts.length > 0 ? (
              <ActsRow
                key={`${promise.sourceDocumentId}:${promise.promiseId}`}
                title={promise.setupText || 'Untitled setup'}
                detail={`Set up in ${promise.sourceTitle}`}
                menuLabel={promise.setupText || 'Untitled setup'}
                acts={acts}
              />
            ) : (
              <ListRow key={`${promise.sourceDocumentId}:${promise.promiseId}`} title={promise.setupText || 'Untitled setup'} detail={`Set up in ${promise.sourceTitle}`} />
            )
          })}
        </SubList>
      ) : null}
      {keptHere.length > 0 ? (
        <SubList name="Kept here">
          {keptHere.map((row) => (
            <ActsRow
              key={row.id}
              title={row.setupText || 'Untitled setup'}
              detail={`Set up in ${row.sourceTitle}, paid off in ${nameOf(row.payoffSectionId)}`}
              menuLabel={row.setupText || 'Untitled setup'}
              acts={[{ id: 'reopen', label: 'Reopen', onAct: () => dropKeptPromise(row.id) }]}
            />
          ))}
        </SubList>
      ) : null}
      {paid.length > 0 ? (
        <SubList name="Paid off">
          {paid.map((promise) => (
            <ActsRow
              key={promise.id}
              title={promise.setupText || 'Untitled setup'}
              detail={`Paid off in ${nameOf(promise.payoffSectionId)}`}
              menuLabel={promise.setupText || 'Untitled setup'}
              acts={[{ id: 'reopen', label: 'Reopen', onAct: () => reopenPromise(promise.id) }]}
            />
          ))}
        </SubList>
      ) : null}
    </section>
  )
}

/** HELD BEATS: a row a beat, its seconds and intention; Edit reorders them by drag (§6.12). */
function HeldBeatsGroup({ section, openHeld }: { section: Section; openHeld: (beatId: string | null) => void }) {
  const edits = useWrites()
  const { activeDocument, activeFormat, reorderHeldBeat, removeHeldBeat } = useStudio()
  const [editing, setEditing] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const beats = activeDocument ? heldBeatsForSection(activeDocument, section.id) : []
  const issues = activeDocument ? heldBeatIntegrity(activeDocument) : []
  const reorder = useRowReorder({
    rows: beats.map((beat) => ({ id: beat.id, title: formatHeldSeconds(beat.durationSeconds) })),
    listRef,
    onMove: reorderHeldBeat,
  })
  if (activeFormat?.timelineLanes.includes('held-beats') !== true || !activeDocument) return null
  const locked = issues.length > 0
  return (
    <section className="phone-group phone-properties__held">
      <div className="phone-properties__heading-row">
        <h2 className="phone-group__heading">Held beats</h2>
        {beats.length > 1 && !locked ? (
          <button type="button" className="phone-properties__edit" {...edits.press(() => setEditing((was) => !was))}>
            {editing ? 'Done' : 'Edit'}
          </button>
        ) : null}
      </div>
      <ul ref={listRef} className={cn('phone-items phone-items--grouped', reorder.drag && 'is-dragging')}>
        {beats.map((beat, index) => {
          const seconds = formatHeldSeconds(beat.durationSeconds)
          const intention = beat.intention || 'No intention entered.'
          if (editing) {
            const dragged = reorder.drag?.id === beat.id
            return (
              <li
                key={beat.id}
                data-reorder-row={beat.id}
                className={cn(
                  'phone-item phone-item--2 phone-properties__beat',
                  dragged && 'is-lifted',
                  reorder.landsBefore(index) && 'lands-before',
                  !dragged && index === beats.length - 1 && reorder.landsLast && 'lands-after',
                )}
                style={dragged ? { transform: `translateY(${reorder.drag?.dy ?? 0}px)` } : undefined}
              >
                <div className="phone-item__main">
                  <span className="phone-item__text">
                    <span className="phone-item__line1" dir="ltr">
                      {seconds}
                    </span>
                    <span className="phone-item__line2" {...autoDir(intention)}>
                      {intention}
                    </span>
                  </span>
                </div>
                <span className="phone-item__trailing">
                  <button type="button" className="phone-reorder__handle" aria-label={`Reorder Held Beat ${index + 1}`} {...reorder.handle(beat.id)}>
                    <ReorderIcon size={24} />
                  </button>
                </span>
              </li>
            )
          }
          return (
            <SwipeRow
              key={beat.id}
              className="phone-item phone-item--2 phone-properties__beat"
              fullSwipe
              acts={locked ? [] : [{ id: 'remove', label: 'Remove', destructive: true, onAct: () => removeHeldBeat(beat.id) }]}
            >
              <button
                type="button"
                className="phone-item__main"
                aria-disabled={locked || undefined}
                aria-label={`Edit Held Beat ${index + 1}, ${seconds}, in ${titleOfSection(section)}`}
                {...edits.press(() => {
                  if (!locked) openHeld(beat.id)
                })}
              >
                <span className="phone-item__text">
                  <span className="phone-item__line1" dir="ltr">
                    {seconds}
                  </span>
                  <span className="phone-item__line2" {...autoDir(intention)}>
                    {intention}
                  </span>
                </span>
              </button>
              {locked ? null : (
                <span className="phone-item__trailing">
                  <MoreButton
                    place="row"
                    // The move without a drag, the desk's two words (WCAG 2.5.7), then Remove.
                    items={[
                      ...(index > 0 ? [edits.row({ kind: 'action' as const, id: 'earlier', label: 'Move earlier', run: () => reorderHeldBeat(beat.id, beats[index - 1]!.id) })] : []),
                      ...(index < beats.length - 1 ? [edits.row({ kind: 'action' as const, id: 'later', label: 'Move later', run: () => reorderHeldBeat(beat.id, beats[index + 1]!.id) })] : []),
                      edits.row({ kind: 'action', id: 'remove', label: 'Remove', run: () => removeHeldBeat(beat.id) }),
                    ]}
                    label={`More actions for Held Beat ${index + 1}`}
                    hint="More actions"
                    menuLabel={seconds}
                    destructive={['remove']}
                  />
                </span>
              )}
            </SwipeRow>
          )
        })}
        {editing ? null : <ListRow title="Add Held Beat" tone="act" disabled={locked} writes onPress={() => openHeld(null)} />}
      </ul>
      {locked ? <p className="phone-group__footer">Held Beats data has integrity issues. It is preserved but unavailable for editing.</p> : null}
      <p className="w-visually-hidden" aria-live="polite">
        {reorder.said}
      </p>
    </section>
  )
}

/** The note the project's hand-off recipe declares for a section (ADR 0195). */
function NoteGroup({ section, spec }: { section: Section; spec: { label: string; blurb: string; hint: string } }) {
  const { activeDocument, setHandoffNote } = useStudio()
  if (!activeDocument) return null
  const written = activeDocument.sections.filter(hasHandoffNote).length
  return (
    <section className="phone-group phone-properties__note">
      <h2 className="phone-group__heading">{spec.label}</h2>
      <PhoneField
        label={`${spec.label} for ${titleOfSection(section)}`}
        labelHidden
        multiline
        value={handoffNoteOf(section)}
        placeholder={spec.hint}
        onChange={(value) => setHandoffNote(section.id, value)}
      />
      {written > 0 ? <p className="phone-group__footer">{`${written} of ${activeDocument.sections.length} sections have one.`}</p> : null}
    </section>
  )
}

/** A number in its row: its label, the field, and its unit (the desk's target fields). */
export function NumberRow({
  id,
  label,
  unit,
  value,
  placeholder,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  unit?: string
  value: number | undefined
  placeholder: string
  min: number
  max: number
  onChange: (value: number | null) => void
}) {
  const edits = useWrites()
  // The whole row is the field's label, so a tap anywhere on it puts the caret in the field
  // (iOS Settings' text rows).
  return (
    <li className="phone-item phone-item--1">
      <label className="phone-item__main phone-properties__number" htmlFor={id}>
        <span className="phone-item__line1">{label}</span>
        <input
          id={id}
          className="phone-properties__number-field"
          type="number"
          inputMode="decimal"
          enterKeyHint="done"
          min={min}
          max={max}
          step={1}
          dir="ltr"
          placeholder={placeholder}
          value={value ?? ''}
          {...edits.type((event) => {
            const typed = event.target.value.trim()
            onChange(typed === '' ? null : Number(typed))
          })}
        />
        {unit ? <span className="phone-properties__unit">{unit}</span> : null}
      </label>
    </li>
  )
}

/** DOCUMENT, last: the whole piece's facts, its status and its runtime goal (mock 23c). */
function DocumentGroup({ readout, promise, promiseLabel = 'Promise', push, section, tempo }: PhonePropertiesProps & { push: (page: Page) => void }) {
  const { activeDocument, activeFormat, twoClocks, editTarget } = useStudio()
  const { pace } = usePreferences()
  if (!activeDocument) return null
  const spoken = isSpokenSurface(activeFormat)
  const target = runtimeTargetOf(activeDocument)
  const goal = targetReadout(activeDocument, target, activeFormat, pace)
  const record = activeDocument.importRecord
  return (
    <ListGroup heading="Document">
      {promise ? <ListRow title={promiseLabel} detail={promise} className="phone-properties__promise" /> : null}
      <FactRow label="Format" value={activeFormat?.label ?? 'Document'} />
      {activeFormat?.stages || activeFormat?.part ? null : <ChoiceRow label="Status" answer={capitalize(activeFormat?.goesOut && activeDocument.episodeStage === activeFormat.goesOut.id ? activeFormat.goesOut.label : statusOf(activeDocument))} onPress={() => push({ kind: 'status' })} />}
      <TypeRows at="document" section={section} tempo={tempo} push={(page) => push({ kind: 'type', page })} />
      {activeFormat?.ownPage ? null : <FactRow label="Length" value={readout} />}
      {record ? (
        <FactRow
          label="Imported"
          value={
            <>
              <Bidi>{record.originalFilename}</Bidi> — source trail unknown
            </>
          }
        />
      ) : null}
      {statesAPace(activeFormat) && !plansLengths(activeFormat) ? (
        <FactRow label="Time" value={spoken ? formatTwoClocks(twoClocks) : `Reading ≈ ${formatMinutes(twoClocks.readingMinutes)}`} />
      ) : null}
      <Read of={activeDocument} />
      {spoken && !activeFormat?.part ? (
        <>
          <NumberRow
            id="ed-insp-target-minutes"
            label="Runtime target"
            unit="minutes"
            value={target?.minutes}
            placeholder="—"
            min={1}
            max={MAX_TARGET_MINUTES}
            onChange={(minutes) => editTarget((current) => setTargetMinutes(current, minutes), 'target:minutes')}
          />
          {goal ? (
            <>
              <NumberRow
                id="ed-insp-target-wpm"
                label="Pace"
                unit="words a minute"
                value={target?.wpm}
                placeholder={String(clockTempos(activeFormat, pace).speakingWpm)}
                min={MIN_TARGET_WPM}
                max={MAX_TARGET_WPM}
                onChange={(wpm) => editTarget((current) => setTargetWpm(current, wpm), 'target:wpm')}
              />
              {plansLengths(activeFormat) ? null : <><FactRow
                label="Words"
                value={`${chromeCount(goal.words)} of ${chromeCount(goal.budgetWords)}${goal.over ? ` — ${chromeCount(Math.abs(goal.remainingWords))} over` : ` — ${chromeCount(goal.remainingWords)} to go`}`}
              />
              <FactRow label="Plays" value={`≈ ${formatMinutes(goal.playsMinutes)}`} /></>}
            </>
          ) : null}
        </>
      ) : null}
      <FactRow label="Created" value={when(activeDocument.createdAt, DAY_AND_TIME, '—')} />
      <FactRow label="Updated" value={when(activeDocument.updatedAt, DAY_AND_TIME, '—')} />
    </ListGroup>
  )
}

/* ---- The pages the Inspector pushes ------------------------------------------------------ */

interface PageBodyProps {
  page: Page
  props: PhonePropertiesProps
  held: { duration: string; intention: string }
  onHeld: (next: { duration: string; intention: string }) => void
  heldValid: boolean
  push: (page: Page) => void
  pop: () => void
  worryToken: number | null
}

/** A list's answers after "none", with the one held last where the list no longer has it. */
const orNone = (none: string, answers: readonly { id: string; label: string }[], held: string | undefined, word: (id: string) => string) => [
  { id: '', label: none },
  ...answers,
  ...(held && !answers.some(({ id }) => id === held) ? [{ id: held, label: word(held) }] : []),
]

/** The job a section does, chosen from its Format's. */
export function RolePage({ section, pop }: { section: Section; pop: () => void }) {
  const { activeDocument, activeFormat: format, activeProject, projectLanguage, setSectionRole } = useStudio()
  const roles = (rolesToChoose(format, section) ?? []).map(({ role }) => ({ id: role, label: roleInLists(role, format, languageOfPage(activeProject, activeDocument?.id, projectLanguage.language)) }))
  return (
    <OptionList
      legend="Role"
      options={orNone('No role', roles, section.role, (role) => roleLabel(role, format))}
      value={section.role ?? ''}
      onChoose={(id, how) => {
        setSectionRole(section.id, id === '' ? null : id)
        if (how === 'tap') pop()
      }}
    />
  )
}

function PageBody({ page, props, held, onHeld, heldValid, push, pop, worryToken }: PageBodyProps) {
  const { section } = props
  const { activeDocument, activeFormat: format, setSectionStage, setStatus } = useStudio()
  const needs = useFetched(page.kind === 'need', loadNeeds)
  const motifs = useFetched(page.kind === 'motif', loadMotifs)
  switch (page.kind) {
    case 'role':
      return section && <RolePage section={section} pop={pop} />
    case 'awareness': {
      const ladder = ladderFor(format?.sectionLadderId)
      if (!section || !ladder) return null
      return (
        <OptionList
          legend="Awareness"
          options={orNone('Not marked', ladder.rungs, section.stage, capitalize)}
          value={section.stage ?? ''}
          onChoose={(id, how) => {
            setSectionStage(section.id, id === '' ? null : id)
            if (how === 'tap') pop()
          }}
        />
      )
    }
    case 'type':
      return activeDocument && format ? (
        <page.page.Page document={activeDocument} format={format} section={section} tempo={props.tempo} push={(next) => push({ kind: 'type', page: next })} pop={pop} />
      ) : null
    case 'status':
      return (
        <OptionList
          legend="Status"
          options={[...DOC_STATUSES.map((status) => ({ id: status, label: capitalize(status) })), ...(format?.goesOut ? [format.goesOut] : [])]}
          value={!activeDocument ? 'draft' : format?.goesOut && activeDocument.episodeStage === format.goesOut.id ? format.goesOut.id : statusOf(activeDocument)}
          onChoose={(id, how) => {
            setStatus(id)
            if (how === 'tap') pop()
          }}
        />
      )
    case 'takes':
      return <TakesPage section={section} push={push} />
    case 'why':
      return <WhyPage takeId={page.takeId} />
    case 'keyword':
      return <KeywordPage keyword={page.keyword} onGo={(id) => {
        props.onClose()
        props.onJumpToSection(id)
      }} />
    case 'source':
    case 'translate':
      return <SourcePage key="source" linkId={page.linkId} props={props} pop={pop} adding={page.kind === 'translate'} onAdd={() => push({ kind: 'translate', linkId: page.linkId })} />
    case 'need':
      return needs && <needs.NeedPage needId={page.needId} focus={page.focus} onClose={props.onClose} onGo={props.onGoToWords} onLink={props.onLinkWords} pop={pop} />
    case 'motif':
      return motifs && <motifs.MotifPage motifId={page.motifId} onClose={props.onClose} onGo={props.onGoToWords} pop={pop} />
    case 'held':
      return (
        <div className="phone-properties__form">
          <PhoneField
            label="Duration in seconds"
            value={held.duration}
            inputMode="decimal"
            enterKeyHint="next"
            dir="ltr"
            help={heldValid ? undefined : 'Enter a duration greater than zero.'}
            onChange={(duration) => onHeld({ ...held, duration })}
          />
          {heldValid ? null : (
            <p className="phone-properties__error" role="alert">
              Enter a duration greater than zero.
            </p>
          )}
          <PhoneField label="Playable intention (optional)" value={held.intention} multiline onChange={(intention) => onHeld({ ...held, intention })} />
        </div>
      )
    case 'craft':
      return (
        <Suspense fallback={null}>
          <CraftPage
            page={page.page}
            section={section}
            worryToken={worryToken}
            onOpenMethod={(id, title) => push({ kind: 'craft', page: { method: id }, title })}
          />
        </Suspense>
      )
  }
}

/** The takes: the one in the section now, ticked, each other version, and the ones set aside. */
function TakesPage({ section, push }: { section: Section | null; push: (page: Page) => void }) {
  const edits = useWrites()
  const { takes, takesForSection, chooseTake, removeTake, restoreTake } = useStudio()
  const anchor = section ? anchorForSection(takes, section.id) : undefined
  const alternates = section ? takesForSection(section.id) : []
  const removed = anchor ? cutTakesFor(takes, anchor.id) : []
  const orphaned = lostTakes(takes)
  const order = anchor ? orderedTakesFor(takes, anchor.id) : []
  const current = anchor?.currentId ? (order.find((take) => take.id === anchor.currentId) ?? null) : null
  // A take that already has its name or its reason opens them to be read by any role.
  const why = (id: string): MenuBarItem => {
    const row: MenuBarAction = { kind: 'action', id: `why-${id}`, label: 'Say why', run: () => push({ kind: 'why', takeId: id }) }
    const take = takes.takes.find((candidate) => candidate.id === id)
    return take?.name || take?.note ? row : edits.row(row)
  }
  return (
    <>
      {section ? (
        <ListGroup>
          <ListRow
            title="In the section now"
            detail={shortCommentText(takePreview(section.body), 60) || 'Empty'}
            checked
            trailing={
              current ? (
                <MoreButton place="row" items={[why(current.id)]} label="More actions for In the section now" hint="More actions" menuLabel="In the section now" />
              ) : undefined
            }
          />
          {alternates.map((take) => (
            <ListRow
              key={take.id}
              title={takeLabel(take)}
              checked={false}
              writes
              onPress={() => chooseTake(section.id, take.id)}
              trailing={
                <MoreButton
                  place="row"
                  items={[why(take.id), edits.row({ kind: 'action', id: 'remove', label: 'Remove', run: () => removeTake(take.id) })]}
                  label={`More actions for ${takeLabel(take)}`}
                  hint="More actions"
                  menuLabel={takeLabel(take)}
                  destructive={['remove']}
                />
              }
            />
          ))}
        </ListGroup>
      ) : null}
      {removed.length > 0 ? (
        <ListGroup heading="Removed">
          {removed.map((take) => (
            <ListRow
              key={take.id}
              title={take.name || take.preview || '—'}
              detail={relativeTime(take.createdAt)}
              trailing={
                <MoreButton
                  place="row"
                  items={[why(take.id), edits.row({ kind: 'action', id: 'restore', label: 'Restore', run: () => restoreTake(take.id) })]}
                  label={`More actions for ${take.name || shortCommentText(take.preview, 40)}`}
                  hint="More actions"
                  menuLabel={take.name || shortCommentText(take.preview, 40) || 'Take'}
                />
              }
            />
          ))}
        </ListGroup>
      ) : null}
      {orphaned.length > 0 ? (
        <ListGroup heading="Lost their place">
          {orphaned.map((take) => (
            <ListRow
              key={take.id}
              title={take.preview || '—'}
              trailing={
                <MoreButton
                  place="row"
                  items={[
                    ...(section ? [edits.row({ kind: 'action' as const, id: 'use', label: 'Use here', run: () => chooseTake(section.id, take.id) })] : []),
                    edits.row({ kind: 'action', id: 'remove', label: 'Remove', run: () => removeTake(take.id) }),
                  ]}
                  label={`More actions for ${shortCommentText(take.preview, 40)}`}
                  hint="More actions"
                  menuLabel={shortCommentText(take.preview, 40) || 'Take'}
                  destructive={['remove']}
                />
              }
            />
          ))}
        </ListGroup>
      ) : null}
    </>
  )
}

/** Say why: the writer's name for a version and the reason it exists (ADR 0194). */
function WhyPage({ takeId }: { takeId: string }) {
  const { takes, labelTake } = useStudio()
  const edits = useWrites()
  const take = takes.takes.find((candidate) => candidate.id === takeId)
  const [name, setName] = useState(take?.name ?? '')
  const [note, setNote] = useState(take?.note ?? '')
  if (!take) return null
  return (
    <div className="phone-properties__form">
      <PhoneField label="Name for this version" value={name} placeholder="Name it" enterKeyHint="next" onChange={setName} onBlur={edits.act(() => labelTake(take.id, { name }))} />
      <PhoneField label="Why you wrote this version" value={note} placeholder="Why you wrote it" multiline onChange={setNote} onBlur={edits.act(() => labelTake(take.id, { note }))} />
    </div>
  )
}

/** The sections a keyword tags; a tap goes to one, the sheet going first. */
function KeywordPage({ keyword, onGo }: { keyword: string; onGo: (sectionId: string) => void }) {
  const { activeDocument, activeFormat } = useStudio()
  if (!activeDocument) return null
  return (
    <ListGroup>
      {sectionsWithThread(activeDocument, keyword).map((section) => (
        <ListRow key={section.id} title={partTitle(section, activeDocument.sections, activeFormat) || 'Untitled section'} onPress={() => onGo(section.id)} />
      ))}
    </ListGroup>
  )
}

/** A source link: both quotes, then its acts, the desk's (§6.12). */
const loadPlaySource = () => import('@/pages/editor/materials/PlaySource')
const loadTranslations = () => import('@/pages/editor/deliverables/phoneQuoteTranslations')

function SourcePage({ linkId, props, pop, adding, onAdd }: { linkId: string; props: PhonePropertiesProps; pop: () => void; adding: boolean; onAdd: () => void }) {
  const { activeDocument, unlinkMaterialPassage, reattachMaterialPassage, applyDocumentOperation } = useStudio()
  const quotes = useExactQuotes(true)
  const link = activeDocument?.passageLinks?.find((candidate) => candidate.id === linkId)
  const translations = useFetched(link?.exact === true, loadTranslations)
  const material = activeDocument?.materials?.find((item) => item.id === link?.material.materialId)
  const player = useFetched(material?.file !== undefined, loadPlaySource)
  if (!activeDocument || !link) return null
  if (adding) return translations && <translations.QuoteLanguages link={link} onDone={pop} />
  const selection = props.passageSelection
  const canRepin = selection !== null && selection.sectionId === link.manuscript.sectionId
  return (
    <>
      <ListGroup>
        <ListRow title="Source" detail={`“${link.material.quote}”`} className="phone-properties__quote" />
        <ListRow
          title="Manuscript"
          detail={<>“{quotes ? <quotes.LinkWords link={link} /> : link.manuscript.quote}”</>}
          detailText={link.manuscript.quote}
          className="phone-properties__quote"
        />
      </ListGroup>
      {quotes ? (
        <ListGroup>
          <SwitchRow label={quotes.EXACT_QUOTE} checked={link.exact === true} onChange={(on) => applyDocumentOperation((doc) => quotes.setExactQuote(doc, link.id, on))} />
          {quotes.quoteActs(quotes.readQuote(activeDocument, link)).map(({ label, act }) => (
            <ListRow key={label} title={label} tone="act" writes onPress={() => applyDocumentOperation(act)} />
          ))}
        </ListGroup>
      ) : null}
      {translations && <translations.PhoneQuoteTranslations link={link} onAdd={onAdd} />}
      <ListGroup>
        <ListRow
          title="Go to passage"
          tone="act"
          onPress={() => {
            props.onClose()
            props.onJumpPassage(link)
          }}
        />
        {material ? (
          <ListRow
            title="Go to source"
            tone="act"
            onPress={() => {
              props.onClose()
              props.onJumpSourcePassage(link)
            }}
          />
        ) : null}
        {material && player ? (
          <player.PlaySource
            link={link}
            material={material}
            onGo={() => {
              props.onClose()
              props.onJumpSourcePassage(link)
            }}
          >
            {(label, play) => <ListRow title={label} tone="act" onPress={play} />}
          </player.PlaySource>
        ) : null}
        {link.manuscript.state === 'detached' ? (
          <ListRow
            title="Reattach manuscript"
            tone="act"
            disabled={!canRepin}
            writes
            onPress={() => selection && reattachMaterialPassage(link.id, 'manuscript', link.manuscript.sectionId, selection.start, selection.end)}
          />
        ) : null}
        <ListRow
          title="Unlink"
          tone="destructive"
          writes
          onPress={() => {
            unlinkMaterialPassage(link.id)
            pop()
          }}
        />
      </ListGroup>
    </>
  )
}
