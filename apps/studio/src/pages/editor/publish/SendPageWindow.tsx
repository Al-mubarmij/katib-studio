/**
 * SEND A PAGE (ADR 0235 L-2) — a `StudioWindow`, opened by "Send a page…" on the Hand off page
 * where the project type's recipe names a page that can be sent (`@katib/packs/pagesToSend`).
 * The writer names who it is for, picks when the link expires and creates it; the studio sends
 * that one page to its server, which answers with a link. Copy link puts it on the clipboard.
 * Under the form, "Sent" lists the links made from this document on this device, newest first:
 * who each is for, when it expires or that it has expired, its views and its comments, with
 * Copy link and Delete, which is confirmed in place.
 *
 * The page is the one Download writes for that item, built from the document as it is on
 * screen, as the folder is. Each row's state is read from the server when the window opens; a
 * link the server no longer has leaves the list.
 *
 * The comments readers left come back then too (L-3), as Acrobat's shared review brings
 * reviewers' comments into the sender's copy and says there are new ones: each lands on the
 * document as one of its own comments, in the margin and the Comments tab, through the
 * document's own door (`applyDocumentOperation`, one undo step), and a notice counts them.
 * The row keeps which have come back, so none comes twice; Delete brings any still waiting
 * before the server lets the page and its comments go.
 *
 * The form and the list are the Share window's (`sharing.css`, the 'share' variant), so on a
 * phone the window is the same sheet with the same grouped list; the form's act is the bar's.
 * Every call to the server is a dynamic import of `pagesClient.ts` (ADR 0188).
 *
 * A call that fails says so under the control it was made with, as the Share window's failed
 * calls do, in its words (`notices-that-pass.md` step 6; ADR 0237 C-4): Create link's under the
 * form, a row's Copy link and Delete under that row.
 *
 * Precedent: Dropbox Transfer's create and its Sent tab, with Frame.io's Shares, copied from
 * `docs/studio/reference/patterns/sending-a-page-for-comments.md` (ADR 0237).
 */
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { autoDir, fieldDir } from '@katib/ui'
import './sendPage.css'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { FailedLine } from '@/shared/NoticeToast'
import { useWrites } from '@/shared/projectLimit'
import { StudioWindow } from '@/shared/StudioWindow'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import type { BroughtHome } from '../answers/bringHome'
import type { PagePicture } from './pagesClient'
import { readSentPages, writeSentPages, type SentPage } from './sentPages'
import { DAY_AND_TIME, DAY_AND_YEAR, when as asWhen } from '@/shared/when'

const client = () => import('./pagesClient')

/** The notice that comments came back. */
const newComments = (count: number) => (count === 1 ? '1 new comment.' : `${count} new comments.`)

/** What the notice says of what came: of pages that are answered, and of comments on any other. */
const saidOf = async (homes: readonly BroughtHome[], comments: number): Promise<string | null> => {
  if (homes.length === 0) return comments > 0 ? newComments(comments) : null
  const { saidHome, together } = await import('../answers/bringHome')
  const all = together(homes)
  return saidHome({ ...all, comments: all.comments + comments })
}

/** Whether the server holds comments on this page that have not come back yet. */
const waiting = (row: SentPage) => (row.state?.commentCount ?? 0) > row.broughtCommentIds.length

/** Copy link's sentence when the browser refuses the clipboard, said under the row. */
const NOT_COPIED = 'The link could not be copied.'
/** Create link's sentence when the server makes no link, said under the form. */
const NOT_CREATED = 'The link could not be created. Try again.'
/** Delete's sentence when the server keeps the link, said under its row. */
const NOT_DELETED = 'The link could not be deleted. Try again.'
/** Update's sentence when the server keeps the page as it was, said under its row. */
export const NOT_UPDATED = 'The page could not be updated. Try again.'

/** Where a failed call is said: under the form, under the link just made, or under a row. */
type FailedAt = 'create' | 'made' | `row:${string}`

