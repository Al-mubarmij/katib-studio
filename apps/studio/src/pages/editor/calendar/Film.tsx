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
  section?: string | null
  onPick?: (sectionId: string, how: 'press' | 'key') => void
}

export function Film({ document, project, film, caption, section, onPick }: FilmProps) {
  const { pace } = usePreferences()
  const format = formatFor(document.formatId)
  const table = tableOf(format)!
  const rows = tableRows(document, format, clockTempos(format, pace).speakingWpm)
  const isIn = (row: (typeof rows)[number], id: string | null | undefined) => row.cells.some((cell) => cell?.id === id)
  const [held, setHeld] = useState({ section, id: section })
  if (held.section !== section) setHeld({ section, id: rows.some((row) => isIn(row, section)) ? section : held.id })
  const open = Math.max(0, rows.findIndex((row) => isIn(row, held.id)))
  const row = rows[open]
  const wordsOf = (role: string | undefined) => {
    const cell = row?.cells.find((one) => one && one.role === role)
    return cell ? postText(document, cell) : ''
  }
  const [on, tap] = [wordsOf(film.on), wordsOf(film.tap)]
  const go = (to: number) => {
    const id = unitsOf(document.sections, format).find((unit) => rows[to]!.cells.includes(unit[0]))![0]!.id
    setHeld({ section, id })
    onPick?.(id, 'key')
  }
  const one = table.rows.across.one.toLowerCase()
  const digits = digitsOf(project, 'ltr')
  const place = toNumerals(`${open + 1} of ${rows.length}`, digits)
  const step = (by: -1 | 1, Icon: typeof ChevronLeftIcon) => (
    <button type="button" className="feed-step" aria-label={`${by < 0 ? 'Previous' : 'Next'} ${one}`} aria-disabled={!rows[open + by] || undefined} onClick={() => rows[open + by] && go(open + by)}>
      <Icon size={18} />
    </button>
  )
  return (
    <>
      <div className="feed-film">
        <p className="w-prose feed-film__words" {...autoDir(on)}>{on}</p>
        {caption || tap ? (
          <div className="feed-film__foot">{caption ?? <p className="w-meta feed-film__tap" {...autoDir(tap)}>{tap}</p>}</div>
        ) : null}
      </div>
      {row ? (
        <div className="feed-steps" role="group" aria-label={table.rows.many}>
          {step(-1, ChevronLeftIcon)}
          <span className="w-meta" aria-live="polite">{table.rows.across.times ? `${toNumerals(startShown(row), digits)}, ${place}` : place}</span>
          {step(1, ChevronRightIcon)}
        </div>
      ) : null}
    </>
  )
}
