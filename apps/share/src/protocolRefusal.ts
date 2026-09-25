/**
 * The protocol a studio says (G-1; ADR 0240 §1, D-1), answered on the HTTP routes that carry a
 * document: `POST /api/projects` (`projectRoutes.ts`) and one version of a document's history
 * (`historyRoutes.ts`). A studio says it as a query parameter, `?protocol=1`; one that says
 * none is 1, every studio before G-1 (`protocolAnswer`, `@katib/core/sharedProject`). The
 * socket's answer, a socket closed at once with 4426 or 4503, is `openLive`'s own.
 */

import { protocolAnswer } from '@katib/core/sharedProject'
import { jsonResponse } from './accountRoutes'

/** `426 update-required` for a studio older than this server serves, `503 server-behind` for
 *  one newer than it, `400 bad-request` for a value no studio sends; `null` for one it serves. */
export function protocolRefusal(url: URL, corsHeaders: Record<string, string>): Response | null {
  switch (protocolAnswer(url.searchParams.get('protocol'))) {
    case 'serve':
      return null
    case 'update-required':
      return jsonResponse({ error: 'update-required' }, 426, corsHeaders)
    case 'server-behind':
      return jsonResponse({ error: 'server-behind' }, 503, corsHeaders)
    case 'bad':
      return jsonResponse({ error: 'bad-request' }, 400, corsHeaders)
  }
}
