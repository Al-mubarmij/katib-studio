/**
 * SEND A PAGE… FROM THE FILE MENU: the pages of the project to send as one link, the open one ticked,
 * and the pictures among their materials. What is ticked is all that leaves (`pagesTogether.ts`), and
 * whoever has the link answers under each. The form, the list of what was sent, and Delete, which
 * takes a link back, are Send a page's own (`SendPageWindow.tsx`, ADR 0235).
 *
 * Precedent: `reference/patterns/an-approval.md`: choosing what goes in one link is Frame.io's Share,
 * whose list has a tick to each asset. The form under it is `SendPageWindow.tsx`'s own.
 */
import { useEffect, useState } from 'react'
import { documentIsPredominantlyArabic, writtenSections, type StudioDocument } from '@katib/core'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { asksOf, pagesTogetherHtml, type PagesTogether } from '@katib/core/pagesTogether'
import { outgoingOf } from '@katib/core/shownNumerals'
import { formatFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { SendPageWindow, type PageToSend } from '../publish/SendPageWindow'
import { pictureOf } from './answering'
import { pictureAddress } from './pictureAddress'
import './answers.css'

const TOO_LONG = 'These are too long to send together. Send fewer at once.'
const NOT_READ = 'One of the pictures could not be read.'

const picturesOf = (doc: StudioDocument) => (doc.materials ?? []).filter(({ id }) => pictureOf(doc, id))

export default function SendPages({ onClose }: { onClose: () => void }) {
  const { activeDocument, activeProject, projectLanguage, liveMe, loadTheJob, materialSeam } = useStudio()
  const openId = activeDocument?.id ?? ''
  const [job, setJob] = useState<readonly StudioDocument[]>(activeDocument ? [activeDocument] : [])
  const [chosen, setChosen] = useState<ReadonlySet<string>>(() => new Set(activeDocument && writtenSections(activeDocument).length > 0 ? [openId] : []))
  useEffect(() => {
    let live = true
    void loadTheJob().then((all) => live && setJob(all.map(({ document }) => document)))
    return () => {
      live = false
    }
  }, [loadTheJob])
  if (!activeDocument || !activeProject) return null
  const toggle = (id: string) =>
    setChosen((now) => {
      const next = new Set(now)
      if (!next.delete(id)) next.add(id)
      return next
    })
  const pictures = job.flatMap((doc) => picturesOf(doc).map((material) => ({ doc, material, key: `${doc.id} ${material.id}` })))

  const page = async (): Promise<PageToSend | string> => {
    const now = (await loadTheJob()).map(({ document }) => document)
    const pages = now.filter(({ id }) => chosen.has(id)).map((document) => ({ document, format: formatFor(document.formatId) }))
    const wanted = now.flatMap((document) => picturesOf(document).flatMap((material) => (chosen.has(`${document.id} ${material.id}`) ? [{ document, material }] : [])))
    const first = pages[0]?.document ?? wanted[0]?.document
    const code = projectLanguage.language ?? (first && documentIsPredominantlyArabic(first) ? 'ar' : 'en')
    const language = { code, dir: code === 'ar' ? ('rtl' as const) : ('ltr' as const) }
    const base: PagesTogether = { project: activeProject.title, from: liveMe?.name, language, numerals: outgoingOf(activeProject).numerals, pages, pictures: [] }
    const room = HANDOFF_PAGE_LIMITS.htmlBytes - new TextEncoder().encode(pagesTogetherHtml(base)).length - 4_000
    if (room < 0) return TOO_LONG
    const drawn: PagesTogether['pictures'][number][] = []
    for (const { document, material } of wanted) {
      const src = await pictureAddress(materialSeam, document, material.file!, Math.floor(room / wanted.length) - 1_000)
      if (src === null) return NOT_READ
      drawn.push({ document, material, src })
    }
    const together = { ...base, pictures: drawn }
    const asks = asksOf(together)
    const html = pagesTogetherHtml(together, asks)
    return new TextEncoder().encode(html).length > HANDOFF_PAGE_LIMITS.htmlBytes ? TOO_LONG : { html, lang: language.code, dir: language.dir, asks }
  }

  return (
    <SendPageWindow open onClose={onClose} documentId={openId} page={page} ready={chosen.size > 0}>
      <fieldset className="an-choices">
        <legend className="w-label">Pages</legend>
        {job.map((doc) => {
          const empty = writtenSections(doc).length === 0
          return (
            <label key={doc.id} className="share-check">
              <input type="checkbox" checked={chosen.has(doc.id)} disabled={empty} onChange={() => toggle(doc.id)} />
              <Bidi className="w-value">{doc.title.trim() || 'Untitled'}</Bidi>
              {empty ? <span className="w-meta">Nothing written yet</span> : null}
            </label>
          )
        })}
      </fieldset>
      {pictures.length > 0 ? (
        <fieldset className="an-choices">
          <legend className="w-label">Pictures</legend>
          {pictures.map(({ key, material }) => (
            <label key={key} className="share-check">
              <input type="checkbox" checked={chosen.has(key)} onChange={() => toggle(key)} />
              <Bidi className="w-value">{material.title}</Bidi>
            </label>
          ))}
        </fieldset>
      ) : null}
    </SendPageWindow>
  )
}
