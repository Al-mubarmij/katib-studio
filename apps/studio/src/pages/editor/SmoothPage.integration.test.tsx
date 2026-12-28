/**
 * A SMOOTH PAGE (N1) — the writing surface, walked the way a writer meets it.
 *
 * Every item here is a defect of FEEL that the parts could pass individually while the
 * whole still failed: the caret that never arrived, the section added out of sight, the
 * marks with no way to put them away, the column with no width control, the role label
 * that did nothing when pressed. They are checked on a real mounted editor over a real
 * provider, because that is the only place "did anything actually happen" is a question.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as ProseMirrorView from 'prosemirror-view'
import type { EditorView } from 'prosemirror-view'
import { listFormats } from '@katib/packs'
import {
  createProject,
  type DocumentRepository,
  type DocumentSummary,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { EditorPage, type EditorCommandBridge } from './EditorPage'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { CUTS_KEY } from '@/shared/persistence/cutsStore'
import type * as CanvasSync from './canvas/sync'

// The page's own views, recorded as it builds them, so a test can type through one the
// way a writer's keys arrive (`sharedProjectLive.test.tsx`'s idiom).
const views = vi.hoisted(() => [] as EditorView[])
vi.mock('prosemirror-view', async (importOriginal) => {
  const actual = await importOriginal<typeof ProseMirrorView>()
  class RecordedView extends actual.EditorView {
    constructor(...args: ConstructorParameters<typeof actual.EditorView>) {
      super(...args)
      views.push(this)
    }
  }
  return { ...actual, EditorView: RecordedView }
})
// How many times the canvas built its echo fingerprint, the real function underneath.
const signatures = vi.hoisted(() => ({ built: 0 }))
vi.mock('./canvas/sync', async (importOriginal) => {
  const actual = await importOriginal<typeof CanvasSync>()
  return {
    ...actual,
    canvasSignature: (...args: Parameters<typeof actual.canvasSignature>) => {
      signatures.built += 1
      return actual.canvasSignature(...args)
    },
  }
})

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  readonly save = vi.fn((document: StudioDocument) => {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  })
  readonly delete = vi.fn((id: string) => {
    this.docs.delete(id)
    return Promise.resolve()
  })
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}
/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })
const kept = new Map([[OWN.id, OWN]])
afterEach(() => void kept.set(OWN.id, OWN))
const oneProject: ProjectRepository = {
  list: () => Promise.resolve([...kept.values()]),
  save: (project) => Promise.resolve(void kept.set(project.id, project)),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let bridge: EditorCommandBridge | null = null

function studio(): StudioValue {
  if (!latest) throw new Error('Studio was not mounted')
  return latest
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  })
  // The jump pulse is a Web Animation, which jsdom does not implement — filled in for
  // every test in `src/testBrowserGaps.ts` rather than here, because the pulse starts on
  // a short timer and a stub torn down in `afterEach` would leave it throwing into
  // whatever ran next.
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(repository: Documents) {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  const testStorage = createBrowserStorage({ documents: repository, projects: oneProject })
  act(() => {
    root?.render(
      // The editor width lives in Preferences as of N6 (one setting, two surfaces), so
      // the page needs its provider to change it — outside one it reads the shipped
      // default and every setter is a no-op.
      <PreferencesProvider storage={testStorage}>
        <StudioProvider storage={testStorage}>
          <Probe />
          <EditorPage
            onCommandBridge={(next) => {
              bridge = next
            }}
          />
        </StudioProvider>
      </PreferencesProvider>,
    )
  })
}

async function openAScript(): Promise<void> {
  mount(new Documents())
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().refreshLibrary(); await studio().createDocument(format.id, OWN.id); await studio().refreshLibrary()
  })
}

/** Types at the end of a section's words through the page's own view, as a key does. */
function typeAtEnd(sectionId: string, text: string) {
  const view = views.filter((one) => !one.isDestroyed).at(-1)
  if (!view) throw new Error('the page built no view')
  let at = -1
  view.state.doc.forEach((node, offset) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) at = offset + node.nodeSize - 2
  })
  if (at < 0) throw new Error(`no section ${sectionId}`)
  act(() => {
    view.dispatch(view.state.tr.insertText(text, at))
  })
}

