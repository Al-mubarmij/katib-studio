import { type ExportedFile } from '@katib/core'

function save(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** Trigger a browser download of an exported file (the pure serialization lives in core). */
export function downloadFile(file: ExportedFile): void {
  save(file.filename, new Blob([file.content], { type: file.mime }))
}

/**
 * The same, for a file that is BYTES rather than text — today, the Publish archive.
 *
 * Separate from `downloadFile` because `ExportedFile.content` is a string and a ZIP is
 * not: handing a `Uint8Array` to a string-typed field would work by accident today and
 * silently mangle on the first re-encode.
 */
export function downloadBytes(file: { filename: string; mime: string; bytes: Uint8Array }): void {
  // `slice()` yields a plain ArrayBuffer, which Blob accepts on every engine —
  // a Uint8Array view can be backed by a SharedArrayBuffer, which it does not.
  save(file.filename, new Blob([file.bytes.slice().buffer], { type: file.mime }))
}
