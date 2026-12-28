/**
 * A MATERIAL THAT KEEPS ITS FILE (ADR 0244 §1): the acts on a kept file's bytes, fetched
 * the first time one runs. Each already waits on the file or the store, so waiting on
 * this module too costs the writer nothing, and the provider it would otherwise sit in
 * is the entry chunk (ADR 0129's budget). The provider hands each act what it needs
 * (`MaterialFileSeam`, on the studio's `materialSeam`), and the editor keeps what must run
 * inside the press: the new tab.
 *
 * The bytes go to `storage.materialFiles` under a key minted here, before the document
 * names them, so no document ever points at bytes this device does not hold. Nothing
 * deletes them: the document's ⌘Z, its History and its copies can name the key again.
 *
 * In a shared project (MB-3; ADR 0244 §1, ADR 0249 points 1 and 8), the same bytes are also
 * sent to the server under the same key, at most `LIMITS_ON_USE.fileBytes` (refused before
 * anything is kept, in the pattern record's own words); the sharing client
 * (`sharingClient.ts`) is reached only through a dynamic `import()`, the same reason
 * `readMaterialText` already is. A device that opens a material whose bytes it does not hold
 * fetches them from the server and keeps them, `openFile` and `downloadFile` below.
 */
import {
  addMaterial,
  blankMaterial,
  blankMaterialSource,
  updateMaterial as updateMaterialPure,
  type MaterialFile,
  type MaterialItem,
  type StudioDocument,
} from '@katib/core'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import { isTableFile, recordingType } from '@/shared/clientFile'
import { downloadBytes } from '@/shared/download'
import { type MaterialFileStore, type StoredMaterialFile } from '@/shared/persistence/materialFilesStore'
import type { TableRead } from '@/shared/tableFile'
import { errorNotice, type Notice } from './notice'

export interface MaterialFileSeam {
  /** The document open now, read at the moment it is needed. */
  current: () => StudioDocument | null
  /** The server's own id for the shared project this document is open in (MB-3), its
   *  material's kept file also going to the server — never `document.projectId`, the
   *  writer's own local grouping, which a shared document's record still carries and means
   *  something else entirely. `null` for a document that is not (or no longer) shared. */
  sharedProjectId: (documentId: string) => string | null
  store: MaterialFileStore
  say: (notice: Notice) => void
  /** Why a file's bytes could not be kept, in the save's own sentences (ADR 0112). */
  keepFailed: (err: unknown) => void
  /** Commit `next` as one undo step. */
  apply: (next: StudioDocument) => void
  /** Commit `next`, in which material `id` has the new `body`, its links re-anchored. */
  commitBody: (cur: StudioDocument, next: StudioDocument, id: string, body: string) => void
  /** What the file `key` of material `id` was read to say, kept with the material (`materialsHere.ts`). */
  keepOfFile: (id: string, key: string, of: (one: MaterialItem) => MaterialItem) => void
}

/**
 * The type a kept file is opened under in a new tab: the browser's own viewer shows a
 * PDF, an image, text, audio or video. A file opened from a blob address is a page of the
 * studio's own origin, so a kind that can run script there (a web page, an SVG drawing,
 * anything this list does not name) is handed over as plain bytes, which a browser saves
 * rather than runs. Text is read as UTF-8, so Arabic reads as Arabic.
 */
export function viewableType(type: string): string {
  const base = type.split(';')[0]!.trim().toLowerCase()
  if (base === 'text/plain' || base === 'text/markdown') return 'text/plain;charset=utf-8'
  if (base === 'application/pdf') return base
  if (/^image\/(png|jpeg|gif|webp|avif|bmp)$/u.test(base)) return base
  if (/^(audio|video)\/[a-z0-9.+-]+$/u.test(base)) return base
  return 'application/octet-stream'
}

/** Keep `file` for a material of `doc`, on this device and, in a shared project, on its server: what the
 *  material then names, or `null` with the reason said. */
export async function keepFile(seam: MaterialFileSeam, doc: StudioDocument, file: File): Promise<MaterialFile | null> {
  const sharedId = seam.sharedProjectId(doc.id)
  if (tooLarge(seam, sharedId, file)) return null
  const bytes = await file.arrayBuffer()
  const kept = await keep(seam, crypto.randomUUID(), file, bytes)
  return kept && (!sharedId || (await sendKept(seam, sharedId, kept, bytes))) ? kept : null
}

/** Whether a file is over what a shared project keeps of one, and said so. */
function tooLarge(seam: MaterialFileSeam, sharedId: string | null, file: File): boolean {
  if (!sharedId || file.size <= LIMITS_ON_USE.fileBytes) return false
  seam.say(errorNotice(`This file is over the ${LIMITS_ON_USE.fileMegabytes} MB limit.`))
  return true
}

