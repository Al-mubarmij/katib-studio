/**
 * AN EPISODE'S FACTS (ADR 0238): its stage, its season, its number, what it is, the length it is
 * aimed at and why it is in the show. The Inspector shows them for the row selected in the table
 * of episodes, and with an episode open they stand among the document's own, there and in a
 * phone's Properties.
 *
 * A number that is counted stands in its field as the Pace field shows the pace it would count
 * at: it is there, and it is not something the writer typed.
 *
 * Precedent: `reference/patterns/episodes-in-a-table.md` (Baserow's episode record, Apple's
 * season, number and type), in the Inspector's own rows.
 */
import { Suspense, lazy, useId, useRef, type ReactNode } from 'react'
import { MAX_TARGET_MINUTES, runtimeTargetOf, setSequenceStep, setTargetMinutes } from '@katib/core'
import { MAX_EPISODE_NUMBER, setEpisodeNumber, setEpisodeType, setSeason, setStage, type EpisodeType } from '@katib/core/episodes'
import { EPISODE_STAGES } from '@katib/packs/podcast'
import { Bidi, autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useAutoGrow } from '@/shared/autoGrow'
import { useWrites } from '@/shared/projectLimit'
import { RUNTIME_TARGET_LABEL } from '../RuntimeTargetPointer'
import type { TypePage, TypeRowProps } from '../typeParts'
import { isGuest } from './guest'
import { inView, NONE, TYPE_CHOICES, useShow, type Episode, type Show } from './show'
import './podcast.css'

export const GuestRow = lazy(() => import('./GuestRow').then((m) => ({ default: m.GuestRow })))
const GuestEpisodes = lazy(() => import('./GuestRow').then((m) => ({ default: m.GuestEpisodes })))
const PhoneRows = lazy(() => import('./PhoneEpisodeFacts').then((m) => ({ default: m.PhoneEpisodeRows })))

/** What the writer can change about one episode, for a desk's fields and a phone's alike. */
export const actsOn = (show: Show, { id, doc }: Episode) => ({
  stage: (stageId: string) => show.change(id, (cur) => setStage(cur, stageId, EPISODE_STAGES, show.episodes.map((episode) => episode.doc))),
  season: (season: number | null) => show.change(id, (cur) => setSeason(cur, season), 'season'),
  number: (number: number | null) => show.change(id, (cur) => setEpisodeNumber(cur, number), 'number'),
  type: (type: string) => show.change(id, (cur) => setEpisodeType(cur, type === 'full' ? null : (type as EpisodeType))),
  target: (minutes: number | null) =>
    show.change(
      id,
      (cur) => {
        const target = setTargetMinutes(runtimeTargetOf(cur), minutes)
        if (target === cur.target) return cur
        const { target: _was, ...rest } = cur
        return target ? { ...rest, target } : rest
      },
      'target',
    ),
  reason: (reason: string) => show.change(id, (cur) => setSequenceStep(cur, { reason }), 'reason'),
  typed: { season: doc.season, number: doc.episodeNumber, target: runtimeTargetOf(doc)?.minutes },
})

/** The episode's stage, chosen in its row of the table and in the Inspector. */
export function StageSelect({ show, episode, id, label, tabIndex }: { show: Show; episode: Episode; id?: string; label?: string; tabIndex?: number }) {
  const edits = useWrites()
  return (
    <select id={id} aria-label={label} tabIndex={tabIndex} className="w-value ed-insp-select" value={episode.stage.id} {...edits.choose((event) => actsOn(show, episode).stage(event.target.value))}>
      {EPISODE_STAGES.map((stage) => (
        <option key={stage.id} value={stage.id}>
          {stage.label}
        </option>
      ))}
    </select>
  )
}

function Row({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="ed-insp-row">
      {htmlFor ? (
        <label className="w-label ed-insp-key" htmlFor={htmlFor}>
          {label}
        </label>
      ) : (
        <span className="w-label ed-insp-key">{label}</span>
      )}
      {children}
    </div>
  )
}

function NumberField({ id, value, counted, max, onChange }: { id: string; value: number | undefined; counted: string; max: number; onChange: (value: number | null) => void }) {
  const edits = useWrites()
  return (
    <input
      id={id}
      className="w-value ed-insp-number"
      type="number"
      inputMode="numeric"
      min={1}
      max={max}
      step={1}
      placeholder={counted}
      value={value ?? ''}
      {...edits.type((event) => {
        const typed = event.target.value.trim()
        onChange(typed === '' ? null : Number(typed))
      })}
    />
  )
}

