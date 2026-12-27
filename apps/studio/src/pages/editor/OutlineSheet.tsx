/**
 * THE OUTLINE ON A PHONE (ADR 0247; the phone design's §6.10): every section of the document in
 * one list, with one filter, in a sheet opened from the Outline icon in the document's top bar.
 * It replaces, on a phone, the desk's section rows in the Navigator, the Skim and Coverage
 * lenses, the Shorts lens and the Keywords filter over the page (§6.23).
 *
 * THE SHEET opens at the large height, so the whole piece's shape is in view (at half height it
 * showed 2 of 6 sections); dragged down it keeps the medium height. Its bar: "Outline", then
 * "Edit" (or "Done" while reordering), then the close glyph.
 *
 * THE HEAD LINE AND THE FILTER share one 44px row under the bar. The head line leads with the
 * document's length in its format's own unit ("4 min run · 576 words"), the second figure and
 * any target in the secondary ink; a tap on it opens Word count. The filter is a pop-up button
 * trailing: "All sections", "Marked as a Short" (where the format has Shorts), "Linked to a
 * source", "No source linked", then each keyword. A choice filters this list and the page, and
 * the head line reads "1 of 6 sections" while it is on.
 *
 * A ROW is plain: line 1 the section's small line as the page's heading shows it (the role's
 * word, the promise tags, the facts); line 2 its title, up to two lines; line 3 its opening
 * words with its length at the trailing end. 88px, or 64 for a section with no small line. The
 * section in view is the current row. A tap closes the sheet and puts that heading at the top
 * of the page; a long press opens the section's menu, whose Move up and Move down are the
 * single-tap way to reorder (WCAG 2.5.7). "Edit" shows a reorder handle at each row's
 * trailing end; a drag on it moves the section, a line showing where it will land, and the
 * page follows; "Done" ends it.
 *
 * A row takes its heading's direction (the first strong letter of its title, or of its opening
 * words), so an Arabic document's rows read right to left, the current bar and the length where
 * that direction puts them.
 *
 * The page hands in every fact: the rows, the filter's reach, the head line. This part draws
 * them and reports what the writer did.
 *
 * Precedent: `reference/patterns/jumping-through-a-long-document.md` (Pages' table of contents,
 * Docs' document outline, Ulysses' dashboard) and
 * `reference/patterns/reordering-in-a-list-by-touch.md` (UIKit's reorder control in an edit
 * mode), laid out by the phone design's §6.10 (`reference/phone-design-2026-09-26/phone-design.md`).
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  chromeCount,
  countWords,
  firstStrongDirection,
  formatLength,
  formatSeconds,
  isSpokenSurface,
  openingLine,
  partLength,
  saidOf,
  unitsOf,
  unitTitle,
  plansLengths,
  runtimeMinutesForText,
  runtimeTargetOf,
  needsInWords,
  sectionReadOf,
  sectionPlayableRuntimeMinutes,
  targetReadout,
  type Format,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { Bidi, autoDir, cn } from '@katib/ui'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { ChevronDownIcon } from '@/shared/icons'
import { ReorderIcon } from '@/shared/phone/icons'
import { FactsDot, PlainList, ListRow } from '@/shared/phone/rows'
import { useRowReorder } from '@/shared/phone/rowReorder'
import { Sheet } from '@/shared/phone/Sheet'
import type { SheetHeight } from '@/shared/phone/sheetDrag'
import { attachLongPress } from '@/shared/phone/useLongPress'
import { CLOSE_LABEL } from '@/shared/phone/phoneWords'
import type { PhoneSectionLine, SectionToolsInfo } from './canvas/sectionTools'
import type { OutlineFilter } from './outlineFilter'
import { readTime } from './rehearsal/YourRead'
import './outlineSheet.css'

/** One section as the Outline shows it. */
export interface OutlineEntry {
  id: string
  /** The small line's words, as the page's heading shows them (`sectionLineWords`). */
  line: { role: string; tags: readonly string[]; facts: readonly string[] }
  /** Its title, or "Untitled section". */
  title: string
  /** Its opening words, empty for an empty section. */
  opening: string
  /** Its length in the format's own unit ("0:24"). */
  length: string
}

