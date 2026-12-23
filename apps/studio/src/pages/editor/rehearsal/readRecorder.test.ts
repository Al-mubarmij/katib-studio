/**
 * The recorder of a read (ADR 0257 VD-9), told what core's rehearsal does with a microphone and a
 * MediaRecorder that write down what is done to them. What a browser really records is
 * `e2e/recording.spec.ts`'s to prove.
 */
import { beginRehearsal, endSection, goToRehearsed, pauseRehearsal, repeatSection, resumeRehearsal, type Rehearsal } from '@katib/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ReadRecorder } from './readRecorder'

let made: FakeRecorder[] = []
let tracks: FakeTrack[] = []
let kinds: string[] = []
/** The browser hands over a file with no sound in it. */
let nothing = false
/** The browser will not start its recorder. */
let refuses = false

class FakeTrack {
  stopped = false
  onended: (() => void) | null = null
  onmute: (() => void) | null = null
  stop() {
    this.stopped = true
  }
}

class FakeRecorder extends EventTarget {
  static isTypeSupported = (kind: string) => kinds.includes(kind)
  state = 'inactive'
  readonly acts: string[] = []
  readonly mimeType: string
  readonly number: number
  constructor(_: unknown, options: { mimeType?: string }) {
    super()
    this.mimeType = options.mimeType ?? ''
    this.number = made.push(this)
  }
  private act(name: string, state: string) {
    this.acts.push(name)
    this.state = state
  }
  start = () => {
    if (refuses) throw new DOMException('', 'NotSupportedError')
    this.act('start', 'recording')
  }
  pause = () => this.act('pause', 'paused')
  resume = () => this.act('resume', 'recording')
  stop = () => {
    this.act('stop', 'inactive')
    this.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob([`<${this.number}>`.padEnd(nothing ? 100 : 1000)]) }))
    this.dispatchEvent(new Event('stop'))
  }
}

const takeTheMicrophone = () => {
  const track = new FakeTrack()
  tracks.push(track)
  return Promise.resolve({ getAudioTracks: () => [track], getTracks: () => [track] })
}

beforeEach(() => {
  made = []
  tracks = []
  kinds = ['audio/webm;codecs=opus', 'audio/mp4']
  nothing = false
  refuses = false
  vi.stubGlobal('MediaRecorder', FakeRecorder)
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn(takeTheMicrophone) } })
})

/** Next, as the rehearsal does it: this section's time, and the next one's begun. */
const nextTo = (section: string, read: Rehearsal, now: number) => goToRehearsed(endSection(read, 'words', now), section, now)
const heard = async (recorder: ReadRecorder, { ended }: Rehearsal) =>
  Object.fromEntries(
    Object.entries(await recorder.recorded(ended)).map(([id, { seconds, pieces }]) => [id, [seconds, pieces.map((piece) => new TextDecoder().decode(piece).trim()).join('')]]),
  )