function DeskRows({ show, episode }: { show: Show; episode: Episode }) {
  const edits = useWrites()
  const id = useId()
  const acts = actsOn(show, episode)
  return (
    <>
      <Row label="Stage" htmlFor={`${id}-stage`}>
        <StageSelect show={show} episode={episode} id={`${id}-stage`} />
      </Row>
      <Row label="Season" htmlFor={`${id}-season`}>
        <NumberField id={`${id}-season`} value={acts.typed.season} counted="1" max={MAX_EPISODE_NUMBER} onChange={acts.season} />
      </Row>
      {episode.number === null ? null : (
        <Row label="Number" htmlFor={`${id}-number`}>
          <NumberField id={`${id}-number`} value={acts.typed.number} counted={String(episode.number)} max={MAX_EPISODE_NUMBER} onChange={acts.number} />
        </Row>
      )}
      <Row label="Type" htmlFor={`${id}-type`}>
        <select id={`${id}-type`} className="w-value ed-insp-select" value={episode.type ?? 'full'} {...edits.choose((event) => acts.type(event.target.value))}>
          {TYPE_CHOICES.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </select>
      </Row>
      <Suspense fallback={null}>
        <GuestRow show={show} episode={episode} />
      </Suspense>
    </>
  )
}

function Reason({ show, episode, labelledBy }: { show: Show; episode: Episode; labelledBy: string }) {
  const edits = useWrites()
  const ref = useRef<HTMLTextAreaElement>(null)
  useAutoGrow(ref, [episode.reason])
  return (
    <textarea
      aria-labelledby={labelledBy}
      className="ed-input ed-input--well ep-reason"
      rows={2}
      ref={ref}
      {...autoDir(episode.reason)}
      value={episode.reason}
      {...edits.type((event) => actsOn(show, episode).reason(event.target.value))}
    />
  )
}

/** The facts of the row selected in the table of episodes; of the show, while none is. */
export function EpisodeFacts({ push }: { push?: (page: TypePage) => void }) {
  const show = useShow()
  const { projectLanguage } = useStudio()
  const id = useId()
  const episode = inView(show).find((shown) => shown === show.selected)
  if (!episode)
    return (
      <section className="ed-insp-card" aria-label="Podcast">
        <h3 className="w-card-title ed-insp-card-title">Podcast</h3>
        <Row label="Language">
          <span className="w-value ed-insp-val">{projectLanguage.label}</span>
        </Row>
        <Row label="Episodes">
          <span className="w-value ed-insp-val">{show.episodes.length}</span>
        </Row>
      </section>
    )
  if (push) return <PhoneFacts show={show} episode={episode} push={push} alone />
  const acts = actsOn(show, episode)
  return (
    <>
      <section className="ed-insp-card" aria-label="Episode" key={episode.id}>
        <h3 className="w-card-title ed-insp-card-title">Episode</h3>
        <div className="w-subject ed-insp-section-name">
          <Bidi>{episode.title}</Bidi>
        </div>
        <DeskRows show={show} episode={episode} />
        <Row label={RUNTIME_TARGET_LABEL} htmlFor={`${id}-target`}>
          <span className="w-value ed-insp-val ed-insp-target">
            <NumberField id={`${id}-target`} value={acts.typed.target} counted={NONE} max={MAX_TARGET_MINUTES} onChange={acts.target} />
            <span className="w-meta ed-insp-unit">minutes</span>
          </span>
        </Row>
      </section>
      <section className="ed-insp-card" aria-labelledby={`${id}-why`}>
        <h3 id={`${id}-why`} className="w-card-title ed-insp-card-title">
          Why this one is here
        </h3>
        <Reason key={episode.id} show={show} episode={episode} labelledBy={`${id}-why`} />
      </section>
    </>
  )
}

export interface PhoneFactsProps {
  show: Show
  episode: Episode
  push: (page: TypePage) => void
  /** Not among the document's own rows, so its title and its length's goal are here too. */
  alone?: boolean
}

function PhoneFacts(props: PhoneFactsProps) {
  return (
    <Suspense fallback={null}>
      <PhoneRows {...props} />
    </Suspense>
  )
}

/** The same facts among the open episode's own. */
export function EpisodeRows({ document, push }: TypeRowProps) {
  const show = useShow()
  const id = useId()
  const episode = show.episodes.find((one) => one.id === document.id)
  if (!episode || !show.ready) return null
  if (push) return <PhoneFacts show={show} episode={episode} push={push} />
  return (
    <>
      <DeskRows show={show} episode={episode} />
      <div className="ed-insp-row">
        <span id={`${id}-why`} className="w-label ed-insp-key">
          Why this one is here
        </span>
        <Reason show={show} episode={episode} labelledBy={`${id}-why`} />
      </div>
    </>
  )
}

/** The episodes a guest has been on, among the rows of their page. */
export function GuestRows({ document, format, push }: TypeRowProps) {
  return isGuest(format.id) ? (
    <Suspense fallback={null}>
      <GuestEpisodes id={document.id} push={push} />
    </Suspense>
  ) : null
}
