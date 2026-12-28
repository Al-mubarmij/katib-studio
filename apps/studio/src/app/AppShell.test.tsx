import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_PROJECT_ID,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { AppShell } from './AppShell'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((doc) => ({
      id: doc.id,
      title: doc.title,
      formatId: doc.formatId,
      status: doc.status,
      updatedAt: doc.updatedAt,
      wordCount: 0,
      // The real repositories carry membership into the summary; the tree filters by
      // it, so a stub that dropped it would hide every document in a project.
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

/** A real in-memory project store: a project you create must still be there on the
 *  next read, or nothing that depends on project identity can be exercised. */
class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function mount() {
  function Probe() { latest = useStudio(); return null }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
      <Probe />
      <AppShell />
    </StudioProvider>,
  ))
}


/** Every visible tree row, in tree order. */
function treeRows(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
}

function treeRow(label: string): HTMLElement {
  const row = treeRows().find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found — have: ${treeRows().map((el) => el.querySelector('.pt-label')?.textContent).join(', ')}`)
  return row
}

async function openDocument() {
  mount()
  await act(async () => { await studio().createDocument('format.long-video', DEFAULT_PROJECT_ID) })
  // The editor page is a lazy chunk (ADR 0130) — wait for it to really mount.
  await lazyViewReady(() => host)
}

describe('the project workspace — a project you are inside (ADR 0023)', () => {
  it('shows no project tree in the library, and one once a document is open', async () => {
    mount()
    // The library is the shelf you pick FROM; the tree belongs to an open project.
    expect(host?.querySelector('[role="tree"]')).toBeNull()
    // The retired room bar is gone for good.
    expect(host?.querySelector('.room-bar')).toBeNull()

    // A video project, not an unfiled document in the plain one: the strip below is the
    // video type's own (ADR 0002), and a plain project has no Packaging node for its
    // sentence to send anyone to, so it is not drawn there.
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    await lazyViewReady(() => host)

    expect(host?.querySelector('[role="tree"]')).not.toBeNull()
    expect(host?.querySelector('.ed-root')).not.toBeNull()
    // The promise strip survived the retirement and is pinned in the project bar.
    expect(host?.querySelector('.promise-strip')).not.toBeNull()
  })

  /**
   * NO MENU BAR ON THE LAUNCHER (ADR 0138, revising ADR 0049 §3's reading; owner
   * ruling 2026-08-27). The library is a chooser carrying its own controls (Figma's
   * file-browser precedent); the editor's bar belongs to the workspace and appears
   * with it. The ⌘K palette (this shell's own unconditional listener) and the
   * library's on-page import buttons keep every genuinely-usable act reachable.
   */
  it('carries no menu bar on the library, and the full bar inside a project', async () => {
    mount()
    expect(host?.querySelector('[role="menubar"]')).toBeNull()
    expect(host?.querySelector('.ed-menubar')).toBeNull()

    await act(async () => { await studio().createDocument('format.long-video', DEFAULT_PROJECT_ID) })
    await lazyViewReady(() => host)

    expect(host?.querySelector('[role="menubar"]')).not.toBeNull()
  })

  it('the promise strip is an honest, empty placeholder (no invented title)', async () => {
    // Inside a video project — the strip is that type's own (ADR 0002; the test above).
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    await lazyViewReady(() => host)
    const strip = host?.querySelector('.promise-strip')
    expect(strip?.querySelector('.promise-strip__label')?.textContent).toBe('Promise')
    expect(strip?.querySelector('.promise-strip__placeholder')?.textContent).toMatch(/Packaging/)
  })

  it('names the project you are inside, not the document, and offers the way out', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    await lazyViewReady(() => host)
    expect(host?.querySelector('.ed-project-name')?.textContent).toBe(studio().activeProject!.title)
    // The leading slot goes up ONE level and names where that is (F6, C-045). From the
    // writing, one level up is the Library — so this is the same promise it always made,
    // now stated by a control that says the whole sentence to a screen reader and shows
    // the destination's own name beside an `aria-hidden` arrow.
    const back = host?.querySelector('.ed-back')
    expect(back?.querySelector('.ed-back__label')?.textContent).toBe('Library')
    expect(back?.getAttribute('aria-label')).toBe('Back to the Library')
    // Save/Publish/Export are File-menu items now — no action buttons in the chrome.
    expect(host?.querySelector('.ed-save')).toBeNull()
  })

  it('lands on the script, with the document current and its outline showing', async () => {
    await openDocument()
    const current = host?.querySelector('[aria-current="page"]')
    expect(current).not.toBeNull()
    // NO format badge on a one-format project (A2e, ADR 0063): "Video script" is a
    // qualifier, and with no sibling document of another format it tells nothing apart, so
    // it is omitted. It reappears the moment a second format joins the project. (The label
    // itself was "Long video" until ADR 0023 §2; that name then moved to the PROJECT type,
    // relabelled "YouTube video" by ADR 0049 — both label-only, ids unchanged.)
    expect(current?.querySelector('.pt-note')).toBeNull()
    expect(treeRow('Sections')).not.toBeNull()
    expect(treeRow('Shorts to cut')).not.toBeNull()
  })

  it('opening a project view swaps the middle but NEVER unmounts the editor', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    const centre = host?.querySelector<HTMLElement>('.ed-centre')
    expect(centre?.hasAttribute('hidden')).toBe(false)

    act(() => treeRow('Packaging').click())
    // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pk-view')

    // The view is shown and honestly labelled…
    expect(host?.querySelector('.pk-head__title')?.textContent).toBe('Packaging')
    // …the manuscript is hidden (navigation, not a mode)…
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(true)
    // …and the live editor is STILL mounted, so nothing is lost on the switch.
    expect(host?.querySelector('.ed-root')).not.toBeNull()
    expect(host?.querySelector('.pc-mount')).not.toBeNull()

    // Back to the script: the manuscript returns, the view is gone.
    act(() => treeRow('Script').click())
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(false)
    expect(host?.querySelector('.pk-view')).toBeNull()
  })

  it('a Deliverable child opens its own view from the tree, editor still mounted (ADR 0025)', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    // The group starts closed (the tablet navigation design, §4); its chevron opens it.
    act(() => treeRow('Deliverables').querySelector<HTMLElement>('.pt-twisty-hit')?.click())
    act(() => treeRow('Shot list').click())
    // Deliverables is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.dl-view')
    expect(host?.querySelector('.dl-head__title')?.textContent).toContain('Shot list')
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(true)
    expect(host?.querySelector('.pc-mount')).not.toBeNull()
    // Exactly one row is current, and it is the child rather than its parent.
    expect(host?.querySelectorAll('[aria-current="page"]').length).toBe(1)
    expect(treeRow('Shot list').getAttribute('aria-current')).toBe('page')

    // The caption node says what it is before it says anything else.
    act(() => treeRow('Captions').click())
    expect(host?.querySelector('.dl-head__stamp')?.textContent).toBe('Untimed draft')

    // The parent opens the overview, which lists every output but the Shorts list: nine
    // (shot list · on-screen text · quote cards · captions · translations · dubbing script ·
    // pronunciation · teaser post · editor handoff). Shorts to cut stands among the document's own rows
    // instead, one row for the marks and the list (ADR 0247).
    act(() => treeRow('Deliverables').click())
    expect(host?.querySelectorAll('.dl-overview__row').length).toBe(9)

    // Back to the script and the manuscript returns.
    act(() => treeRow('Script').click())
    expect(host?.querySelector<HTMLElement>('.ed-centre')?.hasAttribute('hidden')).toBe(false)
    expect(host?.querySelector('.dl-view')).toBeNull()
  })

  /**
   * THE CAPABILITY MAP, AFTER THE FLOATING SELECTION BAR IS REMOVED (ADR 0055).
   *
   * `SelectionCommentBar` used to be the thing this describe block's now-deleted test
   * pinned ("does not float over a project view"). It is gone entirely — this is its
   * replacement, proving what took its place rather than what it no longer does.
   *
   * Every capability the bar carried keeps at least two standing routes:
   *  · Add comment — the persistent toolbar's own Comment button is ADR 0019 condition
   *    1's "immediately discoverable Comment action", Google Docs' own shape (a fixed
   *    toolbar, nothing that only appears on selection) — plus the right-click menu.
   *  · On-screen text / Quote card / Shot list — the Insert menu (covered directly by
   *    `wayBackAndMarking.integration.test.tsx`'s C-046 suite) and the toolbar's own
   *    trailing buttons, asserted here. They left the right-click menu with ADR 0237
   *    C-4: its pattern record (`the-text-context-menu.md`) holds none of them.
   */
  it('no floating bar renders over a real selection, and both standing routes for every action it carried stay reachable', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'The reactor was already unstable that night.' }))
    await act(async () => { await Promise.resolve() })

    const paragraph = [...host!.querySelectorAll<HTMLElement>('.pc-para')].find((p) =>
      p.textContent?.includes('reactor'),
    )
    if (!paragraph?.firstChild) throw new Error('no manuscript paragraph holding "reactor"')
    host!.querySelector<HTMLElement>('.ProseMirror')!.focus()
    const range = document.createRange()
    range.setStart(paragraph.firstChild, 4)
    range.setEnd(paragraph.firstChild, 11)
    const selection = document.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
    act(() => {
      document.dispatchEvent(new Event('selectionchange'))
    })

    // 1. No floating bar — not over a caret (that was always true), and not over this
    //    real, valid, single-section body selection either (that is the whole change).
    expect(document.querySelector('.pc-comment-bar')).toBeNull()

    // 2. Route one for "Add comment": the persistent toolbar's own button, live.
    const toolbarComment = host!.querySelector<HTMLButtonElement>(
      '.pc-toolbar-btn[aria-label="Add comment"]',
    )
    expect(toolbarComment, 'the persistent toolbar carries an Add comment button').not.toBeNull()
    expect(toolbarComment?.getAttribute('aria-disabled')).toBeNull()

    // 3. Route two for the other three: the toolbar's own trailing buttons, resolved
    //    from the SAME command registry the Insert menu reads (`contextMenus.ts`).
    for (const label of ['Add on-screen text', 'Add quote card', 'Add to shot list']) {
      const button = host!.querySelector<HTMLButtonElement>(`.pc-toolbar-btn[aria-label="${label}"]`)
      expect(button, `no "${label}" button on the toolbar`).not.toBeNull()
      expect(button?.getAttribute('aria-disabled')).toBeNull()
    }

    // 4. The right-click menu over these words: its pattern record's rows, in its order,
    //    in its words, with no shortcut printed, and route two for Add comment.
    const opened = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })
    act(() => {
      paragraph.dispatchEvent(opened)
    })
    expect(opened.defaultPrevented, 'the studio menu took the right-click').toBe(true)
    const menu = document.querySelector<HTMLElement>('.ed-context-menu[role="menu"]')
    expect(menu, 'the right-click menu opened').not.toBeNull()
    const labels = [...menu!.querySelectorAll<HTMLElement>('.ed-menu-item .ed-menu-label')].map(
      (el) => el.textContent,
    )
    // Undo shows only when there is a change to reverse (the record's row 8).
    expect(labels.filter((label) => label !== 'Undo')).toEqual([
      'Bold',
      'Italic',
      'Underline',
      'Cut',
      'Copy',
      'Paste',
      'Select all',
      'Add comment',
      'Link source passage',
    ])
    if (labels.includes('Undo')) expect(labels.indexOf('Undo')).toBe(6)
    expect(menu!.querySelectorAll('.ed-menu-shortcut')).toHaveLength(0)
    expect(menu!.querySelector('[aria-keyshortcuts]')).toBeNull()
    const comment = [...menu!.querySelectorAll<HTMLElement>('.ed-menu-item')].find(
      (el) => el.querySelector('.ed-menu-label')?.textContent === 'Add comment',
    )
    expect(comment?.getAttribute('aria-disabled')).toBeNull()

    // 5. Escape closes it.
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(document.querySelector('.ed-context-menu')).toBeNull()
  })

  /**
   * OVER A PLAIN CARET, THE BROWSER'S OWN MENU (`the-text-context-menu.md`'s
   * Differences, ADR 0033 §2): the studio's menu opens only over selected words, so a
   * caret in a misspelled word keeps the browser's spelling suggestions.
   */
  it('a right-click on a plain caret leaves the browser its own menu', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    const sectionId = studio().activeDocument!.sections[0]!.id
    act(() => studio().editSection(sectionId, { body: 'The reactor was already unstable that night.' }))
    await act(async () => { await Promise.resolve() })

    const paragraph = [...host!.querySelectorAll<HTMLElement>('.pc-para')].find((p) =>
      p.textContent?.includes('reactor'),
    )
    if (!paragraph?.firstChild) throw new Error('no manuscript paragraph holding "reactor"')
    host!.querySelector<HTMLElement>('.ProseMirror')!.focus()
    const range = document.createRange()
    range.setStart(paragraph.firstChild, 6)
    range.collapse(true)
    const selection = document.getSelection()!
    selection.removeAllRanges()
    selection.addRange(range)
    act(() => {
      document.dispatchEvent(new Event('selectionchange'))
    })

    const click = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 10, clientY: 10 })
    act(() => {
      paragraph.dispatchEvent(click)
    })
    expect(click.defaultPrevented, 'the browser keeps its own menu on a caret').toBe(false)
    expect(document.querySelector('.ed-context-menu')).toBeNull()
  })

  it('a locator row is a treeitem that never takes currency from the document', async () => {
    await openDocument()
    const sections = treeRow('Sections')
    expect(sections.getAttribute('aria-expanded')).toBe('true')
    const leaves = treeRows().filter((el) => el.className.includes('is-locator'))
    expect(leaves.length).toBeGreaterThan(0)
    for (const leaf of leaves) {
      // A jump moves you WITHIN the current view, so it never claims the page.
      expect(leaf.getAttribute('aria-current')).toBeNull()
      // An end node declares no expanded state at all (the APG rule).
      expect(leaf.hasAttribute('aria-expanded')).toBe(false)
    }
  })

  it('declares tree position explicitly — level, set size and position in set', async () => {
    await openDocument()
    const first = treeRows()[0]
    expect(first?.getAttribute('aria-level')).toBe('1')
    // FOUR roots, not one: the tree roots at the project's CHILDREN, so this plain
    // project's Documents, Materials, Names and terms and Keywords are all top-level
    // treeitems. The APG permits several roots in one tree, and `aria-setsize` has to
    // say how many there are.
    expect(first?.getAttribute('aria-setsize')).toBe('4')
    expect(first?.getAttribute('aria-posinset')).toBe('1')
    for (const row of treeRows()) {
      expect(row.getAttribute('aria-level')).not.toBeNull()
      expect(row.getAttribute('aria-setsize')).not.toBeNull()
      expect(row.getAttribute('aria-posinset')).not.toBeNull()
    }
  })

  it('no tree row names the project — the bar owns that fact (ADR 0049 §1, ADR 0013)', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })
    await lazyViewReady(() => host)
    // A title nothing else in the studio could produce, so a hit is a real hit.
    const TITLE = 'Zzyzx reactor notebook'
    const project = studio().activeProject
    expect(project).not.toBeNull()
    const before = project!.title
    await act(async () => { await studio().renameProject(project!.id, TITLE) })

    // The bar still names it…
    expect(host?.querySelector('.ed-project-name')?.textContent).toBe(TITLE)
    // …and the tree repeats NEITHER the name it has now nor the one it had before, so a
    // row that came back and rendered a stale title would still be caught. Read off the
    // ACCESSIBLE NAME rather than the model, because that is what a screen-reader user
    // actually hears.
    for (const row of treeRows()) {
      const named = document.getElementById(row.getAttribute('aria-labelledby') ?? '')
      expect(named?.textContent ?? '').not.toContain(TITLE)
      expect(named?.textContent ?? '').not.toContain(before)
    }
    // Positive control on the same screen: the walk above sees real rows, so an empty
    // tree could never make it pass.
    expect(treeRows().length).toBeGreaterThan(0)
    expect(treeRow('Documents')).not.toBeNull()
  })

  it('is one tab stop with roving focus (the APG tree keyboard model)', async () => {
    await openDocument()
    const stops = treeRows().filter((el) => el.getAttribute('tabindex') === '0')
    expect(stops).toHaveLength(1)
    expect(stops[0]).toBe(treeRows()[0])
  })

  it('a "YouTube video" project seeds a Script and lands you in it writing', async () => {
    mount()
    await act(async () => { await studio().createProjectOfType('project.long-video') })

    // You are inside the new project, in its Script, in the existing editor.
    expect(studio().view).toBe('editor')
    expect(host?.querySelector('.ed-root')).not.toBeNull()
    expect(host?.querySelector('.ed-project-name')?.textContent).toBe('YouTube video')
    expect(treeRow('Script').getAttribute('aria-current')).toBe('page')
    // Seeded from the format's own structure template (Hook · Context · Payoff · CTA).
    const titles = studio().activeDocument?.sections.map((s) => s.title) ?? []
    expect(titles).toEqual(['Hook', 'Context', 'Payoff beat', 'CTA'])
    // Its declared root nodes are all reachable.
    for (const label of ['Brief', 'Documents', 'Materials', 'Packaging', 'Deliverables']) {
      expect(treeRow(label)).not.toBeNull()
    }
  })

  it('a plain project shows only the nodes it really has (lossless migration)', async () => {
    await openDocument()
    // An untyped project — every project written before types existed — resolves to
    // the plain type, so it grows no Brief/Packaging/Deliverables node with nothing
    // behind it. Nothing on disk was rewritten to make that true.
    const labels = treeRows().map((el) => el.querySelector('.pt-label')?.textContent)
    expect(labels).toContain('Documents')
    expect(labels).toContain('Materials')
    expect(labels).not.toContain('Packaging')
    expect(labels).not.toContain('Brief')
  })

  it('keeps the height chain one hop — no second scrollbar', async () => {
    await openDocument()
    // The editor is the shell view's DIRECT child again, so `.app-shell__view >
    // .ed-root { block-size: 100% }` still matches and nothing falls back to 100dvh.
    expect(host?.querySelector('.app-shell__view > .ed-root')).not.toBeNull()
  })
})
