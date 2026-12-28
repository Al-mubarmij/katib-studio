/** WHAT CARRIES ONE IDEA (ADR 0258): the posts, in the order they go out, and the project's other pages,
 *  each where it first does; and the pillar itself, in the Message. What goes when the idea is dropped. */
import { useMemo } from 'react'
import { MESSAGE_PAGE, placeOf } from '@katib/packs/posts'
import { useType } from '../typeParts'
import { useHeldPages } from '../typeViews/heldPages'
import { useMonth } from './month'

const EVERY = () => true

export function useIdea() {
  const month = useMonth()
  const acts = useType()?.acts
  const { pages, ready } = useHeldPages(EVERY)
  const { names, from } = month.look.same
  const idea = month.ideas.find((one) => names.includes(one)) ?? names[0] ?? month.ideas[0] ?? ''
  const { posts } = month
  const carrying = useMemo(() => {
    const at = pages.flatMap((doc) => {
      const section = doc.sections.find(({ threads }) => threads?.includes(idea))
      return section ? [{ id: doc.id, formatId: doc.formatId, title: doc.title.trim() || 'Untitled', sectionId: section.id }] : []
    })
    const ids = new Set(at.map(({ id }) => id))
    return { posts: posts.filter(({ id }) => ids.has(id)), others: at.filter(({ formatId }) => formatId !== MESSAGE_PAGE.id && !placeOf(formatId)) }
  }, [pages, posts, idea])
  const pillar = useMemo(() => {
    for (const page of pages) {
      const section = page.formatId === MESSAGE_PAGE.id && page.sections.find(({ role, title }) => role === MESSAGE_PAGE.laneRole && title.trim() === idea)
      if (section) return { page: page.id, section }
    }
    return null
  }, [pages, idea])
  return {
    ...carrying,
    month,
    idea,
    pillar,
    ready,
    /** Each idea of the Message, to look at instead. */
    ideas: month.ideas,
    choose: (one: string) => month.see({ same: { names: [one], from } }),
    close: () => acts?.showView(from),
    toPage: (id: string, sectionId: string) => acts?.goToSection(id, sectionId),
  }
}

export type Idea = ReturnType<typeof useIdea>

/** "Instagram · Post", its day and its stage. */
export const factsOf = ({ month: { words } }: Idea, post: Idea['posts'][number]): string[] => [post.place, post.day ? words.day(post.day) : 'No day yet', post.stage.label]
