/**
 * A COUNT AS IT WAS (ADR 0261), in Version history: its question, its numbers and its piles, the examples
 * answered Yes, and the writer's sentence; before the counting had started, its list. To read, as every version is.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`, in the place
 * `reference/patterns/version-history-in-a-document.md` gives a version.
 */
import type { StudioDocument } from '@katib/core'
import { closedPiles, examplesIn, listsOf, pilesOf, yesOnce } from '@katib/core/count'
import { cn, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { Head, Times } from './Column'
import { countWords } from './countWords'
import { PileMarks } from './PileMarks'
import './count.css'

export function CountVersion({ document }: { document: StudioDocument }) {
  const { activeProject, projectLanguage } = useStudio()
  const words = countWords(document.title, projectLanguage.language, activeProject)
  const piles = pilesOf(document)
  const closed = closedPiles(piles)
  const sentence = document.sections[0]?.body.trim()
  return (
    <div className="count-version" dir={words.dir} lang={words.lang}>
      <Words as="h3" className="count-question">
        {document.title}
      </Words>
      {listsOf(piles).flat().map((pile) => {
        const examples = examplesIn(document, pile.id)
        const name = pile.name || words.pile
        const lines = pile.day ? yesOnce(examples) : examples.flatMap((one) => (one.aside ? [] : [{ one, with: [] }]))
        return (
          <div key={pile.id} className={cn('count-end', closed.has(pile.id) && 'is-older')}>
            <div className="count-column">
              <Head pile={pile} examples={examples} words={words} />
              <ul className="count-lines">
                {lines.map(({ one, with: same }) => (
                  <li key={one.id} className="count-line">
                    <Words className="count-line__words">
                      {one.text}
                    </Words>
                    {same.length > 0 ? <Times words={words} many={same.length + 1} of={one} /> : null}
                  </li>
                ))}
              </ul>
            </div>
            {pile.day ? (
              <div className="count-end__pile">
                <PileMarks name={name} examples={examples} at={null} words={words} />
              </div>
            ) : null}
          </div>
        )
      })}
      {sentence ? (
        <Words as="p" className="count-version__sentence">
          {sentence}
        </Words>
      ) : null}
    </div>
  )
}
