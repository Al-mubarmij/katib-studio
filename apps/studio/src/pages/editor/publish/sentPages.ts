/**
 * THE PAGES THIS DEVICE HAS SENT (ADR 0235 L-2): for each document, the links made from its
 * Hand off ▸ Send a page…, newest first, each with the key that lets this device ask the
 * server about it and delete it. Dropbox's Sent tab keeps the same list beside each transfer
 * (`reference/patterns/sending-a-page-for-comments.md`).
 *
 * The list lives on this device, in the storage door's `viewState` (`studioStorage.ts`).
 * It is not in a `.ktb` and not in a project on the account. The owner key is sent only in
 * an `Authorization` header (`pagesClient.ts`). A link made on one device is listed there.
 *
 * Each write is read back and compared, as `verifiedLocalStore.ts` does. A value that does
 * not parse reads as no links.
 */
import type { KeyValueStore } from '@/shared/persistence/studioStorage'

export const SENT_PAGES_KEY = 'katib.sentPages.v1'

export interface SentPageState {
  openCount: number
  commentCount: number
  /** When it was read from the server. */
  checkedAt: string
}

export interface SentPage {
  id: string
  url: string
  ownerKey: string
  forWhom: string
  createdAt: string
  expiresAt: string
  /** What the server last said, kept so the list reads it before the server answers. */
  state?: SentPageState
  /** The server ids of the comments already brought onto the document (L-3). */
  broughtCommentIds: string[]
}

type Stored = Record<string, SentPage[]>

const isString = (value: unknown): value is string => typeof value === 'string' && value !== ''

function isSentPage(value: unknown): value is SentPage {
  if (typeof value !== 'object' || value === null) return false
  const page = value as Partial<SentPage>
  return (
    isString(page.id) && isString(page.url) && isString(page.ownerKey) && typeof page.forWhom === 'string' &&
    isString(page.createdAt) && isString(page.expiresAt) && Array.isArray(page.broughtCommentIds)
  )
}

function readAll(store: KeyValueStore): Stored {
  try {
    const raw = store.get(SENT_PAGES_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
    const out: Stored = {}
    for (const [documentId, pages] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(pages)) out[documentId] = pages.filter(isSentPage)
    }
    return out
  } catch {
    return {}
  }
}

/** The links made from one document, newest first. */
export function readSentPages(store: KeyValueStore, documentId: string): SentPage[] {
  return readAll(store)[documentId] ?? []
}

/**
 * Replace one document's links, and say whether they were kept: the value is read back and
 * compared. A document left with none leaves no entry behind.
 */
export function writeSentPages(store: KeyValueStore, documentId: string, pages: readonly SentPage[]): boolean {
  const all = readAll(store)
  if (pages.length === 0) delete all[documentId]
  else all[documentId] = [...pages]
  const encoded = JSON.stringify(all)
  store.set(SENT_PAGES_KEY, encoded)
  return store.get(SENT_PAGES_KEY) === encoded
}
