/**
 * A PAGE MARKED AS SENT, OR AS PUBLISHED, IN ONE PRESS (ADR 0259 point 8): it takes the word of its Format, the
 * day it went unless it has one already, and a version of itself as it went, under that word and day. Another
 * status takes the mark off, and the version stays.
 *
 * It loads with the first press, not at the start (ADR 0129).
 */
import { isDocStatus, withStatus, type Project, type StudioDocument } from '@katib/core'
import { setGoneOut, WENT } from '@katib/core/goneOut'
import { dayWordsIn, timeZoneOf, todayIn } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
import { outWords } from '@/shared/outWords'

interface Door {
  page: () => StudioDocument | null
  project: Project | null
  language: string | null
  apply: (change: (doc: StudioDocument) => StudioDocument) => void
  keep: (doc: StudioDocument, label: string, id: string) => void
}

export function chooseStatus(status: string, { page, project, language, apply, keep }: Door): void {
  const doc = page()
  if (!doc) return
  const format = formatFor(doc.formatId)
  if (isDocStatus(status)) return apply((held) => withStatus(setGoneOut(held, format, null), status))
  if (status !== format.goesOut?.id || doc.episodeStage === status) return
  const today = todayIn(timeZoneOf(project) ?? undefined, new Date())
  const went = setGoneOut(doc, format, today)
  apply((held) => (held === doc ? went : setGoneOut(held, format, today)))
  keep(went, outWords(went, dayWordsIn(language, project)), `${WENT}${crypto.randomUUID()}`)
}
