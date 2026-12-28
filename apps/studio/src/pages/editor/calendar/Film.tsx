/**
 * A FILM OR A STORY AS IT IS SEEN (ADR 0258; drawing 04): the frame upright, the words on screen alone
 * where they will be, the caption at its foot folded as the feed folds it, and under it the way from one
 * shot to the next. A story has what is tapped at its foot instead.
 *
 * Precedent: `reference/patterns/a-short-film-in-three-columns.md`.
 */
import { useState, type ReactNode } from 'react'
import { clockTempos, toNumerals, unitsOf, type Project, type StudioDocument } from '@katib/core'
import { postText } from '@katib/core/postText'
import { tableOf, tableRows } from '@katib/core/tableRows'
import { autoDir } from '@katib/ui'
import { formatFor, type PostFrame } from '@katib/packs'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons'
import { startShown } from './filmRows'
import { digitsOf } from './slideRows'
import './film.css'

interface FilmProps {
  /** As it goes out, its digits the project's own. */
  document: StudioDocument
  project?: Pick<Project, 'metadata'> | null
  film: NonNullable<PostFrame['film']>
  /** The caption's words, folded and opened as the feed does it. */
  caption?: ReactNode
  /** Seen before it plays, where there is one: `coverId` is another when it is changed. */
  cover?: ReactNode
  coverId?: string
  /** A story's own picture, by a part of it. */
  pictureAt: (sectionId: string) => ReactNode
  drop: object
  section?: string | null
  onPick?: (sectionId: string, how: 'press' | 'key') => void
}

export function Film({ document, project, film, caption, cover, coverId, pictureAt, drop, section, onPick }: FilmProps) {
  const { pace } = usePreferences()
  const format = formatFor(document.formatId)
  const table = tableOf(format)!
  const rows = tableRows(document, format, clockTempos(format, pace).speakingWpm)
  const isIn = (row: (typeof rows)[number], id: string | null | undefined) => row.cells.some((cell) => cell?.id === id)
  const [held, setHeld] = useState({ section, id: section, coverId })
  if (held.coverId !== coverId) setHeld({ section, id: coverId ? null : held.id, coverId })
  else if (held.section !== section) setHeld({ coverId, section, id: rows.some((row) => isIn(row, section)) ? section : held.id })
  // The cover is a step of its own, before the first shot: what there is to see until one is chosen, and when
  // it is put in or changed.
  const first = cover ? -1 : 0
  const open = Math.max(first, rows.findIndex((row) => isIn(row, held.id)))
  const row = rows[open]
  const wordsOf = (role: string | undefined) => {
    const cell = row?.cells.find((one) => one && one.role === role)
    return cell ? postText(document, cell) : ''
  }
  const [on, tap] = [wordsOf(film.on), wordsOf(film.tap)]
  const go = (to: number) => {
    if (to < 0) return setHeld({ section, id: null, coverId })
    const id = unitsOf(document.sections, format).find((unit) => rows[to]!.cells.includes(unit[0]))![0]!.id
    setHeld({ section, id, coverId })
    onPick?.(id, 'key')
  }
  const one = table.rows.across.one.toLowerCase()
  const digits = digitsOf(project, 'ltr')
  const place = open < 0 ? 'Cover' : toNumerals(`${open + 1} of ${rows.length}`, digits)
  const stands = (at: number) => at >= first && at < rows.length
  const step = (by: -1 | 1, Icon: typeof ChevronLeftIcon) => (
    <button type="button" className="feed-step" aria-label={`${by < 0 ? 'Previous' : 'Next'} ${one}`} aria-disabled={!stands(open + by) || undefined} onClick={() => stands(open + by) && go(open + by)}>
      <Icon size={18} />
    </button>
  )
  return (
    <>
      <div className="feed-film picture-drop" {...drop}>
        <p className="w-prose feed-film__words" {...autoDir(on)}>{on}</p>
        {open < 0 ? cover : film.tap && row ? pictureAt(row.cells.find(Boolean)!.id) : null}
        {caption || tap ? (
          <div className="feed-film__foot">{caption ?? <p className="w-meta feed-film__tap" {...autoDir(tap)}>{tap}</p>}</div>
        ) : null}
      </div>
      {row || cover ? (
        <div className="feed-steps" role="group" aria-label={table.rows.many}>
          {step(-1, ChevronLeftIcon)}
          <span className="w-meta" aria-live="polite">{table.rows.across.times && row ? `${toNumerals(startShown(row), digits)}, ${place}` : place}</span>
          {step(1, ChevronRightIcon)}
        </div>
      ) : null}
    </>
  )
}
