/**
 * The server's sent pages (ADR 0235 L-1), stood in for with its own code: `handlePagesRequest`
 * over a real `PagesCore` with the server's own in-memory fakes (`apps/share/src/testSupport/
 * pagesFakes.ts`), on the real clock. A browser reaches it through `context.route`, as
 * `shareStandIn.ts` stands in for the rest of the server; every other request to the server is
 * refused, so nothing reaches `share.katibstudio.com`. The reader's side is the server's own
 * (its tests and `smoke-pages.mjs`); here a reader's comment is left through the same core.
 *
 * Not a `.spec` file: no assertions here.
 */
import type { BrowserContext, Route } from '@playwright/test'
import type { NewCommentRequest } from '@katib/core/handoffPage'
import { PagesCore } from '../../share/src/pagesCore'
import { handlePagesRequest } from '../../share/src/pagesRoutes'
import { FakeClock, InMemoryObjectStore, InMemoryPageStore, SequentialRandom } from '../../share/src/testSupport/pagesFakes'

export const SERVER = 'https://share.katibstudio.com'

export class PagesStandIn {
  readonly store = new InMemoryPageStore()
  readonly objects = new InMemoryObjectStore()
  readonly clock = new FakeClock(Date.now())
  readonly core = new PagesCore(this.store, this.objects, this.clock, new SequentialRandom())
  /** Every request, as `METHOD path`, with its `Authorization` header and body, in order. */
  readonly asked: { method: string; path: string; authorization: string | null; body: string }[] = []

  constructor(private readonly studio: string) {}

  async attach(context: BrowserContext): Promise<void> {
    await context.route(`${SERVER}/**`, (route) => route.abort('blockedbyclient'))
    await context.route(`${SERVER}/api/pages**`, (route) => this.answer(route))
    await context.route(`${SERVER}/p/**`, (route) => this.answer(route))
  }

  private async answer(route: Route): Promise<void> {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const body = request.postData() ?? ''
    this.asked.push({ method, path: url.pathname, authorization: request.headers()['authorization'] ?? null, body })
    const headers = new Headers(request.headers())
    const forwarded = new Request(url, { method, headers, body: method === 'GET' || method === 'HEAD' || method === 'OPTIONS' ? undefined : body })
    const response = await handlePagesRequest(forwarded, url, {
      core: this.core,
      allowedOrigins: [this.studio],
      privacyUrl: 'https://katibstudio.com/en/privacy',
      publicOrigin: SERVER,
      renderPage: ({ html }) => new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }),
    })
    if (!response) return route.fulfill({ status: 404 })
    const answerHeaders: Record<string, string> = {}
    response.headers.forEach((value, name) => {
      answerHeaders[name] = value
    })
    return route.fulfill({ status: response.status, headers: answerHeaders, body: Buffer.from(await response.arrayBuffer()) })
  }

  /** The pages the server holds, as the studio sent them (reading them opens nothing). */
  heldPages(): string[] {
    return [...this.objects.objects.values()]
  }

  /** A reader's comment on the page behind `link`, through the server's own core. */
  async comment(link: string, request: NewCommentRequest): Promise<void> {
    const outcome = await this.core.addComment(readToken(link), request)
    if (!outcome.ok) throw new Error(`the comment was not left: ${JSON.stringify(outcome)}`)
  }
}

const readToken = (link: string) => new URL(link).pathname.replace(/^\/p\//, '')
