/**
 * DELETE FOR GOOD ON THIS DEVICE (C9-4; ADR 0259 point 2), on the real provider over memory
 * storage. One sentence of a customer's recording stands in every store the studio keeps; after
 * the deletion each is searched as text, with a `.ktb` made afterwards.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { captureDurableTextRange, serializeKtb, type DocumentVersion, type MaterialItem, type Project, type StudioDocument } from '@katib/core'
import { deletionOf, goneMaterials, withoutMaterials } from '@katib/core/deleteForGood'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { deleteOnThisDevice, finishDeleting } from './deletedMaterials'
import { removeMaterial } from './materialRemoval'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'
import { exportProjectToKtb, importKtbIntoLibrary, rewriteProjectBackups } from '@/shared/persistence/ktbArchive'
import type { BackupDirectoryHandle } from '@/shared/persistence/backupFolderStore'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const AT = '2026-01-01T00:00:00Z'
const SAID = 'I had stopped sleeping before I found this chair.'
const recording = (id: string): MaterialItem => ({ id, title: 'Maha, 12 March', sources: [], body: `Noura: And then?\nMaha: ${SAID}`, file: { name: 'maha.m4a', type: 'audio/mp4', size: 3, key: 'file-maha' } })
const brief: MaterialItem = { id: 'm-brief', title: 'Brief', sources: [], body: 'Launch on Sunday.' }
const PAGE_BODY = 'Rest well.'
const link = (id: string, material: MaterialItem, sectionId: string) => ({
  id,
  material: { ...captureDurableTextRange(material.body, material.body.indexOf('had stopped'), material.body.indexOf(' sleeping'), `${id}-m`)!, materialId: material.id },
  manuscript: { ...captureDurableTextRange(PAGE_BODY, 0, 4, `${id}-p`)!, sectionId },
  createdAt: AT,
})

function page(id: string, materials: MaterialItem[], projectId = 'chairs'): StudioDocument {
  const [first] = materials
  return {
    id, title: `Page ${id}`, formatId: 'format.message', status: 'draft', projectId, createdAt: AT, updatedAt: AT,
    sections: [{ id: `s-${id}`, title: 'Post', body: PAGE_BODY }],
    materials,
    links: first ? [{ id: `k-${id}`, materialId: first.id, sectionId: `s-${id}`, createdAt: AT }] : [],
    passageLinks: first ? [link(`l-${id}`, first, `s-${id}`)] : [],
  }
}
const version = (document: StudioDocument, id: string): DocumentVersion => ({ id, docId: document.id, label: 'Before the call', createdAt: AT, wordCount: 2, note: '', snapshot: document })
const PROJECT: Project = { id: 'chairs', title: 'Chairs', createdAt: AT, updatedAt: AT, documentIds: ['a', 'b'], sharedMaterials: [recording('m-maha-all')] }

/** Every store with the sentence in it, and another project that has none of it. */
async function filled(): Promise<StudioStorage> {
  const storage = createMemoryStorage()
  await storage.projects.save(PROJECT)
  await storage.documents.save(page('a', [recording('m-maha'), brief]))
  await storage.documents.save(page('b', [recording('m-maha-2')]))
  storage.versions.appendVersion(version(page('a', [recording('m-maha')]), 'v1'))
  storage.cuts.appendCut({ id: 'c1', docId: 'a', title: 'Old', preview: 'Old', cutAt: AT, section: { id: 's9', title: 'Old', body: PAGE_BODY }, passageLinks: [link('l9', recording('m-maha'), 's9')] })
  const binned = page('t', [recording('m-maha')])
  await storage.documents.save(binned)
  storage.versions.appendVersion(version(binned, 'v2'))
  await storage.trash.moveToTrash(binned, storage.documents, AT)
  storage.crashBackup.writeBackup(page('b', [recording('m-maha-2')]), AT)
  await storage.materialFiles.put('file-maha', { type: 'audio/mp4', bytes: new Uint8Array([1, 2, 3]).buffer })
  return storage
}

async function everything(storage: StudioStorage): Promise<string> {
  const documents = await Promise.all((await storage.documents.list()).map(({ id }) => storage.documents.get(id)))
  return JSON.stringify([
    documents, await storage.projects.list(), storage.versions.readVersionsState(), storage.cuts.readCutsState(), storage.trash.listTrash(),
    documents.map((one) => one && storage.crashBackup.readBackup(one.id)),
  ])
}

let root: Root | null = null
let latest: StudioValue | null = null
const studio = () => {
  if (!latest) throw new Error('the studio never rendered')
  return latest
}
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 30)) })

async function open(storage: StudioStorage): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  const host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root!.render(<StudioProvider storage={storage}><Probe /></StudioProvider>))
  await settle()
  await act(async () => { await studio().openDocument('a') })
  await settle()
}

