/**
 * The reader's link (L-1) — the real `RandomSource` (`pagesCore.ts`) the Worker
 * constructs over `crypto.getRandomValues`. Kept as its own tiny file, the way
 * `index.ts`'s adapters live apart from each core's logic, so a test can hand
 * `PagesCore` a deterministic fake instead.
 */

import type { RandomSource } from './pagesCore'
import { randomUrlSafeToken } from './randomToken'

export class CryptoRandomSource implements RandomSource {
  token(byteLength: number): string {
    return randomUrlSafeToken(byteLength)
  }
  id(): string {
    return crypto.randomUUID()
  }
}
