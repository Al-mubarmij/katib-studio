/**
 * A KEPT READ, in the Inspector (VD-8, ADR 0257): how long the section took read aloud, and the
 * whole, beside the two clocks of ADR 0015 and never in their place. A measurement: it has no
 * target, no colour and no comparison. The Document card's has the pace it was read at, which the
 * writer can take as their own, and Clear timings.
 *
 * There only where a read was kept, and fetched then (ADR 0129's budget). A phone's Properties
 * draw the same facts (`pages/phone/phoneYourRead.tsx`).
 *
 * Precedent: `reference/patterns/timing-a-rehearsal.md` (PowerPoint's time under each slide, and
 * its Clear Timings), in the Inspector's own rows.
 */
import { Suspense, lazy, useId, type ReactNode } from 'react'
import {
  MAX_PACE_WPM,
  MIN_PACE_WPM,
  formatSeconds,
  isUsablePace,
  readChanged,
  readTotal,
  sectionReadOf,
  withRead,
  type CommentAuthor,
  type Section,
  type SectionRead,
} from '@katib/core'
import { Bidi } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { useWrites } from '@/shared/projectLimit'
import { Tooltip } from '@/shared/Tooltip'

/** Whose kept read this is, wherever one shows: the writer's own, or, in a shared project, the
 *  person who last kept one. */
const whoseRead = (by: CommentAuthor | undefined, me: CommentAuthor | null): ReactNode =>
  by && by.id !== me?.id ? <><Bidi>{by.name}</Bidi>’s read</> : 'Your read'

/** The same, over the Outline's column. */
export function WhoseRead({ by }: { by: CommentAuthor | undefined }) {
  return whoseRead(by, useStudio().liveMe)
}

/** A section's time, and that its words are no longer the ones read. */
export const readTime = (section: Section, read: SectionRead): string =>
  `${formatSeconds(read.seconds)}${readChanged(section, read) ? ' · changed since' : ''}`

export interface ReadFact {
  label: ReactNode
  value: string
}

/** A section's own time. */
export function useSectionRead(section: Section): ReadFact | null {
  const { liveMe } = useStudio()
  const read = sectionReadOf(section)
  if (!read) return null
  return { label: whoseRead(read.by, liveMe), value: readTime(section, read) }
}

export interface ReadAct {
  label: string
  /** Why it is off, or null. */
  why: string | null
  /** It changes the project, so a role may keep the reader from it. */
  writes?: boolean
  run: () => void
}

/** The whole read: its time and day, the pace it was read at, and what can be done with it. */
export function useDocumentRead(): (ReadFact & { pace: string; acts: readonly ReadAct[] }) | null {
  const { activeDocument, applyDocumentOperation, liveMe, showNotice } = useStudio()
  const { pace, setPreferences } = usePreferences()
  const read = activeDocument && readTotal(activeDocument)
  if (!read) return null
  const label = whoseRead(read.by, liveMe)
  const day = new Date(`${read.on}T00:00`)
  const mine = !read.by || read.by.id === liveMe?.id
  const usePace: ReadAct = {
    label: 'Use as my pace',
    why: !isUsablePace(read.wpm)
      ? `A pace is from ${MIN_PACE_WPM} to ${MAX_PACE_WPM} words a minute.`
      : pace.speakingWpm === read.wpm
        ? 'This is your pace now.'
        : null,
    run: () => {
      const before = pace.speakingWpm
      setPreferences({ speakingWpm: read.wpm })
      showNotice({
        ...infoNotice(`Your speaking pace is ${read.wpm} words a minute.`),
        action: { label: 'Undo', run: () => setPreferences({ speakingWpm: before }) },
      })
    },
  }
  return {
    label,
    value: `${formatSeconds(read.seconds)}${
      Number.isNaN(day.getTime()) ? '' : ` · ${day.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}`
    }`,
    pace:
      read.sections === read.of
        ? `At ${read.wpm} words a minute.`
        : `${read.sections} of ${read.of} sections, at ${read.wpm} words a minute.`,
    acts: [
      ...(mine ? [usePace] : []),
      { label: 'Clear timings', why: null, writes: true, run: () => applyDocumentOperation((doc) => withRead(doc, {}, '')) },
    ],
  }
}

function ReadRow({ label, value }: ReadFact) {
  return (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">{label}</span>
      <span className="w-value ed-insp-val">{value}</span>
    </div>
  )
}

function SectionRead({ section }: { section: Section }) {
  const read = useSectionRead(section)
  return read && <ReadRow {...read} />
}

function DocumentRead() {
  const read = useDocumentRead()
  const id = useId()
  const edits = useWrites()
  if (!read) return null
  return (
    <>
      <ReadRow {...read} />
      <div className="ed-insp-row">
        <span id={id} className="w-label ed-insp-key">
          {read.pace}
        </span>
        <div className="ed-reel-val">
          {read.acts.map(({ label, why, writes, run }) => (
            <Tooltip key={label} label={why ?? undefined}>
              <button type="button" className="ed-control" aria-disabled={why !== null || undefined} {...(writes ? edits.press(run) : { onClick: () => why === null && run() })} aria-describedby={writes ? edits.described(id) : id}>
                {label}
              </button>
            </Tooltip>
          ))}
        </div>
      </div>
    </>
  )
}

/** The recording of the read (VD-9), under its time. */
const KeptRecording = lazy(() => import('./KeptRecording'))

/** The section's, or with none the document's. */
export default function KeptRead({ section }: { section?: Section }) {
  return (
    <>
      {section ? <SectionRead section={section} /> : <DocumentRead />}
      <Suspense>
        <KeptRecording section={section} />
      </Suspense>
    </>
  )
}