describe('the recorder of a read', () => {
  it('gives each section its own sound, and a repeated one its newest', async () => {
    const recorder = new ReadRecorder(() => {})
    await recorder.open()
    let read = beginRehearsal('a', 0)
    const go = (next: Rehearsal, over = false) => {
      read = next
      recorder.follow(read, over)
    }
    go(read)
    go(nextTo('b', read, 4000))
    expect(made.map(({ acts }) => acts)).toEqual([['start', 'stop'], ['start']])
    go(repeatSection(read, 6000))
    go(nextTo('c', read, 9000))
    expect(await heard(recorder, read)).toEqual({ a: [4, '<1>'], b: [3, '<3>'] })
  })

  it('a pause holds the sound, and leaves nothing in it', async () => {
    const recorder = new ReadRecorder(() => {})
    await recorder.open()
    let read = beginRehearsal('a', 0)
    recorder.follow(read, false)
    recorder.follow((read = pauseRehearsal(read, 2000)), false)
    recorder.follow((read = resumeRehearsal(read, 60_000)), false)
    recorder.follow((read = nextTo('b', read, 61_000)), false)
    expect(made[0]!.acts).toEqual(['start', 'pause', 'resume', 'stop'])
    expect(await heard(recorder, read)).toEqual({ a: [3, '<1>'] })
  })

  it('lets go of the microphone with the question up, and goes on in the same section when it is taken again', async () => {
    const recorder = new ReadRecorder(() => {})
    await recorder.open()
    let read = beginRehearsal('a', 0)
    recorder.follow(read, false)
    recorder.follow((read = pauseRehearsal(read, 2000)), true)
    expect(tracks[0]!.stopped).toBe(true)
    expect(recorder.held).toBe(false)
    expect(recorder.recordedAny).toBe(true)

    await recorder.open()
    recorder.follow((read = resumeRehearsal(read, 9000)), false)
    recorder.follow((read = nextTo('b', read, 11_000)), false)
    expect(await heard(recorder, read)).toEqual({ a: [4, '<1><2>'] })
  })

  it('a piece with no sound in it, a microphone gone as the section began, is not kept', async () => {
    const recorder = new ReadRecorder(() => {})
    await recorder.open()
    let read = beginRehearsal('a', 0)
    recorder.follow(read, false)
    recorder.follow((read = nextTo('b', read, 4000)), false)
    nothing = true
    tracks[0]!.onended?.()
    recorder.follow((read = nextTo('c', read, 9000)), false)
    expect(await heard(recorder, read)).toEqual({ a: [4, '<1>'] })
  })

  it('tells of a microphone that went away, once, and of its own letting go never', async () => {
    const lost = vi.fn()
    const recorder = new ReadRecorder(lost)
    await recorder.open()
    tracks[0]!.onmute?.()
    tracks[0]!.onended?.()
    expect(lost).toHaveBeenCalledTimes(1)
    expect(recorder.held).toBe(false)
    await recorder.open()
    recorder.close()
    tracks[1]!.onended?.()
    expect(lost).toHaveBeenCalledTimes(1)
    expect(tracks[1]!.stopped).toBe(true)
  })

  it('a recorder that breaks is a microphone lost, and what was read before it is kept', async () => {
    const lost = vi.fn()
    const recorder = new ReadRecorder(lost)
    await recorder.open()
    let read = beginRehearsal('a', 0)
    recorder.follow(read, false)
    recorder.follow((read = nextTo('b', read, 4000)), false)
    made[1]!.dispatchEvent(new Event('error'))
    expect(lost).toHaveBeenCalledTimes(1)
    expect(recorder.held).toBe(false)
    expect(await heard(recorder, read)).toEqual({ a: [4, '<1>'] })
  })

  it('a recorder that will not start is a microphone lost, and the keeping does not wait for it', async () => {
    const lost = vi.fn()
    const recorder = new ReadRecorder(lost)
    await recorder.open()
    let read = beginRehearsal('a', 0)
    recorder.follow(read, false)
    refuses = true
    recorder.follow((read = nextTo('b', read, 4000)), false)
    expect(lost).toHaveBeenCalledTimes(1)
    expect(tracks[0]!.stopped).toBe(true)
    recorder.follow((read = nextTo('c', read, 9000)), false)
    expect(await heard(recorder, read)).toEqual({ a: [4, '<1>'] })
  })

  it('a microphone allowed after the rehearsal closed is let go at once', async () => {
    const recorder = new ReadRecorder(() => {})
    const opening = recorder.open()
    recorder.close()
    await opening
    expect(tracks[0]!.stopped).toBe(true)
    expect(recorder.held).toBe(false)
  })

  it.each([
    [['audio/webm;codecs=opus', 'audio/mp4'], 'audio/webm;codecs=opus'],
    [['audio/ogg;codecs=opus'], 'audio/ogg;codecs=opus'],
    [['audio/mp4'], 'audio/mp4'],
    [[], ''],
  ])('asks the browser what it records: %j', async (supported, chosen) => {
    kinds = supported
    const recorder = new ReadRecorder(() => {})
    await recorder.open()
    recorder.follow(beginRehearsal('a', 0), false)
    expect(made[0]!.mimeType).toBe(chosen)
  })

  it('a browser with no recorder says so and is asked for no microphone', async () => {
    vi.stubGlobal('MediaRecorder', undefined)
    await expect(new ReadRecorder(() => {}).open()).rejects.toMatchObject({ name: 'NotSupportedError' })
    expect(tracks).toEqual([])
  })
})
