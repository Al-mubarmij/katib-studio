/** A gig as it was, in Version history: its jokes, how each went and what was written under it. */
import type { StudioDocument } from '@katib/core'
import { newLines, ofTheNight, outcomeOf, toldRows } from '@katib/core/nights'
import { autoDir, Words } from '@katib/ui'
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
      {own ? newLines(own).map(({ start, words }) => <Words as="p" key={start}>{words}</Words>) : null}
      {rows.length === 0 ? <p className="w-empty">{NO_JOKES}</p> : null}
      <ul className="gg-version__rows">
        {rows.map((row) => {
          const name = row.title.trim() || 'Untitled joke'
          return (
            <li key={row.id}>
              <p className="gg-version__name">
                <Words>{name}</Words>
                <span className="w-meta">{markWords(outcomeOf(row))}</span>
              </p>
              {newLines(row).map(({ start, words }) => (
                <Words as="p" key={start}>
                  {words}
                </Words>
              ))}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
