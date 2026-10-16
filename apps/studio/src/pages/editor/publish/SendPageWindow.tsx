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
 * The form and the list are the Share window's (`sharing.css`, the 'share' variant), so on a
 * phone the window is the same sheet with the same grouped list; the form's act is the bar's.
 * Every call to the server is a dynamic import of `pagesClient.ts` (ADR 0188).
 *
 * A call that fails says so in a notice that stays, in the Share window's words for its own
 * failed calls (`notices-that-pass.md`).
 *
 * Precedent: Dropbox Transfer's create and its Sent tab, with Frame.io's Shares, copied from
 * `docs/studio/reference/patterns/sending-a-page-for-comments.md` (ADR 0237).
 */
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HANDOFF_PAGE_LIMITS } from '@katib/core/handoffPage'
import { autoDir } from '@katib/ui'
import { errorNotice, infoNotice, type Notice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { StudioWindow } from '@/shared/StudioWindow'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { readSentPages, writeSentPages, type SentPage } from './sentPages'

const client = () => import('./pagesClient')

/**
 * Copy a link and say how it went, in the Share window's words ("Link copied.",
 * `reference/patterns/notices-that-pass.md`). The Share window keeps the same few lines inline:
 * one module for both would be a chunk of its own, and its path would join the start-up
 * chunk's map of what the Share window needs. `navigator.clipboard` can be absent in an
 * insecure context, so its absence is a failure like any other.
 */
function copyLink(url: string, showNotice: (notice: Notice) => void): void {
  try {
    void navigator.clipboard
      .writeText(url)
      .then(() => showNotice(infoNotice('Link copied.')))
      .catch(() => showNotice(errorNotice('The link could not be copied.')))
  } catch {
    showNotice(errorNotice('The link could not be copied.'))
  }
}

/** The page as Download would write it now, with its language. */
export interface PageToSend {
  html: string
  lang: string
  dir: 'ltr' | 'rtl'
}

export interface SendPageWindowProps {
  open: boolean
  onClose: () => void
  /** The document the page is made from; its links are listed. */
  documentId: string
  page: () => PageToSend
  /** Injected only so a test can say what day it is. */
  now?: () => number
}

const shownDate = (iso: string) => new Date(iso).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' })

/** Whether a link no longer opens: past its date. */
export function hasExpired(page: SentPage, now: number): boolean {
  return Date.parse(page.expiresAt) <= now
}

/** A row's one line of facts: the expiry, the views, the comments. */
export function sentFacts(page: SentPage, now: number): string {
  const views = page.state?.openCount ?? 0
  const comments = page.state?.commentCount ?? 0
  const when = hasExpired(page, now) ? 'Expired' : `Expires ${shownDate(page.expiresAt)}`
  const seen = views === 1 ? '1 view' : `${views} views`
  const said = comments === 1 ? '1 comment' : `${comments} comments`
  return `${when} · ${seen} · ${said}`
}

export function SendPageWindow({ open, onClose, documentId, page, now = Date.now }: SendPageWindowProps) {
  const { showNotice } = useStudio()
  const { viewState } = useStudioStorage()
  const [sent, setSent] = useState<SentPage[]>(() => readSentPages(viewState, documentId))
  const [forWhom, setForWhom] = useState('')
  const [days, setDays] = useState<number>(HANDOFF_PAGE_LIMITS.defaultExpiryDays)
  const [busy, setBusy] = useState(false)
  const [made, setMade] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null)
  const forId = useId()
  const daysId = useId()
  const sentHeadingId = useId()

  const keep = useCallback(
    (next: SentPage[]) => {
      setSent(next)
      writeSentPages(viewState, documentId, next)
    },
    [viewState, documentId],
  )

  // Each time the window opens: the list as this device has it, then what the server says.
  useEffect(() => {
    if (!open) return
    setMade(null)
    const stored = readSentPages(viewState, documentId)
    setSent(stored)
    if (stored.length === 0) return
    let cancelled = false
    void (async () => {
      const { readPageState } = await client()
      const answers = await Promise.all(stored.map((row) => readPageState(row.id, row.ownerKey)))
      if (cancelled) return
      const checkedAt = new Date(now()).toISOString()
      const fresh = readSentPages(viewState, documentId)
      const next = fresh.flatMap((row) => {
        const at = stored.findIndex((old) => old.id === row.id)
        const answer = at < 0 ? null : answers[at]
        if (answer === 'gone') return []
        if (!answer) return [row]
        return [{ ...row, state: { openCount: answer.openCount, commentCount: answer.commentCount, checkedAt } }]
      })
      keep(next)
    })()
    return () => {
      cancelled = true
    }
  }, [open, viewState, documentId, keep, now])

  const create = async (event: FormEvent) => {
    event.preventDefault()
    const name = forWhom.trim()
    if (busy || name === '') return
    setBusy(true)
    const { html, lang, dir } = page()
    const { createPage } = await client()
    const answer = await createPage({ html, forWhom: name, expiresInDays: days, lang, dir })
    setBusy(false)
    if (!answer) {
      showNotice(errorNotice('The link could not be created. Try again.'))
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
    }
    keep([row, ...readSentPages(viewState, documentId).filter((old) => old.id !== row.id)])
    setMade(answer.url)
    setForWhom('')
  }

  const remove = async (row: SentPage) => {
    const { deletePage } = await client()
    if (!(await deletePage(row.id, row.ownerKey))) {
      showNotice(errorNotice('The link could not be deleted. Try again.'))
      return
    }
    keep(readSentPages(viewState, documentId).filter((old) => old.id !== row.id))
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
        act: { label: busy ? 'Creating link…' : 'Create link', onAct: () => form.current?.requestSubmit(), disabled: busy },
        holdOnSwipe: forWhom.trim() !== '',
        focusOnOpen: false,
      }}
    >
      <div className="share-form">
        <form ref={form} className="share-add" onSubmit={(event) => void create(event)}>
          <label className="w-label" htmlFor={forId}>
            For
          </label>
          <input
            id={forId}
            className="ed-input ed-input--well"
            {...autoDir(forWhom)}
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
          <div className="share-footer share-footer--end">
            <button type="submit" className="ed-control ed-control--primary" aria-disabled={busy ? true : undefined}>
              {busy ? 'Creating link…' : 'Create link'}
            </button>
          </div>
        </form>

        {made && (
          <section className="share-section">
            <div className="share-row send-page-link">
              <p className="w-value acct-value share-grow" dir="ltr">
                {made}
              </p>
              <button type="button" className="ed-control" onClick={() => copyLink(made, showNotice)}>
                Copy link
              </button>
            </div>
          </section>
        )}

        {sent.length > 0 && (
          <section className="share-section" aria-labelledby={sentHeadingId}>
            <h3 id={sentHeadingId} className="w-sub">
              Sent
            </h3>
            <ul className="share-list send-page-list">
              {sent.map((row) => (
                <SentRow key={row.id} row={row} now={today} onCopy={() => copyLink(row.url, showNotice)} onDelete={() => void remove(row)} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </StudioWindow>
  )
}

function SentRow({ row, now, onCopy, onDelete }: { row: SentPage; now: number; onCopy: () => void; onDelete: () => void }) {
  const nameId = useId()
  const deleting = useInlineConfirm(onDelete)
  const expired = hasExpired(row, now)
  return (
    <li className="share-person">
      <span className="share-who">
        <span id={nameId} className="w-value" {...autoDir(row.forWhom)}>
          {row.forWhom}
        </span>
        <span className="w-meta send-page-facts">{sentFacts(row, now)}</span>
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
    </li>
  )
}
