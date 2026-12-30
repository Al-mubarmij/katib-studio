/**
 * THE WORDS HERE THAT HAVE A LAST DAY, in the Inspector and a phone's Properties: what stands there, until when,
 * and the usual words, with the way back to them. Where the words were written again since, both are the
 * writer's to choose from.
 *
 * Precedent: `reference/patterns/words-with-a-last-day.md`, in the Inspector's own card.
 */
import { isolateAuto } from '@katib/core/bidiIsolate'
import { untilsOf, type Until } from '@katib/core/lastDay'
import { autoDir, Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { useWrites } from '@/shared/projectLimit'
import { useDays } from '../catchUp/useDays'
import { useType, type TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { endsWords, stageIn } from '@/shared/outWords'
import { keep, putBack } from './untilActs'
import { untilOver } from './untilParts'
import './until.css'

export function UntilCard({ document: page, section, push }: TypeRowProps) {
  const studio = useStudio()
  const acts = useType()?.acts
  const edits = useWrites()
  const { days } = useDays()
  const untils = untilsOf(page).filter(({ sectionId }) => sectionId === undefined || sectionId === section?.id)
  if (untils.length === 0 || stageIn(page)?.out) return null
  const each = (until: Until) => {
    const on = [{ page, untils: [until] }]
    return {
      until,
      /** What is there now is the writer's own since. */
      again: until.changed || until.gone,
      isBody: until.path.at(-1) === 'body',
      day: endsWords(until.ends, days),
      back: () => void putBack(studio, on),
      keep: () => void keep(studio, on),
      change: () => acts?.showOver(untilOver(until.id)),
    }
  }
  if (push)
    return untils.map(each).map(({ until, again, isBody, day, back, keep, change }) => (
      <ListGroup key={until.id} heading={`Until ${day}`} typedHeading>
        <ListRow title={until.stands || 'Taken out'} titleWraps detail={`After: ${isolateAuto(until.words)}`} detailWraps chevron={isBody && !until.gone} onPress={isBody && !until.gone ? change : undefined} />
        <ListRow title="Put back" tone="act" writes onPress={back} />
        {again ? <ListRow title="Keep as it is" tone="act" writes onPress={keep} /> : null}
      </ListGroup>
    ))
  return (
    <section className="ed-insp-card" aria-label="Until a day">
      <h3 className="w-card-title ed-insp-card-title">Until a day</h3>
      {untils.map(each).map(({ until, again, isBody, day, back, keep, change }) => (
        <div key={until.id} className="ut-held" role="group" aria-label={until.stands || until.words}>
          <p className="w-body-sm ut-words" {...autoDir(until.stands || until.words)}>
            {until.stands || 'Taken out'}
          </p>
          <Row label="Until">
            <span className="w-value ed-insp-val">{day}</span>
          </Row>
          <Row label="After">
            <Bidi className="w-value ed-insp-val ut-words">{until.words}</Bidi>
          </Row>
          <div className="ut-acts">
            <button type="button" className="ed-control" {...edits.press(back)}>
              Put back
            </button>
            {again ? (
              <button type="button" className="ed-control" {...edits.press(keep)}>
                Keep as it is
              </button>
            ) : null}
            {isBody && !until.gone ? (
              <button type="button" className="ed-control" {...edits.press(change)}>
                Change…
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </section>
  )
}
