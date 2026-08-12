import { type ExportedFile } from '@katib/core'

/** Trigger a browser download of an exported file (the pure serialization lives in core). */
export function downloadFile(file: ExportedFile): void {
  const blob = new Blob([file.content], { type: file.mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = file.filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
