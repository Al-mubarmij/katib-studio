import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { EditorPage, type EditorCommandBridge } from './EditorPage'

/**
 * N7 — THE READ AND THE RECORD, driven the way a writer drives it: mount the real editor
 * page, make a YouTube video project, and then only touch the DOM.
 *
 * Four surfaces are under test here: the teleprompter lens (ADR 0036 §1), the delivery
 * mark's two homes (§2), the two transcripts (§3), and the Hand off preflight report
 * (§5). The canvas half of the phase — the marks and the soft break — is proved at the
 * round-trip level in `canvas/readAndRecord.canvas.test.ts`, which is where it lives.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002).
 */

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
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
/** The editor's command bridge, so a File-menu action can be run the way the menu runs it. */
let bridge: EditorCommandBridge | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  // The material cards' shared auto-grow observer, and the font-ready promise it waits
  // on: neither exists in jsdom.
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Object.defineProperty(window.document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  bridge = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function setValue(field: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto =
    field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value')
  if (!descriptor?.set) throw new Error('value setter is unavailable')
  act(() => {
    descriptor.set?.call(field, value)
    field.dispatchEvent(new InputEvent('input', { bubbles: true, data: value }))
  })
}

function treeRow(label: string): HTMLElement {
  const rows = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

function q<T extends Element>(selector: string): T {
  const el = host?.querySelector<T>(selector)
  if (!el) throw new Error(`no element for "${selector}"`)
  return el
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

/**
 * Matches a button by its visible text OR, for an icon-only control (F5 relocated
 * the lens toggles to icon-only status-bar buttons, C-055), its `aria-label`.
 */
function button(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('button').find(
    (el) => el.textContent?.trim() === label || el.getAttribute('aria-label') === label,
  )
  if (!found) throw new Error(`no button "${label}"`)
  return found
}

async function openScript() {
  function Probe() { latest = useStudio(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider repository={new MemoryDocuments()} projectRepository={new MemoryProjects()}>
      <Probe />
      <EditorPage onCommandBridge={(value) => { bridge = value }} />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })
}


/** Write something into the first section, so there is a script to read. */
async function withScript(body = 'The reactor was running an experiment. Then it stopped.') {
  await openScript()
  const section = studio().activeDocument!.sections[0]!
  act(() => studio().editSection(section.id, { title: 'Hook', body }))
  return section.id
}

describe('the teleprompter lens (ADR 0036 §1)', () => {
  async function openPrompter(body?: string) {
    await withScript(body)
    act(() => button('Teleprompter').click())
  }

  it('is a fifth chip beside the four that were there', async () => {
    await withScript()
    // F5 relocated all six lens/Materials toggles out of the masthead into the
    // status bar's own toggle cluster, as icon-only controls (C-055) — named by
    // `aria-label` rather than by visible text.
    const chips = all<HTMLElement>('.ed-statusbar-toggle--icon').map((el) =>
      el.getAttribute('aria-label'),
    )
    // A sixth chip, Materials, joined after this one shipped (ADR 0040 §4) — placed
    // last because it is not a read lens (it does not replace the page).
    expect(chips).toEqual(['Focus', 'Skim', 'Shorts', 'Coverage', 'Teleprompter', 'Materials'])
  })

  it('reads the script one complete sentence to a line, under its bracketed cue', async () => {
    await openPrompter()
    expect(q('.tp-cue').textContent).toBe('[Hook]')
    expect(all('.tp-line').map((el) => el.textContent)).toEqual([
      'The reactor was running an experiment.',
      'Then it stopped.',
    ])
  })

  it('hides the writing while it is up, and never unmounts it', async () => {
    await openPrompter()
    const mount = q<HTMLElement>('.pc-mount')
    expect(mount.hidden).toBe(true)
    act(() => button('Teleprompter').click())
    expect(q<HTMLElement>('.pc-mount').hidden).toBe(false)
  })

  it('offers the three sizes in the cited band, and changes the type when one is picked', async () => {
    await openPrompter()
    expect(all('.tp-size').map((el) => el.textContent)).toEqual(['48pt', '60pt', '72pt'])
    const before = q<HTMLElement>('.tp-scroll').style.fontSize
    act(() => button('72pt').click())
    expect(q<HTMLElement>('.tp-scroll').style.fontSize).not.toBe(before)
  })

  it('labels its pace an estimate and names the wpm, rather than printing a spec', async () => {
    await openPrompter()
    const readout = q('.tp-readout').textContent ?? ''
    expect(readout).toContain('150 wpm')
    expect(readout).toContain('an estimate')
  })

  it('draws no mirror control anywhere — there is no beam-splitter here (R10)', async () => {
    await openPrompter()
    expect(host?.textContent?.toLowerCase()).not.toContain('mirror')
  })

  it('renders the writer’s formatting, because prompter emphasis is real practice', async () => {
    await withScript('The reactor was running.')
    const id = studio().activeDocument!.sections[0]!.id
    act(() =>
      studio().editSection(id, {
        body: 'The reactor was running.',
        marks: [{ kind: 'bold', start: 4, end: 11 }],
      }),
    )
    act(() => button('Teleprompter').click())
    // The lens draws a span with the studio's shared class; the canvas draws <strong>.
    // The CLASS is the contract, which is why `marks.css` keys off it and not the tag.
    expect(q('.tp-line .w-mark-bold').textContent).toBe('reactor')
  })

  it('says so plainly when there is nothing to read', async () => {
    await openScript()
    // A seeded script starts with titled but EMPTY sections, and a title is a cue the
    // prompter still shows. Clear both and the lens has genuinely nothing.
    for (const section of studio().activeDocument!.sections) {
      act(() => studio().editSection(section.id, { title: '', body: '' }))
    }
    act(() => button('Teleprompter').click())
    expect(q('.tp-none').textContent).toContain('Nothing to read yet')
  })

  it('leaves the lens and lands in the writing when a cue is pressed', async () => {
    await openPrompter()
    act(() => q<HTMLButtonElement>('.tp-cue-open').click())
    expect(host?.querySelector('.tp-lens')).toBeNull()
  })
})

describe('a delivery mark, beside the prose (FR-U264, ADR 0036 §2)', () => {
  async function openShotList() {
    await withScript()
    act(() => treeRow('Deliverables').click())
    act(() => treeRow('Shot list').click())
  }

  it('offers the pack’s own vocabulary in its own column', async () => {
    await openShotList()
    const select = q<HTMLSelectElement>('.dl-select')
    expect(select.getAttribute('aria-label')).toContain('Delivery')
    expect([...select.options].map((option) => option.textContent)).toContain('To camera 2')
  })

  it('prints a quiet marker in the canvas margin once it is set — and never in the prose', async () => {
    const sectionId = await withScript()
    act(() => treeRow('Deliverables').click())
    act(() => treeRow('Shot list').click())
    const select = q<HTMLSelectElement>('.dl-select')
    act(() => {
      select.value = 'delivery.to-camera-2'
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    // Back to the writing, where the mark shows as furniture beside the heading.
    act(() => treeRow('Script').click())
    const marker = q<HTMLElement>('.ed-delivery-marker')
    expect(marker.textContent).toBe('To camera 2')
    expect(marker.tagName).toBe('BUTTON')
    // The words themselves are untouched.
    expect(studio().activeDocument!.sections.find((s) => s.id === sectionId)!.body).not.toContain(
      'camera',
    )
  })
})

describe('the two transcripts (FR-U267, ADR 0036 §3)', () => {
  async function openTranscripts() {
    await withScript()
    act(() => treeRow('Transcripts').click())
  }

  it('has its own tree row and its own view, named so it cannot be read as the script', async () => {
    await openTranscripts()
    expect(q('.tr-head__title').textContent).toBe('Transcripts')
    expect(all('.tr-panel__title').map((el) => el.textContent)).toEqual([
      'As-recorded transcript',
      'Translated transcript',
    ])
  })

  it('says in words that it records nothing, translates nothing and merges nothing back', async () => {
    await openTranscripts()
    const blurb = q('.tr-head__blurb').textContent ?? ''
    expect(blurb).toContain('records nothing')
    expect(blurb).toContain('translates nothing')
    expect(blurb).toContain('merged back')
    // And there is no button that would do any of those things.
    expect(all<HTMLButtonElement>('button').map((el) => el.textContent?.trim())).not.toContain(
      'Apply to the script',
    )
  })

  it('keeps what is pasted, counts it separately, and never adds it to the script', async () => {
    await openTranscripts()
    const before = studio().activeDocument!.sections[0]!.body
    setValue(q<HTMLTextAreaElement>('#tr-recorded'), 'So we started the test at two in the morning.')
    expect(q('.tr-count').textContent).toContain('10 words')
    expect(q('.tr-count').textContent).toContain('not counted in the script')
    expect(studio().activeDocument!.sections[0]!.body).toBe(before)
    expect(studio().activeDocument!.transcripts?.recorded).toContain('two in the morning')
  })

  it('states, without fixing it, that a language was named with nothing in it', async () => {
    await openTranscripts()
    setValue(q<HTMLInputElement>('#tr-language'), 'Arabic')
    expect(q('.tr-note').textContent).toContain('not pasted a translation')
  })

  it('holds Arabic exactly as pasted', async () => {
    await openTranscripts()
    setValue(q<HTMLTextAreaElement>('#tr-translated'), 'كان المفاعل يعمل في تجربة.')
    expect(studio().activeDocument!.transcripts?.translated).toBe('كان المفاعل يعمل في تجربة.')
  })
})

describe('the report you read before you hand off (FR-U059, ADR 0036 §5)', () => {
  /** File ▸ Hand off, run exactly the way the menu row runs it. */
  function handOff() {
    if (!bridge?.publish) throw new Error('the editor offered no Hand off')
    act(() => bridge!.publish!())
  }

  it('appears at the head of the Hand off view and says nothing would stop it', async () => {
    await withScript()
    handOff()
    expect(q('.pb-preflight__title').textContent).toBe('Before you hand off')
    // A written script with nothing else in it has one finding and it is not a refusal:
    // the packaging text is offered and empty. The report says the folder CAN be written.
    expect(q('.pb-preflight__lead').textContent).toContain('The folder can be written')
  })

  it('names what would stop it, and what is being held back, in plain sentences', async () => {
    await openScript() // no script written at all
    handOff()
    expect(q('.pb-preflight__lead').textContent).toContain('would stop the folder')
    expect(all('.pb-finding').length).toBeGreaterThan(0)
  })

  it('carries no score, bar, percentage or verdict word', async () => {
    await withScript()
    handOff()
    const text = q('.pb-preflight').textContent ?? ''
    for (const banned of ['%', 'score', 'out of', 'ready to', 'grade']) {
      expect(text.toLowerCase()).not.toContain(banned)
    }
    expect(host?.querySelector('.pb-preflight progress')).toBeNull()
    expect(host?.querySelector('.pb-preflight meter')).toBeNull()
  })

  it('never gates the button — Hand off is still pressable with findings showing', async () => {
    await openScript()
    handOff()
    expect(all('.pb-finding').length).toBeGreaterThan(0)
    const run = all<HTMLButtonElement>('button').find((el) =>
      el.textContent?.trim().startsWith('Make the folder'),
    )
    expect(run?.disabled ?? false).toBe(false)
  })
})
