/** What a list of places needs to know of the open project, and what is said once an act on some of them is
 *  done: for Find in project and for a fact's own places (`facts/useFacts.ts`). */
import { useMemo } from 'react'
import { isolateAuto, projectTypeIdOf, type StudioDocument } from '@katib/core'
import { dayWordsIn } from '@katib/core/posts'
import { BRIEF } from '@katib/core/projectPlaces'
import { briefFieldFor, briefProfileFor, findPublishRecipe, projectTypeFor } from '@katib/packs'
import { errorNotice, infoNotice, type Notice } from '@/features/session/notice'
import type { PagesActed } from '@/features/session/pagesAct'
import { useStudio } from '@/features/session/StudioProvider'
import { titleOf, type Known } from './placeRows'

export const some = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** `cut` finds the cut a place is in, and is a new function where `cuts` changed. */
export function useKnown(pages: readonly StudioDocument[], cut: Known['cut'] = () => undefined, cuts?: unknown) {
  const { activeProject, projectLanguage } = useStudio()
  const type = useMemo(() => projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null), [activeProject])
  const profile = useMemo(() => briefProfileFor(type.briefProfileId), [type])
  const known = useMemo(
    (): Known => ({
      pages: new Map(pages.map((page) => [page.id, page])),
      days: dayWordsIn(projectLanguage.language, activeProject),
      brief: profile?.label ?? 'Brief',
      field: (id) => (profile ? briefFieldFor(profile, id)?.label : undefined),
      note: findPublishRecipe(type.publishRecipeId)?.sectionNote?.label,
      cut,
    }),
    // `cut` is made again at every drawing, and `cuts` says when it answers something else.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pages, projectLanguage.language, activeProject, profile, type, cuts],
  )
  return { known, type, profile }
}

/** What came of an act on places of several pages: what was done, what had changed since and was left, what
 *  could not be saved; with Undo. */
export function noticeOf(acted: PagesActed, done: (acted: PagesActed) => string, known: Known): Notice {
  const titled = (ids: Iterable<string>) => [...ids].map((id) => `“${isolateAuto(id === BRIEF ? known.brief : titleOf(known.pages.get(id)))}”`).join(', ')
  const missed = [...acted.missed.values()].reduce((sum, count) => sum + count, 0)
  const any = acted.done.some(({ texts, stage, usual }) => texts.length > 0 || stage || usual?.length)
  const text = [
    ...(any ? [done(acted)] : []),
    ...(missed > 0 ? [`${some(missed, 'place')} changed since and ${missed === 1 ? 'was' : 'were'} left, in ${titled(acted.missed.keys())}.`] : []),
    ...(acted.failed.length > 0 ? [`${titled(acted.failed)} could not be saved.`] : []),
  ].join(' ')
  return { ...(missed > 0 || acted.failed.length > 0 ? errorNotice(text) : infoNotice(text)), ...(any && { action: { label: 'Undo', run: () => void acted.travel(true) } }) }
}
