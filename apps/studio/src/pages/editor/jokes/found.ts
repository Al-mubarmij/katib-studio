import { foldedText, normalizeSearchText, type Section } from '@katib/core'

/** The jokes with these words in their name or in what is said, as the studio's own search reads words. */
export function found(jokes: readonly Section[], typed: string): readonly Section[] {
  const words = normalizeSearchText(typed).text.trim()
  return words === '' ? jokes : jokes.filter(({ title, body }) => foldedText(title).includes(words) || foldedText(body).includes(words))
}
