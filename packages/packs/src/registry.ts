/**
 * The format registry — formats are DATA, resolved by id (ADR 0002). First-party
 * only for now: no plugin SDK, no marketplace, no dynamic loading (salvage §5 —
 * first-party packs are the correct end state for now).
 */
import { type Format } from '@katib/core'
import { LONG_VIDEO_FORMAT, NEWSLETTER_FORMAT, SHORT_VIDEO_FORMAT } from './formats'

const FORMATS: Record<string, Format> = {
  [LONG_VIDEO_FORMAT.id]: LONG_VIDEO_FORMAT,
  [SHORT_VIDEO_FORMAT.id]: SHORT_VIDEO_FORMAT,
  [NEWSLETTER_FORMAT.id]: NEWSLETTER_FORMAT,
}

/** Every registered format, in registration order — for the "start any format" picker (ADR 0007). */
export function listFormats(): Format[] {
  return Object.values(FORMATS)
}

/** Strict lookup for callers that must distinguish an unknown id from the fallback policy. */
export function findFormat(id: string): Format | undefined {
  return FORMATS[id]
}

/**
 * Resolve a format by id. Falls back to Long video so an unknown id never crashes
 * the shell (the fallback-pack rule; salvage §6).
 */
export function formatFor(id: string): Format {
  return FORMATS[id] ?? LONG_VIDEO_FORMAT
}
