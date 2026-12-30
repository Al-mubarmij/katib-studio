/**
 * WHAT YOU WROTE BEFORE, BESIDE THE PAGE (ADR 0262 point 6, drawing 04): every line with the words typed,
 * lit where they stand, where it is from, and whether it is out and when. The one that is selected has
 * its two acts: Put here brings it onto the page, and Open goes to the page it is on.
 *
 * At the desk and on a tablet it stands in the Inspector's place; on a phone it is a screen over the page.
 *
 * Precedent: `reference/patterns/an-old-line-beside-the-page.md`.
 */
import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Bidi, autoDir, cn, fieldDir } from '@katib/ui'
import { litIn, type OldLine } from '@katib/core/oldLines'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import { FullScreen } from '@/pages/phone/FullScreen'
import { FactsDot } from '@/shared/FactsDot'
import { CloseIcon, SearchIcon } from '@/shared/icons'
import { dropKeyboard } from '@/shared/phone/heldKeyboard'
import { SearchBand } from '@/shared/phone/SearchBand'
import { TopBar } from '@/shared/phone/TopBar'
import { useWrites } from '@/shared/projectLimit'
import { useType } from '../typeParts'
import { useDrawn } from '../typeViews/useDrawn'
import { useAllLines, type FoundLine } from './looking'
import { putHere } from './putHere'
import '../notes/searchField.css'
import './oldLines.css'

const SEARCH = 'Search all your writing'
const keyOf = ({ docId, at }: OldLine) => `${docId} ${at}`

/** `onDone` is given where the list is over the page, which a line put in goes back to. */
function Found({ found, words, onDone }: { found: readonly FoundLine[]; words: string; onDone?: () => void }) {
  const { openDocument } = useStudio()
  const openShared = useOpenSharedProject(useAccountContext())
  const acts = useType()?.acts
  const list = useRef<HTMLUListElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [drawn, more] = useDrawn(words, 60)
  const current = found.some(({ line }) => keyOf(line) === picked) ? picked : found[0] ? keyOf(found[0].line) : null
  // The acts as they are when one is pressed, so that a row is drawn again only when it changes.
  const latest = { acts, openDocument, openShared, onDone }
  const now = useRef(latest)
  now.current = latest
  const put = useCallback((line: OldLine) => {
    const { acts, onDone } = now.current
    if (!acts) return
    setPicked(keyOf(line))
    onDone?.()
    putHere(acts, line)
  }, [])
  const open = useCallback(({ line, sharedId }: FoundLine) => {
    const { acts, openDocument, openShared, onDone } = now.current
    onDone?.()
    acts?.showView(null)
    if (sharedId === undefined) void openDocument(line.docId)
    else openShared(sharedId, line.docId)
  }, [])
  const step = useCallback((event: KeyboardEvent) => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('.ol-row__words') ?? [])]
    const from = rows.indexOf(event.currentTarget as HTMLElement)
    const to = { ArrowDown: from + 1, ArrowUp: from - 1, Home: 0, End: rows.length - 1 }[event.key]
    if (to === undefined) return
    event.preventDefault()
    rows[Math.max(0, Math.min(rows.length - 1, to))]?.focus()
  }, [])
  // With a view of the project in the middle there is no page to put it on.
  const onPage = acts?.view === null
  return (
    <ul ref={list} className="ol-rows" aria-label={`Lines with ${words}`}>
      {found.slice(0, drawn).map((one) => (
        <Row key={keyOf(one.line)} one={one} words={words} selected={keyOf(one.line) === current} onPage={onPage} onPick={setPicked} onPut={put} onOpen={open} onStep={step} />
      ))}
      {found.length > drawn ? <li ref={more} aria-hidden="true" /> : null}
    </ul>
  )
}

/** What is shown of a long one: as much as says what it is, round the words. */
const SHOWN = 260
function excerpt(text: string, lit: readonly { start: number; end: number }[]): { from: number; to: number } {
  if (text.length <= SHOWN) return { from: 0, to: text.length }
  const first = lit[0]?.start ?? 0
  const from = first < SHOWN / 2 ? 0 : text.lastIndexOf(' ', first - 60) + 1
  const end = text.indexOf(' ', Math.max(from + SHOWN, lit[0]?.end ?? 0))
  return { from, to: end < 0 ? text.length : end }
}

interface RowProps {
  one: FoundLine
  words: string
  selected: boolean
  onPage: boolean
  onPick: (key: string) => void
  onPut: (line: OldLine) => void
  onOpen: (one: FoundLine) => void
  onStep: (event: KeyboardEvent) => void
}

