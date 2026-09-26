import { describe, expect, it } from 'vitest'
import { crc32, zipArchive } from './zip'

/**
 * A deliberately independent reader: the tests below parse the archive back out of
 * the central directory rather than re-using anything in `zip.ts`, so a bug that is
 * symmetrical between writing and reading cannot hide.
 */
interface ReadEntry {
  name: string
  crc: number
  size: number
  flags: number
  method: number
  external: number
  offset: number
}

function u16(bytes: Uint8Array, at: number): number {
  return (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8)
}

function u32(bytes: Uint8Array, at: number): number {
  return (
    ((bytes[at] ?? 0) |
      ((bytes[at + 1] ?? 0) << 8) |
      ((bytes[at + 2] ?? 0) << 16) |
      ((bytes[at + 3] ?? 0) << 24)) >>>
    0
  )
}

function readCentralDirectory(archive: Uint8Array): ReadEntry[] {
  // The end-of-central-directory record is last, and has no comment here.
  const eocd = archive.length - 22
  expect(u32(archive, eocd)).toBe(0x06054b50)
  const count = u16(archive, eocd + 10)
  let at = u32(archive, eocd + 16)
  const entries: ReadEntry[] = []
  for (let index = 0; index < count; index += 1) {
    expect(u32(archive, at)).toBe(0x02014b50)
    const nameLength = u16(archive, at + 28)
    entries.push({
      flags: u16(archive, at + 8),
      method: u16(archive, at + 10),
      crc: u32(archive, at + 16),
      size: u32(archive, at + 24),
      name: new TextDecoder().decode(archive.slice(at + 46, at + 46 + nameLength)),
      external: u32(archive, at + 38),
      offset: u32(archive, at + 42),
    })
    at += 46 + nameLength + u16(archive, at + 30) + u16(archive, at + 32)
  }
  return entries
}

function readStoredFile(archive: Uint8Array, entry: ReadEntry): Uint8Array {
  expect(u32(archive, entry.offset)).toBe(0x04034b50)
  const nameLength = u16(archive, entry.offset + 26)
  const extraLength = u16(archive, entry.offset + 28)
  const start = entry.offset + 30 + nameLength + extraLength
  return archive.slice(start, start + entry.size)
}

const STAMP = '2026-08-16T09:30:00.000Z'

describe('crc32', () => {
  it('matches the published check value for "123456789"', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('is zero for no bytes', () => {
    expect(crc32(new Uint8Array(0))).toBe(0)
  })
})

describe('zipArchive', () => {
  it('writes a readable central directory with one entry per file and folder', () => {
    const archive = zipArchive(
      [
        { path: 'my-project/00-START-HERE.html', content: '<p>hello</p>' },
        { path: 'my-project/01-script/teleprompter.txt', content: 'Line one.' },
      ],
      STAMP,
    )
    const entries = readCentralDirectory(archive)
    expect(entries.map((entry) => entry.name)).toEqual([
      'my-project/',
      'my-project/00-START-HERE.html',
      'my-project/01-script/',
      'my-project/01-script/teleprompter.txt',
    ])
  })

  it('stores every entry uncompressed, with the UTF-8 name flag set', () => {
    const archive = zipArchive([{ path: 'a/b.txt', content: 'x' }], STAMP)
    for (const entry of readCentralDirectory(archive)) {
      expect(entry.method).toBe(0)
      expect(entry.flags & 0x0800).toBe(0x0800)
    }
  })

  it('writes an Arabic entry name as UTF-8, flagged as such (ADR 0243 §5)', () => {
    const name = 'لماذا-انفجر-تشيرنوبل/قائمة-اللقطات.csv'
    const archive = zipArchive([{ path: name, content: 'x' }], STAMP)
    const entry = readCentralDirectory(archive).find((row) => row.name === name)
    expect(entry).toBeDefined()
    expect((entry?.flags ?? 0) & 0x0800).toBe(0x0800)
  })

  it('round-trips the exact bytes of a file, Arabic included', () => {
    const arabic = 'لماذا انفجرت تشيرنوبل\nسطر ثانٍ\n'
    const archive = zipArchive([{ path: 'p/script.txt', content: arabic }], STAMP)
    const entry = readCentralDirectory(archive).find((row) => row.name === 'p/script.txt')
    expect(entry).toBeDefined()
    if (!entry) return
    const bytes = readStoredFile(archive, entry)
    expect(new TextDecoder().decode(bytes)).toBe(arabic)
    expect(entry.crc).toBe(crc32(new TextEncoder().encode(arabic)))
  })

  it('keeps a UTF-8 byte-order mark at the front of a CSV byte-for-byte', () => {
    const archive = zipArchive([{ path: 'p/list.csv', content: '﻿"a"\r\n' }], STAMP)
    const entry = readCentralDirectory(archive).find((row) => row.name === 'p/list.csv')
    expect(entry).toBeDefined()
    if (!entry) return
    expect([...readStoredFile(archive, entry).slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
  })

  it('marks folder entries with the MS-DOS directory attribute and no content', () => {
    const archive = zipArchive([{ path: 'p/q/r.txt', content: 'r' }], STAMP)
    const folders = readCentralDirectory(archive).filter((entry) => entry.name.endsWith('/'))
    expect(folders.map((entry) => entry.name)).toEqual(['p/', 'p/q/'])
    for (const folder of folders) {
      expect(folder.external & 0x10).toBe(0x10)
      expect(folder.size).toBe(0)
      expect(folder.crc).toBe(0)
    }
  })

  it('accepts binary content unchanged', () => {
    const bytes = new Uint8Array([0, 1, 2, 253, 254, 255])
    const archive = zipArchive([{ path: 'p/raw.bin', content: bytes }], STAMP)
    const entry = readCentralDirectory(archive).find((row) => row.name === 'p/raw.bin')
    expect(entry).toBeDefined()
    if (!entry) return
    expect([...readStoredFile(archive, entry)]).toEqual([...bytes])
  })

  it('is deterministic — the same entries and stamp give the same bytes', () => {
    const build = (): Uint8Array =>
      zipArchive(
        [
          { path: 'p/a.txt', content: 'a' },
          { path: 'p/b.txt', content: 'b' },
        ],
        STAMP,
      )
    expect([...build()]).toEqual([...build()])
  })

  it('drops traversal segments rather than writing a path that escapes the root', () => {
    const archive = zipArchive([{ path: '../../p/./a.txt', content: 'a' }], STAMP)
    expect(readCentralDirectory(archive).map((entry) => entry.name)).toEqual(['p/', 'p/a.txt'])
  })

  it('refuses two entries that would land on one path', () => {
    expect(() =>
      zipArchive(
        [
          { path: 'p/a.txt', content: 'one' },
          { path: 'p//a.txt', content: 'two' },
        ],
        STAMP,
      ),
    ).toThrow(/share the path/)
  })

  it('writes a valid MS-DOS date rather than a negative field for an unusable stamp', () => {
    for (const stamp of ['not a date', '1970-01-01T00:00:00.000Z']) {
      const archive = zipArchive([{ path: 'p/a.txt', content: 'a' }], stamp)
      const entry = readCentralDirectory(archive)[1]
      expect(entry).toBeDefined()
      // The DOS date field sits 12 bytes into the local header; day and month must be
      // at least 1 or the archive is malformed.
      const date = u16(archive, (entry?.offset ?? 0) + 12)
      expect(date & 0x1f).toBeGreaterThanOrEqual(1)
      expect((date >> 5) & 0x0f).toBeGreaterThanOrEqual(1)
    }
  })
})
