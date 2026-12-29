/**
 * WHAT A MAILER FILLS IN FOR EACH READER (ADR 0259 point 11): `{الاسم}` in an email or a phone message, as
 * the program that sends it writes it. The studio leaves it as it was typed everywhere. In a preview and in
 * a count it stands as the writer said it would: an example for somebody whose name is known, and what stands
 * where it is not.
 *
 * It is said once for the project, as an audience's default is in Mailchimp, so six emails that open the
 * same way need it said once. So is who the emails and the messages come from.
 *
 * Fetched with an email or a message, never at the start (ADR 0129). Pure.
 */
import type { ProjectFact, ProjectMetadata } from './project'

interface Carrier {
  metadata?: ProjectMetadata
}

/** An example of a field, and what stands where there is none. */
export interface FieldWords {
  example?: string
  missing?: string
}

/** What a page is sent as (`Format.sentAs`). */
export type SentAs = 'email' | 'sms'

// `{name}`, `{{ first_name }}` and Mailchimp's `*|FNAME|*`.
const FIELD = /\{\{[^{}\n]{1,60}\}\}|\{[^{}\n]{1,60}\}|\*\|[^|\n]{1,60}\|\*/gu

/** Each field a text has, once, in its order. */
export const fieldsIn = (text: string): string[] => [...new Set(text.match(FIELD) ?? [])]

export interface Filled {
  text: string
  /** Where a place of `text` is in what was typed. */
  typedAt: (at: number) => number
  /** The fields that were left out: nobody has said what stands there. */
  unknown: readonly string[]
}

/** A text with its fields filled in; one with `null` for its words is left out, and named. */
export function filledIn(typed: string, wordsOf: (field: string) => string | null): Filled {
  const unknown = new Set<string>()
  /** Where each filled field ends, in both. */
  const turns: { from: number; to: number; typed: number }[] = []
  let text = ''
  let last = 0
  for (const { 0: field, index } of typed.matchAll(FIELD)) {
    const words = wordsOf(field)
    if (words === null) unknown.add(field)
    text += typed.slice(last, index)
    const from = text.length
    text += words ?? ''
    last = index + field.length
    turns.push({ from, to: text.length, typed: last })
  }
  text += typed.slice(last)
  return {
    text,
    unknown: [...unknown],
    typedAt: (at) => {
      let moved = at
      for (const turn of turns) {
        if (at <= turn.from) break
        // Inside a field's words is after the field.
        moved = at < turn.to ? turn.typed : turn.typed + (at - turn.to)
      }
      return moved
    },
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const words = (value: unknown): string => (typeof value === 'string' ? value : '')

function withFact<T extends Carrier>(project: T, key: ProjectFact, value: Record<string, unknown>): T {
  const { [key]: _was, ...rest } = project.metadata ?? {}
  return { ...project, metadata: Object.keys(value).length > 0 ? { ...rest, [key]: value } : rest }
}

/** What the project says of its fields, by each as it is typed. */
export function fieldWordsOf(project: Carrier | null | undefined, field: string): FieldWords {
  const all = project?.metadata?.mergeFields
  const held = isRecord(all) ? all[field] : null
  if (!isRecord(held)) return {}
  const [example, missing] = [words(held.example), words(held.missing)]
  return { ...(example && { example }), ...(missing && { missing }) }
}

export function withFieldWords<T extends Carrier>(project: T, field: string, which: keyof FieldWords, said: string): T {
  const was = fieldWordsOf(project, field)
  if ((was[which] ?? '') === said) return project
  const { [which]: _was, ...rest } = was
  const next: FieldWords = said ? { ...rest, [which]: said } : rest
  const { [field]: _field, ...others } = isRecord(project.metadata?.mergeFields) ? project.metadata.mergeFields : {}
  return withFact(project, 'mergeFields', Object.keys(next).length > 0 ? { ...others, [field]: next } : others)
}

/** Who the project's emails, or its messages, come from. */
export function senderOf(project: Carrier | null | undefined, as: SentAs): string {
  const all = project?.metadata?.senders
  return isRecord(all) ? words(all[as]) : ''
}

export function withSender<T extends Carrier>(project: T, as: SentAs, name: string): T {
  if (senderOf(project, as) === name) return project
  const { [as]: _was, ...others } = isRecord(project.metadata?.senders) ? project.metadata.senders : {}
  return withFact(project, 'senders', name ? { ...others, [as]: name } : others)
}
