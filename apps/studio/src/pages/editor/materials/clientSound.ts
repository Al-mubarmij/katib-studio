/**
 * THE RECORDING THAT PLAYS (ADR 0259 point 4): one at a time in the studio, whichever page, pane or sheet
 * shows it, so moving from the pane to the full page neither stops it nor starts it twice. It is a file a
 * client sent, kept with a material: played from this device where its bytes are here, and from the server
 * as it comes where they are not (`materialFileActs.ts`, `soundOf`). It asks the studio's other voices to
 * pause as it starts, and pauses when one of them does.
 *
 * It lives as long as something shows its controls, and a moment more; a material taken away, or replaced
 * with another file, takes the sound with it.
 *
 * Fetched with the first recording that is opened (ADR 0129).
 */
import { useMemo, useSyncExternalStore } from 'react'
import type { MaterialItem } from '@katib/core'
import { soundOf, type Sound } from '@/features/session/materialFileActs'
import { useStudio } from '@/features/session/StudioProvider'
import { recordingType } from '@/shared/clientFile'
import { PAST_THE_END } from '@/shared/recordingLength'

/** The channel one voice asks another to pause on (`readAloud/reader.ts`, `rehearsal/KeptRecording.tsx`). */
const VOICE_CHANNEL = 'katib-read-aloud'
/** How long a sound with no controls left on the screen plays on: a page giving way to another. */
const LEFT_MS = 250

export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const
export const STEP = 10

export interface Heard {
  /** The kept file that is loaded. */
  key: string | null
  playing: boolean
  now: number
  /** Its length as the browser has it, or null until it does. */
  length: number | null
  speed: number
  /** Why it does not play: the browser plays none of its kind, or its bytes could not be had. */
  problem: 'kind' | 'missing' | null
}

const NOTHING: Heard = { key: null, playing: false, now: 0, length: null, speed: 1, problem: null }

let heard = NOTHING
const listeners = new Set<() => void>()
const tell = (next: Partial<Heard>) => {
  heard = { ...heard, ...next }
  for (const each of listeners) each()
}

let audio: HTMLAudioElement | null = null
let channel: BroadcastChannel | null = null
let url: string | null = null
/** The same note with an index, for a browser that misreads this one's length (`@katib/core/oggOpus`). */
let indexed: { seconds: number; bytes: Uint8Array } | null = null
/** Its bytes, where it is being played from the server and that did not do. */
let whole: (() => Promise<ArrayBuffer | null>) | null = null
let type = ''
/** The place asked for before the sound could be moved to it. */
let wanted: number | null = null
/** Play was asked for, and the sound has not begun. */
let asked = false
let shown = 0
let leaving: ReturnType<typeof setTimeout> | undefined

const said = (length: number) => (Number.isFinite(length) && length > 0 ? length : null)

function start(): void {
  channel?.postMessage('playing')
  audio!.play().then(
    () => (asked = false),
    // A browser that waits for a press leaves it at its place, with Play.
    () => (asked = false),
  )
}

const isNote = (as: string) => as.startsWith('audio/ogg')

/** A WhatsApp voice note is read by this browser as far as it can be, and with its index where that is wrong. */
async function placeNote(key: string, bytes: ArrayBuffer): Promise<void> {
  const { oggSeconds } = await import('@katib/core/oggOpus')
  if (heard.key !== key) return
  const note = new Uint8Array(bytes)
  const seconds = oggSeconds(note)
  indexed = seconds === null ? null : { seconds, bytes: note }
  if (audio!.canPlayType(type) === '') void withIndex()
  else place(bytes)
}

/** The note again, in an MP4 this time. */
async function withIndex(): Promise<void> {
  const { key } = heard
  const { asMp4 } = await import('@katib/core/oggOpus')
  const mp4 = indexed && asMp4(indexed.bytes)
  if (heard.key !== key) return
  indexed = null
  if (mp4) place(mp4.buffer, 'audio/mp4')
  else tell({ problem: 'kind' })
}

function place(bytes: ArrayBuffer, as = type): void {
  if (url) URL.revokeObjectURL(url)
  url = URL.createObjectURL(new Blob([bytes], { type: as }))
  whole = null
  audio!.removeAttribute('crossorigin')
  audio!.src = url
}

const bring = (bytes: ArrayBuffer): void => (isNote(type) ? void placeNote(heard.key!, bytes) : place(bytes))

