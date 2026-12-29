/** What a joke is called in a list, a set and on stage: its name, or the words it opens with. */
import { firstStrongDirection, type Section } from '@katib/core'

type Joke = Pick<Section, 'title' | 'body'>

const SHORT = 6

export const firstLine = ({ body }: Joke): string => body.split('\n').find((line) => line.trim())?.trim() ?? ''

export function jokeName(joke: Joke): string {
  const name = joke.title.trim()
  if (name) return name
  const words = firstLine(joke).split(/\s+/)
  return words.length > SHORT ? `${words.slice(0, SHORT).join(' ')}…` : words.join(' ') || 'Untitled joke'
}

/** One with nothing in it yet is not one to list. */
export const isWritten = ({ title, body }: Joke): boolean => title.trim() !== '' || body.trim() !== ''

/** What stands under a joke's name stands at the name's side, whatever language it is in. */
export const isRight = (name: string) => firstStrongDirection(name) === 'rtl'
