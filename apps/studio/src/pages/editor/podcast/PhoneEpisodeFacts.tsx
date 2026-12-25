/**
 * AN EPISODE'S FACTS ON A PHONE (ADR 0238), as rows of Properties: the desk's own
 * (`EpisodeFacts.tsx`), with each choice and the reason a page the row pushes.
 *
 * Precedent: `reference/patterns/episodes-in-a-table.md`, in the rows of
 * `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { Suspense } from 'react'
import { MAX_TARGET_MINUTES } from '@katib/core'
import { MAX_EPISODE_NUMBER } from '@katib/core/episodes'
import { EPISODE_STAGES } from '@katib/packs/podcast'
import { NumberRow } from '@/pages/phone/propertiesSheet'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { ListGroup } from '@/shared/phone/rows'
import { RUNTIME_TARGET_LABEL } from '../RuntimeTargetPointer'
import { actsOn, GuestRow, type PhoneFactsProps } from './EpisodeFacts'
import { NONE, TYPE_CHOICES, useShow, type Episode, type Show } from './show'

const REASON = 'Why this one is here'

/** The episode a pushed page is about, as it is now. */
function useEpisode(id: string): { show: Show; episode: Episode | undefined } {
  const show = useShow()
  return { show, episode: show.episodes.find((episode) => episode.id === id) }
}

function ChoicePage({ id, fact, pop }: { id: string; fact: 'stage' | 'type'; pop: () => void }) {
  const { show, episode } = useEpisode(id)
  if (!episode) return null
  return (
    <OptionList
      legend={fact === 'stage' ? 'Stage' : 'Type'}
      options={fact === 'stage' ? EPISODE_STAGES : TYPE_CHOICES}
      value={fact === 'stage' ? episode.stage.id : (episode.type ?? 'full')}
      onChoose={(chosen, how) => {
        actsOn(show, episode)[fact](chosen)
        if (how === 'tap') pop()
      }}
    />
  )
}

function ReasonPage({ id }: { id: string }) {
  const { show, episode } = useEpisode(id)
  if (!episode) return null
  return (
    <div className="phone-properties__form">
      <PhoneField label={REASON} labelHidden multiline value={episode.reason} onChange={actsOn(show, episode).reason} />
    </div>
  )
}

export function PhoneEpisodeRows({ show, episode, push, alone = false }: PhoneFactsProps) {
  const acts = actsOn(show, episode)
  const { id } = episode
  const rows = (
    <>
      <ChoiceRow label="Stage" answer={episode.stage.label} onPress={() => push({ title: 'Stage', Page: ({ pop }) => <ChoicePage id={id} fact="stage" pop={pop} /> })} />
      <NumberRow id="ep-season" label="Season" value={acts.typed.season} placeholder="1" min={1} max={MAX_EPISODE_NUMBER} onChange={acts.season} />
      {episode.number === null ? null : (
        <NumberRow id="ep-number" label="Number" value={acts.typed.number} placeholder={String(episode.number)} min={1} max={MAX_EPISODE_NUMBER} onChange={acts.number} />
      )}
      <ChoiceRow
        label="Type"
        answer={TYPE_CHOICES.find((type) => type.id === (episode.type ?? 'full'))!.label}
        onPress={() => push({ title: 'Type', Page: ({ pop }) => <ChoicePage id={id} fact="type" pop={pop} /> })}
      />
      <Suspense fallback={null}>
        <GuestRow show={show} episode={episode} push={push} />
      </Suspense>
      <ChoiceRow label={REASON} answer={episode.reason} onPress={() => push({ title: REASON, Page: () => <ReasonPage id={id} /> })} />
    </>
  )
  if (!alone) return rows
  return (
    <ListGroup heading={episode.title} typedHeading>
      {rows}
      <NumberRow id="ep-target" label={RUNTIME_TARGET_LABEL} unit="minutes" value={acts.typed.target} placeholder={NONE} min={1} max={MAX_TARGET_MINUTES} onChange={acts.target} />
    </ListGroup>
  )
}