/** Keep `bytes` under `key`, minted once by the caller. `null`, with the reason said, when
 *  they cannot be. */
async function keep(seam: MaterialFileSeam, key: string, file: File, bytes: ArrayBuffer): Promise<MaterialFile | null> {
  // A recording is played by its type, from the server too, so one the browser gave none has its name's.
  const type = file.type || recordingType(file) || ''
  try {
    await seam.store.put(key, { type, bytes })
  } catch (err) {
    seam.keepFailed(err)
    return null
  }
  return { name: file.name, type, size: file.size, key }
}

/**
 * Send a shared project's kept file to the server under its own key (MB-3). `true` once it is
 * kept there (the same bytes sent again succeed the same way); `false` with the notice already
 * said, the reason a limit's own sentence or the sharing client's plain one.
 */
async function sendKept(seam: MaterialFileSeam, projectId: string, kept: MaterialFile, bytes: ArrayBuffer): Promise<boolean> {
  const { uploadMaterialFile } = await import('@/features/sharing/sharingClient')
  const answer = await uploadMaterialFile(projectId, kept.key, bytes, kept.type)
  if (!answer.ok) seam.say(errorNotice(answer.message))
  return answer.ok
}

/**
 * Add a material that keeps `file`, named for it: its bytes kept on this device, and, in a
 * shared project, sent to the server too (MB-3), refused over the studio's own 25 MB before
 * anything is kept. The text of a Word, text or Markdown file is read into it; any other kind
 * (a PDF, an image) is kept with no text. The new material's id, or `null` when nothing was
 * added (the notice says why).
 *
 * A spreadsheet's rows are read into it too, and a recording is measured (C9-3; `readFile` below).
 */
export async function addFromFile(seam: MaterialFileSeam, file: File): Promise<string | null> {
  const doc = seam.current()
  if (!doc) return null
  if (tooLarge(seam, seam.sharedProjectId(doc.id), file)) return null
  const read = await readFile(file)
  const kept = await keepFile(seam, doc, file)
  if (!kept) return null
  // The writer may have opened another document while the file was read, kept or sent.
  const cur = seam.current()
  if (cur?.id !== doc.id) return null
  const material: MaterialItem = { ...blankMaterial(), title: file.name, body: read.text, file: { ...kept, ...read.facts } }
  seam.apply(addMaterial(cur, material))
  return material.id
}

/**
 * Take a new file in a kept one's place (Basecamp's "Replace with a new version"). The
 * material keeps its sources and its links and takes the new file and its text; the old
 * version stays as a material of its own, just after it, named for its file
 * (Confluence's keeping). One ⌘Z undoes it. In a shared project the new file is sent to the
 * server too (MB-3), refused over the studio's own 25 MB before anything is kept, its notice
 * said and nothing replaced.
 */
export async function replaceFile(seam: MaterialFileSeam, id: string, file: File): Promise<void> {
  const doc = seam.current()
  if (!doc?.materials?.some((material) => material.id === id && material.file)) return
  if (tooLarge(seam, seam.sharedProjectId(doc.id), file)) return
  const { text, facts } = await readFile(file)
  const kept = await keepFile(seam, doc, file)
  const cur = seam.current()
  const materials = cur?.materials ?? []
  const at = materials.findIndex((material) => material.id === id)
  const old = materials[at]
  if (!kept || !cur || cur.id !== doc.id || !old?.file) return
  const older: MaterialItem = {
    ...blankMaterial(),
    title: old.file.name,
    sources: old.sources.map((source) => ({ ...blankMaterialSource(), text: source.text })),
    body: old.body,
    file: old.file,
  }
  const withOlder: StudioDocument = { ...cur, materials: [...materials.slice(0, at + 1), older, ...materials.slice(at + 1)] }
  // A name the writer never changed is the file's, so it follows the file.
  const title = old.title === old.file.name ? { title: file.name } : {}
  const next = updateMaterialPure(withOlder, id, { ...title, body: text, file: { ...kept, ...facts } })
  seam.commitBody(cur, { ...next, updatedAt: new Date().toISOString() }, id, text)
}

/** What the studio reads of a file as it comes in: its text, where it has a reader for its kind, and what
 *  else the file says of itself: where its rows are in the text, or how long it is. */