// As the window works it out, from the pages and what the project shares among them.
const DELETED = deletionOf('m-maha', [recording('m-maha'), brief, recording('m-maha-2'), recording('m-maha-all')]).map((one) => ({ ...one, at: AT }))
const deleted = (project: Project): Project => ({ ...withoutMaterials(project, goneMaterials(DELETED)), deletedMaterials: DELETED })

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  latest = null
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('a material deleted for good', () => {
  it('leaves every store of this device, and a project downloaded afterwards', async () => {
    const storage = await filled()
    expect(await everything(storage)).toContain(SAID)
    await open(storage)
    await act(async () => { await deleteOnThisDevice(storage, deleted(PROJECT)); await studio().refreshProjects() })
    await vi.waitFor(async () => expect(await storage.materialFiles.has('file-maha')).toBe(false), 5_000)

    const left = await everything(storage)
    expect(left).not.toContain(SAID)
    expect(left).not.toContain('had stopped')
    expect(left).not.toContain('maha.m4a')
    expect(await storage.materialFiles.has('file-maha')).toBe(false)
    // The writing and the other material are as they were.
    expect((await storage.documents.get('a'))?.materials).toEqual([brief])
    expect((await storage.documents.get('a'))?.sections[0]?.body).toBe('Rest well.')
    expect(storage.versions.listVersions('a')[0]?.label).toBe('Before the call')
    // The page on the screen lost it too, and is not unsaved for it.
    expect(JSON.stringify(studio().activeDocument)).not.toContain(SAID)
    expect(studio().dirty).toBe(false)
    const file = serializeKtb(await exportProjectToKtb(storage.documents, { store: storage, now: AT, appVersion: 'test', project: (await storage.projects.list())[0]! }))
    expect(file).not.toContain(SAID)
    expect(file).toContain('m-maha')
  })

  it('does not come back by Undo, of its own removal or of the writing before it', async () => {
    const storage = await filled()
    await open(storage)
    act(() => studio().editSection('s-a', { body: 'Rest well, sleep well.' }))
    act(() => { removeMaterial(studio().materialSeam, 'm-maha') })
    await act(async () => { await deleteOnThisDevice(storage, deleted(PROJECT)); await studio().refreshProjects() })
    await settle()
    for (let step = 0; step < 4; step += 1) {
      act(() => studio().undo())
      expect(JSON.stringify(studio().activeDocument)).not.toContain(SAID)
    }
    expect(studio().activeDocument?.sections[0]?.body).toBe('Rest well.')
    for (let step = 0; step < 4; step += 1) act(() => studio().redo())
    expect(JSON.stringify(studio().activeDocument)).not.toContain(SAID)
  })

  it('is finished at the next start when the studio closed in the middle', async () => {
    const storage = await filled()
    // The record is written, and nothing after it.
    await deleteOnThisDevice(storage, deleted(PROJECT))
    expect(await everything(storage)).toContain(SAID)
    await finishDeleting(storage)
    expect(await everything(storage)).not.toContain(SAID)
    expect(await storage.materialFiles.has('file-maha')).toBe(false)
    const once = await everything(storage)
    await finishDeleting(storage)
    expect(await everything(storage)).toBe(once)
  })

  it('does not come back from a page another tab saved in between', async () => {
    const storage = await filled()
    await deleteOnThisDevice(storage, deleted(PROJECT))
    await finishDeleting(storage)
    await storage.documents.save(page('a', [recording('m-maha')]))
    await open(storage)
    expect(await everything(storage)).not.toContain(SAID)
    expect(JSON.stringify(studio().activeDocument)).not.toContain(SAID)
  })

  it('does not come back in a file downloaded before, and the writer is told', async () => {
    const storage = await filled()
    const before = serializeKtb(await exportProjectToKtb(storage.documents, { store: storage, now: AT, appVersion: 'test', project: PROJECT }))
    expect(before).toContain(SAID)
    await deleteOnThisDevice(storage, deleted(PROJECT))
    await finishDeleting(storage)
    const done = await importKtbIntoLibrary(before, storage.documents, { store: storage, projectRepository: storage.projects })
    expect(done.imported).toBeGreaterThan(0)
    expect(done.leftOut).toBeGreaterThan(0)
    expect(await everything(storage)).not.toContain(SAID)
    expect(await storage.materialFiles.has('file-maha')).toBe(false)
  })

  it('keeps the file another project keeps on none of its pages', async () => {
    const storage = await filled()
    await storage.projects.save({ ...PROJECT, id: 'other', title: 'Other', documentIds: [], sharedMaterials: [recording('m-other')] })
    await deleteOnThisDevice(storage, deleted(PROJECT))
    await finishDeleting(storage)
    expect(await storage.materialFiles.has('file-maha')).toBe(true)
  })

  it('keeps the file another project on this device still has', async () => {
    const storage = await filled()
    await storage.projects.save({ ...PROJECT, id: 'other', title: 'Other', documentIds: ['x'] })
    await storage.documents.save(page('x', [recording('m-other')], 'other'))
    await deleteOnThisDevice(storage, deleted(PROJECT))
    await finishDeleting(storage)
    expect(await storage.materialFiles.has('file-maha')).toBe(true)
    expect((await storage.documents.get('x'))?.materials).toHaveLength(1)
  })

  it('leaves the dated backups in the folder, and not a copy the writer saved there', async () => {
    const storage = await filled()
    const before = serializeKtb(await exportProjectToKtb(storage.documents, { store: storage, now: AT, appVersion: 'test', project: PROJECT }))
    const files = new Map([['Chairs — 2026-01-01 00-00-00.ktb', before], ['For the client.ktb', before], ['Notes — 2026-01-01 00-00-00.ktb', 'not a project']])
    const folder = {
      // eslint-disable-next-line @typescript-eslint/require-await -- the browser's own shape
      async *keys() { yield* [...files.keys()] },
      getFileHandle: (name: string) => Promise.resolve({
        getFile: () => Promise.resolve({ text: () => Promise.resolve(files.get(name) ?? '') }),
        createWritable: () => Promise.resolve({ write: (text: string) => { files.set(name, text); return Promise.resolve() }, close: () => Promise.resolve() }),
      }),
    } as unknown as BackupDirectoryHandle
    await rewriteProjectBackups(folder, deleted(PROJECT))
    expect(files.get('Chairs — 2026-01-01 00-00-00.ktb')).not.toContain(SAID)
    expect(files.get('Chairs — 2026-01-01 00-00-00.ktb')).toContain('Rest well.')
    expect(files.get('For the client.ktb')).toContain(SAID)
    expect(files.get('Notes — 2026-01-01 00-00-00.ktb')).toBe('not a project')
  })
})