describe('the caret lands in the writing', () => {
  it('puts the writer in the manuscript when a document opens', async () => {
    await openAScript()
    // Before N1 this was `<body>`: a writer had to find and click the page before they
    // could type a word (QA 9).
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
  })
})

describe('a new section shows itself', () => {
  it('adds one, selects it, and puts the caret inside it', async () => {
    await openAScript()
    const before = studio().activeDocument!.sections.map((section) => section.id)
    act(() => bridge?.addSection(before[0]))

    const after = studio().activeDocument!.sections.map((section) => section.id)
    expect(after).toHaveLength(before.length + 1)
    const added = after.find((id) => !before.includes(id))!
    // It is inserted where it was asked for, not appended to the end.
    expect(after[1]).toBe(added)
    // The Inspector follows the caret, so "selected" is how we can see the caret went
    // there: the section commands are now aimed at the new section.
    expect(bridge?.selectedSection?.id).toBe(added)
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Manuscript')
  })

  /**
   * A section title must survive somebody else's edit. Written after a walkthrough
   * observation on 2026-08-17: driving the canvas through `execCommand('insertText')` —
   * the QA harness's own workaround for synthetic keys not reaching ProseMirror — and
   * then adding a section left ONE other section reading "Untitled section". It
   * reproduces the same way on the unmodified shipped build, so it is not N1's, and it
   * is pinned here in the ordinary edit-then-add path rather than left to memory.
   */
  it("adds a section without disturbing another section's title", async () => {
    await openAScript()
    const titles = () => studio().activeDocument!.sections.map((section) => section.title)
    const before = titles()
    for (const section of studio().activeDocument!.sections) {
      act(() => studio().editSection(section.id, { body: `${section.title} body.` }))
    }
    act(() => bridge?.addSection())
    expect(titles().slice(0, before.length)).toEqual(before)
    expect(
      studio()
        .activeDocument!.sections.map((section) => section.body)
        .slice(0, before.length),
    ).toEqual(before.map((title) => `${title} body.`))
  })

  it('reveals the one added from the END of the page too', async () => {
    await openAScript()
    const before = studio().activeDocument!.sections.map((section) => section.id)
    act(() => bridge?.addSection())
    const after = studio().activeDocument!.sections.map((section) => section.id)
    const added = after.at(-1)!
    expect(before).not.toContain(added)
    expect(bridge?.selectedSection?.id).toBe(added)
  })
})

describe('View ▸ Marks', () => {
  it('starts with every kind shown', async () => {
    await openAScript()
    expect(bridge?.marks).toEqual({
      comments: true,
      sourceLinks: true,
      screenNotes: true,
      shotPassages: true,
      doNotTranslate: true,
    })
  })

  it('takes a comment mark off the page without touching the comment', async () => {
    await openAScript()
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'A line worth a note.' }))
    act(() => studio().addRangeComment(sectionId, 2, 6, 'line'))
    expect(host?.querySelector('.pc-comment')).not.toBeNull()

    act(() => bridge?.toggleMark('comments'))
    expect(host?.querySelector('.pc-comment')).toBeNull()
    // THE RULE: hiding a mark never touches the record under it or the command that
    // made it (ADR 0019; Google Docs says the same of its own switch).
    expect(studio().activeDocument!.comments).toHaveLength(1)
    expect(studio().activeDocument!.comments?.[0]?.state).toBe('open')

    act(() => bridge?.setAllMarks(true))
    expect(host?.querySelector('.pc-comment')).not.toBeNull()
    act(() => bridge?.setAllMarks(false))
    expect(host?.querySelector('.pc-comment')).toBeNull()
    expect(studio().activeDocument!.comments).toHaveLength(1)
  })
})

