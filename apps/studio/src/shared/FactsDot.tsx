/**
 * THE DOT BETWEEN FACTS, the other separator a line of chrome reads with, beside the path's `>`
 * (`PathSeparator.tsx`):
 * "YouTube video · 3 documents · just now" on a phone's row, "PNG image · 240 KB" under a kept
 * file's name, "View only · Offline" under a phone's bar. Where the path's `>` is given a name,
 * the dot is drawn and not read, and the spaces stand outside it: a screen reader hears the
 * facts as words one after another, where a hidden " · " would run them together
 * ("Usedmerriam-webster.com") and a read one says "dot" inside a row's name (ADR 0247 P2G).
 * Its own module and not the path separator's, which the start of the app loads: only chunks
 * fetched later (the desk's reader, the phone's rows and bars) draw it, so it is fetched with
 * them (ADR 0129).
 */
import { Fragment, type ReactNode } from 'react'
import { findSearchSpans } from '@katib/core'
import { Bidi, QUOTED, quotesApart, whole } from '@katib/ui'

/** What of a sentence is the studio's own, which says the way it runs; all of it where only the quotes have letters. */
export function outsideQuotes(sentence: string): string {
  const own = sentence.split(QUOTED).filter((_, at) => !(at % 2)).join('')
  return /\p{L}/u.test(own) ? own : sentence
}

/** The words round a found one, and the found one set apart from them (ADR 0243 point 6). A phone's row
 *  gives it the weight (`className`). */
export function Found({ text, query, way, className }: { text: string; query: string; way: 'ltr' | 'rtl' | null; className?: string }) {
  const [found] = findSearchSpans(text, query, { limit: 1 })
  if (!found) return whole(text, way)
  const word = <Bidi>{text.slice(found.start, found.end)}</Bidi>
  return (
    <>
      {whole(text.slice(0, found.start), way)}
      {className ? <strong className={className}>{word}</strong> : word}
      {whole(text.slice(found.end), way)}
    </>
  )
}

export function FactsDot() {
  return (
    <>
      {' '}
      <span aria-hidden="true">·</span>{' '}
    </>
  )
}

/**
 * A line a caller joined with " · ", its dots drawn and not read. A phone row's lines are its
 * button's name, and a bar's state line is its heading's, so every such line passes through
 * here; anything but a string with a dot in it passes as it is. Each fact reads its own way, so an
 * Arabic name among them does not turn the numbers beside it round.
 */
export function factsLine(line: ReactNode): ReactNode {
  if (typeof line !== 'string' || !line.includes(' · ')) return quotesApart(line)
  return line.split(' · ').map((fact, index) => (
    <Fragment key={index}>
      {index > 0 ? <FactsDot /> : null}
      <Bidi text={outsideQuotes(fact)}>{quotesApart(fact)}</Bidi>
    </Fragment>
  ))
}
