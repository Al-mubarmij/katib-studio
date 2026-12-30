/** What the answers on a sent page work out without a page to draw on (`answers.ts`). */
import { listComma } from '@katib/core/listComma'
import type { NewAnswerRequest, ShownAnswer } from '@katib/core/handoffPage'
import { checkComposeLimits } from './commentsLogic'

/** The last answer to each thing: what stands over its buttons. */
export function answersShown(answers: readonly ShownAnswer[]): ShownAnswer[] {
  const last = new Map<string, ShownAnswer>()
  for (const answer of answers) if ((last.get(answer.on)?.createdAt ?? '') <= answer.createdAt) last.set(answer.on, answer)
  return [...last.values()]
}

/** What an answer still lacks: a name always, words for a request. */
export function checkAnswer(said: NewAnswerRequest['said'], body: string, authorName: string): 'name' | 'body' | null {
  const { nameOk, bodyOk } = checkComposeLimits(body, authorName)
  if (!nameOk) return 'name'
  return said === 'change' && !bodyOk ? 'body' : null
}

export function buildAnswerRequest({ on, said, body, authorName, authorDir }: NewAnswerRequest): NewAnswerRequest {
  return { on, said, body, authorName, authorDir }
}

/** The day and the hour, by this device's clock, in the page's language. */
export function whenAnswered(iso: string, arabic: boolean): string {
  const at = new Date(iso)
  const language = arabic ? 'ar-u-nu-latn' : 'en-GB'
  const day = at.toLocaleDateString(language, { day: 'numeric', month: 'long' })
  const hour = at.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return `${day}${listComma(arabic ? 'ar' : 'en')}${hour}`
}
