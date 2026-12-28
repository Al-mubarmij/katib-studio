/**
 * THE PARTS OF AN OFFICE FILE: a `.docx` and an `.xlsx` are each a ZIP of XML, and every browser the studio
 * supports inflates one itself (`DecompressionStream('deflate-raw')`), so no library comes with either
 * reader (`importDocx.ts`, ADR 0174; `tableFile.ts`, ADR 0259 point 4). Fetched with whichever is read.
 */

interface ZipEntry {
  method: number
  start: number
  compressedLength: number
}

export type ZipIndex = ReadonlyMap<string, ZipEntry>

/** A part is over what its reader takes: what a small file inflates to is not known until it is. */
export class PartTooLong extends Error {}

/**
 * The entries of a ZIP, by path, read from its central directory — the index a ZIP keeps at its end
 * precisely so a reader does not have to scan the whole file. `null` for anything else, for half of one,
 * and for ZIP64, whose placeholders would be followed into a wild offset: no writer's file needs it.
 */
export function zipIndex(bytes: Uint8Array): ZipIndex | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  // Its end record is the last thing in it but for a comment, of 64 KB at the most.
  let eocd = bytes.length - 22
  while (eocd >= 0 && eocd > bytes.length - 22 - 0xffff && view.getUint32(eocd, true) !== 0x06054b50) eocd -= 1
  if (eocd < 0 || view.getUint32(eocd, true) !== 0x06054b50) return null
  const count = view.getUint16(eocd + 10, true)
  let at = view.getUint32(eocd + 16, true)
  if (count === 0xffff || at === 0xffffffff) return null
  const index = new Map<string, ZipEntry>()
  try {
    for (let entry = 0; entry < count; entry += 1) {
      if (view.getUint32(at, true) !== 0x02014b50) return null
      const nameLength = view.getUint16(at + 28, true)
      const localAt = view.getUint32(at + 42, true)
      // The local header repeats the name and carries its own extra field, which is routinely a different
      // length from the central one, so the data offset is computed from the LOCAL header.
      const start = localAt + 30 + view.getUint16(localAt + 26, true) + view.getUint16(localAt + 28, true)
      index.set(new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameLength)), { method: view.getUint16(at + 10, true), compressedLength: view.getUint32(at + 20, true), start })
      at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true)
    }
  } catch {
    // An offset past the end of the file.
    return null
  }
  return index
}

/** One part's text, inflated if it was deflated; `null` where the file has none of that name. Inflating
 *  stops at `most` bytes, so a small file that swells without end never fills the memory. */
export async function zipText(bytes: Uint8Array, index: ZipIndex, path: string, most = Infinity): Promise<string | null> {
  const entry = index.get(path)
  if (!entry) return null
  const raw = bytes.subarray(entry.start, entry.start + entry.compressedLength)
  if (entry.method === 0) {
    if (raw.length > most) throw new PartTooLong()
    return new TextDecoder().decode(raw)
  }
  if (entry.method !== 8) throw new Error(`compression method ${entry.method} is not supported`)
  // Plain web streams, deliberately — no `Blob`, no `Response`: the test runner has them too, so the bytes
  // a test reads are the bytes a writer's browser reads.
  const source = new ReadableStream<BufferSource>({
    start(controller) {
      // A fresh copy, not the view: the stream wants a buffer it owns.
      controller.enqueue(new Uint8Array(raw))
      controller.close()
    },
  })
  const reader = source.pipeThrough<Uint8Array>(new DecompressionStream('deflate-raw')).getReader()
  const decoder = new TextDecoder()
  let text = ''
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.length
    if (total > most) {
      void reader.cancel().catch(() => {})
      throw new PartTooLong()
    }
    text += decoder.decode(value, { stream: true })
  }
  return text + decoder.decode()
}
