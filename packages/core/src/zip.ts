/**
 * Katib core — writing a ZIP file, by hand, with nothing behind it.
 *
 * Publish hands somebody a FOLDER of files (ADR 0027), and a folder that survives
 * being emailed is a ZIP. Everything else the studio produces is a single file, so
 * this is the one place that has to know a container format.
 *
 * It is deliberately small and deliberately STORED, not deflated:
 *
 *  · **Stored (method 0) — no compression.** The archive holds a handful of small
 *    text files. Deflate would need either a dependency (core has none, on purpose)
 *    or a compressor written here, and it would buy kilobytes on a file measured in
 *    kilobytes. A stored entry is exactly as valid a ZIP as a deflated one — PKWARE's
 *    APPNOTE lists method 0 first, and every reader supports it.
 *  · **The UTF-8 flag (general purpose bit 11) is set**, which APPNOTE 6.3.10 defines
 *    as "the filename and comment fields for this file MUST be encoded using UTF-8".
 *    Setting it is correct and costs nothing. It is NOT enough on its own, though,
 *    which is why the caller ASCII-slugs entry names before they reach this file: the
 *    three readers that matter disagree in practice — 7-Zip honours the flag, macOS's
 *    own zip writes UTF-8 names *without* setting it (yauzl #84, ZIPFoundation #63),
 *    and Windows Explorer only began writing UTF-8 names in Windows 11 24H2. macOS
 *    also normalises names to NFD where everyone else uses NFC, so an Arabic name can
 *    round-trip byte-for-byte and still compare unequal. The Arabic the writer typed
 *    is carried INSIDE the files, where UTF-8 is unambiguous, rather than in the
 *    entry names, where it is not.
 *  · **Explicit directory entries** are written for every folder, rather than leaving
 *    readers to infer them from the paths. Both forms are legal; the explicit form is
 *    what every mainstream writer emits and it is the one that never surprises a
 *    reader that lists entries without walking them.
 *
 * There is no clock here. The modification time comes from the ISO timestamp the
 * caller already captured for the packet, so the same inputs produce the same bytes.
 */

/** One file in the archive. `path` uses `/` separators and is relative to the root. */
export interface ZipEntry {
  /** e.g. `my-project/01-script/teleprompter.txt`. ASCII is the caller's job. */
  path: string
  content: string | Uint8Array
}

// Made inside the one function that writes, not when the module loads: a constructor
// call at the top of a module is code the bundler must keep wherever the module is
// reachable, and this one is reachable from the studio's start through the core index,
// which only the hand-off (on demand) actually uses (ADR 0129's method).

/* ---- CRC-32 ---------------------------------------------------------------
 * The checksum every ZIP entry carries. The table is built once on first use
 * rather than written out as 256 literals.
 */

let crcTable: Uint32Array | null = null

function crc32Table(): Uint32Array {
  if (crcTable) return crcTable
  const table = new Uint32Array(256)
  for (let index = 0; index < 256; index += 1) {
    let value = index
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    }
    table[index] = value >>> 0
  }
  crcTable = table
  return table
}

/** The CRC-32 of some bytes, as an unsigned 32-bit number. */
export function crc32(bytes: Uint8Array): number {
  const table = crc32Table()
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc = (crc >>> 8) ^ (table[(crc ^ byte) & 0xff] ?? 0)
  }
  return (crc ^ 0xffffffff) >>> 0
}

/* ---- DOS date and time ----------------------------------------------------
 * ZIP stores the modification time in the two 16-bit MS-DOS fields, which cannot
 * represent anything before 1980 and count seconds in twos.
 */

interface DosStamp {
  time: number
  date: number
}

function dosStamp(isoTimestamp: string): DosStamp {
  const parsed = new Date(isoTimestamp)
  const ms = parsed.getTime()
  // An unparseable or pre-1980 stamp becomes the epoch DOS itself starts at, rather
  // than a negative field that would make the archive invalid.
  if (Number.isNaN(ms)) return { time: 0, date: (1 << 5) | 1 }
  const year = parsed.getUTCFullYear()
  if (year < 1980) return { time: 0, date: (1 << 5) | 1 }
  return {
    time:
      (parsed.getUTCHours() << 11) |
      (parsed.getUTCMinutes() << 5) |
      (Math.floor(parsed.getUTCSeconds() / 2) & 0x1f),
    date: ((year - 1980) << 9) | ((parsed.getUTCMonth() + 1) << 5) | parsed.getUTCDate(),
  }
}

/* ---- byte assembly --------------------------------------------------------- */

/** A growable little-endian byte writer. ZIP is little-endian throughout. */
class ByteSink {
  private chunks: Uint8Array[] = []
  private size = 0

  get length(): number {
    return this.size
  }

  push(bytes: Uint8Array): void {
    this.chunks.push(bytes)
    this.size += bytes.length
  }

