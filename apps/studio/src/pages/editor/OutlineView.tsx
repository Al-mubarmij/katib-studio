import { alphabetical } from '@/shared/words'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  chromeCount,
  countWords,
  coverageForDocument,
  formatLength,
  formatMinutes,
  isSpokenSurface,
  partLength,
  saidOf,
  unitsOf,
  unitTitle,
  plansLengths,
  sectionMinutes,
  readTotal,
  needsInWords,
  sectionReadOf,
  type Format,
  type PartLength,
  type Section,
  type SectionRead,
  type StudioDocument,
} from '@katib/core'
import { materialName } from '@katib/core/materialName'
import { cn, passageLang, sideOf, Words } from '@katib/ui'
import { ChevronDownIcon, ChevronUpIcon } from '@/shared/icons'
import { Resizer } from './Resizer'
import { type MenuBarAction } from './MenuBar'
import { outlineColumnLabel, withColumnMoved, withColumnWidth } from './outlineArrange'
import {
  OUTLINE_COLUMNS,
  OUTLINE_WIDTH_MAX,
  OUTLINE_WIDTH_MIN,
  type OutlineColumnId,
  type OutlineSettings,
  type OutlineSort,
} from './outlineColumns'
import { WhoseRead, readTime } from './rehearsal/YourRead'
import './outline.css'

/**
 * THE OUTLINE (ADR 0250): every section of the page in one table, a row per section and
 * a column per fact, in place of the Skim and Coverage lenses it merges.
 *
 * Precedent: `reference/patterns/an-outline-with-columns.md`, Scrivener's Outliner (the
 * table replaces the editor pane; columns chosen from the header's right-click and from
 * the View menu, a header dragged to move its column, a divider dragged to size it, a
 * header clicked to sort ascending, descending, then not at all, never changing the order
 * underneath) with Final Draft's Navigator for the filter and the row that takes the
 * writer to its scene, and the WAI-ARIA sortable table for the markup.
 *
 * What it keeps from the two lenses, fact for fact: the role's word and the title, the
 * opening line (or "empty"), the words, and the sources behind each section or "No source
 * linked" in the faint ink an empty state uses, never a warning colour (ADR 0004). A row
 * is read-only; its title is the button that leaves the Outline and puts the caret at the
 * section's start (`pickSection`), and the whole row answers the click.
 *
 * The writer's own words sit in `<Bidi>` so an Arabic title or line keeps its own
 * direction in the English chrome (`CraftTab.tsx`'s rule).
 */
interface OutlineViewProps {
  /** The open document, its sections in page order and the materials they rest on. */
  document: StudioDocument
  format: Format | null
  /** The page's own rule for the role's word before a title: the word, or '' where the title says it. */
  marker: (section: { role?: string; title: string }) => string
  /** The spoken tempo, words a minute, the Inspector's Runtime row counts at. */
  tempo: number
  settings: OutlineSettings
  /** Leave the Outline and put the caret in this section. */
  onPick: (id: string) => void
}

type Filter = 'all' | 'linked' | 'bare'

/** The first sentence, or the first ~14 words, whichever comes first (Skim's own rule). */
function openingLine(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ')
  if (!text) return ''
  const match = text.match(/^.*?[.!?](\s|$)/)
  const sentence = match ? match[0].trim() : text
  const words = sentence.split(' ')
  return words.length > 14 ? `${words.slice(0, 14).join(' ')}…` : sentence
}

interface Row {
  section: StudioDocument['sections'][number]
  index: number
  label: string
  role: string
  line: string
  words: number
  minutes: number
  /** A part of an episode and the time it is given, or null where it has none (ADR 0238). */
  part: PartLength | null | undefined
  read: SectionRead | undefined
  sources: string[]
  /** How many of its words need a source (ADR 0257 VD-15). */
  needs: string | null
  keywords: string[]
}