/** The filter's words (the phone design's Part 11: the desk's own); null keeps every section. */
export function filterLabel(filter: OutlineFilter | null): string {
  if (filter === null) return 'All sections'
  switch (filter.kind) {
    case 'short':
      return 'Marked as a Short'
    case 'linked':
      return 'Linked to a source'
    case 'bare':
      return 'No source linked'
    case 'keyword':
      return filter.keyword
  }
}

const sameFilter = (a: OutlineFilter | null, b: OutlineFilter | null) =>
  a === null || b === null ? a === b : a.kind === b.kind && (a.kind !== 'keyword' || (b.kind === 'keyword' && a.keyword === b.keyword))

export interface OutlineSheetProps {
  onClose: () => void
  /** Every section, in the page's order. */
  entries: readonly OutlineEntry[]
  /** The sections the filter keeps; `null` while it keeps them all. */
  shown: ReadonlySet<string> | null
  /** The section in view on the page. */
  currentId: string | null
  /** The length, the format's own unit first ("4 min run · 576 words"). */
  headLine: string
  /** The head line takes a second line where one is too short for it. */
  wraps?: boolean
  /** The filter, or null while every section shows. */
  filter: OutlineFilter | null
  /** What this document can be filtered by: Shorts where the format has them, and its keywords. */
  choices: { shorts: boolean; keywords: readonly string[] }
  onFilter: (filter: OutlineFilter | null) => void
  /** Put this section's heading at the top of the page; the sheet closes first. */
  onPick: (id: string) => void
  /** Word count, which rises in the Outline's place. */
  onOpenWordCount: () => void
  /** Move a section to where another stands (`reorderSections`). */
  onMove: (fromId: string, toId: string) => void
  /** The section's menu, hung from its row (§6.7); a row with none has no long press. */
  onSectionMenu?: (id: string, row: HTMLElement) => void
  /** What opened it, for the keyboard to go back to. */
  opener?: HTMLElement | null
}

export interface CanvasOutlineSheetProps extends Omit<OutlineSheetProps, 'entries' | 'shown' | 'headLine' | 'choices'> {
  sections: readonly Section[]
  /** The document's keywords, each a choice of the filter where the format has the lane. */
  threads: readonly string[]
  /** The facts each heading's small line shows (`ProseCanvas.tsx`'s `sectionInfo`). */
  info: ReadonlyMap<string, SectionToolsInfo>
  /** How many setups and payoffs each section carries, and its Held Beats. */
  promises: readonly { sectionId: string; setups: number; payoffs: number }[]
  heldBeats: readonly { sectionId: string; count: number }[]
  /** The small line's words and the filter's rule (`pages/phone/sectionLine.ts`). */
  line: Pick<PhoneSectionLine, 'words' | 'kept'>
  /** The spoken tempo a section's run time is counted at, the Inspector's Runtime clock. */
  tempo: number
  /** The document's length, the format's own unit first: the status bar's figure. */
  length: string
}

/** After the section's other facts: how many of its words need a source (ADR 0257 VD-15), and a
 *  kept read (VD-8). */
function lineWithRead(line: OutlineEntry['line'], section: Section): OutlineEntry['line'] {
  const read = sectionReadOf(section)
  const needs = needsInWords(section)
  return { ...line, facts: [...line.facts, ...(needs ? [needs] : []), ...(read ? [`read ${readTime(section, read)}`] : [])] }
}

/** The time a part is given (ADR 0238), or nothing while it has none. */
const partTime = (document: StudioDocument, section: Section, format: Format, tempo: number): string =>
  partLength(section, format, tempo)?.open === false ? formatLength(sectionPlayableRuntimeMinutes(document, section, tempo, format) * 60) : ''

