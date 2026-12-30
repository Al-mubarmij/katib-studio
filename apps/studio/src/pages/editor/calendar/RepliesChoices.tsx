/**
 * THE REPLIES AS A PAGE TO SEND (ADR 0258 point 18), in Send a page…: the project's Replies pages, each
 * ticked where there are several. The form under it, the list of links and Delete are the window's own
 * (`publish/SendPageWindow.tsx`), and Update there sends the replies again to their address.
 *
 * Precedent: `reference/patterns/replies-ready-to-send.md`; choosing what goes in one link is Frame.io's
 * Share, as the pages to approve are chosen (`answers/SendPages.tsx`).
 */
import { useCallback, useEffect, useImperativeHandle, useState, type Ref } from 'react'
import { documentIsPredominantlyArabic, type StudioDocument } from '@katib/core'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { repliesHtml, type Replies } from '@katib/core/replies'
import { publishLanguageFor } from '@katib/packs'
import { REPLIES_PAGE } from '@katib/packs/posts'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { saidInBrackets } from '../answers/inBrackets'
import { updatePage } from '../publish/pagesClient'
import { NOT_UPDATED } from '../publish/SendPageWindow'
import type { SentPage } from '../publish/sentPages'
import type { OwnPage, OwnStanding } from '../typeParts'
import { repliesOf } from './repliesFile'

const NONE = 'No replies yet.'
const TOO_LONG = 'These replies are too long to send together.'

const saidOf = ({ replies }: Replies) => Object.fromEntries(replies.map(({ id, title, wordings, notes }) => [id, JSON.stringify([title, wordings, notes])]))
const written = (replies: Replies) => {
  const html = repliesHtml(replies)
  return replies.replies.length === 0 ? NONE : new TextEncoder().encode(html).length > HANDOFF_PAGE_LIMITS.htmlBytes ? TOO_LONG : { html }
}

export function RepliesChoices({ ref, onStanding }: { ref: Ref<OwnPage>; onStanding: (standing: OwnStanding) => void }) {
  const { activeProject, projectLanguage, loadTheJob, documents, activeDocument } = useStudio()
  const [pages, setPages] = useState<readonly StudioDocument[]>([])
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set())
  const read = useCallback(async () => (await loadTheJob()).flatMap(({ document }) => (document.formatId === REPLIES_PAGE.id ? [document] : [])), [loadTheJob])
  useEffect(() => {
    let live = true
    void read().then((all) => live && setPages(all))
    return () => {
      live = false
    }
  }, [read, documents, activeDocument])

  const { language } = projectLanguage
  const madeOf = useCallback(
    (all: readonly StudioDocument[], ids: readonly string[]) => {
      const its = all.filter(({ id }) => ids.includes(id))
      return repliesOf(its, activeProject, publishLanguageFor(language ?? (its.some(documentIsPredominantlyArabic) ? 'ar' : 'en')))
    },
    [activeProject, language],
  )
  const chosen = pages.flatMap(({ id }) => (left.has(id) ? [] : [id]))
  const ready = madeOf(pages, chosen).replies.length > 0

  useImperativeHandle(ref, () => ({
    page: async () => {
      if (!activeProject) return NONE
      const replies = madeOf(await read(), chosen)
      const made = written(replies)
      return typeof made === 'string' ? made : { ...made, lang: replies.language.code, dir: replies.language.dir, read: { projectId: activeProject.id, pages: chosen, said: saidOf(replies) } }
    },
    update: async (row) => {
      if (!row.read) return NOT_UPDATED
      const replies = madeOf(await read(), row.read.pages)
      const made = written(replies)
      if (typeof made === 'string') return made
      const writtenAt = await updatePage(row.id, row.ownerKey, made.html)
      return writtenAt === null ? NOT_UPDATED : { ...row, read: { ...row.read, said: saidOf(replies), writtenAt } }
    },
  }))

  const changed = useCallback(
    ({ read: was }: SentPage) => {
      if (!was || pages.length === 0) return undefined
      const now = saidOf(madeOf(pages, was.pages))
      const count = new Set([...Object.keys(now), ...Object.keys(was.said)].filter((id) => now[id] !== was.said[id])).size
      return count === 0 ? undefined : count === 1 ? '1 reply changed since' : `${count} replies changed since`
    },
    [pages, madeOf],
  )
  const inBrackets = saidInBrackets(pages.filter(({ id }) => chosen.includes(id)), activeProject)
  useEffect(() => onStanding({ ready, changed, inBrackets }), [ready, changed, inBrackets, onStanding])

  if (pages.length < 2) return null
  return (
    <fieldset className="an-choices">
      <legend className="w-label">Pages</legend>
      {pages.map(({ id, title }) => (
        <label key={id} className="share-check">
          <input
            type="checkbox"
            checked={!left.has(id)}
            onChange={() =>
              setLeft((now) => {
                const next = new Set(now)
                if (!next.delete(id)) next.add(id)
                return next
              })
            }
          />
          <Words className="w-value">{title.trim() || 'Untitled'}</Words>
        </label>
      ))}
    </fieldset>
  )
}