function compareRows(a: Row, b: Row, column: OutlineColumnId, compareText: (a: string, b: string) => number): number {
  switch (column) {
    case 'title':
      return compareText(a.label, b.label)
    case 'opening':
      return compareText(a.line, b.line)
    case 'words':
      return a.words - b.words
    case 'runtime':
      return a.minutes - b.minutes
    case 'read':
      return (a.read?.seconds ?? 0) - (b.read?.seconds ?? 0)
    case 'source':
      return compareText(a.sources.join(' · '), b.sources.join(' · '))
    case 'keywords':
      return compareText(a.keywords.join(' · '), b.keywords.join(' · '))
  }
}

/** Where a header drag would put the column, and the live width of a divider being dragged. */
interface HeaderDrag {
  id: OutlineColumnId
  startX: number
  moved: boolean
  /** The column it would stand before; null for the end. */
  before: OutlineColumnId | null
}

export function OutlineView({ document: activeDocument, format: activeFormat, marker, tempo, settings, onPick }: OutlineViewProps) {
  const sections = activeDocument.sections
  const { layout, sort, length } = settings
  const [filter, setFilter] = useState<Filter>('all')
  const [drag, setDrag] = useState<HeaderDrag | null>(null)
  const [liveWidth, setLiveWidth] = useState<{ id: OutlineColumnId; width: number } | null>(null)
  const tableRef = useRef<HTMLTableElement>(null)
  // A drag that moved a column is not also a click that sorts it.
  const dragged = useRef(false)

  const coverage = useMemo(() => coverageForDocument(activeDocument), [activeDocument])
  const titles = useMemo(() => {
    const map = new Map<string, string>()
    for (const m of activeDocument.materials ?? []) map.set(m.id, materialName(m))
    return map
  }, [activeDocument])

  const rows = useMemo<Row[]>(() => {
    const linkedBy = new Map(coverage.sections.map((entry) => [entry.sectionId, entry.materialIds]))
    // A table's row is one line here, with what its parts hold together.
    return unitsOf(sections, activeFormat).map((unit, index) => {
      const section = unit[0]!
      const said = unit.find((part) => saidOf(part, activeFormat) !== null) ?? section
      const each = <T,>(of: (part: Section) => readonly T[]) => [...new Set(unit.flatMap(of))]
      return {
        section,
        index,
        label: unitTitle(section, sections, activeFormat) || 'Untitled section',
        role: unit.length > 1 ? '' : marker(section),
        line: openingLine(unit.find(({ body }) => body.trim())?.body ?? ''),
        words: unit.reduce((sum, { body }) => sum + countWords(body), 0),
        minutes: unit.reduce((sum, part) => sum + sectionMinutes(activeDocument, part, tempo, activeFormat), 0),
        part: plansLengths(activeFormat) ? partLength(said, activeFormat, tempo) : undefined,
        read: sectionReadOf(said),
        sources: each((part) => linkedBy.get(part.id) ?? []).map((id) => titles.get(id) ?? 'Untitled material'),
        needs: unit.map(needsInWords).find((needs) => needs !== null) ?? null,
        keywords: each(({ threads }) => threads ?? []),
      }
    })
  }, [sections, coverage, titles, marker, activeDocument, activeFormat, tempo])

  // A column the open format has nothing for is not drawn, even where the writer ticked it:
  // Runtime and Your read are a spoken format's (the Inspector's rule), Keywords a format with the lane.
  const available = (id: OutlineColumnId) =>
    id === 'runtime' || id === 'read'
      ? isSpokenSurface(activeFormat)
      : id === 'keywords'
        ? activeFormat?.timelineLanes.includes('threads') === true
        : true
  const columns = layout.order.filter((id) => layout.shown.includes(id) && available(id))
  const last = columns[columns.length - 1]
  // One column takes whatever the others leave: the Opening line, as Scrivener's Title and
  // Synopsis column does, or the last column when the Opening line is not shown. It has no
  // divider of its own; the others keep the widths the writer gives them.
  const flex = columns.includes('opening') ? 'opening' : last
  const widthOf = (id: OutlineColumnId) => (liveWidth?.id === id ? liveWidth.width : layout.widths[id])

  const shownRows = useMemo(() => {
    const kept = rows.filter((row) =>
      filter === 'all' ? true : filter === 'linked' ? row.sources.length > 0 : row.sources.length === 0,
    )
    if (!sort) return kept
    const sign = sort.direction === 'ascending' ? 1 : -1
    const compareText = alphabetical(rows.map(({ label }) => label))
    return [...kept].sort((a, b) => sign * compareRows(a, b, sort.column, compareText) || a.index - b.index)
  }, [rows, filter, sort])

  // The Outline takes the keyboard when it opens, on its first row: the page it replaces is
  // hidden, and a caret left in a hidden page would leave the keyboard nowhere.
  useEffect(() => {
    tableRef.current?.querySelector<HTMLButtonElement>('.ed-outline-open')?.focus({ preventScroll: true })
  }, [])

  if (sections.length === 0) {
    return <p className="ed-outline-none">This page has no sections yet.</p>
  }

  const total = coverage.sections.length
  const linked = coverage.linked
  const rtl = () => (tableRef.current ? getComputedStyle(tableRef.current).direction === 'rtl' : false)

  // ── the header: sort, move, size, and the column list ────────────────────────
  const nextSort = (id: OutlineColumnId): OutlineSort | null =>
    sort?.column !== id
      ? { column: id, direction: 'ascending' }
      : sort.direction === 'ascending'
        ? { column: id, direction: 'descending' }
        : null

  const pressHeader = (id: OutlineColumnId) => {
    if (dragged.current) {
      dragged.current = false
      return
    }
    settings.onSortChange(nextSort(id))
  }

  /** The visible column a pointer at `x` would drop before; Title never moves and nothing goes before it. */
  const dropBefore = (x: number): OutlineColumnId | null => {
    const heads = [...(tableRef.current?.querySelectorAll<HTMLElement>('thead th[data-column]') ?? [])]
    const flip = rtl()
    for (const head of heads) {
      const id = head.dataset.column as OutlineColumnId
      if (id === 'title') continue
      const box = head.getBoundingClientRect()
      const middle = box.left + box.width / 2
      if (flip ? x > middle : x < middle) return id
    }
    return null
  }

  const startHeaderDrag = (id: OutlineColumnId) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (id === 'title' || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ id, startX: event.clientX, moved: false, before: null })
  }
  const moveHeaderDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    const moved = drag.moved || Math.abs(event.clientX - drag.startX) > 4
    if (moved) setDrag({ ...drag, moved, before: dropBefore(event.clientX) })
  }
  const endHeaderDrag = () => {
    if (drag?.moved) {
      dragged.current = true
      if (drag.before !== drag.id) settings.onLayoutChange(withColumnMoved(layout, drag.id, drag.before))
    }
    setDrag(null)
  }

  const startResize = (id: OutlineColumnId) => (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    const startX = event.clientX
    const startWidth = layout.widths[id]
    const sign = rtl() ? -1 : 1
    let width = startWidth
    const onMove = (ev: PointerEvent) => {
      width = Math.min(OUTLINE_WIDTH_MAX, Math.max(OUTLINE_WIDTH_MIN, startWidth + sign * (ev.clientX - startX)))
      setLiveWidth({ id, width })
    }
    const stop = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', stop)
      document.body.classList.remove('ed-resizing')
      setLiveWidth(null)
      if (width !== startWidth) settings.onLayoutChange(withColumnWidth(layout, id, width))
    }
    document.body.classList.add('ed-resizing')
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', stop)
  }

  // The right-click's Move column left and right: the single-pointer way to do what a
  // header drag does (WCAG 2.5.7), among the columns drawn. Title stays first.
  const move = (id: OutlineColumnId, side: 'left' | 'right'): MenuBarAction => {
    const at = columns.indexOf(id)
    const blocked = side === 'left' ? at <= 1 : at < 1 || at === columns.length - 1
    return {
      kind: 'action',
      id: `outline.move.${side}`,
      label: side === 'left' ? 'Move column left' : 'Move column right',
      disabled: blocked,
      disabledReason: blocked
        ? side === 'left' || at < 1
          ? 'The Title column stays first.'
          : 'This column is already last.'
        : undefined,
      run: () => {
        if (blocked) return
        const before = side === 'left' ? (columns[at - 1] ?? null) : (columns[at + 2] ?? null)
        settings.onLayoutChange(withColumnMoved(layout, id, before))
      },
    }
  }

  const openColumnMenu = (id: OutlineColumnId) => (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    // A menu asked for from the keyboard (the context-menu key, Shift+F10) has no pointer:
    // it opens under the header.
    const box = event.currentTarget.getBoundingClientRect()
    const fromKeys = event.clientX === 0 && event.clientY === 0
    settings.onColumnMenu(id, fromKeys ? { x: box.left, y: box.bottom } : { x: event.clientX, y: event.clientY }, [
      move(id, 'left'),
      move(id, 'right'),
    ])
  }

  // ── a row: the keyboard walks the rows, Enter opens one ────────────────────
  const onRowKey = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const buttons = [...(tableRef.current?.querySelectorAll<HTMLButtonElement>('.ed-outline-open') ?? [])]
    const at = buttons.indexOf(event.currentTarget)
    const target =
      event.key === 'ArrowDown'
        ? buttons[at + 1]
        : event.key === 'ArrowUp'
          ? buttons[at - 1]
          : event.key === 'Home'
            ? buttons[0]
            : event.key === 'End'
              ? buttons[buttons.length - 1]
              : undefined
    if (!target) return
    event.preventDefault()
    target.focus()
  }

  const cell = (id: OutlineColumnId, row: Row) => {
    const dir = side[id]
    switch (id) {
      case 'title':
        return (
          <th key={id} scope="row" dir={dir} className="ed-outline-cell ed-outline-cell--title">
            <button type="button" className="ed-outline-open" onClick={() => onPick(row.section.id)} onKeyDown={onRowKey}>
              {row.role ? (
                <span className="ed-section-marker" lang={passageLang(row.role)}>
                  {row.role}
                </span>
              ) : null}
              <Words className="w-row-title ed-outline-title">
                {row.label}
              </Words>
            </button>
          </th>
        )
      case 'opening':
        return (
          <td key={id} dir={dir} className="ed-outline-cell">
            {row.words > 0 ? (
              <Words className="w-prose ed-outline-line">
                {row.line}
              </Words>
            ) : (
              <span className="w-empty ed-outline-empty">empty</span>
            )}
          </td>
        )
      case 'words':
        return (
          <td key={id} className="w-meta ed-outline-cell ed-outline-cell--number">
            {chromeCount(row.words)}
          </td>
        )
      case 'runtime':
        return (
          <td key={id} className="w-meta ed-outline-cell ed-outline-cell--number">
            {row.part === undefined ? `≈ ${formatMinutes(row.minutes)}` : row.part?.open === false ? `${row.part.planned === undefined ? '≈ ' : ''}${formatLength(row.minutes * 60)}` : null}
          </td>
        )
      case 'read':
        return (
          <td key={id} className="w-meta ed-outline-cell ed-outline-cell--number">
            {row.read ? readTime(row.section, row.read) : null}
          </td>
        )
      case 'source':
        return (
          <td key={id} dir={dir} className="w-meta ed-outline-cell">
            {/* First, so a long list of names never cuts it off. */}
            {row.needs ? <span className="ed-outline-item">{row.needs}</span> : null}
            {row.sources.length > 0 ? (
              row.sources.map((title, at) => (
                <Words key={`${at}-${title}`} className="ed-outline-item">{title}</Words>
              ))
            ) : (
              <span className="ed-outline-item ed-outline-bare">No source linked</span>
            )}
          </td>
        )
      case 'keywords':
        return (
          <td key={id} dir={dir} className="w-meta ed-outline-cell">
            {row.keywords.map((keyword) => (
              <Words key={keyword} className="ed-outline-item">{keyword}</Words>
            ))}
          </td>
        )
    }
  }

  /** The side each column of words stands on, its head with it. */
  const side: Partial<Record<OutlineColumnId, 'ltr' | 'rtl'>> = { title: sideOf(rows.map(({ label }) => label)), opening: sideOf(rows.map(({ line }) => line)), source: sideOf(rows.flatMap(({ sources }) => sources)), keywords: sideOf(rows.flatMap(({ keywords }) => keywords)) }
  const minWidth = columns.reduce((sum, id) => sum + (id === flex ? OUTLINE_WIDTH_MIN * 2 : widthOf(id)), 0)

  return (
    <div className="ed-outline">
      <div className="ed-outline-bar">
        <p className="w-meta ed-outline-head">
          <span className="ed-outline-length">{length}</span> · {linked} of {total}{' '}
          {total === 1 ? 'section' : 'sections'} linked to a source
        </p>
        <select
          className="ed-control ed-outline-filter"
          aria-label="Filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value as Filter)}
        >
          <option value="all">All sections</option>
          <option value="linked">Linked to a source</option>
          <option value="bare">No source linked</option>
        </select>
      </div>
      <div className="ed-outline-scroll">
        <table ref={tableRef} className="ed-outline-table" aria-label="Outline" style={{ minInlineSize: `${minWidth}px` }}>
          <colgroup>
            {columns.map((id) => (
              <col key={id} style={id === flex ? undefined : { inlineSize: `${widthOf(id)}px` }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((id) => {
                const label = outlineColumnLabel(id)
                const sorted = sort?.column === id ? sort.direction : undefined
                const dropping = drag?.moved && drag.id !== id
                return (
                  <th
                    key={id}
                    id={`ed-outline-col-${id}`}
                    scope="col"
                    data-column={id}
                    dir={side[id]}
                    aria-sort={sorted}
                    className={cn(
                      'w-label ed-outline-colhead',
                      drag?.moved && drag.id === id && 'is-dragging',
                      dropping && drag.before === id && 'drop-before',
                      dropping && drag.before === null && id === last && 'drop-after',
                    )}
                  >
                    <button
                      type="button"
                      className="ed-outline-sort"
                      onClick={() => pressHeader(id)}
                      onContextMenu={openColumnMenu(id)}
                      onPointerDown={startHeaderDrag(id)}
                      onPointerMove={moveHeaderDrag}
                      onPointerUp={endHeaderDrag}
                      onPointerCancel={() => setDrag(null)}
                    >
                      <span className="ed-outline-sort-label">{id === 'read' ? <WhoseRead by={readTotal(activeDocument)?.by} /> : label}</span>
                      {sorted === 'ascending' ? (
                        <ChevronUpIcon className="ed-outline-sort-mark" size={14} />
                      ) : sorted === 'descending' ? (
                        <ChevronDownIcon className="ed-outline-sort-mark" size={14} />
                      ) : null}
                    </button>
                    {id === flex ? null : (
                      <Resizer
                        edge="end"
                        label={`Resize ${label}`}
                        value={widthOf(id)}
                        min={OUTLINE_WIDTH_MIN}
                        max={OUTLINE_WIDTH_MAX}
                        defaultValue={OUTLINE_COLUMNS.find((column) => column.id === id)?.width ?? OUTLINE_WIDTH_MIN}
                        controls={`ed-outline-col-${id}`}
                        onChange={(width) => settings.onLayoutChange(withColumnWidth(layout, id, width))}
                        onResizeStart={startResize(id)}
                      />
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {shownRows.map((row) => (
              <tr key={row.section.id} className="ed-outline-row">
                {columns.map((id) => cell(id, row))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
