/**
 * A COUNT AS IT WAS (ADR 0261), in Version history: its question, its number and its pile, and the
 * examples answered Yes; before the counting had started, its list. To read, as every version is.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`, in the place
 * `reference/patterns/version-history-in-a-document.md` gives a version.
 */
import type { StudioDocument } from '@katib/core'
import { examplesIn, pilesOf, tallyOf } from '@katib/core/count'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { countWords } from './countWords'
import { PileMarks } from './PileMarks'
import './count.css'

export function CountVersion({ document }: { document: StudioDocument }) {
  const { activeProject, projectLanguage } = useStudio()
  const words = countWords(document.title, projectLanguage.language, activeProject)
  return (
    <div className="count-version" dir={words.dir} lang={words.lang}>
      <h3 className="count-question" {...autoDir(document.title)}>
        {document.title}
      </h3>
      {pilesOf(document).map((pile) => {
        const examples = examplesIn(document, pile.id)
        const tally = tallyOf(examples)
        const name = pile.name || words.pile
        return (
          <div key={pile.id} className="count-end">
            <div className="count-end__words">
              <p className="count-end__name" {...autoDir(name)}>
                {name}
              </p>
              {pile.day ? (
                <>
                  <p>
                    <span className="count-end__yes">{words.number(tally.yes)}</span> <span className="count-end__of">{words.of(words.number(tally.of))}</span>
                  </p>
                  <p className="count-quiet">{words.day(pile.day)}</p>
                </>
              ) : null}
              <ul className="count-lines">
                {examples
                  .filter(({ answer, aside }) => (pile.day ? answer === 'yes' : !aside))
                  .map(({ id, text }) => (
                    <li key={id} className="count-line">
                      <span className="count-line__words" {...autoDir(text)}>
                        {text}
                      </span>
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
    </div>
  )
}