async function readFile(file: File): Promise<{ text: string; facts: Pick<MaterialFile, 'table' | 'seconds'> }> {
  if (isTableFile(file)) {
    const { readTable } = await import('@/shared/tableFile')
    const read = await readTable(file, new Uint8Array(await file.arrayBuffer()))
    // One that cannot be read is kept all the same, and its page says why (`KeptTable.tsx`).
    return 'text' in read ? { text: read.text, facts: { table: 0 } } : { text: '', facts: {} }
  }
  if (recordingType(file)) {
    const { recordingLength } = await import('@/shared/recordingLength')
    const seconds = await recordingLength(file, recordingType(file)!)
    return { text: '', facts: seconds === null ? {} : { seconds } }
  }
  const { readMaterialText } = await import('@/shared/fileImports')
  return { text: (await readMaterialText(file)) ?? '', facts: {} }
}

/** A recording to play: its bytes, or, where only the server has them, its address there and a way to have it
 *  whole. `null` when neither can be had. */
export type Sound = { bytes: ArrayBuffer } | { address: string; whole: () => Promise<ArrayBuffer | null> } | null

/** Material `id`'s recording. One this device does not hold is played from the server as it comes (C9-3). */
export async function soundOf(seam: MaterialFileSeam, id: string): Promise<Sound> {
  const found = fileOf(seam, id)
  if (!found) return null
  const kept = await seam.store.get(found.file.key).catch(() => null)
  if (kept) return { bytes: kept.bytes }
  const sharedId = seam.sharedProjectId(found.doc.id)
  if (!sharedId) return null
  const { materialFileAddress } = await import('@/features/sharing/sharingClient')
  return { address: materialFileAddress(sharedId, found.file.key), whole: async () => (await fileBytes(seam, found.doc, found.file))?.bytes ?? null }
}

/** Material `id`'s spreadsheet, read again from its file: its rows as text, or why there are none. */
export async function tableOf(seam: MaterialFileSeam, id: string): Promise<TableRead | { problem: 'missing' }> {
  const found = fileOf(seam, id)
  const kept = found && (await fileBytes(seam, found.doc, found.file))
  if (!found || !kept) return { problem: 'missing' }
  const { readTable } = await import('@/shared/tableFile')
  return readTable(found.file, new Uint8Array(kept.bytes))
}

/** The file material `id` keeps, and the document it is in, open now. */
function fileOf(seam: MaterialFileSeam, id: string): { doc: StudioDocument; file: MaterialFile } | null {
  const doc = seam.current()
  const file = doc?.materials?.find((material) => material.id === id)?.file
  return doc && file ? { doc, file } : null
}

/**
 * `file`'s bytes: this device's own copy, or, in a shared project, fetched from the server and
 * kept here for next time (MB-3; ADR 0249 point 8, "fetched on a device when the material is
 * opened"). `null` when they could not be had at all — a local project this device never kept
 * them for, or the server could not be asked (offline, or the file is gone).
 */
export async function fileBytes(seam: MaterialFileSeam, doc: StudioDocument, file: MaterialFile): Promise<StoredMaterialFile | null> {
  try {
    const kept = await seam.store.get(file.key)
    if (kept) return kept
    const sharedId = seam.sharedProjectId(doc.id)
    if (!sharedId) return null
    const { filesFromServer } = await import('@/features/sharing/projectFiles')
    return await filesFromServer(seam.store, sharedId).get(file.key)
  } catch {
    return null
  }
}

/**
 * Show material `id`'s kept file in `tab`, the new tab the editor opened inside the press
 * (a tab opened after an await is a pop-up to a browser's blocker), or in a fresh one
 * when the browser gave none. A file whose bytes cannot be had closes the tab again and says so.
 */
export async function openFile(seam: MaterialFileSeam, id: string, tab: Window | null): Promise<void> {
  const found = fileOf(seam, id)
  const kept = found && (await fileBytes(seam, found.doc, found.file))
  if (!found || !kept) {
    tab?.close()
    if (found) seam.say(errorNotice('That file could not be opened. Try again.'))
    return
  }
  const url = URL.createObjectURL(new Blob([kept.bytes], { type: viewableType(kept.type || found.file.type) }))
  if (tab) tab.location.href = url
  else window.open(url, '_blank', 'noopener')
  // Held long enough for the tab to read it, then let go.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Save material `id`'s kept file back to the computer, as it was received, under its own name. */
export async function downloadFile(seam: MaterialFileSeam, id: string): Promise<void> {
  const found = fileOf(seam, id)
  const kept = found && (await fileBytes(seam, found.doc, found.file))
  if (found && !kept) seam.say(errorNotice('That file could not be downloaded. Try again.'))
  if (!found || !kept) return
  downloadBytes({ filename: found.file.name, mime: kept.type || found.file.type, bytes: new Uint8Array(kept.bytes) })
}
