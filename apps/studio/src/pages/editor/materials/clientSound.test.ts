/** The one recording that plays (ADR 0259 point 4), over a browser's player that is told what to say. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { Sound } from '@/features/session/materialFileActs'
import type * as ClientSound from './clientSound'
import type { Heard } from './clientSound'

const players: Player[] = []
class Player {
  onplay?: () => void; onplaying?: () => void; onpause?: () => void; onended?: () => void; ontimeupdate?: () => void
  onloadedmetadata?: () => void; ondurationchange?: () => void; onerror?: () => void
  duration = NaN; currentTime = 0; readyState = 0; playbackRate = 1; preload = ''; crossOrigin: string | null = null
  attributes = new Map<string, string>()
  constructor() { players.push(this) }
  set src(to: string) { this.attributes.set('src', to) }
  getAttribute = (name: string) => this.attributes.get(name) ?? null
  removeAttribute = (name: string) => { this.attributes.delete(name); if (name === 'crossorigin') this.crossOrigin = null }
  canPlayType = (type: string) => (type === 'audio/nothing' ? '' : 'maybe')
  paused = true
  /** As a browser does: `play` is told once, at the press, and `playing` when there is something to hear. */
  play = vi.fn(() => {
    if (this.paused) this.onplay?.()
    this.paused = false
    if (this.readyState > 0) this.onplaying?.()
    return Promise.resolve()
  })
  pause = vi.fn(() => { this.paused = true; this.onpause?.() })
  /** Its first bytes are here. */
  loads(duration: number) { this.duration = duration; this.readyState = 1; this.onloadedmetadata?.() }
}
let engine: typeof ClientSound
const turn = () => new Promise((done) => setTimeout(done, 0))
const one = (key: string, sound: Sound, type = 'audio/mp4') => ({ key, type, sound: () => Promise.resolve(sound) })
const bytes = { bytes: new ArrayBuffer(3) }

beforeEach(async () => {
  players.length = 0
  vi.stubGlobal('Audio', Player)
  vi.stubGlobal('URL', Object.assign(class extends URL {}, { createObjectURL: vi.fn(() => `blob:${players.length}`), revokeObjectURL: vi.fn() }))
  vi.resetModules()
  engine = await import('./clientSound')
})
afterEach(() => vi.unstubAllGlobals())

/** What a surface that shows `key` hears. */
function hears(key: string) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const heard = {} as Heard
  const Shown = () => {
    for (const each of ['key', 'playing', 'now', 'length', 'speed', 'problem'] as const) Object.assign(heard, { [each]: engine.useHeard(key, (now) => now[each]) })
    return null
  }
  const root = createRoot(document.createElement('div'))
  act(() => root.render(createElement(Shown)))
  return async (what: () => unknown) => {
    await act(async () => { what(); await turn() })
    return { ...heard }
  }
}

