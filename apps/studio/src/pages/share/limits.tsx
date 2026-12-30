/**
 * SOME PAGES, AND UNTIL A DAY (ADR 0259 point 10), in the Share window: which of the project somebody has,
 * and the last day they have it. Set while they are invited, and changed after from their own row.
 *
 * What can be ticked is what the project's list has: Facts, Names and terms and Materials where the project
 * has them, then its folders with their pages, and the pages in none. A folder is ticked as a folder, so a
 * page put into it later is seen too. The Brief is not among them.
 *
 * Precedent: `reference/patterns/some-pages-until-a-day.md` (Google Drive's Add expiration; a Slack guest's
 * channels and time limit; Notion's guest on a page).
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { folderOf, foldersOf, pageOrder, projectLanguagesOf, projectLexiconOf, type Project } from '@katib/core'
import { dayWordsIn, timeZoneOf, zoneHere, type DayWords } from '@katib/core/posts'
import { factsOf } from '@katib/core/projectFacts'
import { MOST_CHOSEN } from '@katib/core/sharedProject/limits'
import type { Chosen } from '@katib/core/sharedProject/reach'
import { Bidi, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import type { Limits } from '@/features/sharing/sharingClient'
import './limits.css'

// The day's field is asked for as the window comes, and is no part of what the first screen has to name.
const field = () => import('../editor/until/UntilControl')
void field().catch(() => {})
const UntilControl = lazy(() => field().then((module) => ({ default: module.UntilControl })))

export const WHOLE: Limits = { pages: null, untilDay: null }

/** The project as its pages are chosen from it: the one open here, or this device's copy of one chosen in
 *  the library. `pages` in the project's own order. */
export interface PagesHere {
  project: Project | null
  pages: readonly { id: string; title: string }[]
  days: DayWords
  zone: string
}

const NO_PAGES: PagesHere['pages'] = []

export function usePagesHere(project: Project | null, me: string | null): PagesHere {
  const { activeProject, documents, projectLanguage } = useStudio()
  const { live } = useStudioStorage()
  const [copy, setCopy] = useState<Pick<PagesHere, 'project' | 'pages'> | null>(null)
  const isOpen = project !== null && project === activeProject
  const sharedId = isOpen ? null : (project?.sharedId ?? null)
  useEffect(() => {
    setCopy(null)
    if (sharedId === null || me === null) return
    let gone = false
    void live
      .copiedDocuments(me)
      .then((all) => {
        const held = all.filter((one) => one.sharedId === sharedId)
        if (held[0] && !gone) setCopy({ project: held[0].project, pages: held.map(({ document }) => document) })
      })
      .catch(() => {})
    return () => {
      gone = true
    }
  }, [sharedId, me, live])
  return useMemo(() => {
    const here = copy?.project ?? project
    const from = copy?.pages ?? documents
    const pages = here ? pageOrder(here).flatMap((id) => from.find((page) => page.id === id) ?? []) : NO_PAGES
    const language = isOpen ? projectLanguage.language : (here && projectLanguagesOf(here)?.[0])
    return { project: here, pages, days: dayWordsIn(language, here), zone: timeZoneOf(here) ?? zoneHere() }
  }, [copy, project, documents, isOpen, projectLanguage.language])
}

const named = (title: string) => title.trim() || 'Untitled'

/** What the project keeps for all its pages, each where there is some of it. A fact still open is not among
 *  what somebody with some pages is given, so it is not counted. */
function keptForAll({ project }: PagesHere): { kind: 'facts' | 'terms' | 'materials'; label: string; count: number; said?: string }[] {
  const settled = factsOf(project).filter(({ state }) => state === 'settled').length
  return [
    { kind: 'facts', label: 'Facts', count: settled, said: `${settled} settled` },
    { kind: 'terms', label: 'Names and terms', count: project ? projectLexiconOf(project).length : 0 },
    { kind: 'materials', label: 'Materials', count: project?.sharedMaterials.length ?? 0 },
  ]
}

