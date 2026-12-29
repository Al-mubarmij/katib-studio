/** A gig as it was, in Version history: its jokes, how each went and what was written under it. */
import type { StudioDocument } from '@katib/core'
import { newLines, ofTheNight, outcomeOf, toldRows } from '@katib/core/nights'
import { autoDir, cn } from '@katib/ui'
import { isRight } from '../jokes/jokeName'
import { gigName } from './gigActs'
import { NO_JOKES } from './GigView'
import { markWords } from './useNights'
import './gig.css'

export function GigVersion({ document }: { document: StudioDocument }) {
  const rows = toldRows(document)
  const own = ofTheNight(document)
  return (
    <div className="gg-version">
      <h3 className="w-page-title" {...autoDir(document.title)}>
        {gigName(document, true)}
      </h3>
      {own ? newLines(own).map(({ start, words }) => <p key={start} {...autoDir(words)}>{words}</p>) : null}
      {rows.length === 0 ? <p className="w-empty">{NO_JOKES}</p> : null}
      <ul className="gg-version__rows">
        {rows.map((row) => {
          const name = row.title.trim() || 'Untitled joke'
          return (
            <li key={row.id}>
              <p className={cn('gg-version__name', isRight(name) && 'is-right')}>
                <span {...autoDir(name)}>{name}</span>
                <span className="w-meta">{markWords(outcomeOf(row))}</span>
              </p>
              {newLines(row).map(({ start, words }) => (
                <p key={start} {...autoDir(words)}>
                  {words}
                </p>
              ))}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
