/**
 * TWO PAGES, ONE IN EACH LANGUAGE, SIDE BY SIDE (ADR 0259 point 12). English at the left and Arabic at the right,
 * whichever is open. The open one is the page itself, in its own column of the page's (`ProseCanvas`), and each
 * part of it and of the other stands in a row of the two; a press in the other opens it there, with the caret
 * where it was pressed, and nothing moves. A part that only one of them has leaves its place in the other, with
 * the way to write it there.
 *
 * Over a phone's page, and beside a page that is a table, the other one is in the pane, at the part that is
 * being read.
 *
 * Precedent: `reference/patterns/a-page-in-the-other-language.md` (Scrivener's two editors; the rows of a
 * translation table).
 */
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { directionOfText, partTitle, partWord, type Section, type StudioDocument } from '@katib/core'
import { Bidi, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { CloseIcon, PlusIcon } from '@/shared/icons'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'
import { markerWord } from '../canvas/markerWord'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { useType } from '../typeParts'
import { BesidePane } from '../typeViews/BesidePane'
import { levelRows, sameParts, type LevelRow } from '@katib/core/levelRows'
import { OtherPart } from './OtherPart'
import { isTable, LANGUAGE, nameIn, useOther, writeThere, type Language } from './other'
import './twoPages.css'

const CLOSE = 'Close side by side'
/** The rows over the first of the parts: the page's own head, where it came from, and the two names. */
const HEAD = 3
const titleOf = (doc: StudioDocument) => doc.title.trim() || 'Untitled'

type Two = NonNullable<ReturnType<typeof useOther>> & { other: StudioDocument }

export default function LanguagePane(props: ReadBesidePaneProps & { shown: string }) {
  const { activeFormat } = useStudio()
  const two = useOther()
  const acts = useType()?.acts
  if (!two?.other || !acts) return null
  return !props.phone && !isTable(activeFormat) ? <Columns two={two as Two} onClose={props.onClose} section={props.section} /> : <Beside two={two as Two} pane={props} />
}

/** To the other page, at a part of it. */
function useGo(other: StudioDocument) {
  const acts = useType()!.acts
  return (section: Section, words?: { start: number; end: number }) => acts.goToSection(other.id, section.id, words)
}

function Columns({ two: { live, other, in: here, its }, onClose, section }: { two: Two; onClose: () => void; section?: string | null }) {
  const { activeFormat: format } = useStudio()
  const acts = useType()!.acts
  const edits = useWrites()
  const go = useGo(other)
  const [column, setColumn] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => setColumn(document.querySelector<HTMLElement>('.ed-column')), [])

  const [left, right] = here === 'en' ? [live, other] : [other, live]
  const rows = useMemo(() => levelRows(left.sections, right.sections), [left.sections, right.sections])
  const parts = useMemo(() => new Map([...live.sections, ...other.sections].map((part) => [part.id, part])), [live.sections, other.sections])
  const mine = (row: LevelRow) => (here === 'en' ? row.left : row.right)
  const theirs = (row: LevelRow) => (here === 'en' ? row.right : row.left)

  // The rows are the page's own, one more after the last for what is under the writing.
  useLayoutEffect(() => {
    column?.style.setProperty('--tl-rows', String(rows.length))
    return () => void column?.style.removeProperty('--tl-rows')
  }, [column, rows.length])

  // The page opened from here stands where the two stood.
  const kept = useRef<{ from: string; top: number } | null>(null)
  const scroller = column?.closest<HTMLElement>('.ed-ms-scroll')
  const open = (part: Section, words?: { start: number; end: number }) => {
    if (scroller) kept.current = { from: live.id, top: scroller.scrollTop }
    go(part, words)
  }
  useLayoutEffect(() => {
    if (!scroller || !kept.current || kept.current.from === live.id) return
    scroller.scrollTop = kept.current.top
    kept.current = null
  }, [live.id, scroller])

  if (!column) return null
  const side = (language: Language) => (language === 'en' ? 1 : 2)
  const at = (row: number, language: Language): CSSProperties => ({ gridRow: row + HEAD, gridColumn: side(language) })
  /** Where a part would be: the way to it, or to write it. */
  const gap = (row: LevelRow, index: number, language: Language, onIt: StudioDocument) => {
    const of = parts.get((mine(row) ?? theirs(row))!)!
    const from = parts.has(row.elsewhere ?? '') ? parts.get(row.elsewhere!)! : null
    const before = rows.slice(0, index).findLast((one) => one[language === 'en' ? 'left' : 'right'] !== undefined)
    const after = before?.[language === 'en' ? 'left' : 'right'] ?? null
    const title = nameIn(of, format, language)
    const called = title || partTitle(of, (onIt === live ? other : live).sections, format) || partWord(format)
    const lines = directionOfText(called) ?? (language === 'ar' ? 'rtl' : 'ltr')
    return (
      <div key={`${of.id}-gap`} className="tl-gap" style={at(index + 1, language)}>
        {from ? (
          <button type="button" className="tl-gap__act" dir={lines} aria-label={`Go to ${called}, in ${LANGUAGE[language]}`} onClick={() => (onIt === live ? acts.goToSection(live.id, from.id) : open(from))}>
            <Words>{partTitle(from, onIt.sections, format) || called}</Words>
          </button>
        ) : (
          <button type="button" className="tl-gap__act" dir={lines} aria-label={`Add ${called}, in ${LANGUAGE[language]}`} {...edits.press(() => void writeThere(acts, { to: onIt.id, of, after, title }))}>
            <PlusIcon size={16} />
            <Words>{called}</Words>
          </button>
        )}
      </div>
    )
  }
  const first = () => {
    const same = section ? sameParts(live.sections, other.sections).get(section) : undefined
    return other.sections.find(({ id }) => id === same) ?? other.sections[0]
  }
  // Where the page's own parts stand, said over it: the writing's own elements are not this one's to touch.
  const places = rows
    .flatMap((row, index) => (mine(row) ? [`.pc-editor>[data-section-id="${CSS.escape(mine(row)!)}"]{grid-row:${index + 1}}`] : []))
    .concat(`.ed-column>.pc-mount,.ed-column>.ed-add-section{grid-column:${side(here)}}`)
    .join('')
  return createPortal(
    <>
      <style>{places}</style>
      <div className="tl-head" style={{ gridRow: HEAD, gridColumn: side(here) }}>
        <p className="w-label tl-head__name" aria-current="page">
          {LANGUAGE[here]} <Bidi>{titleOf(live)}</Bidi>
        </p>
        {here === 'ar' ? <CloseButton onClose={onClose} /> : null}
      </div>
      <section className="tl-page" aria-label={`${LANGUAGE[its]}: ${titleOf(other)}`}>
        <div className="tl-head" style={{ gridRow: HEAD, gridColumn: side(its) }}>
          <button
            type="button"
            className="w-label tl-head__name"
            onClick={() => {
              const part = first()
              if (part) open(part, { start: 0, end: 0 })
            }}
          >
            {LANGUAGE[its]} <Bidi>{titleOf(other)}</Bidi>
          </button>
          {its === 'ar' ? <CloseButton onClose={onClose} /> : null}
        </div>
        {rows.map((row, index) => {
          const part = parts.get(theirs(row) ?? '')
          return part ? <OtherPart key={part.id} section={part} marker={markerWord(part, format, its)} style={at(index + 1, its)} onPress={(words) => open(part, words)} /> : gap(row, index, its, other)
        })}
      </section>
      {rows.map((row, index) => (mine(row) === undefined ? <Fragment key={theirs(row)}>{gap(row, index, here, live)}</Fragment> : null))}
    </>,
    column,
  )
}