describe('View ▸ Editor width', () => {
  it('starts at the studied default and changes the column when the writer says so', async () => {
    await openAScript()
    const body = () => host?.querySelector<HTMLElement>('.ed-body')
    expect(bridge?.editorWidth).toBe('standard')
    expect(body()?.style.getPropertyValue('--ed-column')).toBe('var(--w-reading-column)')

    act(() => bridge?.setEditorWidth('wide'))
    expect(body()?.style.getPropertyValue('--ed-column')).toBe('90ch')
    // The paragraph is capped tighter than the column, so both have to move or the
    // wider column would show exactly the same lines.
    expect(body()?.style.getPropertyValue('--ed-measure')).toBe('84ch')

    act(() => bridge?.setEditorWidth('full'))
    expect(body()?.style.getPropertyValue('--ed-column')).toBe('100%')
    expect(body()?.style.getPropertyValue('--ed-measure')).toBe('100%')
  })

  it('survives a reload, the way the dock widths do', async () => {
    await openAScript()
    act(() => bridge?.setEditorWidth('wide'))
    expect(localStorage.getItem('katib.editor.editorWidth')).toBe('wide')
  })

  it('travels in a saved layout', async () => {
    await openAScript()
    act(() => bridge?.setEditorWidth('full'))
    act(() => bridge?.saveLayout())
    act(() => bridge?.setEditorWidth('standard'))
    act(() => bridge?.restoreLayout())
    expect(bridge?.editorWidth).toBe('full')
  })
})

/**
 * ADR 0057. `editor.css`'s `[data-text-size]` override of `--w-reading-size` is what
 * actually changes the writing's point size, and jsdom applies no external stylesheet
 * (the same limit `materialsPaneLayout.test.ts` and `typeSystem.test.ts` already state
 * plainly) — so that override math is pinned as a stylesheet-text check beside those,
 * not here. What a mounted page CAN prove, and what these tests check, is the WIRING:
 * the command sets the root's own attribute, the choice persists like every other
 * preference, and — unlike `editorWidth` — it is not part of the layout at all.
 */
describe('View ▸ Text size', () => {
  it('starts at Standard and sets the root’s data attribute when the writer says so', async () => {
    await openAScript()
    const root = () => host?.querySelector<HTMLElement>('.ed-root')
    expect(bridge?.textSize).toBe('standard')
    expect(root()?.getAttribute('data-text-size')).toBe('standard')

    act(() => bridge?.setTextSize('large'))
    expect(bridge?.textSize).toBe('large')
    expect(root()?.getAttribute('data-text-size')).toBe('large')

    act(() => bridge?.setTextSize('largest'))
    expect(bridge?.textSize).toBe('largest')
    expect(root()?.getAttribute('data-text-size')).toBe('largest')
  })

  it('persists under the plain preferences key, the way theme and right-click do', async () => {
    await openAScript()
    act(() => bridge?.setTextSize('large'))
    const stored = JSON.parse(localStorage.getItem('katib.preferences') ?? '{}') as Record<
      string,
      unknown
    >
    expect(stored.textSize).toBe('large')
  })

  it('is a writer preference, not a layout fact — Default layout leaves it alone, and Save/Restore layout does not carry it', async () => {
    await openAScript()
    act(() => bridge?.setTextSize('largest'))
    act(() => bridge?.saveLayout())
    act(() => bridge?.defaultLayout())
    expect(bridge?.textSize).toBe('largest')
    act(() => bridge?.restoreLayout())
    expect(bridge?.textSize).toBe('largest')
  })
})

/**
 * ADR 0153, Unit 2 Edge A — the command bridge keeps its IDENTITY across ordinary
 * typing. Before the fix its deps carried the live body string, so every keystroke
 * minted a fresh bridge (~15 closures), and each retained generation pinned its whole
 * render scope — the measured ~6.5 KB-per-keystroke chain. `hasContent` is a boolean,
 * so useMemo's value comparison holds the bridge steady until the answer genuinely
 * flips — and the flip itself is the positive control that the memo still listens.
 */
describe('the command bridge survives ordinary typing (ADR 0153)', () => {
  it('keeps its identity across body edits that do not flip hasContent, and rebuilds when one does', async () => {
    await openAScript()
    // Adding a section selects it (pinned above), which is what puts a
    // `selectedSection` on the bridge for this test to watch.
    act(() => bridge?.addSection())
    const sectionId = bridge!.selectedSection!.id
    act(() => studio().editSection(sectionId, { body: 'Some real words.' }))
    const settled = bridge
    expect(settled?.selectedSection?.hasContent).toBe(true)

    // Ordinary typing: the body's VALUE changes, the boolean does not — same bridge.
    act(() => studio().editSection(sectionId, { body: 'Some real words. More.' }))
    act(() => studio().editSection(sectionId, { body: 'Some real words. More still.' }))
    expect(bridge).toBe(settled)

    // Positive control: emptying the section (whitespace counts as empty — the
    // .trim() semantics the palette test pins) flips the answer; the bridge rebuilds.
    act(() => studio().editSection(sectionId, { body: '   ' }))
    expect(bridge).not.toBe(settled)
    expect(bridge?.selectedSection?.hasContent).toBe(false)
  })
})

