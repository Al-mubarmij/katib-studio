/** A PHONE MESSAGE AS IT IS SENT AND CHARGED (ADR 0259 point 11): each wording of it with its digits as the
 *  project writes them, its fields filled in, and what it counts as. The page, the Inspector and the preview
 *  read it here, so the three cannot say three things. */
import { apart } from '@/shared/words'
import { chromeCount, type Project, type Section, type StudioDocument } from '@katib/core'
import { fieldWordsOf, filledIn } from '@katib/core/mergeFields'
import { countMessage, wideningIn, type MessageCount, type Widening } from '@katib/core/phoneMessage'
import { asItGoesOut } from '../calendar/asPasted'

type Holder = Pick<Project, 'metadata'> | null | undefined

export interface Wording extends MessageCount {
  section: Section
  /** The words as they go out, and those of a second message, or ''. */
  words: string
  after: string
  /** Fields nobody has given an example of, which are not in the count. */
  unknown: readonly string[]
  /** Where the first of several messages ends in the section's own words, or null. */
  endsAt: number | null
  widening: Widening | null
}

/** Marks that hold a number's order on a screen are the studio's: none is sent that was not typed. */
const asTyped = (shown: string, typed: string): string => (typed.includes('\u200E') ? shown : shown.replaceAll('\u200E', ''))

export function readMessage(document: StudioDocument, project: Holder): Wording[] {
  const out = asItGoesOut(document, project)
  const example = (field: string) => fieldWordsOf(project, field).example ?? null
  const shown = (text: string) => filledIn(text, (field) => example(field) ?? field).text
  return document.sections.map((section, at) => {
    const body = asTyped(out.sections[at]!.body, section.body)
    const sent = body.trim()
    const { text, unknown, typedAt } = filledIn(sent, example)
    const count = countMessage(text)
    const cut = count.firstEnds === null ? sent.length : typedAt(count.firstEnds)
    return {
      ...count,
      section,
      words: shown(sent.slice(0, cut)),
      after: shown(sent.slice(cut)),
      messages: count.messages || (unknown.length > 0 ? 1 : 0),
      unknown,
      endsAt: count.firstEnds === null ? null : cut + body.length - body.trimStart().length,
      widening: count.room === 70 ? wideningIn(text) : null,
    }
  })
}

/** "55 of 70", and with a field nobody has given an example of, "48 of 70, and {name}". */
export const charactersOf = ({ used, room, unknown }: Wording): string => `${chromeCount(used)} of ${room}${unknown.length > 0 ? `, and ${apart(unknown)}` : ''}`
export const messagesOf = ({ messages }: Wording): string => `${messages} ${messages === 1 ? 'message' : 'messages'}`
export const chargedAs = (wording: Wording): string => `${charactersOf(wording)} · ${messagesOf(wording)}`