/** The page as Download would write it now, with its language. */
export interface PageToSend {
  html: string
  lang: string
  dir: 'ltr' | 'rtl'
  /** The pictures it names, kept beside it. */
  pictures?: readonly PagePicture[]
  /** What the page asks an answer to, where it does (`answers/SendPages.tsx`). */
  asks?: SentPage['asks']
  /** What the studio keeps of a sheet to post from; when it was written is the server's to say. */
  sheet?: Omit<NonNullable<SentPage['sheet']>, 'writtenAt'>
  /** The same of the posts to approve. */
  posts?: Omit<NonNullable<SentPage['posts']>, 'writtenAt'>
  /** And of a page only read. */
  read?: Omit<NonNullable<SentPage['read']>, 'writtenAt'>
  /** And of facts to answer. */
  facts?: Omit<NonNullable<SentPage['facts']>, 'writtenAt'>
}

export interface SendPageWindowProps {
  open: boolean
  onClose: () => void
  /** The document the page is made from; its links are listed. */
  documentId: string
  /** The project, where its links are listed whichever of its documents is open. */
  projectId?: string
  /** Null while there is none to send, and a sentence where it cannot be. */
  page: () => PageToSend | string | Promise<PageToSend | string>
  /** What goes on it, chosen over the form, and whether any is. */
  children?: ReactNode
  ready?: boolean
  /** The expiry a new link starts with. */
  expiry?: number
  /** For a page that is sent again at its own address (`TypeParts.sends`): what Update does, what each
   *  row has to say of itself, and how what came back of one is brought home. */
  own?: {
    update: (row: SentPage) => Promise<SentPage | string>
    changed: (row: SentPage) => string | undefined
    /** None where what comes back is answers and comments, which every page's are brought home by. */
    home?: (row: SentPage) => Promise<{ row: SentPage; said: string | null } | null>
  }
  /** Injected only so a test can say what day it is. */
  now?: () => number
}

const shownDate = (iso: string) => asWhen(iso, DAY_AND_YEAR)

/** Whether a link no longer opens: past its date. */
export function hasExpired(page: SentPage, now: number): boolean {
  return Date.parse(page.expiresAt) <= now
}

/** A row's one line of facts: the expiry, the views, the comments. */
export function sentFacts(page: SentPage, now: number, changed?: string): string {
  const views = page.state?.openCount ?? 0
  const comments = page.state?.commentCount ?? 0
  const when = hasExpired(page, now) ? 'Expired' : `Expires ${shownDate(page.expiresAt)}`
  const seen = views === 1 ? '1 view' : `${views} views`
  const said = comments === 1 ? '1 comment' : `${comments} comments`
  const again = page.sheet ?? page.posts ?? page.read ?? page.facts
  const updated = [...(!again || again.writtenAt === page.createdAt ? [] : [`Updated ${asWhen(again.writtenAt, DAY_AND_TIME)}`]), ...(changed ? [changed] : [])]
  const answers = page.answerCount ? [page.answerCount === 1 ? '1 answer' : `${page.answerCount} answers`] : []
  return [when, seen, ...(page.sheet || page.read ? [] : [said, ...answers]), ...updated].join(' · ')
}

