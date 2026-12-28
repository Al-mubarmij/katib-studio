/**
 * A LINKED PASSAGE HEARD (ADR 0259 point 4): beside a passage's source, where the source is a recording and
 * the passage's line has a time, one press opens the source at the words and plays from there. The desk's
 * act in the Inspector's row, and a phone's row in Properties.
 *
 * Precedent: `reference/patterns/a-recording-played-from-its-transcript.md`. Fetched where a passage's source
 * keeps a file (ADR 0129).
 */
import type { ReactNode } from 'react'
import type { MaterialItem, MaterialPassageLink } from '@katib/core'
import { playerTime, secondsOf } from '@katib/core/timesInWords'
import { recordingType } from '@/shared/clientFile'
import { playThis, useRecorded, type Recorded } from './clientSound'

interface PlaySourceProps {
  link: MaterialPassageLink
  material: MaterialItem
  /** Shows the source at the words. */
  onGo: () => void
  /** The act as its surface draws one. */
  children: (label: string, play: () => void) => ReactNode
}

export function PlaySource(props: PlaySourceProps) {
  const { file, body } = props.material
  const { state, start } = props.link.material
  const seconds = file && state === 'attached' && recordingType(file) ? secondsOf(body, start, file.seconds) : null
  return seconds === null ? null : <Play {...props} seconds={seconds} />
}

function Play({ material, onGo, children, seconds }: PlaySourceProps & { seconds: number }) {
  const recorded: Recorded = useRecorded(material)
  return children(`Play from ${playerTime(seconds)}`, () => {
    playThis(recorded, seconds)
    onGo()
  })
}