/**
 * The Outline from the page's own facts: the document's length at its head, with its runtime
 * target where a spoken format has one set (the status bar's words); each section's small line
 * in its heading's words, its title, its opening line (Skim's rule), and its length in the
 * format's own unit, the Inspector's Runtime clock for a spoken format and words otherwise;
 * and the sections the filter keeps. Built here, fetched with the sheet, so the page carries
 * none of it.
 */
export function CanvasOutlineSheet({ sections, threads, info, promises, heldBeats, line, tempo, length, ...sheet }: CanvasOutlineSheetProps) {
  const { activeDocument, activeFormat } = useStudio()
  const { pace } = usePreferences()
  const spoken = isSpokenSurface(activeFormat)
  const target = spoken && activeDocument ? targetReadout(activeDocument, runtimeTargetOf(activeDocument), activeFormat, pace) : null
  const headLine = target ? `${length} · Target ${target.minutes} min` : length
  const entries = useMemo<OutlineEntry[]>(
    () =>
      // A table's row is one line here, with what its parts hold together.
      unitsOf(sections, activeFormat).map((unit) => {
        const section = unit[0]!
        const said = unit.find((part) => saidOf(part, activeFormat) !== null) ?? section
        const isIn = ({ sectionId }: { sectionId: string }) => unit.some(({ id }) => id === sectionId)
        const facts = info.get(section.id)
        const kept = promises.filter(isIn)
        const marks = {
          setup: kept.some(({ setups }) => setups > 0),
          payoff: kept.some(({ payoffs }) => payoffs > 0),
          heldBeats: heldBeats.filter(isIn).reduce((sum, { count }) => sum + count, 0),
        }
        const title = unitTitle(section, sections, activeFormat)
        return {
          id: section.id,
          // A row called by its kind and number has them for its title, so the line does not say them again.
          line: lineWithRead(facts ? line.words({ ...facts, typeLine: undefined, roleWord: title === section.title.trim() ? facts.roleWord : '' }, marks) : { role: '', tags: [], facts: [] }, said),
          title: facts?.label ?? title,
          opening: openingLine(unit.find(({ body }) => body.trim())?.body ?? ''),
          length: activeDocument && plansLengths(activeFormat) ? partTime(activeDocument, said, activeFormat, tempo) : spoken ? formatSeconds(runtimeMinutesForText(section.body, tempo) * 60) : `${chromeCount(unit.reduce((sum, { body }) => sum + countWords(body), 0))} words`,
        }
      }),
    [sections, info, promises, heldBeats, line, spoken, activeDocument, activeFormat, tempo],
  )
  const { filter } = sheet
  const shown = useMemo(() => {
    if (filter === null) return null
    return new Set(unitsOf(sections, activeFormat).filter((unit) => unit.some((section) => line.kept(filter, section, info.get(section.id)?.sources.length ?? 0))).map(([first]) => first!.id))
  }, [filter, sections, activeFormat, info, line])
  return (
    <OutlineSheet
      {...sheet}
      entries={entries}
      shown={shown}
      headLine={headLine}
      wraps={plansLengths(activeFormat)}
      choices={{
        shorts: activeFormat?.reelCapable === true,
        keywords: activeFormat?.timelineLanes.includes('threads') === true ? threads : [],
      }}
    />
  )
}

const HEIGHTS: readonly SheetHeight[] = ['medium', 'large']

