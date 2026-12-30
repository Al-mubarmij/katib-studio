/**
 * DUPLICATE, WHERE THERE IS SOMETHING TO CHOOSE (ADR 0259 point 13): the copy's name, and what comes along. What
 * is over is not ticked: a fact whose last day has passed, and the days where all of them have. One form for a
 * writer's own project and a shared one, asked by the one copy there is (`duplicateProject.ts`).
 *
 * Precedent: `reference/patterns/duplicating-a-project.md`: Asana's Duplicate Project, a name and a list of what
 * to include, each ticked or not, then the act.
 */
import { useCallback, useId, useRef, useState } from 'react'
import { projectLanguagesOf, type Project } from '@katib/core'
import type { CopyChoice, ToChoose } from '@katib/core/copyChoice'
import { dayWordsIn } from '@katib/core/posts'
import { Bidi, fieldDir, Words } from '@katib/ui'
import { StudioWindow } from '@/shared/StudioWindow'
import './duplicateWindow.css'

const toggled = (all: ReadonlySet<string>, ids: readonly string[]): Set<string> => {
  const next = new Set(all)
  const every = ids.every((id) => next.has(id))
  for (const id of ids) {
    if (every) next.delete(id)
    else next.add(id)
  }
  return next
}

export default function DuplicateWindow({ there, project, onAnswer }: { there: ToChoose; project: Project; onAnswer: (chosen: CopyChoice | null) => void }) {
  const form = useRef<HTMLFormElement>(null)
  const nameId = useId()
  const [chosen, setChosen] = useState(there.first)
  const change = (next: Partial<CopyChoice>) => setChosen((now) => ({ ...now, ...next }))
  const cancel = useCallback(() => onAnswer(null), [onAnswer])
  const title = chosen.title.trim()
  const ready = title !== '' && chosen.pages.size > 0
  const days = dayWordsIn(projectLanguagesOf(project)?.[0], project)
  const include = (
    [
      ['questions', 'Open questions', there.questions],
      ['comments', 'Comments', there.comments],
      ['days', 'Days', there.days],
      ['versions', 'Version history', there.versions],
    ] as const
  ).filter(([, , count]) => count > 0)
  const folders = there.pages.flatMap(({ folder }, at) => (folder && there.pages[at - 1]?.folder?.id !== folder.id ? [folder] : []))
  const page = ({ id, title: name, folder }: ToChoose['pages'][number]) => (
    <label key={id} className="share-check" data-within={folder ? '' : undefined}>
      <input type="checkbox" checked={chosen.pages.has(id)} onChange={() => change({ pages: toggled(chosen.pages, [id]) })} />
      <Words className="w-value">{name}</Words>
    </label>
  )
  /** One tick for several of them: all, some or none. */
  const several = (key: string, name: string, ids: readonly string[], all = false) => {
    const count = ids.filter((id) => chosen.pages.has(id)).length
    return (
      <label key={key} className="share-check">
        <input type="checkbox" checked={count === ids.length} ref={(box) => void (box && (box.indeterminate = count > 0 && count < ids.length))} onChange={() => change({ pages: toggled(chosen.pages, ids) })} />
        {all ? <span className="w-value">{name}</span> : <Words className="w-value">{name}</Words>}
        <span className="w-meta">
          {count} of {ids.length}
        </span>
      </label>
    )
  }

  return (
    <StudioWindow
      open
      title="Duplicate project"
      onClose={cancel}
      variant="share"
      headerEnd={null}
      phone={{ cancel, close: null, act: { label: 'Duplicate', onAct: () => form.current?.requestSubmit(), disabled: !ready }, focusOnOpen: false }}
    >
      <div className="share-form">
        <form
          ref={form}
          className="share-add dw-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (ready) onAnswer({ ...chosen, title })
          }}
        >
          <label className="w-label" htmlFor={nameId}>
            Name
          </label>
          <input id={nameId} className="ed-input ed-input--well" {...fieldDir(chosen.title)} autoComplete="off" value={chosen.title} onChange={(event) => change({ title: event.target.value })} />
          {include.length > 0 ? (
            <fieldset className="dw-list">
              <legend className="w-label">Include</legend>
              {include.map(([key, name, count]) => (
                <label key={key} className="share-check">
                  <input type="checkbox" checked={chosen[key]} onChange={() => change({ [key]: !chosen[key] })} />
                  <span className="w-value">{name}</span>
                  <span className="w-meta">{count}</span>
                </label>
              ))}
            </fieldset>
          ) : null}
          {there.facts.length > 0 ? (
            <fieldset className="dw-list">
              <legend className="w-label">Facts</legend>
              {there.facts.map(({ id, name, words, ended }) => (
                <label key={id} className="share-check">
                  <input type="checkbox" checked={chosen.facts.has(id)} onChange={() => change({ facts: toggled(chosen.facts, [id]) })} />
                  <span className="dw-fact">
                    <Words className="w-value">{name || 'Untitled'}</Words>
                    {words ? <Words className="w-meta">{words}</Words> : null}
                    {ended ? (
                      <span className="w-meta">
                        Ended <Bidi>{days.day(ended)}</Bidi>
                      </span>
                    ) : null}
                  </span>
                </label>
              ))}
            </fieldset>
          ) : null}
          <fieldset className="dw-list">
            <legend className="w-label">Pages</legend>
            {there.pages.length > 1 ? several('all', 'All pages', there.pages.map(({ id }) => id), true) : null}
            {folders.map((folder) => {
              const its = there.pages.filter((one) => one.folder?.id === folder.id)
              return [several(folder.id, folder.name, its.map(({ id }) => id)), ...its.map(page)]
            })}
            {there.pages.filter(({ folder }) => folder === null).map(page)}
          </fieldset>
          <div className="share-footer share-footer--end">
            <button type="button" className="ed-control sw-cancel" onClick={cancel}>
              Cancel
            </button>
            <button type="submit" className="ed-control ed-control--primary sw-confirm" aria-disabled={ready ? undefined : true}>
              Duplicate
            </button>
          </div>
        </form>
      </div>
    </StudioWindow>
  )
}