const Row = memo(function Row({ one, words, selected, onPage, onPick, onPut, onOpen, onStep }: RowProps) {
  const { line, facts } = one
  const edits = useWrites()
  const key = keyOf(line)
  const shown = useMemo(() => {
    const lit = litIn(line.text, words)
    const { from, to } = excerpt(line.text, lit)
    const pieces: { text: string; lit: boolean }[] = from > 0 ? [{ text: '…', lit: false }] : []
    let at = from
    for (const { start, end } of lit) {
      if (start < at || start >= to) continue
      pieces.push({ text: line.text.slice(at, start), lit: false }, { text: line.text.slice(start, Math.min(end, to)), lit: true })
      at = Math.min(end, to)
    }
    pieces.push({ text: line.text.slice(at, to) + (to < line.text.length ? '…' : ''), lit: false })
    return pieces.filter(({ text }) => text)
  }, [line.text, words])
  const write = edits.act(() => onPut(line))
  return (
    <li className={cn('ol-row', selected && 'is-selected')}>
      <button
        type="button"
        className="ol-row__words"
        aria-pressed={selected}
        tabIndex={selected ? 0 : -1}
        onFocus={() => onPick(key)}
        onClick={() => onPick(key)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || !onPage) return onStep(event)
          event.preventDefault()
          write()
        }}
      >
        <span className="ol-row__line" {...autoDir(line.text)}>
          {shown.map(({ text, lit }, index) => (lit ? <mark key={index} className="ol-lit">{text}</mark> : text))}
        </span>
        <span className="ol-row__facts">
          {facts.map((fact, index) => (
            <Fragment key={index}>
              {index > 0 ? <FactsDot /> : null}
              <Bidi>{fact}</Bidi>
            </Fragment>
          ))}
        </span>
      </button>
      {selected ? (
        <span className="ol-row__acts">
          {onPage ? (
            <button type="button" className="ed-control ed-control--accent" {...edits.press(() => onPut(line))}>
              Put here
            </button>
          ) : null}
          <button type="button" className="ed-control" onClick={() => onOpen(one)}>
            Open
          </button>
        </span>
      ) : null}
    </li>
  )
})

function Results({ all, onDone }: { all: ReturnType<typeof useAllLines>; onDone?: () => void }) {
  const { asks, ready, failed, found, words } = all
  const none = asks && ready && !failed && found.length === 0
  return (
    <>
      <div role="status">
        {failed ? <p className="ol-said">Sorry, your documents could not be searched.</p> : asks && !ready ? <p className="ol-said">Searching…</p> : null}
        {none ? (
          <p className="ol-said">
            No matches for <Bidi>{words.trim()}</Bidi>
          </p>
        ) : null}
        {found.length > 0 ? <span className="w-visually-hidden">{found.length === 1 ? '1 line' : `${found.length} lines`}</span> : null}
      </div>
      {found.length > 0 ? <Found found={found} words={words.trim()} onDone={onDone} /> : null}
    </>
  )
}

/** The field of the search that is open, for the command pressed again: what is typed next is looked for. */
let field: HTMLInputElement | null = null
export function focusSearch(): void {
  field?.focus()
  field?.select()
}

export function LinesDock({ onClose, over }: { onClose: () => void; over: boolean }) {
  const all = useAllLines()
  const box = useRef<HTMLDivElement>(null)
  useEffect(focusSearch, [])
  return (
    <div ref={box} className="ol-dock">
      <div className="nb-side__search" role="search">
        <span aria-hidden="true" className="nb-side__glyph">
          <SearchIcon size={16} />
        </span>
        <input
          ref={(input) => void (field = input)}
          className="nb-side__field"
          type="search"
          {...fieldDir(all.words)}
          aria-label={SEARCH}
          placeholder="Search all your writing…"
          autoComplete="off"
          value={all.words}
          onChange={(event) => all.type(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              if (all.words) all.type('')
              else onClose()
            } else if (event.key === 'ArrowDown') {
              event.preventDefault()
              box.current?.querySelector<HTMLElement>('.ol-row__words[tabindex="0"]')?.focus()
            }
          }}
        />
        {all.words ? (
          <button type="button" className="nb-side__clear" aria-label="Clear search" onClick={() => (all.type(''), field?.focus())}>
            <CloseIcon size={14} />
          </button>
        ) : null}
      </div>
      <div className="ol-list">
        <Results all={all} onDone={over ? onClose : undefined} />
      </div>
    </div>
  )
}

export function PhoneLines({ onClose }: { onClose: () => void }) {
  const all = useAllLines()
  const band = useRef<HTMLDivElement>(null)
  const { type } = all
  const first = useRef(true)
  // The keyboard came up in the press that opened this, and what was typed meanwhile is looked for.
  useEffect(() => {
    if (!first.current) return
    first.current = false
    const input = band.current!.querySelector('input')!
    input.focus()
    input.select()
    const typed = dropKeyboard()
    if (typed) type(typed)
  }, [type])
  return (
    <FullScreen label={SEARCH} onLeave={onClose} className="phone-full-screen--plain">
      <TopBar title="Search" back={{ accessibleName: 'Back to the page', onBack: onClose }} />
      <div ref={band} className="ol-band">
        <SearchBand label={SEARCH} placeholder={SEARCH} value={all.words} onChange={all.type} />
      </div>
      <Results all={all} onDone={onClose} />
    </FullScreen>
  )
}