export function OutlineSheet({
  onClose,
  entries,
  shown,
  currentId,
  headLine,
  wraps,
  filter,
  choices,
  onFilter,
  onPick,
  onOpenWordCount,
  onMove,
  onSectionMenu,
  opener,
}: OutlineSheetProps) {
  const [editing, setEditing] = useState(false)
  const [filterMenu, setFilterMenu] = useState(false)
  const [filterButton, setFilterButton] = useState<HTMLButtonElement | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const rows = shown === null ? entries : entries.filter((entry) => shown.has(entry.id))
  const filtered = filter !== null
  const head = filtered ? `${rows.length} of ${entries.length} ${entries.length === 1 ? 'section' : 'sections'}` : headLine
  // The length in the ink, the second figure and the target after it in the secondary ink.
  const headAt = filtered ? -1 : head.indexOf(' · ')

  // A filter chosen while reordering would move rows the writer cannot see between.
  useEffect(() => {
    if (filtered) setEditing(false)
  }, [filtered])

  // The current row in view as the sheet opens.
  useEffect(() => {
    listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [])

  const filterRows: MenuBarItem[] = [
    null,
    ...(choices.shorts ? [{ kind: 'short' } as const] : []),
    { kind: 'linked' } as const,
    { kind: 'bare' } as const,
  ].map((choice) => filterRow(choice))
  if (choices.keywords.length > 0) {
    filterRows.push({ kind: 'separator', id: 'outline-filter-keywords' })
    for (const keyword of choices.keywords) filterRows.push(filterRow({ kind: 'keyword', keyword }))
  }
  function filterRow(choice: OutlineFilter | null): MenuBarItem {
    return {
      kind: 'action',
      id: `outline-filter-${choice === null ? 'all' : choice.kind === 'keyword' ? `keyword-${choice.keyword}` : choice.kind}`,
      label: filterLabel(choice),
      checked: sameFilter(choice, filter),
      run: () => onFilter(choice),
    }
  }

  const reorder = useRowReorder({ rows, listRef, onMove })
  const drag = reorder.drag

  return (
    <Sheet
      open
      onClose={onClose}
      title="Outline"
      modal={false}
      heights={HEIGHTS}
      openAt="large"
      close={{ label: CLOSE_LABEL }}
      act={filtered ? undefined : { label: editing ? 'Done' : 'Edit', writes: true, onAct: () => setEditing((was) => !was) }}
      opener={opener}
      className="phone-outline"
    >
      <div className="phone-outline__head">
        <button
          type="button"
          className="phone-outline__length"
          aria-haspopup="dialog"
          onClick={onOpenWordCount}
        >
          {/* One run of text, so the space before the second figure is kept (a flex box
              drops a space that starts one of its items). */}
          <span className={cn('phone-outline__length-text', wraps && 'phone-outline__length-text--whole')}>
            {headAt < 0 ? head : head.slice(0, headAt)}
            {headAt < 0 ? null : <span className="phone-outline__length-rest">{head.slice(headAt)}</span>}
          </span>
        </button>
        <button
          ref={setFilterButton}
          type="button"
          className="phone-outline__filter"
          aria-haspopup="menu"
          aria-expanded={filterMenu}
          onClick={() => setFilterMenu((was) => !was)}
        >
          <span className="phone-outline__filter-word" {...autoDir(filterLabel(filter))}>
            {filterLabel(filter)}
          </span>
          <ChevronDownIcon size={18} />
        </button>
        {filterMenu ? (
          <ContextMenu
            label="Filter"
            items={filterRows}
            x={0}
            y={0}
            anchor={filterButton}
            onClose={() => setFilterMenu(false)}
          />
        ) : null}
      </div>
      <div ref={listRef} className={cn('phone-outline__list', editing && 'is-editing', drag && 'is-dragging')}>
        <PlainList label="Outline">
          {rows.map((entry, index) => {
            const lined = entry.line.role !== '' || entry.line.tags.length > 0 || entry.line.facts.length > 0
            const dragged = drag?.id === entry.id
            const landing = reorder.landsBefore(index)
            const opening = (
              <span className="phone-outline__opening-line">
                <span className="phone-outline__opening" {...autoDir(entry.opening)}>
                  {entry.opening}
                </span>
                {entry.length ? <span className="phone-outline__section-length">{entry.length}</span> : null}
              </span>
            )
            const title = (
              <span className="phone-outline__title" {...autoDir(entry.title)}>
                {entry.title}
              </span>
            )
            return (
              <OutlineRow
                key={entry.id}
                id={entry.id}
                current={entry.id === currentId}
                dir={firstStrongDirection(entry.title) ?? firstStrongDirection(entry.opening) ?? undefined}
                lined={lined}
                line={lined ? <SmallLine line={entry.line} /> : title}
                detail={lined ? title : opening}
                extra={lined ? opening : undefined}
                editing={editing}
                dragged={dragged}
                dy={dragged ? drag.dy : 0}
                landing={landing}
                landingLast={!dragged && index === rows.length - 1 && reorder.landsLast}
                onPick={() => {
                  onClose()
                  onPick(entry.id)
                }}
                onMenu={onSectionMenu ? (row) => onSectionMenu(entry.id, row) : undefined}
                handle={
                  editing ? (
                    <button
                      type="button"
                      className="phone-reorder__handle"
                      aria-label={`Reorder “${entry.title}”`}
                      {...reorder.handle(entry.id)}
                    >
                      <ReorderIcon size={24} />
                    </button>
                  ) : undefined
                }
              />
            )
          })}
        </PlainList>
      </div>
      <p className="w-visually-hidden" aria-live="polite">
        {reorder.said}
      </p>
    </Sheet>
  )
}

/** A row's small line: the role's word in the accent, the tags in their hue, the facts. */
function SmallLine({ line }: { line: OutlineEntry['line'] }) {
  const parts: { text: string; kind: 'role' | 'tag' | 'fact' }[] = [
    ...(line.role ? [{ text: line.role, kind: 'role' as const }] : []),
    ...line.tags.map((text) => ({ text, kind: 'tag' as const })),
    ...line.facts.map((text) => ({ text, kind: 'fact' as const })),
  ]
  return (
    <span className="phone-outline__small-line">
      {parts.map((part, index) => (
        <span key={`${part.kind}-${part.text}`}>
          {index > 0 ? <FactsDot /> : null}
          <span
            className={`phone-outline__${part.kind}`}
            lang={part.kind === 'role' && firstStrongDirection(part.text) === 'rtl' ? 'ar' : undefined}
          >
            <Bidi>{part.text}</Bidi>
          </span>
        </span>
      ))}
    </span>
  )
}

interface OutlineRowProps {
  id: string
  current: boolean
  /** The row reads as its heading does on the page (§6.10, Arabic). */
  dir?: 'ltr' | 'rtl'
  lined: boolean
  line: ReactNode
  detail: ReactNode
  extra?: ReactNode
  editing: boolean
  dragged: boolean
  dy: number
  landing: boolean
  landingLast: boolean
  onPick: () => void
  onMenu?: (row: HTMLElement) => void
  handle?: ReactNode
}

/** One section's row: a tap goes there, a long press opens its menu, and in Edit its handle. */
function OutlineRow({ id, current, dir, lined, line, detail, extra, editing, dragged, dy, landing, landingLast, onPick, onMenu, handle }: OutlineRowProps) {
  const rowRef = useRef<HTMLLIElement | null>(null)
  const onMenuRef = useRef(onMenu)
  onMenuRef.current = onMenu
  const held = onMenu !== undefined
  useEffect(() => {
    const row = rowRef.current
    if (!row || editing || !held) return
    return attachLongPress(row, () => onMenuRef.current?.(row))
  }, [editing, held])
  return (
    <ListRow
      rowRef={(element) => {
        rowRef.current = element
        if (element) {
          element.dataset.reorderRow = id
          element.style.translate = dragged ? `0 ${dy}px` : ''
        }
      }}
      className={cn(
        'phone-outline__row',
        lined && 'phone-outline__row--lined',
        dragged && 'is-lifted',
        landing && 'lands-before',
        landingLast && 'lands-after',
      )}
      title={line}
      detail={detail}
      extra={extra}
      current={current}
      dir={dir}
      onPress={editing ? undefined : onPick}
      trailing={handle}
    />
  )
}
