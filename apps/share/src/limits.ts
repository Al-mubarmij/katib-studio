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

/**
 * How often one address may open a project by its link without an account (S-13): Better Auth's
 * own rule for every route it serves, kept in the same `rateLimit` table and counted the same
 * way, 100 in 10 seconds (`better-auth` 1.7.5, `context/create-context.mjs`: `window: … || 10`,
 * `max: … || 100`). Signing in is the door a person with an account comes through, and Better
 * Auth already counts it; this counts the visitor's.
 */
export const VISITOR_OPENS = { windowMs: 10_000, max: 100 } as const

/** Counts one open by a visitor, and answers whether it is within `VISITOR_OPENS`. */
export interface VisitorLimiter {
  consume(key: string, nowMs: number): Promise<boolean>
}

/** The address a request came from, hashed, for counting it: the pages' publish limit's and
 *  a visitor's opens (`VISITOR_OPENS`). */
export async function ipHashFor(request: Request): Promise<string> {
  // `CF-Connecting-IP` is the real client address on Cloudflare's own platform; a
  // caller with no such header (a direct smoke run, or a test) is bucketed together
  // under one hash rather than skipping the rate limit outright.
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip))
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('')
}
