/**
 * A CREATOR'S PAGE TO SEND (ADR 0258 point 19), in Send a page…: the page the project has for them, with the
 * posts that go out on their account, each answered as a client answers. Which creator is chosen where the
 * project has several, and nothing else can be put on it. The form under it, the list of links and Delete
 * are the window's own (`publish/SendPageWindow.tsx`), and Update there sends it again to its address.
 *
 * Precedent: `reference/patterns/a-page-for-a-creator.md`.
 */
import { useCallback, useEffect, useId, useImperativeHandle, useState, type Ref } from 'react'
import { documentIsPredominantlyArabic, writtenSections, type StudioDocument } from '@katib/core'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { publishLanguageFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { NOTHING_LEFT, TOO_LONG } from '../answers/sendingWords'
import { saidInBrackets } from '../answers/inBrackets'
import { updatePage } from '../publish/pagesClient'
import { NOT_UPDATED, type PageToSend } from '../publish/SendPageWindow'
import type { SentPage } from '../publish/sentPages'
import type { OwnPage, OwnStanding } from '../typeParts'
import { creatorsIn } from './creators'
import { changed as changedOn, pageToApprove, picturesIn, postsOf } from './postsToApprove'

export function CreatorChoices({ ref, onStanding }: { ref: Ref<OwnPage>; onStanding: (standing: OwnStanding) => void }) {
  const { activeProject, activeDocument, projectLanguage, loadTheJob, documents, liveMe, materialSeam } = useStudio()
  const id = useId()
  const [job, setJob] = useState<readonly StudioDocument[]>([])
  const [picked, setPicked] = useState(activeDocument?.id)
  useEffect(() => {
    let live = true
    void loadTheJob().then((all) => live && setJob(all.map(({ document }) => document)))
    return () => {
      live = false
    }
  }, [loadTheJob, documents, activeDocument])

  const creators = creatorsIn(job)
  const chosen = creators.find((one) => one.id === picked) ?? creators[0]
  const page = job.find((doc) => doc.id === chosen?.id)
  const ready = page !== undefined && (writtenSections(page).length > 0 || postsOf(page.id, job).length > 0)
  const { language } = projectLanguage
  const languageFor = useCallback((its: readonly StudioDocument[]) => publishLanguageFor(language ?? (its.some(documentIsPredominantlyArabic) ? 'ar' : 'en')), [language])

  /** One creator's page as the work is now, or why it cannot be sent. */
  const made = async (creatorId: string | undefined, before?: SentPage): Promise<PageToSend | string> => {
    const now = (await loadTheJob()).map(({ document }) => document)
    const creator = now.find((doc) => doc.id === creatorId)
    if (!activeProject || !creator) return NOTHING_LEFT
    const posts = postsOf(creator.id, now)
    const seen = await picturesIn(materialSeam, posts)
    if (typeof seen === 'string') return seen
    const sent = pageToApprove(posts, activeProject, languageFor([creator, ...posts.map(({ document }) => document)]), liveMe?.name, before, { job: now, creator, pictures: seen.of })
    return new TextEncoder().encode(sent.html).length > HANDOFF_PAGE_LIMITS.htmlBytes ? TOO_LONG : { ...sent, pictures: seen.pictures }
  }
  useImperativeHandle(ref, () => ({
    page: () => made(chosen?.id),
    update: async (row) => {
      const sent = await made(row.posts?.creator?.id, row)
      if (typeof sent === 'string') return sent
      const writtenAt = await updatePage(row.id, row.ownerKey, sent.html, sent.pictures)
      return writtenAt === null ? NOT_UPDATED : { ...row, asks: sent.asks, posts: { ...sent.posts!, writtenAt } }
    },
  }))

  const changed = useCallback(
    (row: SentPage) => {
      const creatorId = row.posts?.creator?.id
      if (!activeProject || !creatorId) return undefined
      return changedOn(row, job, activeProject, languageFor([...job.filter((doc) => doc.id === creatorId), ...postsOf(creatorId, job).map(({ document }) => document)]))
    },
    [job, activeProject, languageFor],
  )
  const inBrackets = saidInBrackets(page ? [page, ...postsOf(page.id, job).map(({ document }) => document)] : [], activeProject)
  useEffect(() => onStanding({ ready, changed, inBrackets }), [ready, changed, inBrackets, onStanding])

  if (creators.length < 2) return null
  return (
    <>
      <label className="w-label" htmlFor={id}>
        Creator
      </label>
      <select id={id} className="ed-input ed-input--well" value={chosen?.id} onChange={(event) => setPicked(event.target.value)}>
        {creators.map((one) => (
          <option key={one.id} value={one.id}>
            {one.name}
          </option>
        ))}
      </select>
    </>
  )
}
