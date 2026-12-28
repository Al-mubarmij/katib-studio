/**
 * HEARING THE READ BACK, in the Inspector (VD-9, ADR 0257): beside a section's kept time, the
 * recording of it, with Play; on the Document card its length and Clear recording. The sound is
 * the writer's own, on this device (`recordingsStore.ts`), so what is drawn is what is found
 * there, whoever kept the times.
 *
 * Fetched where the document was read or recorded (ADR 0129's budget). A phone's Properties draw
 * the same facts (`pages/phone/phoneKeptRecording.tsx`).
 *
 * Precedent: `reference/patterns/recording-a-read.md` (PowerPoint's sound icon on a slide, its
 * Play, and its Clear), in the Inspector's own rows.
 */
import { useEffect, useRef, useState } from 'react'
import { formatSeconds, readChanged, sectionReadOf, wordsMark, type Section, type StudioDocument } from '@katib/core'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { PauseIcon, PlayTriangleIcon } from '@/shared/onDemand/playerIcons'
import type { RecordedSection, Recording } from '@/shared/persistence/recordingsStore'
import { useStudioStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { Tooltip } from '@/shared/Tooltip'

const DAY_MS = 24 * 60 * 60 * 1000

/** The documents this tab has looked over for sounds left behind. */
const lookedOver = new Set<string>()

/** Lets the sound go of a section that is in the document and its Cuts no more. Only in a
 *  document nothing changed in for a day, so no Undo here can still bring the section back. */
async function letLeftoversGo(storage: StudioStorage, doc: StudioDocument): Promise<void> {
  if (lookedOver.has(doc.id) || !(Date.now() - Date.parse(doc.updatedAt) > DAY_MS)) return
  lookedOver.add(doc.id)
  const here = new Set([...doc.sections, ...storage.cuts.listCuts(doc.id).map((cut) => cut.section)].map(({ id }) => id))
  const store = await storage.recordings.open(storage.live.withoutAccount(doc.id))
  await store.drop(doc.id, (sectionId) => !here.has(sectionId))
}

/** The open document's recording, read again whenever one is kept or taken away. */
function useRecording(): Recording | null {
  const { activeDocument } = useStudio()
  const storage = useStudioStorage()
  const documentId = activeDocument?.id ?? ''
  const [found, setFound] = useState<Recording | null>(null)
  const latest = useRef(activeDocument)
  latest.current = activeDocument
  useEffect(() => {
    let here = true
    const read = async () => {
      const store = await storage.recordings.open(storage.live.withoutAccount(documentId))
      const recording = await store.get(documentId)
      if (here) setFound(recording)
    }
    const again = () => void read().catch(() => {})
    again()
    if (latest.current) letLeftoversGo(storage, latest.current).catch(() => {})
    const stop = storage.changes.watch(({ store }) => store === 'recordings' && again())
    return () => {
      here = false
      stop()
    }
  }, [storage, documentId])
  return found?.documentId === documentId ? found : null
}

export interface SoundFact {
  value: string
  playing: boolean
  playOrPause: () => void
}

/** One section's recording: its time, and Play. It stops when this is no longer shown. */
export function useSectionSound(section: Section): SoundFact | null {
  const { showNotice } = useStudio()
  const storage = useStudioStorage()
  const recording = useRecording()
  const sound = recording && Object.hasOwn(recording.sections, section.id) ? recording.sections[section.id] : undefined
  const documentId = recording?.documentId
  const [playing, setPlaying] = useState(false)
  const [player, setPlayer] = useState<Player | null>(null)

  // The sound is at hand before Play is shown: Safari plays only what a press itself starts.
  useEffect(() => {
    if (documentId === undefined || !sound) return
    let here = true
    let mine: Player | undefined
    void storage.recordings
      .open(storage.live.withoutAccount(documentId))
      .then((store) => store.pieces(documentId, section.id))
      .catch(() => [])
      .then((pieces) => {
        if (!here) return
        mine = new Player(pieces, sound, setPlaying, () => showNotice(errorNotice('Sorry, the recording could not be played.')))
        setPlayer(mine)
      })
    return () => {
      here = false
      mine?.close()
      setPlayer(null)
      setPlaying(false)
    }
  }, [storage, documentId, section.id, sound, showNotice])

  if (!sound || !player) return null
  const read = sectionReadOf(section)
  // Said once: beside the kept time, where that says it already.
  const changed = wordsMark(section.body) !== sound.mark && !(read && readChanged(section, read))
  return {
    value: `${formatSeconds(sound.seconds)}${changed ? ' · changed since' : ''}`,
    playing,
    playOrPause: () => player.playOrPause(),
  }
}

/** The channel one voice asks another to pause on (`readAloud/reader.ts`, `readRecorder.ts`). */
const VOICE_CHANNEL = 'katib-read-aloud'

/** One sound of one or more pieces, played as one. */
class Player {
  private readonly audio = new Audio()
  private readonly urls: string[]
  private readonly channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(VOICE_CHANNEL) : null
  private at = 0

  constructor(pieces: ArrayBuffer[], { type }: RecordedSection, tell: (playing: boolean) => void, failed: () => void) {
    this.urls = pieces.map((piece) => URL.createObjectURL(new Blob([piece], { type })))
    const { audio } = this
    this.load(0)
    audio.onplay = () => tell(true)
    audio.onpause = () => tell(false)
    audio.onended = () => {
      const more = this.at + 1 < this.urls.length
      this.load(more ? this.at + 1 : 0)
      if (more) this.play()
      else tell(false)
    }
    this.failed = () => {
      tell(false)
      failed()
    }
    if (this.channel) this.channel.onmessage = () => audio.pause()
  }

  private readonly failed: () => void

  private load(at: number): void {
    this.at = at
    if (this.urls[at]) this.audio.src = this.urls[at]
  }

  private play(): void {
    this.audio.play().catch((error: unknown) => {
      // Paused before it began is not a failure.
      if ((error as Partial<Error> | null)?.name !== 'AbortError') this.failed()
    })
  }

  playOrPause(): void {
    if (!this.audio.paused) return this.audio.pause()
    this.channel?.postMessage('playing')
    this.play()
  }

  close(): void {
    this.audio.pause()
    this.audio.removeAttribute('src')
    this.channel?.close()
    for (const url of this.urls) URL.revokeObjectURL(url)
  }
}

/** The whole recording: its length, and Clear, which Undo takes back. */
export function useDocumentSound(): { value: string; clear: () => void } | null {
  const { showNotice } = useStudio()
  const storage = useStudioStorage()
  const recording = useRecording()
  if (!recording) return null
  const { documentId } = recording
  const clear = async () => {
    const store = await storage.recordings.open(storage.live.withoutAccount(documentId))
    const whole = await store.whole(documentId)
    if (!whole) return
    await store.remove((each) => each.documentId === documentId)
    showNotice({ ...infoNotice('Recording cleared.'), action: { label: 'Undo', run: () => void store.keep(whole).catch(() => showNotice(errorNotice('Sorry, the recording could not be kept.'))) } })
  }
  return {
    value: formatSeconds(Object.values(recording.sections).reduce((sum, { seconds }) => sum + seconds, 0)),
    clear: () => void clear(),
  }
}

function SectionSound({ section }: { section: Section }) {
  const sound = useSectionSound(section)
  if (!sound) return null
  const label = sound.playing ? 'Pause' : 'Play'
  return (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">Recording</span>
      <div className="ed-reel-val">
        <span className="w-value">{sound.value}</span>
        <Tooltip label={label}>
          <button type="button" className="ed-control" aria-label={label} onClick={sound.playOrPause}>
            {sound.playing ? <PauseIcon /> : <PlayTriangleIcon />}
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

function DocumentSound() {
  const sound = useDocumentSound()
  if (!sound) return null
  return (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">Recording</span>
      <div className="ed-reel-val">
        <span className="w-value">{sound.value}</span>
        <button type="button" className="ed-control" onClick={sound.clear}>
          Clear recording
        </button>
      </div>
    </div>
  )
}

/** The section's, or with none the document's. */
export default function KeptRecording({ section }: { section?: Section }) {
  return section ? <SectionSound key={section.id} section={section} /> : <DocumentSound />
}
