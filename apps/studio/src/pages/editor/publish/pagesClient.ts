/**
 * The studio's calls to the server for a sent page (ADR 0235 L-1's routes,
 * `apps/share/src/pagesRoutes.ts`): make one, read its state and its comments, delete it.
 * Every answer is checked with the contract's own strict parsers (`@katib/core/handoffPage`);
 * anything else reads as no answer. The owner key goes in the `Authorization` header and
 * nowhere else. Fetched with the Send a page window, never at start (ADR 0188).
 */
import {
  parseCreatePageResponse,
  parsePageAnswer,
  parsePageComment,
  parsePagePictures,
  parsePageState,
  parseUpdatePageResponse,
  type CreatePageRequest,
  type CreatePageResponse,
  type PageAnswer,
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

/** A picture beside a page, by the name its bytes give it (`core/handoffPage.ts`). */
export interface PagePicture {
  name: string
  blob: Blob
}

/** Sends the pictures the page does not have yet, a few at a time. False when one did not arrive. */
async function putPictures(id: string, ownerKey: string, pictures: readonly PagePicture[]): Promise<boolean> {
  const address = `${SERVER_URL}/api/pages/${encodeURIComponent(id)}/pictures`
  try {
    const held = await fetch(address, { headers: owner(ownerKey) })
    const has = held.ok ? parsePagePictures(await json(held)) : null
    if (!has) return false
    const left = pictures.filter(({ name }) => !has.includes(name))
    const put = async (): Promise<boolean> => {
      const next = left.shift()
      if (!next) return true
      const response = await fetch(`${address}/${next.name}`, { method: 'PUT', headers: { ...owner(ownerKey), 'Content-Type': 'image/jpeg' }, body: await next.blob.arrayBuffer() })
      return response.ok && put()
    }
    return (await Promise.all([put(), put(), put()])).every(Boolean)
  } catch {
    return false
  }
}

/** Make a page with its pictures; `null` when the server did not make it. One whose pictures did not all
 *  arrive is not left there. */
export async function createPage(request: CreatePageRequest, pictures: readonly PagePicture[] = []): Promise<CreatePageResponse | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/pages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    if (response.status !== 201) return null
    const made = parseCreatePageResponse(await json(response))
    if (!made || pictures.length === 0 || (await putPictures(made.id, made.ownerKey, pictures))) return made
    await deletePage(made.id, made.ownerKey)
    return null
  } catch {
    return null
  }
}

/** The page as it reads now, at the address it has, its new pictures first; when the server kept it, or `null` when it did not. */
export async function updatePage(id: string, ownerKey: string, html: string, pictures: readonly PagePicture[] = []): Promise<string | null> {
  if (pictures.length > 0 && !(await putPictures(id, ownerKey, pictures))) return null
  try {
    const response = await fetch(`${SERVER_URL}/api/pages/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { ...owner(ownerKey), 'Content-Type': 'application/json' },
      body: JSON.stringify({ html }),
    })
    return response.ok ? (parseUpdatePageResponse(await json(response))?.writtenAt ?? null) : null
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

/** Every comment, or every answer, left on a page, oldest first, and none once the server no longer
 *  has it; `null` when the server did not answer. */
async function readLeft<T>(id: string, ownerKey: string, what: 'comments' | 'answers', parse: (value: unknown) => T | null): Promise<T[] | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/pages/${encodeURIComponent(id)}/${what}`, { headers: owner(ownerKey) })
    if (response.status === 404) return []
    if (!response.ok) return null
    const list = ((await json(response)) as Record<string, unknown> | undefined)?.[what]
    return Array.isArray(list) ? list.flatMap((one) => parse(one) ?? []) : null
  } catch {
    return null
  }
}
export const readPageComments = (id: string, ownerKey: string): Promise<PageComment[] | null> => readLeft(id, ownerKey, 'comments', parsePageComment)
export const readPageAnswers = (id: string, ownerKey: string): Promise<PageAnswer[] | null> => readLeft(id, ownerKey, 'answers', parsePageAnswer)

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
