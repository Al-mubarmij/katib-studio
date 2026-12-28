/**
 * ADR 0244 §1 — a material keeps the file it was made from, on the provider over real
 * storage: the bytes kept under a key the document names, the text read where the studio
 * has a reader, a new version that keeps the old one as a material of its own, and a file
 * opened in a new tab and saved back to the computer. In a shared project (MB-3; ADR 0249
 * points 1 and 8), the same bytes also go to the server, `fetch` stubbed the way
 * `sharingClient.test.ts` stubs it.
 *
 * Same harness SHAPE as `StudioProvider.jobKeywords.test.tsx`, which keeps its own small
 * copy rather than sharing one, per this repo's own convention.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PROJECT_ID, type MaterialItem, type StudioDocument } from '@katib/core'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { addFromFile, downloadFile, openFile, replaceFile } from './materialFileActs'
import { SERVER_URL } from '@/features/sharing/sharingClient'
import { createMemoryStorage, type StudioStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const PAGE: StudioDocument = {
  id: 'page',
  title: 'Episode',
  formatId: 'format.message',
  status: 'draft',
  projectId: DEFAULT_PROJECT_ID,
  sections: [{ id: 's1', title: 'Hook', body: 'The commission found it.' }],
  materials: [],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

interface Harness {
  studio: () => StudioValue
  storage: StudioStorage
  root: Root
  container: HTMLElement
}

let harness: Harness | null = null

async function openThePage(storage: StudioStorage = createMemoryStorage(), doc: StudioDocument = PAGE): Promise<Harness> {
  await storage.documents.save(structuredClone(doc))
  let latest: StudioValue | null = null
  function Probe() {
    latest = useStudio()
    return null
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider storage={storage}>
        <Probe />
      </StudioProvider>,
    )
  })
  harness = {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    storage,
    root,
    container,
  }
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
  await act(async () => {
    await harness!.studio().openDocument('page')
  })
  return harness
}

const materials = (h: Harness) => h.studio().projectMaterials
const bytesOf = async (h: Harness, key: string): Promise<number[]> =>
  [...new Uint8Array((await h.storage.materialFiles.get(key))?.bytes ?? new ArrayBuffer(0))]

async function add(h: Harness, file: File): Promise<string | null> {
  let id: string | null = null
  await act(async () => {
    id = await addFromFile(h.studio().materialSeam, file)
  })
  return id
}

/** The server's own id for the shared project `sharedStorage` opens `PAGE` in — never
 *  `DEFAULT_PROJECT_ID`, `PAGE`'s local grouping, which a shared document's record still
 *  carries and means something else entirely (MB-3's `seam.sharedProjectId`). */
const SHARED_ID = 'server-project-1'

/** A document's own `StudioStorage`, with `live.saveState` and `live.sharedIdOf` saying it is
 *  shared, under the server's own id (MB-3's `seam.sharedProjectId`). */
function sharedStorage(): StudioStorage {
  const own = createMemoryStorage()
  return { ...own, live: { ...own.live, saveState: () => 'saved', sharedIdOf: () => SHARED_ID } }
}

/** Stubs `fetch` for `sharingClient.ts`'s material-file calls: every PUT is recorded, with its
 *  bytes, and answered `answer`; every GET is answered `getAnswer`. */
function stubMaterialFetch(answer: { status: number; body?: unknown } | (() => { status: number; body?: unknown })) {
  const puts: { url: string; bytes: Uint8Array; contentType: string | null }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init?: RequestInit) => {
      const said = typeof answer === 'function' ? answer() : answer
      if (init?.method === 'PUT') {
        const bytes = new Uint8Array(init.body instanceof ArrayBuffer ? init.body : await new Response(init.body as BodyInit).arrayBuffer())
        puts.push({ url: input, bytes, contentType: (init.headers as Record<string, string> | undefined)?.['Content-Type'] ?? null })
        return new Response(said.body === undefined ? null : JSON.stringify(said.body), { status: said.status, headers: { 'Content-Type': 'application/json' } })
      }
      // GET: the body is the file's own bytes, not JSON.
      return new Response(said.body as BodyInit | undefined, { status: said.status, headers: { 'Content-Type': 'image/png' } })
    }),
  )
  return puts
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  const live = harness
  harness = null
  if (live) {
    act(() => live.root.unmount())
    live.container.remove()
  }
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

