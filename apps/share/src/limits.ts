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

/** The invitations a person may send in any 24 hours: fewer in the account's first month. An
 *  account whose age cannot be read is treated as new. */
export function invitationsAllowed(accountCreatedAt: number | null, now: number): number {
  if (accountCreatedAt === null || now - accountCreatedAt < LIMITS_ON_USE.firstMonthMs) return LIMITS_ON_USE.invitationsFirstMonth
  return LIMITS_ON_USE.invitations
}

/** A time Better Auth wrote in its `date` columns (an ISO string, or milliseconds), or `null`. */
export function readAccountTime(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value !== 'string' || value.trim() === '') return null
  if (/^\d+$/.test(value.trim())) return Number(value.trim())
  const parsed = Date.parse(value)
  return Number.isNaN(parsed) ? null : parsed
}

/** The answer a route gives when a limit is reached (the studio reads `error`). */
export type LimitRefusal = 'sharing-quota' | 'project-full' | 'storage-full'

/** Bytes a string takes as UTF-8, as the server stores and sends it. */
export function utf8Bytes(text: string): number {
  return new TextEncoder().encode(text).length
}
