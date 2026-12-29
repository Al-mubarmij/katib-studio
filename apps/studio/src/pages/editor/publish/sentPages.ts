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
 * A link of several pages (ADR 0259 point 3) is kept under the document it was sent from and
 * listed at every document it holds; what each of its marks stood for stays here with it (`asks`),
 * so the page itself says nothing of the studio's own.
 *
 * Each write is read back and compared, as `verifiedLocalStore.ts` does. A value that does
 * not parse reads as no links.
 */
import type { Asked } from '@katib/core/answers'
import type { SheetMemory } from '@katib/core/postingSheet'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'

export const SENT_PAGES_KEY = 'katib.sentPages.v1'

export interface SentPageState {
  openCount: number
  commentCount: number
  /** When it was read from the server. */
  checkedAt: string
}

/** A sheet to post from (ADR 0258 point 14): what Update needs, and what has come back of it. Posts are by
 *  their document's id. */
export interface SentSheet {
  projectId: string
  platforms: string[]
  /** What it says, as it was last sent, and when the server had that. */
  memory: SheetMemory
  writtenAt: string
  /** What a post said before that, where that sending changed its words. */
  before: Record<string, string>
  /** The last press the studio had read when it was sent. */
  seen: string
  /** The last press of each post that is on its document. */
  brought: Record<string, string>
  /** The stage each post had when a press made it Published. */
  was: Record<string, string>
}

/** The posts of a campaign to approve (ADR 0258 point 15): what Update needs. Every wording a thing has had on
 *  the page stays in `asks`, so that an answer is always of the words it was given to. */
export interface SentPosts {
  projectId: string
  /** The mark of each thing's words as the page has them, in its order. */
  at: string[]
  /** A short mark of all the page says of each. */
  shown: string[]
  /** The creator it was made for, by their page, and a mark of what that said (ADR 0258 point 19). */
  creator?: { id: string; told: string }
  /** When the server had that. */
  writtenAt: string
}

/** A page of the type's own that is read and copied from, so nothing comes back of it (ADR 0258 point 18). */
export interface SentToRead {
  projectId: string
  /** The documents it was made of. */
  pages: string[]
  /** What it says, piece by piece, as it was last sent, and when the server had that. */
  said: Record<string, string>
  writtenAt: string
}

/** Facts sent to be answered (ADR 0259 point 5): what Update needs, as posts to approve have it. */
export type SentFacts = Pick<SentPosts, 'projectId' | 'at' | 'shown' | 'writtenAt'>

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
  /** What the page asks an answer to, and how each read when it was sent (`pagesTogether.ts`). */
  asks?: Asked[]
  /** The server ids of the answers already on their documents, and how many there were. */
  broughtAnswerIds?: string[]
  answerCount?: number
  sheet?: SentSheet
  posts?: SentPosts
  read?: SentToRead
  facts?: SentFacts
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

/** One of a campaign's posts to approve is listed wherever that campaign asks for its links. */
const holds = (page: SentPage, documentId: string, projectId?: string) => page.asks?.some((ask) => ask.documentId === documentId) === true || (projectId !== undefined && page.posts?.projectId === projectId)

/** The links that hold one document, sent from it or with it from another, newest first; with a project, the
 *  ones of its posts to approve too. */
export function readSentPages(store: KeyValueStore, documentId: string, projectId?: string): SentPage[] {
  const { [documentId]: own = [], ...others } = readAll(store)
  const shared = Object.values(others).flat().filter((page) => holds(page, documentId, projectId))
  return shared.length === 0 ? own : [...own, ...shared].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Every link this device has sent. */
export const allSentPages = (store: KeyValueStore): SentPage[] => Object.values(readAll(store)).flat()

function writeAll(store: KeyValueStore, all: Stored): boolean {
  for (const [documentId, pages] of Object.entries(all)) if (pages.length === 0) delete all[documentId]
  const encoded = JSON.stringify(all)
  store.set(SENT_PAGES_KEY, encoded)
  return store.get(SENT_PAGES_KEY) === encoded
}

/** One link as it is now, wherever it is kept; nothing where it was deleted meanwhile. */
export function replaceSentPage(store: KeyValueStore, page: SentPage): boolean {
  const all = readAll(store)
  for (const [documentId, pages] of Object.entries(all)) all[documentId] = pages.map((old) => (old.id === page.id ? page : old))
  return writeAll(store, all)
}

/**
 * Replace the links that hold one document, and say whether they were kept: the value is read back
 * and compared. One kept under another document stays there. A document left with none leaves no
 * entry behind.
 */
export function writeSentPages(store: KeyValueStore, documentId: string, pages: readonly SentPage[], projectId?: string): boolean {
  const all = readAll(store)
  const elsewhere = new Set<string>()
  for (const [home, held] of Object.entries(all)) {
    if (home === documentId) continue
    all[home] = held.flatMap((old) => {
      if (!holds(old, documentId, projectId)) return old
      elsewhere.add(old.id)
      return pages.find(({ id }) => id === old.id) ?? []
    })
  }
  all[documentId] = pages.filter(({ id }) => !elsewhere.has(id))
  return writeAll(store, all)
}