describe('adding a material from a file (ADR 0244 §1)', () => {
  it('keeps the bytes, reads the text of a text file, and names the material for the file', async () => {
    const h = await openThePage()
    const id = await add(h, new File(['The commission found a positive void coefficient.'], 'INSAG-7.txt', { type: 'text/plain' }))

    const [material] = materials(h)
    expect(material?.id).toBe(id)
    expect(material?.title).toBe('INSAG-7.txt')
    expect(material?.body).toBe('The commission found a positive void coefficient.')
    expect(material?.file).toMatchObject({ name: 'INSAG-7.txt', type: 'text/plain', size: 49 })
    expect((await bytesOf(h, material!.file!.key)).length).toBe(49)
    // One ⌘Z takes it back out; the bytes stay for the redo.
    act(() => h.studio().undo())
    expect(materials(h)).toHaveLength(0)
    expect((await bytesOf(h, material!.file!.key)).length).toBe(49)
  })

  it('keeps a PDF with no text read from it', async () => {
    const h = await openThePage()
    await add(h, new File([new Uint8Array([37, 80, 68, 70])], 'report.pdf', { type: 'application/pdf' }))
    const [material] = materials(h)
    expect(material?.body).toBe('')
    expect(material?.file).toMatchObject({ name: 'report.pdf', type: 'application/pdf', size: 4 })
    expect(await bytesOf(h, material!.file!.key)).toEqual([37, 80, 68, 70])
  })

  it('adds nothing, and says why, when the browser has no room for the file', async () => {
    const storage = createMemoryStorage()
    vi.spyOn(storage.materialFiles, 'put').mockRejectedValue(new DOMException('full', 'QuotaExceededError'))
    const h = await openThePage(storage)
    expect(await add(h, new File(['words'], 'notes.txt'))).toBeNull()
    expect(materials(h)).toHaveLength(0)
    expect(h.studio().notice?.text).toMatch(/^Sorry, this browser's storage for Katib Studio is full/)
  })

  it('keeps the bytes locally and sends them to the server, under the same key (MB-3)', async () => {
    const puts = stubMaterialFetch({ status: 200 })
    const h = await openThePage(sharedStorage())
    const id = await add(h, new File([new Uint8Array([1, 2, 3])], 'map.png', { type: 'image/png' }))
    const material = materials(h)[0]
    expect(material?.id).toBe(id)
    expect(material?.file).toMatchObject({ name: 'map.png', type: 'image/png', size: 3 })
    expect(await bytesOf(h, material!.file!.key)).toEqual([1, 2, 3])
    expect(puts).toHaveLength(1)
    expect(puts[0]!.url).toBe(`${SERVER_URL}/api/projects/${SHARED_ID}/materials/files/${material!.file!.key}`)
    expect([...puts[0]!.bytes]).toEqual([1, 2, 3])
    expect(puts[0]!.contentType).toBe('image/png')
  })

  it('keeps a PDF with no text read from it, in a shared project too (unblocked by MB-3)', async () => {
    stubMaterialFetch({ status: 200 })
    const h = await openThePage(sharedStorage())
    const id = await add(h, new File([new Uint8Array([37, 80, 68, 70])], 'report.pdf', { type: 'application/pdf' }))
    const material = materials(h)[0]
    expect(material?.id).toBe(id)
    expect(material?.body).toBe('')
    expect(await bytesOf(h, material!.file!.key)).toEqual([37, 80, 68, 70])
  })

  it('refuses a file over the 25 MB limit before anything is kept, in a shared project', async () => {
    const puts = stubMaterialFetch({ status: 200 })
    const h = await openThePage(sharedStorage())
    const big = new File([new Uint8Array(LIMITS_ON_USE.fileBytes + 1)], 'big.bin')
    expect(await add(h, big)).toBeNull()
    expect(materials(h)).toHaveLength(0)
    expect(h.studio().notice?.text).toBe(`This file is over the ${LIMITS_ON_USE.fileMegabytes} MB limit.`)
    expect(puts).toHaveLength(0)
  })

  it('adds nothing, and says why, when the server refuses the file (a limit reached, or unreachable)', async () => {
    stubMaterialFetch({ status: 413, body: { error: 'storage-full' } })
    const h = await openThePage(sharedStorage())
    expect(await add(h, new File(['x'], 'x.txt'))).toBeNull()
    expect(materials(h)).toHaveLength(0)
    expect(h.studio().notice?.text).toBe(`Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.`)
  })
})

describe('replacing a kept file with a new version (ADR 0244 §1)', () => {
  it('gives the material the new file and its text, keeps the old version after it, and undoes in one step', async () => {
    const h = await openThePage()
    const id = (await add(h, new File(['First draft of the report.'], 'report.txt', { type: 'text/plain' })))!
    act(() => h.studio().addMaterialSource(id))
    const sourceId = materials(h)[0]!.sources[0]!.id
    act(() => h.studio().editMaterialSource(id, sourceId, 'IAEA, 1992'))
    const first = materials(h)[0]!.file!

    await act(async () => {
      await replaceFile(h.studio().materialSeam, id, new File(['The revised report.'], 'report v2.txt', { type: 'text/plain' }))
    })

    const [current, older] = materials(h)
    expect(current?.id).toBe(id)
    expect(current?.title).toBe('report v2.txt')
    expect(current?.body).toBe('The revised report.')
    expect(current?.file?.name).toBe('report v2.txt')
    expect(current?.file?.key).not.toBe(first.key)
    expect(current?.sources.map((source) => source.text)).toEqual(['IAEA, 1992'])
    expect(older?.title).toBe('report.txt')
    expect(older?.body).toBe('First draft of the report.')
    expect(older?.file).toEqual(first)
    expect(older?.sources.map((source) => source.text)).toEqual(['IAEA, 1992'])
    expect(older?.sources[0]?.id).not.toBe(sourceId)

    act(() => h.studio().undo())
    expect(materials(h)).toHaveLength(1)
    expect(materials(h)[0]?.file).toEqual(first)
    expect(materials(h)[0]?.body).toBe('First draft of the report.')
  })

  it("keeps a name the writer gave it, and the writing's links re-read against the new text", async () => {
    const h = await openThePage()
    const id = (await add(h, new File(['The commission found a positive void coefficient.'], 'a.txt')))!
    act(() => h.studio().editMaterial(id, { title: 'INSAG-7 report' }))
    act(() => {
      h.studio().linkMaterialPassage(id, 4, 14, 's1', 4, 14)
    })
    await act(async () => {
      await replaceFile(h.studio().materialSeam, id, new File(['Nothing of it is here any more.'], 'b.txt'))
    })
    expect(materials(h)[0]?.title).toBe('INSAG-7 report')
    expect(h.studio().activeDocument?.passageLinks?.[0]?.material.state).toBe('detached')
  })

  it('sends the replacement to the server too, in a shared project (MB-3)', async () => {
    const puts = stubMaterialFetch({ status: 200 })
    const h = await openThePage(sharedStorage())
    const id = (await add(h, new File(['First draft.'], 'report.txt', { type: 'text/plain' })))!
    await act(async () => {
      await replaceFile(h.studio().materialSeam, id, new File(['Revised.'], 'report v2.txt', { type: 'text/plain' }))
    })
    expect(materials(h)[0]?.title).toBe('report v2.txt')
    expect(materials(h)).toHaveLength(2)
    expect(puts).toHaveLength(2)
  })
})

describe('opening and downloading a kept file (ADR 0244 §1)', () => {
  function stubBlobUrls() {
    const made: Blob[] = []
    // A subclass, so `new URL(...)` still works wherever the stub is seen: under Vitest 4 a
    // stubbed global can outlive its test in this file.
    vi.stubGlobal('URL', class extends URL {
      static override createObjectURL(blob: Blob) {
        made.push(blob)
        return `blob:studio/${made.length}`
      }
      static override revokeObjectURL() {}
    })
    return made
  }

  it('opens it in the tab it is given, under the type its viewer shows', async () => {
    const h = await openThePage()
    const id = (await add(h, new File([new Uint8Array([37, 80, 68, 70])], 'report.pdf', { type: 'application/pdf' })))!
    const made = stubBlobUrls()
    const tab = { opener: null, location: { href: '' }, close: vi.fn() }

    await act(async () => {
      await openFile(h.studio().materialSeam, id, tab as unknown as Window)
    })

    expect(tab.location.href).toBe('blob:studio/1')
    expect(made[0]?.type).toBe('application/pdf')
    expect(made[0]?.size).toBe(4)
  })

  it('hands over a kind that could run script as plain bytes, never as a page', async () => {
    const h = await openThePage()
    const id = (await add(h, new File(['<script>alert(1)</script>'], 'page.html', { type: 'text/html' })))!
    const made = stubBlobUrls()
    const tab = { opener: null, location: { href: '' }, close: vi.fn() }
    await act(async () => {
      await openFile(h.studio().materialSeam, id, tab as unknown as Window)
    })
    expect(made[0]?.type).toBe('application/octet-stream')
  })

  it('saves it back to the computer under its own name, as it was received', async () => {
    const h = await openThePage()
    const id = (await add(h, new File([new Uint8Array([137, 80, 78, 71])], 'map.png', { type: 'image/png' })))!
    const made = stubBlobUrls()
    const names: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      names.push(this.download)
    })
    await act(async () => {
      await downloadFile(h.studio().materialSeam, id)
    })
    expect(names).toEqual(['map.png'])
    expect(made[0]?.type).toBe('image/png')
    expect(made[0]?.size).toBe(4)
  })

  /** A second device's copy: the document already names a shared material's kept file (as a
   *  sync from the server would bring it), but this device's own store holds no bytes for it. */
  function docWithUnfetchedFile(key: string): StudioDocument {
    const material: MaterialItem = { id: 'm1', title: 'map.png', sources: [], body: '', file: { name: 'map.png', type: 'image/png', size: 2, key } }
    return { ...PAGE, materials: [material] }
  }

  it("fetches a shared material's bytes from the server when this device holds none, and keeps them for next time (MB-3; ADR 0249 point 8)", async () => {
    stubMaterialFetch({ status: 200, body: new Uint8Array([9, 9]) })
    const h = await openThePage(sharedStorage(), docWithUnfetchedFile('server-key-1'))
    const made = stubBlobUrls()
    const tab = { opener: null, location: { href: '' }, close: vi.fn() }
    await act(async () => {
      await openFile(h.studio().materialSeam, 'm1', tab as unknown as Window)
    })
    expect(made[0]?.size).toBe(2)
    expect(tab.close).not.toHaveBeenCalled()
    expect(await bytesOf(h, 'server-key-1')).toEqual([9, 9])
  })

  it("closes the tab when a shared material's bytes cannot be had from the server either", async () => {
    stubMaterialFetch({ status: 404 })
    const h = await openThePage(sharedStorage(), docWithUnfetchedFile('server-key-2'))
    const tab = { opener: null, location: { href: '' }, close: vi.fn() }
    await act(async () => {
      await openFile(h.studio().materialSeam, 'm1', tab as unknown as Window)
    })
    expect(tab.close).toHaveBeenCalled()
  })
})