export function SendPageWindow({ open, onClose, documentId, projectId, page, children, ready = true, expiry = HANDOFF_PAGE_LIMITS.defaultExpiryDays, own, now = Date.now }: SendPageWindowProps) {
  const studio = useStudio()
  const { showNotice, activeDocument, applyDocumentOperation } = studio
  const studioRef = useRef(studio)
  const { limit } = useWrites()
  const { viewState } = useStudioStorage()
  const documentRef = useRef(activeDocument)
  const ownRef = useRef(own)
  useEffect(() => {
    ownRef.current = own
    documentRef.current = activeDocument
    studioRef.current = studio
  }, [activeDocument, studio, own])
  const [sent, setSent] = useState<SentPage[]>(() => readSentPages(viewState, documentId, projectId))
  const [forWhom, setForWhom] = useState('')
  const [chosenDays, setDays] = useState<number | null>(null)
  const days = chosenDays ?? expiry
  const [busy, setBusy] = useState(false)
  const [made, setMade] = useState<string | null>(null)
  /** The new link stands under the form, which many pages to choose from make longer than the window. */
  const madeRow = useRef<HTMLElement>(null)
  useEffect(() => {
    if (made) madeRow.current?.scrollIntoView?.({ block: 'nearest' })
  }, [made])
  /** The last call that failed: its sentence, said under the control it was made with. */
  const [failed, setFailed] = useState<{ at: FailedAt; why: string } | null>(null)
  const failedAt = (at: FailedAt) => <FailedLine why={failed?.at === at && failed.why} className="is-error share-failed" />
  /**
   * Copy a link and say how it went, in the Share window's words: "Link copied." in the notice
   * (`reference/patterns/notices-that-pass.md`), a failure under the button at `at`. The Share
   * window keeps the same few lines inline: one module for both would be a chunk of its own, and
   * its path would join the start-up chunk's map of what the Share window needs.
   * `navigator.clipboard` can be absent in an insecure context, so its absence is a failure like
   * any other.
   */
  const copy = (url: string, at: FailedAt) => {
    const notCopied = () => setFailed({ at, why: NOT_COPIED })
    setFailed(null)
    try {
      void navigator.clipboard
        .writeText(url)
        .then(() => showNotice(infoNotice('Link copied.')))
        .catch(notCopied)
    } catch {
      notCopied()
    }
  }
  const form = useRef<HTMLFormElement>(null)
  const forId = useId()
  const daysId = useId()
  const sentHeadingId = useId()

  const keep = useCallback(
    (next: SentPage[]) => {
      setSent(next)
      writeSentPages(viewState, documentId, next, projectId)
    },
    [viewState, documentId, projectId],
  )

  /**
   * Bring one row's comments onto the document, when it is the one open. The row with what has
   * now come back and how many are new; `null` when the server did not answer.
   */
  const bring = useCallback(
    async (row: SentPage): Promise<{ row: SentPage; added: number; home?: BroughtHome; said?: string | null } | null> => {
      if (row.sheet) {
        const home = limit === null ? await ownRef.current?.home?.(row) : { row, said: null }
        return home ? { ...home, added: 0 } : null
      }
      const doc = documentRef.current
      if (row.asks && limit === null) {
        const { bringHome } = await import('../answers/bringHome')
        const home = await bringHome(row, studioRef.current)
        return home && { row: home.row, added: home.comments, home }
      }
      // Someone who may not change the document has nowhere to put them: they stay with the page.
      if (!doc || doc.id !== documentId || limit !== null) return { row, added: 0 }
      const { commentsToBring } = await import('./bringComments')
      const found = await commentsToBring(row, doc)
      if (!found) return null
      if (found.added > 0) applyDocumentOperation(found.onto)
      return { row: { ...row, broughtCommentIds: [...new Set([...row.broughtCommentIds, ...found.landed])] }, added: found.added }
    },
    [documentId, applyDocumentOperation, limit],
  )

  // Each time the window opens: the list as this device has it, then what the server says,
  // then the comments that have not come back yet.
  useEffect(() => {
    if (!open) return
    setMade(null)
    setFailed(null)
    const stored = readSentPages(viewState, documentId, projectId)
    setSent(stored)
    if (stored.length === 0) return
    let cancelled = false
    void (async () => {
      const { readPageState } = await client()
      const answers = await Promise.all(stored.map((row) => readPageState(row.id, row.ownerKey)))
      if (cancelled) return
      const checkedAt = new Date(now()).toISOString()
      const read = new Map<string, SentPage | null>()
      stored.forEach((row, at) => {
        const answer = answers[at]
        if (answer === 'gone') read.set(row.id, null)
        else if (answer) read.set(row.id, { ...row, state: { openCount: answer.openCount, commentCount: answer.commentCount, checkedAt } })
      })
      let added = 0
      const homes: BroughtHome[] = []
      const said: string[] = []
      for (const row of read.values()) {
        if (!row || !(row.asks || row.sheet || waiting(row))) continue
        const brought = await bring(row)
        if (cancelled) return
        if (!brought) continue
        read.set(row.id, brought.row)
        added += brought.home ? 0 : brought.added
        if (brought.home) homes.push(brought.home)
        if (brought.said) said.push(brought.said)
      }
      const fresh = readSentPages(viewState, documentId, projectId)
      keep(fresh.flatMap((row) => {
        const update = read.get(row.id)
        if (update === null) return []
        return [update === undefined ? row : { ...update, broughtCommentIds: [...new Set([...row.broughtCommentIds, ...update.broughtCommentIds])] }]
      }))
      const told = await saidOf(homes, added)
      if (told) showNotice(infoNotice(told))
      if (said.length > 0) showNotice(infoNotice(said.join(' ')))
    })()
    return () => {
      cancelled = true
    }
  }, [open, viewState, documentId, projectId, keep, now, bring, showNotice])

  const create = async (event: FormEvent) => {
    event.preventDefault()
    const name = forWhom.trim()
    if (busy || !ready || name === '') return
    setBusy(true)
    setFailed(null)
    const given = await page()
    if (typeof given === 'string') {
      setBusy(false)
      setFailed({ at: 'create', why: given })
      return
    }
    const { html, lang, dir, pictures, asks, sheet, posts, read, facts } = given
    const { createPage } = await client()
    const answer = await createPage({ html, forWhom: name, expiresInDays: days, lang, dir }, pictures)
    setBusy(false)
    if (!answer) {
      setFailed({ at: 'create', why: NOT_CREATED })
      return
    }
    const row: SentPage = {
      id: answer.id,
      url: answer.url,
      ownerKey: answer.ownerKey,
      forWhom: name,
      createdAt: answer.createdAt,
      expiresAt: answer.expiresAt,
      state: { openCount: 0, commentCount: 0, checkedAt: answer.createdAt },
      broughtCommentIds: [],
      ...(asks ? { asks } : {}),
      ...(sheet ? { sheet: { ...sheet, writtenAt: answer.createdAt } } : {}),
      ...(posts ? { posts: { ...posts, writtenAt: answer.createdAt } } : {}),
      ...(read ? { read: { ...read, writtenAt: answer.createdAt } } : {}),
      ...(facts ? { facts: { ...facts, writtenAt: answer.createdAt } } : {}),
    }
    keep([row, ...readSentPages(viewState, documentId, projectId).filter((old) => old.id !== row.id)])
    setMade(answer.url)
    setForWhom('')
  }

  const [updating, setUpdating] = useState<string | null>(null)
  const update = async (row: SentPage) => {
    if (!own || updating !== null) return
    setFailed(null)
    setUpdating(row.id)
    // What came back of it first: the page is made of the work as it then is.
    const brought = await bring(row)
    if (brought) {
      keep(readSentPages(viewState, documentId, projectId).map((old) => (old.id === row.id ? brought.row : old)))
      const said = brought.said ?? (await saidOf(brought.home ? [brought.home] : [], 0))
      if (said) showNotice(infoNotice(said))
    }
    const updated = brought ? await own.update(brought.row) : NOT_UPDATED
    setUpdating(null)
    if (typeof updated === 'string') return setFailed({ at: `row:${row.id}`, why: updated })
    keep(readSentPages(viewState, documentId, projectId).map((old) => (old.id === row.id ? updated : old)))
  }

  const remove = async (row: SentPage) => {
    setFailed(null)
    // What readers left comes back before the server lets it go (L-3).
    const brought = await bring(row)
    const said = brought && (brought.said ?? (await saidOf(brought.home ? [brought.home] : [], brought.home ? 0 : brought.added)))
    if (said) showNotice(infoNotice(said))
    const { deletePage } = await client()
    if (!brought || !(await deletePage(row.id, row.ownerKey))) {
      if (brought) keep(readSentPages(viewState, documentId, projectId).map((old) => (old.id === row.id ? { ...old, broughtCommentIds: brought.row.broughtCommentIds } : old)))
      setFailed({ at: `row:${row.id}`, why: NOT_DELETED })
      return
    }
    keep(readSentPages(viewState, documentId, projectId).filter((old) => old.id !== row.id))
    if (made === row.url) setMade(null)
  }

  const today = now()

  return (
    <StudioWindow
      open={open}
      title="Send a page"
      onClose={onClose}
      variant="share"
      phone={{
        act: { label: busy ? 'Creating link…' : 'Create link', onAct: () => form.current?.requestSubmit(), disabled: busy || !ready },
        holdOnSwipe: forWhom.trim() !== '',
        focusOnOpen: false,
      }}
    >
      <div className="share-form">
        <form ref={form} className="share-add" onSubmit={(event) => void create(event)}>
          {children}
          <label className="w-label" htmlFor={forId}>
            For
          </label>
          <input
            id={forId}
            className="ed-input ed-input--well"
            {...fieldDir(forWhom)}
            required
            maxLength={HANDOFF_PAGE_LIMITS.labelChars}
            autoComplete="off"
            value={forWhom}
            onChange={(event) => setForWhom(event.target.value)}
          />
          <label className="w-label" htmlFor={daysId}>
            Expiration
          </label>
          <select id={daysId} className="ed-input ed-input--well" value={days} onChange={(event) => setDays(Number(event.target.value))}>
            {HANDOFF_PAGE_LIMITS.expiryDays.map((count) => (
              <option key={count} value={count}>
                {count} days
              </option>
            ))}
          </select>
          {failedAt('create')}
          <div className="share-footer share-footer--end">
            <button type="submit" className="ed-control ed-control--primary" aria-disabled={busy || !ready ? true : undefined}>
              {busy ? 'Creating link…' : 'Create link'}
            </button>
          </div>
        </form>

        {made && (
          <section ref={madeRow} className="share-section">
            <div className="share-row send-page-link">
              <p className="w-value acct-value share-grow" dir="ltr">
                {made}
              </p>
              <button
                type="button"
                className="ed-control"
                onClick={() => copy(made, 'made')}
              >
                Copy link
              </button>
            </div>
            {failedAt('made')}
          </section>
        )}

        {sent.length > 0 && (
          <section className="share-section" aria-labelledby={sentHeadingId}>
            <h3 id={sentHeadingId} className="w-sub">
              Sent
            </h3>
            <ul className="share-list send-page-list">
              {sent.map((row) => (
                <SentRow
                  key={row.id}
                  row={row}
                  now={today}
                  onCopy={() => copy(row.url, `row:${row.id}`)}
                  onDelete={() => void remove(row)}
                  {...(own && (row.sheet || row.posts || row.read || row.facts) ? { changed: own.changed(row), updating: updating === row.id, onUpdate: () => void update(row) } : {})}
                  failed={failedAt(`row:${row.id}`)}
                />
              ))}
            </ul>
          </section>
        )}
      </div>
    </StudioWindow>
  )
}

