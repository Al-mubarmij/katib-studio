/** A voice note's own length, and the same sound with an index (C9-3). */
import { describe, expect, it } from 'vitest'
import { asMp4, oggSeconds } from './oggOpus'

const letters = (text: string) => [...text].map((letter) => letter.charCodeAt(0))
/** One page: its samples so far, and its packets as `[size, whole?]`, a packet cut at the page's end going on in the next. */
function page(samples: number, parts: readonly (readonly number[])[], goesOn = false): number[] {
  const table = parts.flatMap((part, at) => {
    const full = Array.from({ length: Math.floor(part.length / 255) }, () => 255)
    return goesOn && at === parts.length - 1 ? full : [...full, part.length % 255]
  })
  const count = Array.from({ length: 8 }, (_, at) => Math.floor(samples / 256 ** at) % 256)
  return [...letters('OggS'), 0, 0, ...count, ...Array.from({ length: 12 }, () => 0), table.length, ...table, ...parts.flat()]
}
/** 20 ms, one frame (SILK, configuration 1). */
const packet = (size: number, fill: number) => [1 << 3, ...Array.from({ length: size - 1 }, () => fill)]
const HEAD = [...letters('OpusHead'), 1, 1, 56, 1, 0x80, 0xbb, 0, 0, 0, 0, 0]
const TAGS = [...letters('OpusTags'), 0, 0, 0, 0, 0, 0, 0, 0]
const long = packet(510 + 40, 7)
const note = new Uint8Array([
  ...page(0, [HEAD]),
  ...page(0, [TAGS]),
  ...page(960, [packet(30, 1), long.slice(0, 510)], true),
  ...page(960 * 3 - 0, [long.slice(510), packet(20, 3)]),
])

describe('a voice note in an Ogg file', () => {
  it('says how long it is on its last page, less what comes before the first word', () => {
    expect(oggSeconds(note)).toBeCloseTo((960 * 3 - 312) / 48_000, 6)
    expect(oggSeconds(new Uint8Array(letters('ID3 not a note of this kind at all')))).toBeNull()
    expect(oggSeconds(new Uint8Array(0))).toBeNull()
  })

  it('is the same packets in an MP4, each with its place', () => {
    const mp4 = asMp4(note)!
    const read = (from: number) => new DataView(mp4.buffer).getUint32(from)
    const at = (name: string) => new TextDecoder('latin1').decode(mp4).indexOf(name) + 4
    // Three packets, the middle one joined again where the page had cut it.
    expect([read(at('stsz') + 8), read(at('stsz') + 12), read(at('stsz') + 16), read(at('stsz') + 20)]).toEqual([3, 30, 550, 20])
    expect([read(at('stts') + 4), read(at('stts') + 8), read(at('stts') + 12)]).toEqual([1, 3, 960])
    const sound = read(at('stco') + 8)
    expect(sound).toBe(at('mdat'))
    expect([...mp4.subarray(sound, sound + 30)]).toEqual(packet(30, 1))
    expect([...mp4.subarray(sound + 30, sound + 580)]).toEqual(long)
    expect(mp4.length).toBe(sound + 600)
    // The note's length, and what is skipped at its start.
    expect([read(at('elst') + 8), read(at('elst') + 12)]).toEqual([960 * 3 - 312, 312])
    // Every box is as long as it says.
    let box = 0
    for (; box < mp4.length; ) box += read(box)
    expect(box).toBe(mp4.length)
    expect(asMp4(new Uint8Array([1, 2, 3]))).toBeNull()
  })
})