describe('a spreadsheet and a recording are read as they come in (ADR 0259 point 4)', () => {
  const REVIEWS = 'Stars;Review\n1;"Late, and\ncold"\n5;Lovely'
  it('keeps a table’s rows as the material’s text, a line to a row, and Undo takes both out', async () => {
    const h = await openThePage()
    await add(h, new File([REVIEWS], 'reviews.csv', { type: 'text/csv' }))
    expect(materials(h)[0]).toMatchObject({ body: 'Stars\tReview\n1\tLate, and cold\n5\tLovely', file: { table: 0 } })
    act(() => h.studio().undo())
    expect(materials(h)).toEqual([])
  })
  it('keeps one that cannot be read, with no words', async () => {
    const h = await openThePage()
    await add(h, new File(['PK not a workbook'], 'damaged.xlsx'))
    expect(materials(h)[0]).toMatchObject({ body: '', title: 'damaged.xlsx' })
    expect(materials(h)[0]!.file!.table).toBeUndefined()
  })
  it('puts the rows of one kept before under the words somebody typed, once, with nothing to undo or save', async () => {
    const h = await openThePage()
    const id = (await add(h, new File(['x'], 'old.csv')))!
    const { key } = materials(h)[0]!.file!
    act(() => { void h.studio().editMaterial(id, { body: 'From Lina, 12 February.' }) })
    const typed = materials(h)[0]!
    const { table: _table, ...file } = typed.file!
    const before = { ...typed, file }
    const keep = vi.fn()
    // As the studio of before left it: words, a file, and no table.
    act(() => { void h.studio().materialSeam.keepOfFile(id, key, () => before) })
    const { withRows } = await import('@/pages/editor/materials/heldTable')
    const rows = (one: MaterialItem) => (keep(), one.file!.table === undefined ? withRows(one, 'Stars\tReview\n1\tLate') : one)
    act(() => { void h.studio().materialSeam.keepOfFile(id, key, rows) })
    act(() => { void h.studio().materialSeam.keepOfFile(id, key, rows) })
    expect(materials(h)[0]).toMatchObject({ body: 'From Lina, 12 February.\n\nStars\tReview\n1\tLate', file: { table: 25 } })
    // A file that has been replaced since is not written over by the one read before.
    act(() => { void h.studio().materialSeam.keepOfFile(id, 'another', () => ({ ...typed, body: 'gone' })) })
    expect(materials(h)[0]!.body).toContain('From Lina')
    // It goes whole when it is removed, and comes back whole.
    act(() => { void h.studio().removeMaterial(id) })
    expect(materials(h)).toEqual([])
    act(() => h.studio().undo())
    expect(materials(h)[0]!.body).toContain('1\tLate')
  })
})