function made(): HTMLAudioElement {
  if (audio) return audio
  const sound = new Audio()
  sound.preload = 'metadata'
  if (typeof BroadcastChannel === 'function') {
    channel = new BroadcastChannel(VOICE_CHANNEL)
    channel.onmessage = () => sound.pause()
  }
  // Not the press that only makes room for a sound still on its way (`playThis`).
  sound.onplay = () => sound.getAttribute('src') && tell({ playing: true })
  // A press made before it came is never told again as `play`: the sound itself says it has begun.
  sound.onplaying = () => tell({ playing: true })
  sound.onpause = () => tell({ playing: false, now: sound.currentTime })
  sound.onended = () => tell({ playing: false })
  sound.ontimeupdate = () => {
    if (wanted === null) tell({ now: sound.currentTime })
  }
  const known = () => {
    const length = said(sound.duration)
    // A second would be heard at another's place, and the end not at all.
    if (length !== null && indexed && Math.abs(length - indexed.seconds) > 0.5) {
      wanted ??= heard.now
      return void withIndex()
    }
    // One written as it was recorded says how long it is once its end has been looked for.
    if (length === null) {
      wanted ??= sound.currentTime
      sound.currentTime = PAST_THE_END
      return
    }
    const to = wanted
    wanted = null
    if (to !== null) sound.currentTime = Math.min(to, length)
    tell({ length, ...(to !== null && { now: Math.min(to, length) }) })
    if (asked) start()
  }
  sound.onloadedmetadata = () => {
    sound.playbackRate = heard.speed
    known()
  }
  sound.ondurationchange = () => {
    if (sound.readyState > 0 && heard.length === null && said(sound.duration) !== null) known()
  }
  sound.onerror = () => {
    if (!sound.getAttribute('src')) return
    const { key } = heard
    const all = whole
    whole = null
    if (!all) return tell({ playing: false, problem: 'kind' })
    // Not to be played from there: a server that sends no parts, or a kind that it cannot be sure of.
    wanted ??= heard.now
    asked ||= heard.playing
    void all().then((bytes) => {
      if (heard.key !== key) return
      if (bytes) bring(bytes)
      else tell({ playing: false, problem: 'missing' })
    })
  }
  audio = sound
  return sound
}

function stop(): void {
  audio?.pause()
  audio?.removeAttribute('src')
  if (url) URL.revokeObjectURL(url)
  ;[url, whole, indexed, wanted, asked] = [null, null, null, null, false]
  tell({ ...NOTHING, speed: heard.speed })
}

export interface Recorded {
  key: string
  type: string
  sound: () => Promise<Sound>
}

/** A material's recording. Its file is asked for when something plays it, and not before. */
export function useRecorded({ id, file }: MaterialItem): Recorded {
  const { materialSeam } = useStudio()
  const key = file!.key
  const type = recordingType(file!)!
  return useMemo(() => ({ key, type, sound: () => soundOf(materialSeam, id) }), [key, type, id, materialSeam])
}

/** Loads this one, unless it is loaded already. */
export function open({ key, type: as, sound }: Recorded): void {
  if (heard.key === key && heard.problem !== 'missing') return
  stop()
  const player = made()
  type = as
  tell({ key })
  if (player.canPlayType(as) === '' && !isNote(as)) return tell({ problem: 'kind' })
  void sound().then((found) => {
    if (heard.key !== key) return
    if (!found) return tell({ problem: 'missing' })
    if ('bytes' in found) return bring(found.bytes)
    // A voice note is small, and its length is on its last page: it is had whole.
    if (isNote(as)) return void found.whole().then((bytes) => heard.key === key && (bytes ? bring(bytes) : tell({ problem: 'missing' })))
    whole = found.whole
    // The session goes with it, as with every other request of the project's.
    player.crossOrigin = 'use-credentials'
    player.src = found.address
  })
}

export function seek(to: number): void {
  const at = Math.max(0, Math.min(to, heard.length ?? Infinity))
  tell({ now: at })
  if (audio && heard.length !== null) audio.currentTime = at
  else wanted = at
}

export function play(from?: number): void {
  if (from !== undefined) seek(from)
  asked = true
  if (heard.length !== null) start()
  // Safari plays only what a press starts, and this one's first bytes may come after it: the press itself asks,
  // and it is started from its place once they are here (`known`).
  else audio?.play().catch(() => {})
}

export function pause(): void {
  asked = false
  audio?.pause()
}

export const playOrPause = (): void => (heard.playing || asked ? pause() : play())

export function setSpeed(speed: number): void {
  if (audio) audio.playbackRate = speed
  tell({ speed })
}

/** Something shows this one's controls: loaded, unless another is playing, and let go of a moment after the
 *  last of them has gone. */
export function show(recorded: Recorded): () => void {
  clearTimeout(leaving)
  shown += 1
  if (!heard.playing) open(recorded)
  return () => {
    shown -= 1
    clearTimeout(leaving)
    leaving = setTimeout(() => shown === 0 && stop(), LEFT_MS)
  }
}

/** Play from this second, whichever recording is loaded now. */
export function playThis(recorded: Recorded, from?: number): void {
  open(recorded)
  play(from)
}

const subscribe = (hear: () => void) => {
  listeners.add(hear)
  return () => void listeners.delete(hear)
}

/** What is heard of the recording `key`: at rest, where another is loaded. `of` gives one value and not an
 *  object, so a surface is drawn again only when what it shows is another. */
export function useHeard<T>(key: string, of: (heard: Heard) => T): T {
  return useSyncExternalStore(subscribe, () => of(heard.key === key ? heard : { ...NOTHING, speed: heard.speed }))
}
