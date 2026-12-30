/**
 * WHAT GOES ON A SHEET TO POST FROM (ADR 0258 point 14), in Send a page…: the accounts, each ticked, and
 * whoever has the link sees no post of another. The form under it, the list of links and Delete are the
 * window's own (`publish/SendPageWindow.tsx`), and Update there sends the sheet again to its address.
 *
 * Precedent: `reference/patterns/a-sheet-to-post-from.md`; choosing what goes in one link is Frame.io's
 * Share, as the pages to approve are chosen (`answers/SendPages.tsx`).
 */
import { useCallback, useEffect, useImperativeHandle, useMemo, useState, type Ref } from 'react'
import { documentIsPredominantlyArabic, type StudioDocument } from '@katib/core'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { allOf, postingSheetHtml, sheetNews, sheetWaits, withDone, type PostingSheet } from '@katib/core/postingSheet'
import { dayOf, fromOf } from '@katib/core/posts'
import { publishLanguageFor } from '@katib/packs'
import { bioOf, placeOf, POST_PLATFORMS } from '@katib/packs/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { saidInBrackets } from '../answers/inBrackets'
import { updatePage } from '../publish/pagesClient'
import { NOT_UPDATED } from '../publish/SendPageWindow'
import type { SentPage } from '../publish/sentPages'
import type { OwnPage, OwnStanding } from '../typeParts'
import { notRead } from '../answers/sendingWords'
import { picturesToSend, type PictureOf } from '../pictures/toSend'
import { creatorIn, creatorsIn } from './creators'
import { picturesOnIt, postingSheetOf } from './postingSheet'

const NONE = 'No post has a day yet.'
const TOO_LONG = 'These posts are too long to send together. Send fewer accounts at once.'

/** The sheet as it reads now, with what is new on it since `row` was last sent. */
function written(made: PostingSheet, before: SentPage['sheet'] | undefined) {
  const sheet = withDone(made, before?.memory ?? {})
  const { memory, news } = sheetNews(sheet.posts, before?.memory ?? null, new Date().toISOString())
  const html = postingSheetHtml(sheet, news, { seen: before?.seen })
  return { memory, html, fits: new TextEncoder().encode(html).length <= HANDOFF_PAGE_LIMITS.htmlBytes }
}

export function SheetChoices({ ref, onStanding }: { ref: Ref<OwnPage>; onStanding: (standing: OwnStanding) => void }) {
  const { activeProject, projectLanguage, loadTheJob, documents, activeDocument, materialSeam } = useStudio()
  const [job, setJob] = useState<readonly StudioDocument[]>([])
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set())
  useEffect(() => {
    let live = true
    void loadTheJob().then((all) => live && setJob(all.map(({ document }) => document)))
    return () => {
      live = false
    }
    // Read again when any of them changes: a press on Published that has just come back among them.
  }, [loadTheJob, documents, activeDocument])

  const { language } = projectLanguage
  const sheetFor = useCallback(
    (all: readonly StudioDocument[], platforms: ReadonlySet<string>, pictureOf?: PictureOf) => {
      const code = language ?? (all.some((doc) => placeOf(doc.formatId) && documentIsPredominantlyArabic(doc)) ? 'ar' : 'en')
      return postingSheetOf(all, activeProject, publishLanguageFor(code), platforms, pictureOf)
    },
    [language, activeProject],
  )
  const accounts = useMemo(() => {
    const creators = creatorsIn(job)
    const dated = job.filter((doc) => dayOf(doc) && !creatorIn(creators, doc))
    const bios = job.flatMap(({ sections }) => sections.flatMap((section) => (fromOf(section) && section.body.trim() ? (bioOf(section.role)?.id ?? []) : [])))
    return POST_PLATFORMS.flatMap(({ id, label }) => {
      const count = dated.filter(({ formatId }) => placeOf(formatId)?.platform.id === id).length
      const facts = [...(count > 0 ? [count === 1 ? '1 post' : `${count} posts`] : []), ...(bios.includes(id) ? ['new bio'] : [])]
      return facts.length > 0 ? [{ id, label, facts: facts.join(' · ') }] : []
    })
  }, [job])
  const chosen = new Set(accounts.flatMap(({ id }) => (left.has(id) ? [] : [id])))
  const ready = chosen.size > 0
  const creators = creatorsIn(job)
  const isOn = (id: string | undefined) => id !== undefined && chosen.has(id)
  const inBrackets = saidInBrackets(
    job.flatMap((doc) => {
      if (placeOf(doc.formatId)) return dayOf(doc) && isOn(placeOf(doc.formatId)?.platform.id) && !creatorIn(creators, doc) ? [doc] : []
      const bios = doc.sections.filter((section) => fromOf(section) && isOn(bioOf(section.role)?.id))
      return bios.length > 0 ? [{ ...doc, sections: bios }] : []
    }),
    activeProject,
  )

  /** The sheet as the work is now, with its pictures made to be sent; a sentence where one cannot be. */
  const made = async (platforms: ReadonlySet<string>) => {
    const all = (await loadTheJob()).map(({ document }) => document)
    const { of, pictures, missing } = await picturesToSend(materialSeam, picturesOnIt(sheetFor(all, platforms), all), 'own', 'link')
    return missing.length > 0 ? notRead(missing[0]!.document.title) : { sheet: sheetFor(all, platforms, of), pictures }
  }
  useImperativeHandle(ref, () => ({
    page: async () => {
      if (!activeProject) return NONE
      const now = await made(chosen)
      if (typeof now === 'string') return now
      const { sheet, pictures } = now
      if (sheet.posts.length === 0) return NONE
      const { memory, html, fits } = written(sheet, undefined)
      if (!fits) return TOO_LONG
      return { html, pictures, lang: sheet.language.code, dir: sheet.language.dir, sheet: { projectId: activeProject.id, platforms: [...chosen], memory, before: {}, seen: '', brought: {}, was: {} } }
    },
    update: async (row) => {
      if (!row.sheet) return NOT_UPDATED
      const now = await made(new Set(row.sheet.platforms))
      if (typeof now === 'string') return now
      const { sheet, pictures } = now
      const { memory, html, fits } = written(sheet, row.sheet)
      if (!fits) return TOO_LONG
      const writtenAt = await updatePage(row.id, row.ownerKey, html, pictures)
      if (writtenAt === null) return NOT_UPDATED
      const before = Object.fromEntries(Object.entries(row.sheet.memory).map(([on, { texts }]) => [on, allOf(texts)]))
      return { ...row, sheet: { ...row.sheet, memory, before, writtenAt } }
    },
  }))

  const changed = useCallback(
    ({ sheet }: SentPage) => {
      const count = sheet && job.length > 0 ? sheetWaits(withDone(sheetFor(job, new Set(sheet.platforms)), sheet.memory).posts, sheet.memory) : 0
      return count === 0 ? undefined : count === 1 ? '1 post changed since' : `${count} posts changed since`
    },
    [job, sheetFor],
  )
  useEffect(() => onStanding({ ready, changed, inBrackets }), [ready, changed, inBrackets, onStanding])

  return (
    <fieldset className="an-choices">
      <legend className="w-label">Accounts</legend>
      {accounts.length === 0 ? <p className="w-meta an-about">{NONE}</p> : null}
      {accounts.map(({ id, label, facts }) => (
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
          <span className="w-value">{label}</span>
          <span className="w-meta">{facts}</span>
        </label>
      ))}
    </fieldset>
  )
}
