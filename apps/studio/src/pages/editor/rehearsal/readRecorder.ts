/**
 * THE RECORDER OF A READ (VD-9, ADR 0257): the microphone, and a section's sound from the moment
 * its time starts to the moment Next ends it. No React here and no clock of its own: it is told
 * what the rehearsal does (`follow`), and reads core's seam for it (`rehearsal.ts`): a new `take`
 * is a new part, `since` at null holds it, and a part is kept when its section was given a time.
 *
 * A part is recorded in as many pieces as the microphone was taken in: it is let go when the
 * question is up, and taken again if the writer goes back.
 *
 * Opus where the browser records it, and otherwise what it does record, asked of the browser and
 * never of its name. One channel at about 32 kbit/s, which is speech at 2.4 MB for ten minutes.
 */
import type { EndedSection, Rehearsal } from '@katib/core'
import type { SectionSound } from '@/shared/persistence/recordingsStore'

/** The channel one voice asks another to pause on (`readAloud/reader.ts`). */
export const VOICE_CHANNEL = 'katib-read-aloud'

const KINDS = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4;codecs=opus', 'audio/mp4']
const BITS_A_SECOND = 32_000
/** A smaller piece is a file's head with less than a quarter of a second of sound, if any, which
 *  no browser may play: a microphone taken away as its section began. */
const LEAST_BYTES = 1000

type Piece = Promise<Blob>

interface Part {
  at: string
  take: number
  /** The time its section stood with when the part began. */
  ended: EndedSection | undefined
  pieces: Piece[]
}

export class ReadRecorder {
  private readonly onLost: () => void
  private stream: MediaStream | null = null
  private opening: Promise<void> | null = null
  private recorder: MediaRecorder | null = null
  private part: Part | null = null
  private readonly sounds = new Map<string, { of: EndedSection; pieces: Piece[] }>()
  private closed = false

  /** `onLost`: the microphone went away by itself. */
  constructor(onLost: () => void) {
    this.onLost = onLost
  }

  /** Whether the microphone is this recorder's now. */
  get held(): boolean {
    return this.stream !== null
  }

  /** Whether any of the read was recorded. */
  get recordedAny(): boolean {
    return !!this.part?.pieces.length || [...this.sounds.values()].some(({ pieces }) => pieces.length > 0)
  }

  /** Takes the microphone, where it is not held already. Fails with the browser's own error. */
  open(): Promise<void> {
    this.closed = false
    if (this.stream) return Promise.resolve()
    return (this.opening ??= this.take().finally(() => {
      this.opening = null
    }))
  }

  private async take(): Promise<void> {
    if (typeof MediaRecorder !== 'function' || !navigator.mediaDevices) throw new DOMException('', 'NotSupportedError')
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } })
    if (this.closed) return stopAll(stream)
    this.stream = stream
    const [track] = stream.getAudioTracks()
    if (!track) return
    const lost = () => this.lose(stream)
    track.onended = lost
    // A phone that locks its screen or takes a call mutes the page's microphone: silence, not a read.
    track.onmute = lost
  }

  /** Nothing more can be recorded from this microphone: it is let go, and that is said. */
  private lose(stream: MediaStream): void {
    if (this.stream !== stream) return
    this.letGo()
    this.onLost()
  }

  /** The rehearsal as it now stands; `over` while the question is up. */
  follow(rehearsal: Rehearsal, over: boolean): void {
    const { at, take, ended, since } = rehearsal
    const { part } = this
    const before = this.recorder
    const now = part && ended[part.at]
    const given = part && now && now !== part.ended
    if (!part || given || take !== part.take) {
      this.recorder = null
      if (part && given) {
        this.sounds.set(part.at, { of: now, pieces: [...part.pieces] })
        part.ended = now
      }
      if (take !== part?.take) this.part = { at, take, ended: ended[at], pieces: [] }
    }
    if (since === null) {
      if (this.recorder?.state === 'recording') this.recorder.pause()
    } else if (this.recorder) {
      if (this.recorder.state === 'paused') this.recorder.resume()
    } else this.start()
    // The new part has begun before the last one stops, so no word falls between them.
    if (before && before !== this.recorder && before.state !== 'inactive') before.stop()
    if (over) this.letGo()
  }

  private start(): void {
    const { stream, part } = this
    if (!stream || !part) return
    const mimeType = KINDS.find((kind) => MediaRecorder.isTypeSupported(kind))
    const recorder = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: BITS_A_SECOND })
    const chunks: Blob[] = []
    recorder.addEventListener('dataavailable', ({ data }) => chunks.push(data))
    part.pieces.push(
      new Promise((resolve) => {
        recorder.addEventListener('stop', () => resolve(new Blob(chunks, { type: recorder.mimeType || mimeType })))
      }),
    )
    // A recorder that breaks, or will not start, is a microphone lost: never a dot over silence.
    recorder.addEventListener('error', () => this.lose(stream))
    this.recorder = recorder
    try {
      recorder.start()
    } catch {
      void part.pieces.pop()
      this.recorder = null
      this.lose(stream)
    }
  }

  /** The microphone let go, so its light goes out. What was recorded stays. */
  letGo(): void {
    if (this.recorder && this.recorder.state !== 'inactive') this.recorder.stop()
    this.recorder = null
    if (this.stream) stopAll(this.stream)
    this.stream = null
  }

  close(): void {
    this.closed = true
    this.letGo()
  }

  /** The sound of each section that has its time, as it is to be kept. */
  async recorded(ended: Rehearsal['ended']): Promise<Record<string, SectionSound>> {
    const sections: Record<string, SectionSound> = {}
    for (const [id, time] of Object.entries(ended)) {
      const sound = this.sounds.get(id)
      if (sound?.of !== time) continue
      const pieces = (await Promise.all(sound.pieces)).filter(({ size }) => size >= LEAST_BYTES)
      if (!pieces[0]) continue
      sections[id] = {
        seconds: time.seconds,
        mark: time.mark,
        type: pieces[0].type,
        pieces: await Promise.all(pieces.map((piece) => piece.arrayBuffer())),
      }
    }
    return sections
  }
}

function stopAll(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop()
}
