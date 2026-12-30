/** A set as it was, in Version history: its jokes in the order they had, each by the name it has now. */
import { useMemo } from 'react'
import type { StudioDocument } from '@katib/core'
import { rowsOf } from '@katib/core/lineUp'
import { autoDir, Words } from '@katib/ui'
import { jokeName } from '../jokes/jokeName'
import { NO_JOKES } from './SetView'
import { useSet } from './useSet'
import './set.css'

export function SetVersion({ document }: { document: StudioDocument }) {
  const set = useSet()
  const names = useMemo(() => new Map(set?.jokes.map((joke) => [joke.id, jokeName(joke)])), [set?.jokes])
  const rows = rowsOf(document)
  if (!set?.ready) return null
  return (
    <div className="st-version">
      <h3 className="w-page-title" {...autoDir(document.title)}>
        {document.title.trim() || 'Untitled set'}
      </h3>
      {rows.length === 0 ? <p className="w-empty">{NO_JOKES}</p> : null}
      <ol className="st-version__names">
        {rows.map(({ id, of }) => {
          const name = names.get(of) ?? 'Deleted joke'
          return (
            <Words as="li" key={id}>
              {name}
            </Words>
          )
        })}
      </ol>
    </div>
  )
}