function SentRow({
  row,
  now,
  onCopy,
  onDelete,
  onUpdate,
  updating = false,
  changed,
  failed,
}: {
  row: SentPage
  now: number
  onCopy: () => void
  onDelete: () => void
  onUpdate?: () => void
  updating?: boolean
  /** What the work says otherwise than the page. */
  changed?: string
  /** A failed Copy link or Delete on this row, said under it. */
  failed: ReactNode
}) {
  const nameId = useId()
  const deleting = useInlineConfirm(onDelete)
  const expired = hasExpired(row, now)
  return (
    <li className={onUpdate ? 'share-person an-again' : 'share-person'}>
      <span className="share-who">
        <span id={nameId} className="w-value" {...autoDir(row.forWhom)}>
          {row.forWhom}
        </span>
        <span className="w-meta send-page-facts">{sentFacts(row, now, changed)}</span>
      </span>
      {deleting.isConfirming ? (
        <span className="share-row" ref={deleting.ref}>
          <button type="button" className="ed-control" aria-describedby={nameId} onClick={deleting.confirm}>
            Delete link
          </button>
          <button type="button" className="ed-control" onClick={deleting.cancel}>
            Cancel
          </button>
        </span>
      ) : (
        <span className="share-row">
          {onUpdate && !expired && (
            <button type="button" className="ed-control" aria-describedby={nameId} aria-disabled={updating ? true : undefined} onClick={onUpdate}>
              {updating ? 'Updating…' : 'Update'}
            </button>
          )}
          {!expired && (
            <button type="button" className="ed-control" aria-describedby={nameId} onClick={onCopy}>
              Copy link
            </button>
          )}
          <button type="button" className="ed-control" aria-describedby={nameId} onClick={deleting.request}>
            Delete
          </button>
        </span>
      )}
      {failed}
    </li>
  )
}
