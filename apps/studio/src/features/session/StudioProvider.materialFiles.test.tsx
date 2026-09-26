/**
 * ADR 0244 §1 — a material keeps the file it was made from, on the provider over real
 * storage: the bytes kept under a key the document names, the text read where the studio
 * has a reader, a new version that keeps the old one as a material of its own, and a file
 * opened in a new tab and saved back to the computer.
 *
 * Same harness SHAPE as `StudioProvider.jobKeywords.test.tsx`, which keeps its own small
 * copy rather than sharing one, per this repo's own convention.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PROJECT_ID, type StudioDocument } from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { addFromFile, downloadFile, openFile, replaceFile } from './materialFileActs'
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

async function openThePage(storage: StudioStorage = createMemoryStorage()): Promise<Harness> {
  await storage.documents.save(structuredClone(PAGE))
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

const materials = (h: Harness) => h.studio().activeDocument?.materials ?? []
const bytesOf = async (h: Harness, key: string): Promise<number[]> =>
  [...new Uint8Array((await h.storage.materialFiles.get(key))?.bytes ?? new ArrayBuffer(0))]

async function add(h: Harness, file: File): Promise<string | null> {
  let id: string | null = null
  await act(async () => {
    id = await addFromFile(h.studio().materialSeam, file)
  })
  return id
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

  it('keeps only the text in a shared project, which keeps no file yet, and takes no file it cannot read', async () => {
    const own = createMemoryStorage()
    const storage: StudioStorage = { ...own, live: { ...own.live, saveState: () => 'saved' } }
    const h = await openThePage(storage)
    await add(h, new File(['Read, not kept.'], 'notes.md'))
    expect(materials(h)[0]?.body).toBe('Read, not kept.')
    expect(materials(h)[0]?.file).toBeUndefined()

    expect(await add(h, new File([new Uint8Array([1])], 'map.png', { type: 'image/png' }))).toBeNull()
    expect(materials(h)).toHaveLength(1)
    expect(h.studio().notice?.text).toBe('That file could not be read. It takes .txt, Markdown and Word (.docx) files.')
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
})

describe('opening and downloading a kept file (ADR 0244 §1)', () => {
  function stubBlobUrls() {
    const made: Blob[] = []
    vi.stubGlobal('URL', Object.assign(Object.create(URL) as typeof URL, {
      createObjectURL: (blob: Blob) => {
        made.push(blob)
        return `blob:studio/${made.length}`
      },
      revokeObjectURL: () => undefined,
    }))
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
})
