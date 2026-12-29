/**
 * Katib core: A PAGE THAT HAS GONE OUT (ADR 0259 point 8): an email that was sent, an ad that runs, a post
 * that is published. Its words are what people read, so nothing that changes words across a project changes
 * them there: Find in project, Rename in every document and a fact's Replace all each pass it over and say so.
 *
 * WHICH IT IS is the Format's own data: a stage that is `out` where the Format has stages, or the one word it
 * has after Final (`Format.goesOut`). Nothing here knows a kind of page. Pure.
 */
import type { StudioDocument } from './document'
import { stageOf } from './episodes'
import type { Format } from './types'

/** The id of a version kept as a page went begins with this. */
export const WENT = 'went-'

/** The word for it, or null for a page that has not gone out. */
export function goneOut(page: StudioDocument, format: Pick<Format, 'stages' | 'goesOut'> | null | undefined): { id: string; label: string } | null {
  const { stages, goesOut } = format ?? {}
  if (stages) {
    const stage = stageOf(page, stages)
    return stage.out ? stage : null
  }
  return goesOut && page.episodeStage === goesOut.id ? goesOut : null
}

/** The page once it has gone out, on `day` unless it has one that has come; or, with none, taken back to
 *  what it was. */
export function setGoneOut(page: StudioDocument, format: Pick<Format, 'goesOut'>, day: string | null): StudioDocument {
  const { episodeStage: _was, ...rest } = page
  if (day === null || !format.goesOut) return page.episodeStage === undefined ? page : rest
  return { ...rest, episodeStage: format.goesOut.id, day: page.day !== undefined && page.day <= day ? page.day : day }
}
