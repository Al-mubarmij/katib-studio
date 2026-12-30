/**
 * EXPORT ACCOUNT DATA, as files that open again (ACCT-8; ADR 0248 point 10;
 * `reference/sync-mechanisms-grounding-2026-09-28.md` Part 5.3 C). The server answers with the account's rows and every project the person owns
 * (`GET /api/account/export`, ACCT-1). This makes one ZIP of it: each project as a `.ktb`, which
 * "Add a Project Copy (.ktb)…" reads, and the rows as `account.json`. Google Takeout gives a
 * `.zip` of files that open without the service; the studio builds its own in the browser,
 * where a person holds at most 1 GB.
 *
 * A project arrives in the seed's shape and is read by core's `readProjectContent`. Each
 * manuscript is read by the shared projects' reader (`sharedManuscript.ts`). A material's file
 * is fetched from the server, as File ▸ Download a copy fetches it (`projectFiles.ts`).
 * A project that cannot be read whole fails the export. A document deleted inside a project
 * is not written: a `.ktb` has no place for one.
 *
 * Entry names are ASCII, as `zip.ts` in core asks. A project's own name is in its file and in
 * `account.json`.
 */
import { cutName, fileNameStem, NAME_BYTES, serializeKtb, zipArchive, type DocumentVersion } from '@katib/core'
import { canvasSchema } from '@katib/core/canvasSchema'
import { collectionsView, readProjectContent, readVersions, type RecordProperties } from '@katib/core/sharedProject'
import { manuscriptCodec } from '@/pages/share/sharedManuscript'
import { filesFromServer } from '@/features/sharing/projectFiles'
import type { MaterialFileStore } from '@/shared/persistence/materialFilesStore'

export const ACCOUNT_EXPORT_FILENAME = 'katib-account-data.zip'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

interface ExportedProject {
  id: string
  name: string
  documents: { documentId: string; doc: unknown }[]
  collections: Record<string, Record<string, RecordProperties>>
}

function readExportedProject(value: unknown): ExportedProject {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.name !== 'string' || !isRecord(value.content)) throw new Error('not a project')
  const { documents, collections } = value.content
  if (!Array.isArray(documents) || !isRecord(collections)) throw new Error('not a project')
  return {
    id: value.id,
    name: value.name,
    documents: documents.map((entry) => {
      if (!isRecord(entry) || typeof entry.documentId !== 'string') throw new Error('not a document')
      return { documentId: entry.documentId, doc: entry.doc }
    }),
    collections: collections as ExportedProject['collections'],
  }
}

/** One exported project as the text of a `.ktb`. */
export async function ktbOfExportedProject(exported: unknown, materialFiles: MaterialFileStore): Promise<{ id: string; name: string; text: string }> {
  const { id, name, documents, collections } = readExportedProject(exported)
  const view = collectionsView(collections)
  const manuscripts = new Map(documents.map((entry) => [entry.documentId, entry.doc]))
  const content = readProjectContent(view, (documentId) => {
    const doc = manuscripts.get(documentId)
    return doc === undefined ? null : manuscriptCodec.read(canvasSchema.nodeFromJSON(doc))
  })
  // Whole or not at all: a document the project names and the answer does not hold.
  if (!content || content.documents.length !== content.project.documentIds.length) throw new Error(`project ${id} could not be read whole`)
  const versions: Record<string, DocumentVersion[]> = {}
  for (const document of content.documents) versions[document.id] = readVersions<DocumentVersion>(view, document.id)
  // Reached as every other caller reaches it (ADR 0190): by import(), so it has no static importer.
  const { KATIB_APP_VERSION, ktbFromProjectContent } = await import('@/shared/persistence/ktbArchive')
  const bundle = await ktbFromProjectContent({ ...content, versions }, { appVersion: KATIB_APP_VERSION, materialFiles: filesFromServer(materialFiles, id) })
  return { id, name, text: serializeKtb(bundle) }
}

/**
 * The whole export as one ZIP: `account.json` and `projects/NN-name.ktb` for each project the
 * person owns, in the server's order. `now` (ISO) stamps the entries.
 */
export async function buildAccountExport(data: unknown, materialFiles: MaterialFileStore, now: string): Promise<Uint8Array> {
  if (!isRecord(data)) throw new Error('not an account export')
  const { projects: listed, ...account } = data
  const projects = Array.isArray(listed) ? listed : []
  const width = Math.max(2, String(projects.length).length)
  const files: { path: string; content: string }[] = []
  const named: { id: string; name: string; file: string }[] = []
  for (const [index, exported] of projects.entries()) {
    const { id, name, text } = await ktbOfExportedProject(exported, materialFiles)
    const file = `projects/${cutName(`${String(index + 1).padStart(width, '0')}-${fileNameStem(name)}`, NAME_BYTES - 4)}.ktb`
    files.push({ path: file, content: text })
    named.push({ id, name, file })
  }
  return zipArchive([{ path: 'account.json', content: JSON.stringify({ ...account, projects: named }, null, 2) }, ...files], now)
}
