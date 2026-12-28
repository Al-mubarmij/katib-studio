/**
 * THE POSTS OF A CAMPAIGN, READ WHOLE (ADR 0258): each with its day, its hour, where it goes, its
 * idea and its stage, for the Calendar, the Inspector beside it and a phone's rows. The pages are
 * read and changed by `typeViews/heldPages.ts`.
 *
 * AN IDEA IS A PILLAR OF THE MESSAGE, by its name, which a post carries as a keyword as every page
 * made from the Message does.
 *
 * What the month does with them is in `monthActs.ts`.
 */
import { useMemo } from 'react'
import { isolateAuto, type StudioDocument } from '@katib/core'
import { stageOf, withStageChosen } from '@katib/core/episodes'
import { dayOf, fromOf, hourOf, ideaOf, inOrder, isPinned, makesOf, setCreator, setHour, setMakes, setPinned, setPostStage, withIdea, type Day } from '@katib/core/posts'
import { bioOf, CREATOR_PAGE, MESSAGE_PAGE, placeOf, POST_FORMAT_IDS, POST_STAGES, PROFILE_PAGE } from '@katib/packs/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { useHeldPages } from '../typeViews/heldPages'
import { creatorIn, creatorsIn } from './creators'
import { bioId, seenIn, useMonthOf, type Month, type NewBio, type Post } from './monthActs'

/** The days new bios begin, in their order. */
function newBios(pages: readonly StudioDocument[], platform: string | null): NewBio[] {
  const parts = pages.flatMap((doc) =>
    doc.sections.flatMap((section) => {
      const [day, account] = [fromOf(section), bioOf(section.role)]
      return day && account && (platform === null || platform === account.id) ? [{ day, doc, section, platform: account.id, label: account.label }] : []
    }),
  )
  return [...new Set(parts.map(({ day }) => day))].sort().map((day) => {
    const its = parts.filter((part) => part.day === day)
    return { id: bioId(day), day, place: [...new Set(its.map(({ label }) => label))].join(' · '), parts: its }
  })
}

const IS_HELD = new Set([...POST_FORMAT_IDS, MESSAGE_PAGE.id, PROFILE_PAGE.id, CREATOR_PAGE.id])
const isHeld = (formatId: string) => IS_HELD.has(formatId)

/** The ideas a Message carries, by name, in its order. */
export const ideasIn = (message: StudioDocument): string[] => message.sections.filter(({ role }) => role === MESSAGE_PAGE.laneRole).flatMap(({ title }) => title.trim() || [])

export function useMonth() {
  const { unsaved } = useStudio()
  const { projectId, openId, pages, ready, change } = useHeldPages(isHeld)
  const { platform } = seenIn(projectId)

  const ideas = useMemo(() => [...new Set(pages.filter(({ formatId }) => formatId === MESSAGE_PAGE.id).flatMap(ideasIn))], [pages])
  const creators = useMemo(() => creatorsIn(pages), [pages])
  const posts = useMemo<Post[]>(
    () =>
      inOrder(pages.filter(({ formatId }) => placeOf(formatId))).map((doc) => {
        const { platform, kind } = placeOf(doc.formatId)!
        const creator = creatorIn(creators, doc)
        return {
          id: doc.id,
          title: doc.title.trim() || 'Untitled',
          doc,
          day: dayOf(doc),
          hour: hourOf(doc),
          platform: platform.id,
          place: [platform.label, kind, ...(creator ? [isolateAuto(creator.name)] : [])].join(' · '),
          creator,
          idea: ideaOf(doc, ideas),
          stage: stageOf(doc, POST_STAGES),
          pinned: isPinned(doc),
          unsaved: unsaved.has(doc.id),
        }
      }),
    [pages, ideas, creators, unsaved],
  )
  const bios = useMemo(() => newBios(pages, platform), [pages, platform])
  const stage = (id: string, to: string) => change(id, (cur) => withStageChosen(setPostStage(cur, to, POST_STAGES), POST_STAGES))
  return useMonthOf({ projectId, openId, ready, posts, bios, ideas, creators, change, stage })
}

/** What the writer can change about one post, for a desk's fields and a phone's alike. */
export const actsOn = (month: Month, { id, doc }: Pick<Post, 'id' | 'doc'>) => ({
  title: (title: string) => month.change(id, (cur) => (cur.title === title ? cur : { ...cur, title }), 'title'),
  day: (day: Day | null) => month.move(id, day, { quiet: true }),
  hour: (hour: string | null) => month.change(id, (cur) => setHour(cur, hour), 'hour'),
  idea: (idea: string | null) => month.change(id, (cur) => withIdea(cur, idea, month.ideas)),
  stage: (stage: string) => month.stage!(id, stage),
  creator: (creator: string | null) => month.change(id, (cur) => setCreator(cur, creator)),
  makes: (makes: string) => month.change(id, (cur) => setMakes(cur, makes), 'makes'),
  pinned: (pinned: boolean) => month.change(id, (cur) => setPinned(cur, pinned)),
  typed: { title: doc.title, makes: makesOf(doc) },
})
