/** One line of a place, the words found lit; with what will stand there, the old struck out before it. */
import { firstStrongDirection, termPlaceLine } from '@katib/core'
import type { Place } from '@katib/core/projectPlaces'

/** How much of the end stays as it is, in whole words: the noun after a number it goes with as well. */
function sameEnd(was: string, will: string): number {
  let same = 0
  for (let at = 1; at < Math.min(was.length, will.length) && was.at(-at) === will.at(-at); at += 1) if (was.at(-at) === ' ') same = at
  return same
}

export function Line({ place, put }: { place: Place; put: string | null }) {
  const { line, at, found, start, end } = place
  const width = put === null ? found.length : end - start
  const cut = termPlaceLine({ paragraph: line, at, start: at, end: at + width }, false)
  const same = put === null ? 0 : sameEnd(cut.words, put)
  return (
    <>
      {cut.before.startsWith('…') ? (firstStrongDirection(line) === 'rtl' ? '\u200F' : '\u200E') : null}
      {cut.before}
      {put === null ? (
        <mark className="fp-lit">{cut.words}</mark>
      ) : (
        <>
          <del className="fp-was">{cut.words.slice(0, cut.words.length - same)}</del> <ins className="fp-will">{put.slice(0, put.length - same)}</ins>
          {same > 0 ? cut.words.slice(-same) : null}
        </>
      )}
      {cut.after}
    </>
  )
}
