/**
 * SEND A PAGE… FROM THE FILE MENU: the pages of the project to send as one link, the open one ticked,
 * and the pictures among their materials. What is ticked is all that leaves (`pagesTogether.ts`), and
 * whoever has the link answers under each. The form, the list of what was sent, and Delete, which
 * takes a link back, are Send a page's own (`SendPageWindow.tsx`, ADR 0235).
 *
 * Precedent: `reference/patterns/an-approval.md`: choosing what goes in one link is Frame.io's Share,
 * whose list has a tick to each asset. The form under it is `SendPageWindow.tsx`'s own.
 */
import { Suspense, useCallback, useEffect, useId, useRef, useState } from 'react'
import { documentIsPredominantlyArabic, writtenSections, type MaterialItem, type StudioDocument } from '@katib/core'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { isPicture, picturesSeen } from '@katib/core/pictures'
import { asksOf, pagesTogetherHtml, type PagesTogether } from '@katib/core/pagesTogether'
import { outgoingOf } from '@katib/core/shownNumerals'
import { formatFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { NOT_UPDATED, SendPageWindow, type PageToSend, type SendPageWindowProps } from '../publish/SendPageWindow'
import type { SentPage } from '../publish/sentPages'
import { useDays } from '../catchUp/useDays'
import { outFact } from '@/shared/outWords'
import { useType, type AskedParts, type OwnPage, type OwnStanding } from '../typeParts'
import { pictureAddress } from './pictureAddress'
import { saidInBrackets } from './inBrackets'
import { NOTHING_LEFT, TOO_LONG } from './sendingWords'
import './answers.css'

const NOT_READ = 'One of the pictures could not be read.'

/** These pages with every material of the project: one that was asked about may be on none of them yet. */
const withAll = (pages: readonly StudioDocument[], all: readonly MaterialItem[]) => pages.map((page) => ({ ...page, materials: [...all] }))

/** The project's pictures, each once, on the first page that has it or else the open one. One that a post is
 *  seen with goes with the post. */
const picturesOf = (pages: readonly StudioDocument[], all: readonly MaterialItem[], openId: string) => {
  const seen = new Set(pages.flatMap(picturesSeen).map(({ key }) => key))
  const having = (id: string) => pages.find(({ materials }) => materials?.some((one) => one.id === id)) ?? pages.find((page) => page.id === openId)
  return all.flatMap((material) => {
    const document = isPicture(material) && !seen.has(material.file!.key) ? having(material.id) : undefined
    return document ? [{ document: withAll([document], all)[0]!, material, key: `picture ${material.id}` }] : []
  })
}

/** `own` is the first page the open type makes to send (`TypeParts.sends`), beside one to approve. */
export default function SendPages({ own: ownFirst, onClose }: { own: boolean; onClose: () => void }) {
  const type = useType()
  const sends = type?.parts.sends
  const ownPage = useRef<OwnPage>(null)
  const [standing, setStanding] = useState<OwnStanding>({ ready: false, changed: () => undefined })
  const kindId = useId()
  const studio = useStudio()
  const { days } = useDays()
  const latest = useRef(studio)
  useEffect(() => {
    latest.current = studio
  })
  const { activeDocument, activeProject, projectMaterials, documents, projectLanguage, liveMe, loadTheJob, materialSeam } = studio
  const [kind, setKind] = useState(
    () => (ownFirst ? sends?.[0] : sends?.find(({ view, formatId }) => (view ? type?.acts.view === view : type?.acts.view === null && activeDocument?.formatId === formatId)))?.id ?? 'approve',
  )
  const openId = activeDocument?.id ?? ''
  const [job, setJob] = useState<readonly StudioDocument[]>(activeDocument ? [activeDocument] : [])
  const [chosen, setChosen] = useState<ReadonlySet<string>>(() => new Set(activeDocument && (writtenSections(activeDocument).length > 0 || picturesSeen(activeDocument).length > 0) ? [openId] : []))
  const asks = type?.parts.asks
  const [asked, setAsked] = useState<AskedParts | null>(null)
  const inView = asks !== undefined && type?.acts.view === asks.view
  useEffect(() => {
    let live = true
    void Promise.all([loadTheJob(), asks?.parts()]).then(([all, parts]) => {
      if (!live) return
      setAsked(parts ?? null)
      if (parts && inView) setChosen(new Set(parts.first(all.map(({ document }) => document))))
    })
    return () => {
      live = false
    }
    // The view it was opened in: it changes under no window.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadTheJob, asks])
  // Read again when any of them changes: an answer that has just come back among them.
  useEffect(() => {
    let live = true
    void loadTheJob().then((all) => live && setJob(all.map(({ document }) => document)))
    return () => {
      live = false
    }
  }, [loadTheJob, documents, activeDocument])
  const project = activeProject
  const languageFor = useCallback(
    (documents: readonly StudioDocument[]) => {
      const code = projectLanguage.language ?? (documents.some(documentIsPredominantlyArabic) ? 'ar' : 'en')
      return { code, dir: code === 'ar' ? ('rtl' as const) : ('ltr' as const) }
    },
    [projectLanguage.language],
  )
  if (!activeDocument || !project) return null
  const toggle = (...ids: string[]) =>
    setChosen((now) => {
      const next = new Set(now)
      // All of them, unless all of them are chosen.
      const all = ids.every((id) => next.has(id))
      for (const id of ids) {
        if (all) next.delete(id)
        else next.add(id)
      }
      return next
    })
  const listed = asked?.listed(job, project, projectLanguage.language) ?? []
  const pages = job.filter((doc) => !asked?.is(doc))
  const pictures = picturesOf(job, projectMaterials, openId)
  const isWritten = (doc: StudioDocument) => writtenSections(doc).length > 0 || picturesSeen(doc).length > 0
  const some = listed.some(({ document }) => chosen.has(document.id))

  /** The page made with its pictures in it, each in its share of the room the words leave. */
  const withPictures = async (wanted: readonly { document: StudioDocument; material: MaterialItem }[], write: (srcs: readonly string[]) => PageToSend): Promise<PageToSend | string> => {
    const size = ({ html }: PageToSend) => new TextEncoder().encode(html).length
    const room = HANDOFF_PAGE_LIMITS.htmlBytes - size(write(wanted.map(() => ''))) - 4_000
    if (room < 0) return TOO_LONG
    const srcs: string[] = []
    for (const { document, material } of wanted) {
      const src = await pictureAddress(materialSeam, document, material.file!, Math.floor(room / wanted.length) - 1_000)
      if (src === null) return NOT_READ
      srcs.push(src)
    }
    const page = write(srcs)
    return size(page) > HANDOFF_PAGE_LIMITS.htmlBytes ? TOO_LONG : page
  }
  type Chosen = ReturnType<AskedParts['held']>[number]
  const languageOf = (things: readonly Chosen[], job: readonly StudioDocument[], row?: SentPage) => languageFor([...things.map(({ document }) => document), ...job.filter(({ id }) => id === row?.posts?.creator?.id)])
  const askedPage = async (parts: AskedParts, things: readonly Chosen[], job: readonly StudioDocument[], before?: SentPage) => {
    const wanted = things.flatMap(({ document, material }) => (material ? [{ document, material }] : []))
    const language = languageOf(things, job, before)
    const seen = await parts.pictures(materialSeam, things)
    if (typeof seen === 'string') return seen
    const made = await withPictures(wanted, (srcs) => parts.page(things.map((thing) => (thing.material ? { ...thing, src: srcs[wanted.findIndex(({ material }) => material === thing.material)] } : thing)), project, language, liveMe?.name, before, job, seen.of))
    return typeof made === 'string' ? made : { ...made, pictures: seen.pictures }
  }

  const page = async (): Promise<PageToSend | string> => {
    const now = (await loadTheJob()).map(({ document }) => document)
    const pages = now.filter(({ id }) => chosen.has(id))
    const wanted = picturesOf(now, latest.current.projectMaterials, openId).filter(({ key }) => chosen.has(key))
    if (asked && pages.some(asked.is)) return askedPage(asked, [...pages.map((document) => ({ document })), ...wanted], now)
    const [first] = [...pages, ...wanted.map(({ document }) => document)]
    const language = languageFor(first ? [first] : [])
    const base: PagesTogether = { project: project.title, from: liveMe?.name, language, numerals: outgoingOf(project).numerals, pages: pages.map((document) => ({ document, format: formatFor(document.formatId) })), pictures: [] }
    return withPictures(wanted, (srcs) => {
      const together = { ...base, pictures: wanted.map((one, at) => ({ ...one, src: srcs[at]! })) }
      const marks = asksOf(together)
      return { html: pagesTogetherHtml(together, marks), lang: language.code, dir: language.dir, asks: marks }
    })
  }
  const all = withAll(job, projectMaterials)
  const again: SendPageWindowProps['own'] = asked
    ? {
        update: async (row) => {
          const now = withAll((await loadTheJob()).map(({ document }) => document), latest.current.projectMaterials)
          const things = asked.held(row, now)
          const made = (row.posts?.creator ? !now.some(({ id }) => id === row.posts!.creator!.id) : things.length === 0) ? NOTHING_LEFT : await askedPage(asked, things, now, row)
          if (typeof made === 'string') return made
          const writtenAt = await (await import('../publish/pagesClient')).updatePage(row.id, row.ownerKey, made.html, made.pictures)
          return writtenAt === null ? NOT_UPDATED : { ...row, asks: made.asks, posts: { ...made.posts!, writtenAt } }
        },
        changed: (row) => asked.changed(row, all, project, languageOf(asked.held(row, all), job, row)),
      }
    : undefined

  const offered = sends?.filter(({ formatId }) => formatId === undefined || job.some((doc) => doc.formatId === formatId)) ?? []
  const choice = offered.length > 0 ? (
    <>
      <label className="w-label" htmlFor={kindId}>
        Page
      </label>
      <select id={kindId} className="ed-input ed-input--well" value={kind} onChange={(event) => setKind(event.target.value)}>
        <option value="approve">To approve</option>
        {offered.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </>
  ) : null
  const still = (said?: string) => (said ? <p className="w-value an-about">{said}</p> : null)
  const own = offered.find(({ id }) => id === kind)
  if (own) {
    const { home } = own
    return (
      <SendPageWindow
        key={own.id}
        open
        onClose={onClose}
        documentId={own.keptUnder(project.id)}
        page={() => ownPage.current!.page()}
        ready={standing.ready}
        expiry={30}
        own={{ update: (row) => ownPage.current!.update(row), changed: standing.changed, ...(home && { home: (row) => home(row, () => latest.current) }) }}
      >
        {choice}
        <Suspense fallback={null}>
          <own.Choices ref={ownPage} onStanding={setStanding} />
        </Suspense>
        {still(standing.inBrackets)}
      </SendPageWindow>
    )
  }
  const mayAsk = listed.filter(({ document }) => isWritten(document)).map(({ document }) => document.id)
  const ticked = mayAsk.filter((id) => chosen.has(id)).length
  return (
    <SendPageWindow open onClose={onClose} documentId={openId} projectId={asks ? project.id : undefined} page={page} ready={chosen.size > 0} expiry={some ? asks?.expiry : undefined} own={again}>
      {choice}
      {asks && listed.length > 0 ? (
        <fieldset className="an-group">
          <legend className="w-label">{asks.label}</legend>
          {mayAsk.length > 1 ? (
            <label className="share-check">
              <input type="checkbox" checked={ticked === mayAsk.length} ref={(box) => void (box && (box.indeterminate = ticked > 0 && ticked < mayAsk.length))} onChange={() => toggle(...mayAsk)} />
              <span className="w-value">{asks.all}</span>
              <span className="w-meta">
                {ticked} of {mayAsk.length}
              </span>
            </label>
          ) : null}
          <div className="an-choices">
            {listed.map(({ document, facts }) => (
              <label key={document.id} className="share-check">
                <input type="checkbox" checked={chosen.has(document.id)} disabled={!isWritten(document)} onChange={() => toggle(document.id)} />
                <Bidi className="w-value">{document.title.trim() || 'Untitled'}</Bidi>
                <span className="w-meta">{isWritten(document) ? facts : 'Nothing written yet'}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      <fieldset className="an-choices">
        <legend className="w-label">Pages</legend>
        {pages.map((doc) => {
          const empty = !isWritten(doc)
          return (
            <label key={doc.id} className="share-check">
              <input type="checkbox" checked={chosen.has(doc.id)} disabled={empty} onChange={() => toggle(doc.id)} />
              <Bidi className="w-value">{doc.title.trim() || 'Untitled'}</Bidi>
              {empty ? <span className="w-meta">Nothing written yet</span> : outFact(doc, days).map((said) => <span key={said} className="w-meta"><Bidi>{said}</Bidi></span>)}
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
      {still(saidInBrackets(job.filter(({ id }) => chosen.has(id)), project))}
    </SendPageWindow>
  )
}