/**
 * The Cuts tray's list is read from the store when the open document or the tray changes,
 * never on a keystroke. Its memo was keyed on the whole document, a new object on every
 * key, so each key read and parsed every document's Cuts from localStorage; it is keyed on
 * the document's id and the tray's reader now, as `historyVersions` above it already was.
 * The cut at the end is the positive control: the tree's Cuts row counts the new cut, so
 * the memo still hears the tray change.
 */
describe('typing does not read the Cuts store (ADR 0153)', () => {
  it('reads no Cuts on a keystroke, and reads them again once a section is cut', async () => {
    await openAScript()
    const section = studio().activeDocument!.sections[0]!
    const getItem = vi.spyOn(Storage.prototype, 'getItem')
    const cutsReads = () => getItem.mock.calls.filter(([key]) => key === CUTS_KEY).length

    for (const letter of 'words') typeAtEnd(section.id, letter)
    expect(studio().activeDocument!.sections[0]!.body).toContain('words')
    expect(cutsReads()).toBe(0)

    const cutsCount = () =>
      [...document.querySelectorAll('[role="treeitem"]')]
        .find((row) => row.querySelector('.pt-label')?.textContent === 'Cuts')
        ?.querySelector('.pt-count')?.textContent ?? null
    expect(cutsCount()).toBeNull()
    act(() => studio().removeSection(section.id))
    expect(cutsCount()).toBe('1')
    getItem.mockRestore()
  })
})

/**
 * The echo guard's whole-document fingerprint (`canvasSignature`) is built only when the
 * patch effect's slow path reads it. It used to be built on every keystroke, and on
 * ordinary typing the identity fast path answers first, so it went unread. Since D-B12 the
 * guard reads none at all; the outside edit at the end proves the words still land.
 */
describe('typing builds no whole-document fingerprint (ADR 0153)', () => {
  it('builds none while the fast path answers, nor for an outside edit', async () => {
    await openAScript()
    const section = studio().activeDocument!.sections[0]!
    signatures.built = 0

    for (const letter of 'words') typeAtEnd(section.id, letter)
    expect(studio().activeDocument!.sections[0]!.body).toContain('words')
    expect(signatures.built).toBe(0)

    act(() =>
      studio().editSection(section.id, { body: 'Replaced from outside the canvas.' }, { record: true }),
    )
    expect(document.querySelector('.pc-editor')?.textContent).toContain('Replaced from outside the canvas.')
    // The page's guard keeps its own writes in order since D-B12 and reads no fingerprint,
    // so the outside edit lands without one being built either.
    expect(signatures.built).toBe(0)
  })
})

/**
 * ADR 0153, Unit 3 — the patch effect's identity fast path must never swallow a real
 * OUTSIDE change. A provider-originated edit (the Replace path's shape: `editSection`
 * with a recorded patch, not a canvas keystroke) does not pass through the canvas's
 * echo-setting branch, so the fast path mismatches, control falls through to the
 * signature check, and the patch lands on the page. Asserted at the only level that
 * proves it: the words are IN the mounted editor's DOM afterwards.
 */
describe('an outside edit still reaches the page through the echo guard (ADR 0153)', () => {
  it('a provider-side body edit lands in the mounted canvas DOM', async () => {
    await openAScript()
    const section = studio().activeDocument!.sections[0]!
    act(() =>
      studio().editSection(section.id, { body: 'Replaced from outside the canvas.' }, { record: true }),
    )
    const canvas = document.querySelector('.pc-editor')
    expect(canvas?.textContent).toContain('Replaced from outside the canvas.')

    // And a ROLE-only change — the exact field a naive fast path would have dropped
    // (the ADR 0026 regression) — still redraws the section's marker.
    act(() => studio().setSectionRole(section.id, 'hook'))
    expect(studio().activeDocument!.sections[0]!.role).toBe('hook')
  })
})
