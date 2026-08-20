import { type ExportedFile } from '@katib/core'

/**
 * WHAT A BROWSER DOWNLOAD CAN HONESTLY REPORT — and what it cannot (F4, C-039, C-040).
 *
 * The production run found two halves of one problem: pressing a download button said
 * nothing at all (C-039), and the Hand off screen said **"Saved"** at a moment nothing
 * had been saved (C-040). The root was here: `save()` synthesised an `<a download>`
 * click and returned `void`, synchronously, so no caller anywhere in the studio had
 * anything to report even if it wanted to.
 *
 * The honest answer is not to work harder at detecting success. **A page cannot know.**
 * `<a download>` fires no completion event, exposes no error, and the browser may put
 * the file straight in Downloads, ask where to put it, or refuse it — none of which is
 * visible from here. So the fix is to make the studio say the thing that IS true, in
 * one place, so no surface can invent a stronger claim on its own:
 *
 *  · `save()` returns a `Handoff` — the name and the exact byte count that went out.
 *    Both are facts this code owns.
 *  · `handoffMessage()` is the ONE sentence for it. It says the browser has the file,
 *    never that a disk does.
 *
 * NOT COVERED, named so it is not lost by omission (ADR 0008): the File System Access
 * API (`showSaveFilePicker`) DOES give a real completion signal, and would let this say
 * "Saved" truthfully. Adopting it changes how every download in the studio behaves — a
 * save dialog instead of the download shelf — which is a product decision and needs its
 * own ADR, not a fix pass.
 */
export interface Handoff {
  /** The name the file went out under. */
  filename: string
  /** Exactly how many bytes were handed over. */
  bytes: number
}

/**
 * The one sentence a download surface may say. Plain, and true of every browser:
 * the file left the studio, and where it lands is the browser's business.
 */
export function handoffMessage(handoff: Handoff, fileCount?: number): string {
  const size = humanBytes(handoff.bytes)
  const files =
    fileCount === undefined ? '' : ` — ${fileCount} ${fileCount === 1 ? 'file' : 'files'}`
  return `Your browser has it${files}, ${size}. Where it lands is your browser's own download setting.`
}

/** Bytes as a writer reads them. Whole KB below a megabyte, one decimal above it. */
export function humanBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function save(filename: string, blob: Blob): Handoff {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
  // `blob.size` is the real, post-encoding byte count — not an estimate of it.
  return { filename, bytes: blob.size }
}

/** Trigger a browser download of an exported file (the pure serialization lives in core). */
export function downloadFile(file: ExportedFile): Handoff {
  return save(file.filename, new Blob([file.content], { type: file.mime }))
}

/**
 * The same, for a file that is BYTES rather than text — today, the Publish archive.
 *
 * Separate from `downloadFile` because `ExportedFile.content` is a string and a ZIP is
 * not: handing a `Uint8Array` to a string-typed field would work by accident today and
 * silently mangle on the first re-encode.
 */
export function downloadBytes(file: { filename: string; mime: string; bytes: Uint8Array }): Handoff {
  // `slice()` yields a plain ArrayBuffer, which Blob accepts on every engine —
  // a Uint8Array view can be backed by a SharedArrayBuffer, which it does not.
  return save(file.filename, new Blob([file.bytes.slice().buffer], { type: file.mime }))
}
