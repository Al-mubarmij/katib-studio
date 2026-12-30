import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Transform } from 'prosemirror-transform'
import { makeVersion, type StudioDocument } from '@katib/core'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { canvasSchema } from '@/shared/canvas/schema'
import { StudioProvider } from '@/features/session/StudioProvider'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { docToProse } from './canvas/sync'
import { useShowChanges } from './versionHistoryActs'
import { VersionLens, type VersionView } from './VersionLens'
import { savedEntry, whenLabel, type ServerEntry } from './versionHistoryModel'
import { expectAxeClean } from '@/testA11y'
import { waitUntil } from '@/testWaits'

/**
 * THE PAGE AS IT WAS (S-7) — Version history's read lens, which replaced the History
 * comparison. What the comparison's own tests proved still holds here, on the page instead of
 * beside it: the changes since the version before are shown, read-only, in either script, and
 * never split a letter; a named version shows its name, and a plain save its time once, never a
 * raw timestamp. What is new: a shared document's version colours each person's changes, says
 * so in one line where the server no longer keeps whose they were, and the offline notice's
 * Compare measures the kept version against the page as it is now.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host.remove()
  root = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function document_(title: string, body: string): StudioDocument {
  return {
    id: 'd1',
    title: 'Episode',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: 's1', title, body }],
    createdAt: '2026-09-24T09:00:00.000Z',
    updatedAt: '2026-09-24T09:00:00.000Z',
  }
}

let setShowChanges: ((on: boolean) => void) | null = null
function ShowChanges() {
  setShowChanges = useShowChanges()[1]
  return null
}

function render(view: VersionView | null, options: { page?: StudioDocument; sharedId?: string | null } = {}) {
  act(() => {
    root!.render(
      <StudioProvider storage={createMemoryStorage()}>
        <ShowChanges />
        <VersionLens
          view={view}
          documentId="d1"
          sharedId={options.sharedId ?? null}
          page={options.page ?? document_('Now', 'The page as it is now.')}
          onReturn={() => undefined}
          onRestored={() => undefined}
        />
      </StudioProvider>,
    )
  })
}

async function settle() {
  await waitUntil(() => host.querySelector('.pc-editor') !== null, 'the version drawn')
}

const added = () => [...host.querySelectorAll<HTMLElement>('.vh-added')]
const removed = () => [...host.querySelectorAll<HTMLElement>('del.vh-removed')]

it('shows the page as it is now where it has no version yet', async () => {
  render(null)
  await settle()
  expect(host.querySelector('.pc-editor')!.textContent).toContain('The page as it is now.')
  expect(host.querySelector('.pc-editor')!.getAttribute('contenteditable')).toBe('false')
  expect([...host.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['←Back'])
})

describe('a saved version, compared with the one before it', () => {
  const before = makeVersion(document_('مشهد ١٢', 'قبل 42 and the rest'), '2026-09-24T09:00:00.000Z')
  const after = makeVersion(document_('مشهد ١٢', 'بعد ٤٢ and the rest'), '2026-09-24T10:00:00.000Z')

  it('shows the page as it was, read-only, with what changed in either script and no editing controls', async () => {
    render({ entry: savedEntry(after), base: savedEntry(before) })
    await settle()
    const page = host.querySelector<HTMLElement>('.pc-editor')!
    expect(page.getAttribute('contenteditable')).toBe('false')
    expect(page.textContent).toContain('بعد ٤٢ and the rest')
    expect(added().map((element) => element.textContent).join('')).toContain('بعد')
    expect(removed().map((element) => element.textContent).join('')).toContain('قبل')
    // A saved version has no authors: nothing is drawn in a person's colour, and nothing says so.
    expect(host.querySelector('[data-color-index]')).toBeNull()
    expect(host.textContent).not.toContain('no longer kept')
    // Back at the top left, then the version's one act (rows 27 and 25).
    expect([...host.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['←Back', 'Restore this version'])
    expect(host.querySelector('.vh-back')?.getAttribute('aria-label')).toBe('Back to Episode')
    await expectAxeClean(host)
  })

  it('shows the version plain while Show changes is off (row 22)', async () => {
    render({ entry: savedEntry(after), base: savedEntry(before) })
    await settle()
    expect(added().length).toBeGreaterThan(0)
    act(() => setShowChanges!(false))
    await waitUntil(() => added().length === 0 && removed().length === 0, 'the page drawn plain')
    expect(host.querySelector('.pc-editor')!.textContent).toContain('بعد ٤٢ and the rest')
    act(() => setShowChanges!(true))
    await waitUntil(() => added().length > 0, 'the changes drawn again')
  })

  it('asks once, in place, before it restores', async () => {
    render({ entry: savedEntry(after), base: savedEntry(before) })
    await settle()
    act(() => [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Restore this version')!.click())
    expect(host.textContent).toContain('Restore this version? Your current draft stays one Undo (⌘Z) away.')
    expect([...host.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['←Back', 'Restore', 'Cancel'])
  })

  it('never splits a letter: an emoji changed is one whole change', async () => {
    const was = makeVersion(document_('Title', 'Start 👩🏽‍💻 end'), '2026-09-24T09:00:00.000Z')
    const now = makeVersion(document_('Title', 'Start 👨🏻‍🚀 end'), '2026-09-24T10:00:00.000Z')
    render({ entry: savedEntry(now), base: savedEntry(was) })
    await settle()
    expect(added().map((element) => element.textContent)).toEqual(['👨🏻‍🚀'])
    expect(removed().map((element) => element.textContent)).toEqual(['👩🏽‍💻'])
  })

  it('shows a named version\'s name, and a plain save\'s time once, never a raw timestamp', async () => {
    const named = makeVersion(document_('One', 'Body'), '2026-09-24T10:00:00.000Z', 'Cold open locked')
    render({ entry: savedEntry(named), base: null })
    await settle()
    expect(host.querySelector('h2')!.textContent).toBe('Cold open locked')
    const plain = makeVersion(document_('One', 'Body'), '2026-09-24T11:00:00.000Z')
    render({ entry: savedEntry(plain), base: null })
    await settle()
    expect(host.querySelector('h2')!.textContent).toBe(whenLabel(Date.parse(plain.createdAt)))
    expect(host.textContent).not.toContain(plain.createdAt)
    // The first version has nothing before it: no highlight, no line about one.
    expect(added()).toHaveLength(0)
    expect(host.textContent).not.toContain('Changes since')
  })

  it('measures the offline notice\'s kept version against the page as it is now', async () => {
    const kept = makeVersion(document_('Middle', 'The middle words. Written on the train.'), '2026-09-24T10:00:00.000Z', 'Offline changes, 10:00')
    render({ entry: savedEntry(kept), base: 'page' }, { page: document_('Middle', 'The middle words.') })
    await settle()
    expect(host.textContent).toContain('Compared with the page as it is now.')
    expect(added().map((element) => element.textContent).join('')).toContain('Written on the train.')
  })
})

describe('a shared document\'s version, from the server', () => {
  const start = docToProse(document_('Opening', 'The first words.'))

  /** Ana types, then Ben: the steps from the version before, with whose each is. */
  function content(withSteps: boolean) {
    const tr = new Transform(start)
    tr.insert(start.content.size - 3, canvasSchema.text(' Ana wrote this.'))
    tr.insert(1 + start.child(0).nodeSize + 3, canvasSchema.text('Ben: '))
    return {
      version: { id: 9, at: Date.parse('2026-09-24T10:00:00.000Z'), name: null, editors: ['ana', 'ben'] },
      doc: tr.doc.toJSON() as unknown,
      records: {},
      previous: { id: 4, at: Date.parse('2026-09-24T09:50:00.000Z'), doc: start.toJSON() as unknown },
      steps: withSteps ? { steps: tr.steps.map((step): unknown => step.toJSON()), authors: ['ana', 'ben'] } : null,
      people: [
        { userId: 'ana', name: 'Ana', color: 0 },
        { userId: 'ben', name: 'Ben', color: 1 },
      ],
    }
  }
  const entry: ServerEntry = {
    kind: 'server',
    key: 'server:9',
    at: Date.parse('2026-09-24T10:00:00.000Z'),
    name: null,
    id: 9,
    editors: [
      { userId: 'ana', name: 'Ana', color: 0 },
      { userId: 'ben', name: 'Ben', color: 1 },
    ],
  }

  function serve(body: unknown) {
    const fetch = vi.fn((input: string) => {
      // One version carries a document, so the studio says its protocol (G-1).
      expect(input).toMatch(/\/api\/projects\/srv-1\/documents\/d1\/versions\/9\?protocol=\d+$/)
      expect(input.endsWith(`?protocol=${SHARED_PROJECT_PROTOCOL}`)).toBe(true)
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }))
    })
    vi.stubGlobal('fetch', fetch)
    return fetch
  }

  it('draws each person\'s changes in their colour, with the people named', async () => {
    const fetch = serve(content(true))
    render({ entry, base: null }, { sharedId: 'srv-1' })
    await settle()
    expect(fetch).toHaveBeenCalledOnce()
    const byColour = (index: string) => added().filter((element) => element.dataset.colorIndex === index).map((element) => element.textContent).join('')
    expect(byColour('0')).toContain('Ana wrote this.')
    expect(byColour('1')).toContain('Ben:')
    expect([...host.querySelectorAll('.vh-editors li')].map((item) => item.textContent)).toEqual(['Ana', 'Ben'])
    expect(host.textContent).toContain(`Changes since ${whenLabel(Date.parse('2026-09-24T09:50:00.000Z'))}.`)
    expect(host.textContent).not.toContain('no longer kept')
    await expectAxeClean(host)
  })

  it('shows the page as it stands against the version somebody last had, with nothing to restore (C9-7)', async () => {
    const { doc } = content(true)
    const start = docToProse(document_('Opening', 'The first line.'))
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify({ ...content(false), doc: start.toJSON() as unknown }), { status: 200 }))))
    render({ entry: { ...entry, key: 'server:0', id: 0, editors: [] }, base: entry, now: canvasSchema.nodeFromJSON(doc) }, { sharedId: 'srv-1' })
    await settle()
    expect(fetch).toHaveBeenCalledOnce()
    expect(added().map((element) => element.textContent).join('')).toContain('Ana wrote this.')
    expect(host.textContent).toContain(`Changes since ${whenLabel(entry.at)}.`)
    expect(host.textContent).not.toContain('Restore this version')
    await expectAxeClean(host)
  })

  it('shows the changes without colours, and says so, when the server no longer keeps whose they were', async () => {
    serve(content(false))
    render({ entry, base: null }, { sharedId: 'srv-1' })
    await settle()
    expect(added().map((element) => element.textContent).join('')).toContain('Ana wrote this.')
    expect(host.querySelector('.vh-added[data-color-index]')).toBeNull()
    expect(host.textContent).toContain('Who made each change is no longer kept for this version.')
  })

  it('says it plainly when the version cannot be had', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))))
    render({ entry, base: null }, { sharedId: 'srv-1' })
    await waitUntil(() => Boolean(host.textContent?.includes('could not')), 'the failure being said')
    expect(host.textContent).toContain('This version could not be opened. Try again.')
  })
})
