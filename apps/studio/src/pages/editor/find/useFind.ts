/**
 * FIND IN PROJECT, what the desk's list, the Inspector and a phone's screen all read (ADR 0258 point
 * 13): what is typed, the places in their groups, which are ticked, and the two acts, put on hold and
 * replaced.
 */
import { useEffect, useMemo } from 'react'
import { projectBriefOf, type StudioDocument } from '@katib/core'
import { factsOf, searchedFacts } from '@katib/core/projectFacts'
import { BRIEF, canReplace, changesAt, finderFor, putAt, searchedBrief, searchedCuts, searchedMaterials, writingsOf, type PageChange, type Place } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import type { PagesActed } from '@/features/session/pagesAct'
import { useStudio } from '@/features/session/StudioProvider'
import { isTableFile } from '@/shared/clientFile'
import { useProjectWrites } from '@/shared/projectLimit'
import { documentsNodes } from '../projectTreeModel'
import { useHeldPages } from '../typeViews/heldPages'
import { cutOf, useCuts } from './cuts'
import { EVERY, isTicked, look, looking, madeAgain, MOST, NONE, useSearch, withTick, type Looking } from './looking'
import { endsWords, stageIn } from '@/shared/outWords'
import { againRows, groupsOf } from './placeRows'
import { noticeOf, some, useKnown } from './useKnown'

const everyPage = () => true

/** What these pages are called, one and several: posts where all of them are. */
function called(pages: readonly StudioDocument[]): [string, string] {
  const words = new Set(pages.map(({ formatId }) => formatFor(formatId).word))
  const [word] = words
  return words.size === 1 && word ? [word, `${word}s`] : ['page', 'pages']
}

