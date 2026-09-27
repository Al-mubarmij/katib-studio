/**
 * A SECTION'S OPENING LINE, to know it by in a list: its first sentence, or its first
 * `maxWords` words and an ellipsis, whichever is shorter, the whitespace collapsed so a line
 * stays a line. Skim's rule (`SkimView.tsx`), cut at a sentence the way `sentences.ts` cuts
 * one, so an Arabic "؟" ends it too. A module of its own so that only the lists that show it
 * carry it (ADR 0129's budget), not the studio's start.
 */
import { splitSentences } from './sentences'

export function openingLine(body: string, maxWords = 14): string {
  const text = body.trim().replace(/\s+/g, ' ')
  const sentence = splitSentences(text)[0] ?? ''
  const words = sentence.split(' ')
  return words.length > maxWords ? `${words.slice(0, maxWords).join(' ')}…` : sentence
}
