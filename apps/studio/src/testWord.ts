/** A Word file read back in a test, as it opens. */
import { inflateRawSync } from 'node:zlib'

/** As `exportDocx.test.ts` opens the package it reads. */
export function unzipEntry(zip: Uint8Array, path: string): Uint8Array {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength)
  // The end-of-central-directory record, found by scanning back for its signature.
  let eocd = zip.length - 22
  while (eocd >= 0 && view.getUint32(eocd, true) !== 0x06054b50) eocd -= 1
  if (eocd < 0) throw new Error('not a zip file')

  const count = view.getUint16(eocd + 10, true)
  let cursor = view.getUint32(eocd + 16, true)
  for (let index = 0; index < count; index += 1) {
    const method = view.getUint16(cursor + 10, true)
    const compressed = view.getUint32(cursor + 20, true)
    const nameLength = view.getUint16(cursor + 28, true)
    const extraLength = view.getUint16(cursor + 30, true)
    const commentLength = view.getUint16(cursor + 32, true)
    const localOffset = view.getUint32(cursor + 42, true)
    const name = new TextDecoder().decode(zip.subarray(cursor + 46, cursor + 46 + nameLength))
    if (name === path) {
      const localName = view.getUint16(localOffset + 26, true)
      const localExtra = view.getUint16(localOffset + 28, true)
      const start = localOffset + 30 + localName + localExtra
      const bytes = zip.subarray(start, start + compressed)
      return method === 0 ? bytes : new Uint8Array(inflateRawSync(bytes))
    }
    cursor += 46 + nameLength + extraLength + commentLength
  }
  throw new Error(`${path} is not in the archive`)
}

/** A Word table's cells, a break and a paragraph as their own lines. */
export const wordRows = (xml: Document | null) =>
  [...xml!.getElementsByTagName('w:tr')].map((row) =>
    [...row.getElementsByTagName('w:tc')].map((cell) =>
      [...cell.getElementsByTagName('w:p')].map((line) => [...line.getElementsByTagName('*')].map((one) => (one.tagName === 'w:t' ? one.textContent : one.tagName === 'w:br' ? '\n' : '')).join('')).join('\n\n'),
    ),
  )
