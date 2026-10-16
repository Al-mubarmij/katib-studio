/**
 * The studio's calls to the server for a sent page (ADR 0235 L-1's routes,
 * `apps/share/src/pagesRoutes.ts`): make one, read its state and its comments, delete it.
 * Every answer is checked with the contract's own strict parsers (`@katib/core/handoffPage`);
 * anything else reads as no answer. The owner key goes in the `Authorization` header and
 * nowhere else. Fetched with the Send a page window, never at start (ADR 0188).
 */
import {
  parseCreatePageResponse,
  parsePageComment,
  parsePageState,
  type CreatePageRequest,
  type CreatePageResponse,
  type PageComment,
  type PageState,
} from '@katib/core/handoffPage'

/** The studio's server, the one every other client of it names (`sharingClient.ts`). */
const SERVER_URL = (import.meta.env.VITE_SHARE_SERVER_URL as string | undefined) ?? 'https://share.katibstudio.com'

const owner = (ownerKey: string): HeadersInit => ({ Authorization: `Bearer ${ownerKey}` })

async function json(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return undefined
  }
}

/** Make a page; `null` when the server did not make it. */
export async function createPage(request: CreatePageRequest): Promise<CreatePageResponse | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    if (response.status !== 201) return null
    return parseCreatePageResponse(await json(response))
  } catch {
    return null
  }
}

/** A page's state; `'gone'` when the server no longer has it; `null` when it did not answer. */
export async function readPageState(id: string, ownerKey: string): Promise<PageState | 'gone' | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/pages/${encodeURIComponent(id)}`, { headers: owner(ownerKey) })
    if (response.status === 404) return 'gone'
    if (!response.ok) return null
    return parsePageState(await json(response))
  } catch {
    return null
  }
}

/** Every comment left on a page, oldest first, and none once the server no longer has it;
 *  `null` when the server did not answer. */
export async function readPageComments(id: string, ownerKey: string): Promise<PageComment[] | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/pages/${encodeURIComponent(id)}/comments`, { headers: owner(ownerKey) })
    if (response.status === 404) return []
    if (!response.ok) return null
    const body = (await json(response)) as { comments?: unknown } | undefined
    if (!body || !Array.isArray(body.comments)) return null
    return body.comments.map(parsePageComment).filter((comment): comment is PageComment => comment !== null)
  } catch {
    return null
  }
}

/** Delete a page and what the server holds of it. True once it is gone, as it is already when
 *  the server no longer knows it. */
export async function deletePage(id: string, ownerKey: string): Promise<boolean> {
  try {
    const response = await fetch(`${SERVER_URL}/api/pages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: owner(ownerKey),
    })
    return response.ok || response.status === 404
  } catch {
    return false
  }
}