  u16(value: number): void {
    this.push(new Uint8Array([value & 0xff, (value >>> 8) & 0xff]))
  }

  u32(value: number): void {
    this.push(
      new Uint8Array([value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff]),
    )
  }

  collect(): Uint8Array {
    const out = new Uint8Array(this.size)
    let offset = 0
    for (const chunk of this.chunks) {
      out.set(chunk, offset)
      offset += chunk.length
    }
    return out
  }
}

/** General purpose bit 11 — "the filename … MUST be encoded using UTF-8" (APPNOTE). */
const UTF8_FLAG = 0x0800
/** Method 0: the entry is stored, not compressed. */
const STORED = 0
/** ZIP 2.0 — the lowest version that reads everything written here. */
const VERSION = 20
/** The MS-DOS directory attribute, in the external-attributes field. */
const DIRECTORY_ATTRIBUTE = 0x10

interface PreparedEntry {
  name: string
  bytes: Uint8Array
  crc: number
  directory: boolean
}

/**
 * Normalise a path into ZIP entry form: forward slashes, no leading slash, no `.`
 * or `..` segment, no empty segment. Anything that cannot be made safe is dropped —
 * this is a last line of defence, not the main one (the packet engine has already
 * refused an unsafe leaf filename before a path is built from it).
 */
function normalizePath(path: string): string {
  return path
    .split('/')
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0 && segment !== '.' && segment !== '..')
    .join('/')
}

/** Every folder implied by the entry paths, parents first, each ending in `/`. */
function directoryNames(paths: readonly string[]): string[] {
  const names = new Set<string>()
  for (const path of paths) {
    const segments = path.split('/')
    segments.pop()
    let prefix = ''
    for (const segment of segments) {
      prefix = prefix ? `${prefix}/${segment}` : segment
      names.add(`${prefix}/`)
    }
  }
  return [...names].sort()
}

/**
 * A complete ZIP archive of the given entries, in the order supplied (folders first,
 * each immediately before the files under it).
 *
 * Entries with the same normalised path are a caller error and are refused rather
 * than silently written twice — a ZIP with two entries of one name extracts to
 * whichever the reader happens to keep.
 */
export function zipArchive(entries: readonly ZipEntry[], generatedAt: string): Uint8Array {
  const encoder = new TextEncoder()
  const files: PreparedEntry[] = []
  const seen = new Set<string>()
  for (const entry of entries) {
    const name = normalizePath(entry.path)
    if (!name) continue
    if (seen.has(name)) {
      throw new Error(`Two archive entries share the path “${name}”.`)
    }
    seen.add(name)
    const bytes = typeof entry.content === 'string' ? encoder.encode(entry.content) : entry.content
    files.push({ name, bytes, crc: crc32(bytes), directory: false })
  }

  const prepared: PreparedEntry[] = [
    ...directoryNames(files.map((file) => file.name)).map((name) => ({
      name,
      bytes: new Uint8Array(0),
      crc: 0,
      directory: true,
    })),
    ...files,
  ].sort((left, right) => (left.name < right.name ? -1 : left.name > right.name ? 1 : 0))

  const stamp = dosStamp(generatedAt)
  const body = new ByteSink()
  const central = new ByteSink()

  for (const entry of prepared) {
    const nameBytes = encoder.encode(entry.name)
    const offset = body.length

    body.u32(0x04034b50)
    body.u16(VERSION)
    body.u16(UTF8_FLAG)
    body.u16(STORED)
    body.u16(stamp.time)
    body.u16(stamp.date)
    body.u32(entry.crc)
    body.u32(entry.bytes.length)
    body.u32(entry.bytes.length)
    body.u16(nameBytes.length)
    body.u16(0)
    body.push(nameBytes)
    body.push(entry.bytes)

    central.u32(0x02014b50)
    central.u16(VERSION)
    central.u16(VERSION)
    central.u16(UTF8_FLAG)
    central.u16(STORED)
    central.u16(stamp.time)
    central.u16(stamp.date)
    central.u32(entry.crc)
    central.u32(entry.bytes.length)
    central.u32(entry.bytes.length)
    central.u16(nameBytes.length)
    central.u16(0)
    central.u16(0)
    central.u16(0)
    central.u16(0)
    central.u32(entry.directory ? DIRECTORY_ATTRIBUTE : 0)
    central.u32(offset)
    central.push(nameBytes)
  }

  const archive = new ByteSink()
  const bodyBytes = body.collect()
  const centralBytes = central.collect()
  archive.push(bodyBytes)
  archive.push(centralBytes)
  archive.u32(0x06054b50)
  archive.u16(0)
  archive.u16(0)
  archive.u16(prepared.length)
  archive.u16(prepared.length)
  archive.u32(centralBytes.length)
  archive.u32(bodyBytes.length)
  archive.u16(0)
  return archive.collect()
}

/** The media type a ZIP download is handed. */
export const ZIP_MIME = 'application/zip'