describe('a recording', () => {
  it('plays from the second it is asked for, once its first bytes are here', async () => {
    const does = hears('a')
    const call = one('a', bytes)
    expect(await does(() => engine.playThis(call, 860))).toMatchObject({ playing: false, now: 860 })
    expect(await does(() => players[0]!.loads(1507))).toMatchObject({ playing: true, now: 860, length: 1507 })
    expect(players[0]!.currentTime).toBe(860)
    expect(await does(() => engine.playOrPause())).toMatchObject({ playing: false, now: 860 })
    expect(await does(() => engine.seek(5000))).toMatchObject({ now: 1507 })
    expect(await does(() => engine.seek(-3))).toMatchObject({ now: 0 })
  })

  it('asks the browser at the press itself, though nothing has come yet (Safari)', async () => {
    const does = hears('a')
    await does(() => engine.open(one('a', bytes)))
    expect(await does(() => { engine.play(30); expect(players[0]!.play).toHaveBeenCalledOnce() })).toMatchObject({ now: 30 })
    expect(await does(() => players[0]!.loads(60))).toMatchObject({ playing: true, now: 30 })
    // A second press before it came takes the first back.
    await does(() => engine.open(one('b', bytes)))
    await does(() => engine.play())
    await does(() => engine.playOrPause())
    expect(await does(() => players[0]!.loads(60))).toMatchObject({ playing: false })
  })

  it('looks for the end of one that does not say how long it is, and comes back', async () => {
    const does = hears('a')
    await does(() => engine.playThis(one('a', bytes, 'audio/webm'), 12))
    await does(() => players[0]!.loads(Infinity))
    expect(players[0]!.currentTime).toBeGreaterThan(1e6)
    players[0]!.duration = 252
    expect(await does(() => players[0]!.ondurationchange!())).toMatchObject({ length: 252, now: 12, playing: true })
  })

  it('plays from the server as it comes, with the session, and takes the whole file where a part will not do', async () => {
    const does = hears('a')
    const whole = vi.fn(() => Promise.resolve(bytes.bytes))
    await does(() => engine.playThis(one('a', { address: 'https://server/file', whole }), 30))
    const [player] = players
    expect([player!.getAttribute('src'), player!.crossOrigin]).toEqual(['https://server/file', 'use-credentials'])
    await does(() => player!.onerror!())
    expect(whole).toHaveBeenCalledOnce()
    expect([player!.getAttribute('src'), player!.crossOrigin]).toEqual([expect.stringContaining('blob:'), null])
    expect(await does(() => player!.loads(60))).toMatchObject({ playing: true, now: 30 })
  })

  it('gives a voice note its index where the browser misreads how long it is', async () => {
    vi.doMock('@katib/core/oggOpus', () => ({ oggSeconds: () => 252, asMp4: () => new Uint8Array([4]) }))
    const does = hears('a')
    // eslint-disable-next-line @typescript-eslint/unbound-method -- the stub, which has no `this`
    const made = vi.mocked(URL.createObjectURL)
    await does(() => engine.playThis(one('a', { address: 'https://server/note', whole: () => Promise.resolve(bytes.bytes) }, 'audio/ogg'), 200))
    await vi.waitFor(() => expect(made).toHaveBeenCalledTimes(1))
    // Safari's guess: the end would never be heard, and second 200 not at all.
    expect(await does(() => players[0]!.loads(32))).toMatchObject({ playing: false, now: 200, length: null })
    await vi.waitFor(() => expect(made).toHaveBeenCalledTimes(2))
    expect((made.mock.calls[1]![0] as Blob).type).toBe('audio/mp4')
    expect(await does(() => players[0]!.loads(252))).toMatchObject({ playing: true, now: 200, length: 252 })
    // One it reads as it is stays as it came.
    await does(() => engine.playThis(one('b', bytes, 'audio/ogg')))
    await vi.waitFor(() => expect(made).toHaveBeenCalledTimes(3))
    await does(() => players[0]!.loads(251.9))
    expect(made).toHaveBeenCalledTimes(3)
    vi.doUnmock('@katib/core/oggOpus')
  })

  it('says a kind that is not played here, a file that is not to be had, and asks again for that one', async () => {
    const does = hears('a')
    expect(await does(() => engine.open(one('a', bytes, 'audio/nothing')))).toMatchObject({ problem: 'kind' })
    const missing = { key: 'a', type: 'audio/mp4', sound: vi.fn(() => Promise.resolve(null)) }
    await does(() => engine.open(one('b', bytes)))
    expect(await does(() => engine.open(missing))).toMatchObject({ problem: 'missing' })
    await does(() => engine.open(missing))
    expect(missing.sound).toHaveBeenCalledTimes(2)
  })

  it('is one at a time, keeps its speed, and ends a moment after nothing shows it', async () => {
    const does = hears('b')
    const [a, b] = [one('a', bytes), one('b', bytes)]
    const leaveA = engine.show(a)
    await turn()
    players[0]!.loads(60)
    engine.play()
    engine.setSpeed(1.5)
    // Another's controls come up: what plays goes on, until that one is played.
    const leaveB = engine.show(b)
    expect(await does(() => undefined)).toMatchObject({ key: null, playing: false, speed: 1.5 })
    expect(await does(() => engine.playThis(b))).toMatchObject({ key: 'b', now: 0 })
    expect(await does(() => players[0]!.loads(30))).toMatchObject({ playing: true, length: 30 })
    expect(players[0]!.playbackRate).toBe(1.5)
    leaveA()
    leaveB()
    await new Promise((done) => setTimeout(done, 300))
    expect(await does(() => undefined)).toMatchObject({ key: null, playing: false })
    expect(players[0]!.getAttribute('src')).toBeNull()
  })
})
