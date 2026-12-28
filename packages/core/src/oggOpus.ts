/**
 * A WHATSAPP VOICE NOTE, FOR A BROWSER THAT MISREADS IT (C9-3, ADR 0259 point 4). Opus in an Ogg file has no
 * index: how long it is stands on its last page, and where a second is has to be looked for. Safari plays the
 * file (18.4) but guesses at both from its first pages. Measured in WebKit on 2026-12-28: a note of 240 s was
 * 185 s to it, second 100 played second 115, and the end was never reached.
 *
 * `oggSeconds` is the length the file itself gives. `asMp4` puts the same packets, untouched, in an MP4, whose
 * index says where each one is; nothing is decoded or converted.
 *
 * The forms: Ogg pages, RFC 3533 §6; Opus in Ogg, RFC 7845 §4 and §5; a packet's length, RFC 6716 §3.1; Opus
 * in MP4, https://opus-codec.org/docs/opus_in_isobmff.html §4.3.
 *
 * Pure. Fetched with the first note that is measured or played (ADR 0129).
 */

const RATE = 48_000
/** An Ogg page is no longer than this, so a file's last one begins inside it. */
const PAGE = 65_307

const is = (bytes: Uint8Array, at: number, text: string): boolean => {
  for (let i = 0; i < text.length; i += 1) if (bytes[at + i] !== text.charCodeAt(i)) return false
  return true
}

/** Where a page's body begins, after its table of segments. */
const bodyAt = (bytes: Uint8Array, page: number): number => page + 27 + bytes[page + 26]!

/** The place of `OpusHead`, the first page's one packet; -1 in any other file. */
const headAt = (bytes: Uint8Array): number => (is(bytes, 0, 'OggS') && is(bytes, bodyAt(bytes, 0), 'OpusHead') ? bodyAt(bytes, 0) : -1)

const skipOf = (bytes: Uint8Array, head: number): number => bytes[head + 10]! + bytes[head + 11]! * 256

/** How long an Opus voice note is, in seconds, by its last page; `null` for any other file. */
export function oggSeconds(bytes: Uint8Array): number | null {
  const head = headAt(bytes)
  if (head < 0) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  for (let page = bytes.length - 27; page > 0 && page > bytes.length - PAGE; page -= 1) {
    if (!is(bytes, page, 'OggS')) continue
    const samples = Number(view.getBigInt64(page + 6, true)) - skipOf(bytes, head)
    if (samples > 0) return samples / RATE
  }
  return null
}

/** How many samples a packet holds, by its first byte or two. */
function samplesOf(packet: Uint8Array): number {
  const config = packet[0]! >> 3
  const frame = config < 12 ? [480, 960, 1920, 2880][config & 3]! : config < 16 ? [480, 960][config & 1]! : [120, 240, 480, 960][config & 3]!
  const code = packet[0]! & 3
  return frame * (code === 0 ? 1 : code === 3 ? packet[1]! & 63 : 2)
}

/** Every packet of the file, those cut across pages joined. */
function packetsOf(bytes: Uint8Array): Uint8Array[] {
  const packets: Uint8Array[] = []
  let open: Uint8Array[] = []
  for (let page = 0; page + 27 <= bytes.length && is(bytes, page, 'OggS'); ) {
    let at = bodyAt(bytes, page)
    let from = at
    for (let segment = 0; segment < bytes[page + 26]!; segment += 1) {
      const size = bytes[page + 27 + segment]!
      at += size
      if (size === 255) continue
      open.push(bytes.subarray(from, at))
      packets.push(open.length === 1 ? open[0]! : joined(open))
      open = []
      from = at
    }
    if (from < at) open.push(bytes.subarray(from, at))
    page = at
  }
  return packets
}

function joined(parts: readonly Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let at = 0
  for (const part of parts) {
    all.set(part, at)
    at += part.length
  }
  return all
}

/** An hour's note has 180,000 packets: too many to be handed over one by one, as `u32` takes them. */
const u32s = (values: readonly number[]): Uint8Array => {
  const view = new DataView(new ArrayBuffer(values.length * 4))
  values.forEach((value, at) => view.setUint32(at * 4, value))
  return new Uint8Array(view.buffer)
}
const u32 = (...values: number[]) => u32s(values)
const u16 = (value: number) => new Uint8Array([value >> 8, value])
const text = (value: string) => Uint8Array.from(value, (letter) => letter.charCodeAt(0))
const box = (name: string, ...parts: Uint8Array[]): Uint8Array => {
  const body = joined(parts)
  return joined([u32(body.length + 8), text(name), body])
}
/** The matrix an MP4's sound carries as its picture would: as it is. */
const AS_IT_IS = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)

/** The same voice note in an MP4; `null` for any other file. */
export function asMp4(bytes: Uint8Array): Uint8Array<ArrayBuffer> | null {
  const head = headAt(bytes)
  const seconds = oggSeconds(bytes)
  // A mapping family other than 0 is surround sound, which no phone's note is.
  if (seconds === null || bytes[head + 18] !== 0) return null
  const packets = packetsOf(bytes).slice(2).filter((packet) => packet.length > 0)
  if (packets.length === 0) return null
  const skip = skipOf(bytes, head)
  const channels = bytes[head + 9]!
  const long = Math.round(seconds * RATE)
  const lengths = packets.map(samplesOf)
  const all = lengths.reduce((sum, samples) => sum + samples, 0)
  /** Runs of packets as long as each other. */
  const runs: [number, number][] = []
  for (const samples of lengths) {
    const last = runs.at(-1)
    if (last?.[1] === samples) last[0] += 1
    else runs.push([1, samples])
  }
  const dOps = box('dOps', new Uint8Array([0, channels]), u16(skip), u32(RATE), new Uint8Array([bytes[head + 17]!, bytes[head + 16]!, 0]))
  const entry = box('Opus', u32(0), u16(0), u16(1), u32(0, 0), u16(channels), u16(16), u32(0, RATE * 65_536), dOps)
  const moov = (sound: number) =>
    box(
      'moov',
      box('mvhd', u32(0, 0, 0, RATE, long, 0x10000), u16(0x100), u16(0), u32(0, 0), AS_IT_IS, u32(0, 0, 0, 0, 0, 0, 2)),
      box(
        'trak',
        box('tkhd', u32(3, 0, 0, 1, 0, long, 0, 0, 0), u16(0x100), u16(0), AS_IT_IS, u32(0, 0)),
        // What the coder needs before the first word is not part of the note.
        box('edts', box('elst', u32(0, 1, long, skip, 0x10000))),
        box(
          'mdia',
          box('mdhd', u32(0, 0, 0, RATE, all), u16(0x55c4), u16(0)),
          box('hdlr', u32(0, 0), text('soun'), u32(0, 0, 0), new Uint8Array(1)),
          box(
            'minf',
            box('smhd', u32(0, 0)),
            box('dinf', box('dref', u32(0, 1), box('url ', u32(1)))),
            box(
              'stbl',
              box('stsd', u32(0, 1), entry),
              box('stts', u32(0, runs.length), u32s(runs.flat())),
              box('stsc', u32(0, 1, 1, packets.length, 1)),
              box('stsz', u32(0, 0, packets.length), u32s(packets.map((packet) => packet.length))),
              box('stco', u32(0, 1, sound)),
            ),
          ),
        ),
      ),
    )
  const kind = box('ftyp', text('isom'), u32(0x200), text('isomiso2mp41'))
  return joined([kind, moov(kind.length + moov(0).length + 8), box('mdat', ...packets)]) as Uint8Array<ArrayBuffer>
}
