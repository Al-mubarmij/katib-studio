/**
 * A JOKE BESIDE THE PAGE (ADR 0262 SU-4): the same one in the other language, as it reads now, to write from.
 * Open in full goes to it, and the one she leaves takes its place here.
 *
 * Precedent: `reference/patterns/a-joke-in-two-languages.md`, in the pane of `BesidePane.tsx`.
 */
import { bodyParagraphRuns, marksOf } from '@katib/core'
import { alsoIn } from '@katib/core/inTwoLanguages'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { MarkedRuns } from '@/shared/MarkedText'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { useType } from '../typeParts'
import { BesidePane } from '../typeViews/BesidePane'
import { jokeName } from './jokeName'
import { jokeOfPane, paneOf } from './other'

export default function JokeBeside(props: ReadBesidePaneProps & { shown: string }) {
  const { activeDocument: page } = useStudio()
  const acts = useType()?.acts
  const joke = page?.sections.find(({ id }) => id === jokeOfPane(props.shown))
  if (!page || !joke) return null
  const open = () => {
    const others = alsoIn(page.sections).get(joke.id) ?? []
    const left = others.find(({ id }) => id === props.section) ?? others[0]
    acts?.goToSection(page.id, joke.id)
    if (left && !props.phone) acts?.showPane(paneOf(left.id))
  }
  const lines = bodyParagraphRuns(joke.body, marksOf(joke)).filter(({ text }) => text.trim() !== '')
  return (
    <BesidePane pane={props} title={jokeName(joke)} close="Close the joke pane" resize="Resize joke pane" onOpen={open}>
      {lines.length === 0 ? (
        <p className="w-empty qb-none">Nothing written yet.</p>
      ) : (
        <div className="qb-page">
          {lines.map(({ text, runs, start }) => (
            <p key={start} className="qb-question" {...autoDir(text)}>
              <MarkedRuns runs={runs} />
            </p>
          ))}
        </div>
      )}
    </BesidePane>
  )
}