/** Which of the project somebody has, in a line: how many pages, and what else by its name. */
export function pagesSaid(chosen: Chosen, here: PagesHere): string {
  const folders = new Set(chosen.folders)
  const own = new Set(chosen.pages)
  // One whose pages are not on this device: what was ticked is what there is to say.
  const count = here.pages.length > 0 ? here.pages.filter(({ id }) => own.has(id) || folders.has(folderOf(here.project, id) ?? '')).length : own.size
  return [`${count} ${count === 1 ? 'page' : 'pages'}`, ...keptForAll(here).flatMap(({ kind, label }) => (chosen[kind] ? [label] : []))].join(', ')
}

/** The line under somebody's name: what they have and until when, or nothing for the whole project. */
export function LimitsLine({ pages, untilDay, ended, here }: Partial<Limits> & { ended?: boolean; here: PagesHere }) {
  if (!pages && !untilDay) return null
  return (
    <span className="share-has w-meta">
      {pages ? pagesSaid(pages, here) : null}
      {pages && untilDay ? ' · ' : null}
      {untilDay ? (
        <>
          {ended ? 'Ended ' : 'until '}
          <Bidi>{here.days.day(untilDay)}</Bidi>
        </>
      ) : null}
    </span>
  )
}

/** The two halves, each alone or together. */
export function LimitsFields({ value, onChange, here }: { value: Limits; onChange: (limits: Limits) => void; here: PagesHere }) {
  const { pages: chosen, untilDay } = value
  const folders = foldersOf(here.project)
  const total = chosen ? chosen.pages.length + chosen.folders.length : 0
  const change = (next: Partial<Chosen>) => onChange({ ...value, pages: { ...chosen!, ...next } })
  const toggled = (ids: readonly string[], id: string) => (ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id])
  const box = (key: string, label: ReactNode, checked: boolean, run: (() => void) | null, said?: string, within = false) => (
    <label key={key} className="share-check" data-within={within || undefined}>
      <input type="checkbox" checked={checked} disabled={run === null || (!checked && total >= MOST_CHOSEN)} onChange={run ?? undefined} />
      {label}
      {said ? <span className="w-meta">{said}</span> : null}
    </label>
  )
  const page = ({ id, title }: { id: string; title: string }, folder: string | null) => {
    const byFolder = folder !== null && chosen!.folders.includes(folder)
    return box(id, <Words className="w-value">{named(title)}</Words>, byFolder || chosen!.pages.includes(id), byFolder ? null : () => change({ pages: toggled(chosen!.pages, id) }), undefined, folder !== null)
  }
  const standing = here.pages.map((one) => ({ one, folder: folderOf(here.project, one.id) }))
  return (
    <>
      <div className="share-row share-limits">
        <select
          className="ed-input ed-input--well"
          aria-label="Pages"
          value={chosen ? 'some' : 'all'}
          onChange={(event) => onChange({ ...value, pages: event.target.value === 'all' ? null : { pages: [], folders: [] } })}
        >
          <option value="all">All pages</option>
          <option value="some" disabled={here.pages.length === 0 && !chosen}>
            Some pages
          </option>
        </select>
        <Suspense>
          <UntilControl value={untilDay} words={here.days} dayOnly onChange={(day) => onChange({ ...value, untilDay: day })} />
        </Suspense>
      </div>
      {chosen ? (
        <div className="share-pages" role="group" aria-label="Pages">
          {keptForAll(here).map(({ kind, label, count, said }) =>
            count > 0 || chosen[kind]
              ? box(kind, <span className="w-value">{label}</span>, chosen[kind] === true, () => {
                  const { [kind]: had, ...rest } = chosen
                  onChange({ ...value, pages: had ? rest : { ...rest, [kind]: true } })
                }, said)
              : null,
          )}
          {folders.map((folder) => [
            box(folder.id, <Words className="w-value share-folder">{folder.name}</Words>, chosen.folders.includes(folder.id), () => change({ folders: toggled(chosen.folders, folder.id) })),
            ...standing.filter((row) => row.folder === folder.id).map(({ one }) => page(one, folder.id)),
          ])}
          {standing.filter(({ folder }) => folder === null).map(({ one }) => page(one, null))}
        </div>
      ) : null}
    </>
  )
}

/** Can these be sent? Some pages needs one, or a folder. */
export const limitsStand = ({ pages }: Limits): boolean => pages === null || pages.pages.length + pages.folders.length > 0