export function useFind() {
  const { activeProject, projectBrief, projectMaterials, materialSeam, actOnPages, showNotice } = useStudio()
  const { projectId, pages, ready } = useHeldPages(everyPage)
  const now = looking(projectId)
  const { typed, to, until, ticks, found, last } = now
  const see = (next: Partial<Looking>) => look(projectId, next)

  const cutsOn = useCuts()
  const { known, type, profile } = useKnown(pages, (place) => cutOf(cutsOn, place), cutsOn)
  const pageOf = (id: string) => known.pages.get(id)

  const finder = useMemo(() => finderFor(typed), [typed])
  const before = useMemo(
    () => [searchedBrief(profile ? ((activeProject && projectBriefOf(activeProject)) ?? projectBrief).fields : {})],
    [profile, activeProject, projectBrief],
  )
  const facts = factsOf(activeProject)
  const after = useMemo(
    () => [searchedFacts(facts), searchedMaterials(projectMaterials), ...pages.map(({ id }) => () => searchedCuts(id, cutsOn(id)))],
    [facts, projectMaterials, pages, cutsOn],
  )
  useSearch(projectId, finder, pages, before, after)
  // A spreadsheet kept before its rows were read has them read now, so its words are found (ADR 0259 point 4).
  const mayKeep = useProjectWrites().limit === null
  const looks = finder !== null
  useEffect(() => {
    const unread = projectMaterials.filter(({ file }) => file?.table === undefined && file && isTableFile(file))
    if (looks && mayKeep && unread.length > 0) void import('../materials/heldTable').then(({ readAllHeld }) => readAllHeld(materialSeam, unread))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, looks, mayKeep])

  // The project's own rows of the tree, to look in one of them alone.
  const nodes = useMemo(() => documentsNodes(type), [type])
  const scopes = [
    { id: '', label: 'Whole project' },
    ...(profile ? [{ id: 'brief', label: known.brief }] : []),
    { id: 'documents', label: 'Documents' },
    ...nodes.map(({ id, label }) => ({ id, label })),
    ...(type.rootNodes.includes('facts') ? [{ id: 'facts', label: 'Facts' }] : []),
    { id: 'materials', label: 'Materials' },
    { id: 'cuts', label: 'Cuts' },
  ]
  const scope = scopes.some(({ id }) => id === now.scope) ? now.scope : ''
  /** There are words to put there, or there were. */
  const passing = to.trim() !== '' || last?.stands === true
  const groups = useMemo(() => {
    const scopeOf = ({ pageId, text }: Place) =>
      text.kind === 'material' ? 'materials' : text.kind === 'fact' ? 'facts' : text.kind === 'cut' ? 'cuts' : pageId === BRIEF ? 'brief' : (nodes.find(({ formatIds }) => formatIds.includes(known.pages.get(pageId)?.formatId ?? ''))?.id ?? 'documents')
    return groupsOf((found?.places ?? []).filter((place) => scope === '' || scopeOf(place) === scope), known, { passing, timed: until !== null })
  }, [found, scope, known, nodes, passing, until])
  const rows = useMemo(() => groups.flatMap((group) => group.rows), [groups])
  const ticked = useMemo(() => rows.flatMap(({ place, can }) => (can && isTicked(ticks, place) ? [place] : [])), [rows, ticks])

  const act = async (changes: PageChange[], done: (acted: PagesActed) => string, keep?: (acted: PagesActed) => void, turned?: (stands: boolean) => void) => {
    const acted = await actOnPages(changes, turned)
    keep?.(acted)
    showNotice(noticeOf(acted, done, known))
  }

  /** The pages a ticked place stands in that can wait, and do not yet. */
  const toHold = [...new Set(ticked.map(({ pageId }) => pageId))].flatMap((id) => {
    const page = pageOf(id)
    const hold = page && formatFor(page.formatId).stages?.find(({ held }) => held)
    return page && hold && !stageIn(page)?.held ? [{ page, to: hold.id }] : []
  })
  const hold = () => {
    if (toHold.length === 0) return
    const words = called(toHold.map(({ page }) => page))
    void act(
      toHold.map(({ page, to: stage }) => ({ id: page.id, texts: [], stage: { from: page.episodeStage, to: stage } })),
      ({ done }) => `${some(done.filter(({ stage }) => stage).length, ...words)} put on hold.`,
    )
  }

  /** What will stand at a place, or null where nothing is put. */
  const put = (place: Place) => (found && to.trim() ? putAt(place, found.finder, to, now.said) : null)
  const replacing = ticked.filter((place) => canReplace(place) && put(place) !== null)
  /** Usual words are changed for good, and take no day of their own. */
  const dayOf = (at: string) => (place: Place) => (until && place.text.kind !== 'usual' ? { id: crypto.randomUUID(), at, ends: until } : undefined)
  const replace = () => {
    if (replacing.length === 0) return
    const before = ticks
    const said = dayOf(new Date().toISOString())
    let mine: PagesActed
    void act(
      [...new Set(replacing.map(({ pageId }) => pageId))].map((id) => ({ id, texts: changesAt(replacing.filter(({ pageId }) => pageId === id), put, said) })),
      ({ done }) => {
        const count = done.flatMap(({ texts }) => texts.flatMap((text) => text.places)).length
        const inPages = done.filter(({ id, texts }) => id !== BRIEF && texts.length > 0).length
        return `${some(count, 'place')} replaced${inPages > 0 ? ` in ${some(inPages, 'page')}` : ''}${until ? ` until ${endsWords(until, known.days)}` : ''}.`
      },
      // What is left is what the writer did not tick, so nothing of it is ticked.
      (acted) => {
        mine = acted
        see({ ticks: NONE, last: { acted, stands: true, again: madeAgain(acted.done, pageOf) } })
      },
      (stands) => {
        const { last: then } = looking(projectId)
        if (then?.acted === mine) see({ last: { ...then, stands }, ticks: stands ? NONE : before })
      },
    )
  }

  const inPages = [...new Set(rows.map(({ place }) => place.pageId))].flatMap((id) => pageOf(id) ?? [])
  const places = rows.length >= MOST ? `${MOST}+ places` : some(rows.length, 'place')
  return {
    projectId,
    typed,
    to,
    said: now.said,
    until,
    days: known.days,
    see,
    /** New words to look for: every place found is ticked again. */
    type: (next: string) => see({ typed: next, ticks: EVERY, said: {}, selected: null, last: null }),
    scope,
    scopes,
    groups,
    rows,
    /** "6 places in 6 posts", once every page has been read; null before. */
    count: !ready || !finder || !found ? null : `${places}${inPages.length > 0 ? ` in ${some(inPages.length, ...called(inPages))}` : ''}`,
    isTicked: (place: Place) => isTicked(ticks, place),
    tick: (these: readonly Place[], on: boolean) => see({ ticks: withTick(looking(projectId).ticks, these, on) }),
    /** Some page of the project can be put on hold. */
    holds: pages.some(({ formatId }) => formatFor(formatId).stages?.some((stage) => stage.held)),
    toHold: toHold.length,
    hold,
    put,
    replacing: replacing.length,
    replace,
    writings: found && to.trim() ? writingsOf(ticked, found.finder, to) : [],
    /** What somebody has to make again after the last replacing, while it stands. */
    again: last?.stands ? againRows(last.again, known) : [],
    selected: rows.find(({ place }) => place.id === now.selected) ?? null,
    cutOf: known.cut,
    pageOf,
  }
}

export type Find = ReturnType<typeof useFind>
