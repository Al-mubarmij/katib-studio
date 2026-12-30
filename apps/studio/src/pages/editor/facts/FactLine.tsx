/** The line of a place with the fact's words lit: filled where they are to change, underlined where the writer
 *  linked them to it and they say it in another way. */
import { directionOfText, termPlaceLine } from '@katib/core'
import type { FactPlace } from '@katib/core/factPlaces'
import { Bidi, cn } from '@katib/ui'

export function FactLine({ place: { line, shown, link, old, fact } }: { place: FactPlace }) {
  const cut = termPlaceLine({ paragraph: line, at: shown.at, start: shown.at, end: shown.end }, false)
  return (
    <>
      {cut.before.startsWith('…') ? (directionOfText(line) === 'rtl' ? '\u200F' : '\u200E') : null}
      {cut.before}
      <mark className={cn('fc-lit', link && 'fc-lit--linked', !old && !link && fact.state !== 'overruled' && 'fc-lit--now')}>{cut.words}</mark>
      {cut.after}
    </>
  )
}

/** When only a fact is true: a line of its own to a language, which stands and runs as its words do. */
export function OnlyIf({ condition }: { condition: string | undefined }) {
  return condition?.split('\n').filter((line) => line.trim()).map((line) => (
    <span key={line} className="w-meta fc-says" dir={directionOfText(line) ?? undefined}>
      Only if <Bidi>{line}</Bidi>
    </span>
  ))
}
