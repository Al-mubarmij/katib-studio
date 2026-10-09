/**
 * The account's export as files that open again (ACCT-8): a project sent to the server as the
 * studio sends it (`buildProjectSeed`) comes back in the export's shape and is written as a
 * `.ktb` that core's own reader takes, and the whole export is one ZIP.
 */
import { describe, expect, it, vi } from 'vitest'
import { parseKtb, type DocumentVersion, type Project, type StudioDocument } from '@katib/core'
import { buildProjectSeed, type LocalProjectContent } from '@katib/core/sharedProject'
import { manuscriptCodec } from '@/pages/share/sharedManuscript'
import { createMemoryMaterialFiles } from '@/shared/persistence/materialFilesStore'
import { ACCOUNT_EXPORT_FILENAME, buildAccountExport, ktbOfExportedProject } from './accountExport'

const fetchMaterialFile = vi.fn<(projectId: string, key: string) => Promise<{ type: string; bytes: ArrayBuffer } | null>>()
vi.mock('@/features/sharing/sharingClient', () => ({
  fetchMaterialFile: (projectId: string, key: string) => fetchMaterialFile(projectId, key),
  uploadMaterialFile: vi.fn(),
}))

const AT = '2026-10-09T10:00:00.000Z'

function document(id: string, extra: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id,
    title: `Document ${id}`,
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: `${id}-s1`, role: 'hook', title: 'Hook', body: 'The opening line.', marks: [{ kind: 'bold', start: 4, end: 11 }] },
      { id: `${id}-s2`, title: 'Body', body: 'One paragraph.\n\nAnother.' },
    ],
    projectId: 'p1',
    createdAt: AT,
    updatedAt: AT,
    ...extra,
  }
}

const PROJECT: Project = {
  id: 'p1',
  title: 'Episode 12',
  createdAt: AT,
  updatedAt: AT,
  documentIds: ['d1', 'd2'],
  sharedMaterials: [{ id: 'sm1', title: 'Archive', sources: [], body: 'Notes on the archive' }],
}

function content(extra: Partial<LocalProjectContent> = {}): LocalProjectContent {
  const first = document('d1')
  const version: DocumentVersion = { id: 'v1', docId: 'd1', label: 'Save', createdAt: AT, wordCount: 6, note: '', snapshot: first }
  return {
    project: PROJECT,
    documents: [first, document('d2', { title: 'وثيقة' })],
    takes: {},
    cuts: {},
    savedLines: [{ id: 'sl1', text: 'A line', docId: 'd1', docTitle: 'Document d1', sectionId: null, sectionTitle: '', savedAt: AT }],
    versions: { d1: [version] },
    ...extra,
  }
}

/** A project as `GET /api/account/export` answers it: the seed's shape, sent as JSON. */
function exported(id: string, start: LocalProjectContent): unknown {
  const seed = buildProjectSeed(start, (doc) => manuscriptCodec.toManuscript(doc).toJSON())
  return JSON.parse(JSON.stringify({ id, name: seed.name, content: { documents: seed.documents, collections: seed.collections } }))
}

/** The files of a stored ZIP, by name, read off its local headers (`zip.ts` compresses nothing). */
function storedFiles(archive: Uint8Array): Map<string, string> {
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength)
  const decoder = new TextDecoder()
  const files = new Map<string, string>()
  let at = 0
  while (at + 30 <= archive.length && view.getUint32(at, true) === 0x04034b50) {
    const size = view.getUint32(at + 18, true)
    const nameLength = view.getUint16(at + 26, true)
    const extraLength = view.getUint16(at + 28, true)
    const start = at + 30 + nameLength + extraLength
    const name = decoder.decode(archive.subarray(at + 30, at + 30 + nameLength))
    if (!name.endsWith('/')) files.set(name, decoder.decode(archive.subarray(start, start + size)))
    at = start + size
  }
  return files
}

describe('one project of the export', () => {
  it('is a .ktb the studio reads back: the documents, their text, the History and the saved lines', async () => {
    const start = content()
    const { id, name, text } = await ktbOfExportedProject(exported('srv-1', start), createMemoryMaterialFiles())
    expect([id, name]).toEqual(['srv-1', 'Episode 12'])
    const bundle = parseKtb(text)
    expect(bundle.project.title).toBe('Episode 12')
    expect(bundle.project).not.toHaveProperty('sharedId')
    expect(bundle.documents.map((doc) => doc.title)).toEqual(['Document d1', 'وثيقة'])
    expect(bundle.documents[0]!.sections.map((section) => section.body)).toEqual(['The opening line.', 'One paragraph.\n\nAnother.'])
    expect(bundle.documents[0]!.sections[0]!.marks).toEqual([{ kind: 'bold', start: 4, end: 11 }])
    expect(bundle.materials.map((material) => material.title)).toEqual(['Archive'])
    expect(bundle.versions.d1?.map((version) => version.id)).toEqual(['v1'])
    expect(bundle.savedLines?.map((line) => line.text)).toEqual(['A line'])
  })

  it('fails when a document the project names is not in the answer', async () => {
    const whole = exported('srv-1', content()) as { content: { documents: unknown[] } }
    whole.content.documents.pop()
    await expect(ktbOfExportedProject(whole, createMemoryMaterialFiles())).rejects.toThrow('could not be read whole')
  })

  it('fails on an answer that is not a project', async () => {
    await expect(ktbOfExportedProject({ id: 'srv-1', name: 'x' }, createMemoryMaterialFiles())).rejects.toThrow('not a project')
  })
})

describe('the whole export', () => {
  it('is one ZIP: account.json naming each project file, and a .ktb for each project the person owns', async () => {
    const data = {
      account: { id: 'u1', name: 'Amina', email: 'amina@example.com' },
      memberships: [{ projectId: 'srv-9', role: 'editor' }],
      invitationsSent: [],
      accessRequests: [],
      projects: [exported('srv-1', content()), exported('srv-2', content({ project: { ...PROJECT, title: 'حلقة' } }))],
    }
    const files = storedFiles(await buildAccountExport(data, createMemoryMaterialFiles(), AT))
    expect([...files.keys()]).toEqual(['account.json', 'projects/01-episode-12.ktb', 'projects/02-untitled.ktb'])
    expect(JSON.parse(files.get('account.json')!)).toEqual({
      account: data.account,
      memberships: data.memberships,
      invitationsSent: [],
      accessRequests: [],
      projects: [
        { id: 'srv-1', name: 'Episode 12', file: 'projects/01-episode-12.ktb' },
        { id: 'srv-2', name: 'حلقة', file: 'projects/02-untitled.ktb' },
      ],
    })
    expect(parseKtb(files.get('projects/02-untitled.ktb')!).project.title).toBe('حلقة')
    expect(ACCOUNT_EXPORT_FILENAME).toBe('katib-account-data.zip')
  })

  it('holds the account alone for a person who owns no project', async () => {
    const files = storedFiles(await buildAccountExport({ account: { id: 'u1' }, memberships: [] }, createMemoryMaterialFiles(), AT))
    expect([...files.keys()]).toEqual(['account.json'])
    expect(JSON.parse(files.get('account.json')!)).toEqual({ account: { id: 'u1' }, memberships: [], projects: [] })
  })
})