const CloseButton = ({ onClose }: { onClose: () => void }) => (
  <Tooltip label={CLOSE}>
    <button type="button" className="ed-dock-collapse" aria-label={CLOSE} onClick={onClose}>
      <CloseIcon />
    </button>
  </Tooltip>
)

/** The other page in the pane, on the part the open one is at. */
function Beside({ two: { live, other, its }, pane }: { two: Two; pane: ReadBesidePaneProps }) {
  const { activeFormat: format } = useStudio()
  const go = useGo(other)
  const list = useRef<HTMLDivElement>(null)
  const same = useMemo(() => sameParts(live.sections, other.sections), [live.sections, other.sections])
  const at = pane.section ? same.get(pane.section) : undefined
  useEffect(() => {
    if (at !== undefined) list.current?.querySelector(`[data-other-section="${CSS.escape(at)}"]`)?.scrollIntoView({ block: 'start' })
  }, [at, other.id])
  return (
    <BesidePane pane={pane} title={titleOf(other)} close={CLOSE} resize="Resize side by side" onOpen={other.sections[0] && (() => go(other.sections[0]!))}>
      <div ref={list} className="tl-list">
        {other.sections.map((part) => (
          <OtherPart key={part.id} section={part} marker={markerWord(part, format, its)} onPress={(words) => go(part, words)} />
        ))}
      </div>
    </BesidePane>
  )
}
