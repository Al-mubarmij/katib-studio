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
import { downloadBytes } from '@/shared/download'
import { type MaterialFileStore } from '@/shared/persistence/materialFilesStore'
import { errorNotice, type Notice } from './notice'

export interface MaterialFileSeam {
  /** The document open now, read at the moment it is needed. */
  current: () => StudioDocument | null
  /** Is this document a shared project's? One keeps no file's bytes until the server can (MB-3). */
  shared: (documentId: string) => boolean
  store: MaterialFileStore
  say: (notice: Notice) => void
  /** Why a file's bytes could not be kept, in the save's own sentences (ADR 0112). */
  keepFailed: (err: unknown) => void
  /** Commit `next` as one undo step. */
  apply: (next: StudioDocument) => void
  /** Commit `next`, in which material `id` has the new `body`, its links re-anchored. */
  commitBody: (cur: StudioDocument, next: StudioDocument, id: string, body: string) => void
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

/** Keep a file's bytes under a new key. `null`, with the reason said, when they cannot be. */
async function keep(seam: MaterialFileSeam, file: File): Promise<MaterialFile | null> {
  const key = crypto.randomUUID()
  try {
    await seam.store.put(key, { type: file.type, bytes: await file.arrayBuffer() })
  } catch (err) {
    seam.keepFailed(err)
    return null
  }
  return { name: file.name, type: file.type, size: file.size, key }
}

/**
 * Add a material that keeps `file`, named for it: its bytes kept on this device, the text
 * of a Word, text or Markdown file read into it, any other kind (a PDF, an image) kept
 * with no text. In a shared project only the text is kept, and a file with none is
 * refused with the brief's sentence. The new material's id, or `null` when nothing was
 * added (the notice says why).
 */
export async function addFromFile(seam: MaterialFileSeam, file: File): Promise<string | null> {
  const doc = seam.current()
  if (!doc) return null
  const { readMaterialText } = await import('@/shared/fileImports')
  const text = await readMaterialText(file)
  const shared = seam.shared(doc.id)
  if (shared && text === null) {
    seam.say(errorNotice('That file could not be read. It takes .txt, Markdown and Word (.docx) files.'))
    return null
  }
  const kept = shared ? null : await keep(seam, file)
  if (!shared && !kept) return null
  // The writer may have opened another document while the file was read.
  const cur = seam.current()
  if (cur?.id !== doc.id) return null
  const material: MaterialItem = {
    ...blankMaterial(),
    title: file.name,
    body: text ?? '',
    ...(kept ? { file: kept } : {}),
  }
  seam.apply(addMaterial(cur, material))
  return material.id
}

/**
 * Take a new file in a kept one's place (Basecamp's "Replace with a new version"). The
 * material keeps its sources and its links and takes the new file and its text; the old
 * version stays as a material of its own, just after it, named for its file
 * (Confluence's keeping). One ⌘Z undoes it.
 */
export async function replaceFile(seam: MaterialFileSeam, id: string, file: File): Promise<void> {
  const doc = seam.current()
  if (!doc?.materials?.some((material) => material.id === id && material.file)) return
  const { readMaterialText } = await import('@/shared/fileImports')
  const text = (await readMaterialText(file)) ?? ''
  const kept = await keep(seam, file)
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
  const next = updateMaterialPure(withOlder, id, { ...title, body: text, file: kept })
  seam.commitBody(cur, { ...next, updatedAt: new Date().toISOString() }, id, text)
}

/** The file material `id` keeps, in the document open now. */
function fileOf(seam: MaterialFileSeam, id: string): MaterialFile | undefined {
  return seam.current()?.materials?.find((material) => material.id === id)?.file
}

/**
 * Show material `id`'s kept file in `tab`, the new tab the editor opened inside the press
 * (a tab opened after an await is a pop-up to a browser's blocker), or in a fresh one
 * when the browser gave none. A file whose bytes are not on this device closes the tab
 * again.
 */
export async function openFile(seam: MaterialFileSeam, id: string, tab: Window | null): Promise<void> {
  const file = fileOf(seam, id)
  const kept = file && (await seam.store.get(file.key))
  if (!file || !kept) {
    tab?.close()
    return
  }
  const url = URL.createObjectURL(new Blob([kept.bytes], { type: viewableType(kept.type || file.type) }))
  if (tab) tab.location.href = url
  else window.open(url, '_blank', 'noopener')
  // Held long enough for the tab to read it, then let go.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Save material `id`'s kept file back to the computer, as it was received, under its own name. */
export async function downloadFile(seam: MaterialFileSeam, id: string): Promise<void> {
  const file = fileOf(seam, id)
  const kept = file && (await seam.store.get(file.key))
  if (!file || !kept) return
  downloadBytes({ filename: file.name, mime: kept.type || file.type, bytes: new Uint8Array(kept.bytes) })
}
