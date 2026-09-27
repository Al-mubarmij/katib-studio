/**
 * Limits on use (G-2; ADR 0240 point 4, as ADR 0248 and ADR 0249 amend it): the numbers, with
 * their sources, are `@katib/core/sharedProject/limits`, the one module the studio's sentences
 * are built from too; this file re-exports them and keeps what only the server needs. Plain, no
 * Cloudflare type: `sharingRoutes.ts`, `projectRoutes.ts` and the project's object
 * (`projectRoom.ts`) ask these, over the counts `projectsStore.ts` keeps (`0009_limits.sql`).
 */
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'

export { LIMITS_ON_USE }

export const HOUR_MS = 3_600_000
export const DAY_MS = 24 * HOUR_MS

/** The hour a time falls in, as the counts are kept. */
export function hourOf(ms: number): number {
  return Math.floor(ms / HOUR_MS)
}

/** The answer a route gives when a limit is reached (the studio reads `error`). `file-too-large`
 *  is MB-3's: one file over `LIMITS_ON_USE.fileBytes`, checked before `storage-full`, the
 *  owner's total. */
export type LimitRefusal = 'sharing-quota' | 'project-full' | 'storage-full' | 'file-too-large'

/** Bytes a string takes as UTF-8, as the server stores and sends it. */
export function utf8Bytes(text: string): number {
  return new TextEncoder().encode(text).length
}
