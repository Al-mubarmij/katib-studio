/**
 * A PROJECT'S LANGUAGE, SET IN ONE PLACE AND SHOWN IN THE STATUS BAR (ADR 0243 §1).
 *
 * The one control is File ▸ Language, Google Docs' home for it; the status bar names the
 * choice in force and pressing it opens the same rows, the indicator that is the control
 * (Obsidian's; `reference/patterns/a-documents-language-and-direction.md`, element 14).
 * The language is first chosen when the project is made, in the New project window (the
 * owner's ruling of 2026-09-26); a project made with none, as the tutorial is, is Automatic.
 *
 * Through the REAL shell, over a real `StudioProvider`, because the claim is what happens
 * when a writer presses something: the menu bar and the status bar must be the same rows,
 * the choice must reach the project on disk, and ⌘Z must take it back in one step. Presses
 * are sent the way a browser sends them: mousedown, mouseup, then click, with coordinates.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  projectLanguagesOf,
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
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        projectId: doc.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let documents = new MemoryDocuments()
let projects = new MemoryProjects()

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  documents = new MemoryDocuments()
  projects = new MemoryProjects()
  vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: () => {} })
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve() } })
})

afterEach(() => {
  unmount()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function unmount(): void {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
}

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

/** Let the studio settle, including an act it loads the first time it is done (setting a
 *  language, ADR 0129's method), as a writer's next look would. */
async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve()
    await vi.dynamicImportSettled()
  })
}

/** The studio over this test's two stores; the same stores survive a remount. */
async function mount(): Promise<void> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents, projects })}>
        <Probe />
        <AppShell />
      </StudioProvider>,
    )
  })
  await flush()
}

/** A real YouTube-video project, made through the real create route. */
async function openNewProject(): Promise<void> {
  await mount()
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
  await flush()
  await lazyViewReady(() => host)
}

/** A press the way a browser delivers one: mousedown, mouseup, click, at a point. */
function press(element: HTMLElement): void {
  const rect = element.getBoundingClientRect()
  const at = { bubbles: true, cancelable: true, button: 0, clientX: rect.left + 4, clientY: rect.top + 4 }
  act(() => {
    element.dispatchEvent(new MouseEvent('mousedown', at))
    element.dispatchEvent(new MouseEvent('mouseup', at))
    element.dispatchEvent(new MouseEvent('click', at))
  })
}

function indicator(): HTMLButtonElement {
  const button = host?.querySelector<HTMLButtonElement>('.ed-statusbar button[aria-haspopup="menu"].ed-statusbar-language')
  if (!button) throw new Error('the status bar shows no language')
  return button
}

function languageMenuRows(): HTMLElement[] {
  const menu = document.querySelector<HTMLElement>('[role="menu"][aria-label="Language"]')
  if (!menu) throw new Error('the Language menu is not open')
  return [...menu.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')]
}

const labelOf = (row: HTMLElement): string => row.querySelector('.ed-menu-label')?.textContent ?? ''
const checkedLabels = (rows: HTMLElement[]): string[] =>
  rows.filter((row) => row.getAttribute('aria-checked') === 'true').map(labelOf)

const ROWS = [
  'Automatic',
  'Arabic',
  'Arabic (Egyptian)',
  'Arabic (Levantine)',
  'Arabic (Gulf)',
  'Arabic (Moroccan / Maghrebi)',
  'English',
  'Arabic and English',
]

/** File ▸ Language's rows, opened by the presses a writer makes. */
function fileLanguageRows(): HTMLElement[] {
  const file = [...(host?.querySelectorAll<HTMLButtonElement>('.ed-menu-top') ?? [])].find(
    (button) => button.textContent?.trim() === 'File',
  )
  if (!file) throw new Error('no File menu')
  press(file)
  const language = [...document.querySelectorAll<HTMLElement>('.ed-menu-drop .ed-menu-item.has-sub')].find(
    (row) => labelOf(row) === 'Language',
  )
  if (!language) throw new Error('File has no Language submenu')
  press(language)
  const flyout = [...document.querySelectorAll<HTMLElement>('.ed-menu-flyout')].find(
    (drop) => drop.getAttribute('aria-label') === 'Language',
  )
  if (!flyout) throw new Error('File ▸ Language did not open')
  return [...flyout.querySelectorAll<HTMLElement>('.ed-menu-item')]
}

function activeProjectLanguages(): readonly string[] | null {
  const project = studio().activeProject
  if (!project) throw new Error('no project open')
  return projectLanguagesOf(project)
}

describe('the project language (ADR 0243 §1)', () => {
  it('starts Automatic: the status bar says so, and nothing is stored', async () => {
    await openNewProject()
    expect(indicator().textContent).toBe('Automatic')
    expect(activeProjectLanguages()).toBeNull()
    const saved = [...projects.items.values()].find((project) => project.id === studio().activeProject?.id)
    expect(saved?.metadata?.language).toBeUndefined()
  })

  it('the status bar opens the same rows as File ▸ Language, with the one in force ticked', async () => {
    await openNewProject()
    press(indicator())
    expect(indicator().getAttribute('aria-expanded')).toBe('true')
    const rows = languageMenuRows()
    expect(rows.map(labelOf)).toEqual(ROWS)
    expect(checkedLabels(rows)).toEqual(['Automatic'])
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }))
    })
    expect(document.querySelector('[role="menu"][aria-label="Language"]')).toBeNull()

    const fromFile = fileLanguageRows()
    expect(fromFile.map(labelOf)).toEqual(ROWS)
    expect(checkedLabels(fromFile)).toEqual(['Automatic'])
  })

  it('a choice from the status bar is stored on the project, shown, and remembered', async () => {
    await openNewProject()
    const projectId = studio().activeProject!.id
    press(indicator())
    press(languageMenuRows().find((row) => labelOf(row) === 'Arabic')!)
    await flush()

    expect(activeProjectLanguages()).toEqual(['ar'])
    expect(indicator().textContent).toBe('Arabic')
    expect(projectLanguagesOf(projects.items.get(projectId)!)).toEqual(['ar'])
    expect(checkedLabels(fileLanguageRows())).toEqual(['Arabic'])

    // A fresh studio over the same stores reads it back.
    unmount()
    await mount()
    await act(async () => {
      await studio().openProject(projectId)
    })
    await flush()
    await lazyViewReady(() => host)
    expect(indicator().textContent).toBe('Arabic')
  })

  it('a choice from File ▸ Language is the same act, and ⌘Z takes it back in one step', async () => {
    await openNewProject()
    press(fileLanguageRows().find((row) => labelOf(row) === 'Arabic (Levantine)')!)
    await flush()
    expect(activeProjectLanguages()).toEqual(['apc'])
    expect(indicator().textContent).toBe('Arabic (Levantine)')

    press(fileLanguageRows().find((row) => labelOf(row) === 'Arabic and English')!)
    await flush()
    expect(activeProjectLanguages()).toEqual(['ar', 'en'])

    act(() => {
      studio().undo()
    })
    await flush()
    expect(activeProjectLanguages()).toEqual(['apc'])

    // Automatic stores nothing again.
    press(fileLanguageRows().find((row) => labelOf(row) === 'Automatic')!)
    await flush()
    expect(activeProjectLanguages()).toBeNull()
    expect(indicator().textContent).toBe('Automatic')
  })
})

/* ---- point 2: what becomes the writer's content follows the language ------------ */

const sectionTitles = (): string[] => studio().activeDocument?.sections.map((section) => section.title) ?? []
const headingTexts = (): string[] =>
  [...(host?.querySelectorAll<HTMLElement>('.pc-heading-text') ?? [])].map((heading) => heading.textContent ?? '')
const markers = (): string[] =>
  [...(host?.querySelectorAll<HTMLElement>('.pc-marker') ?? [])].map((marker) => marker.textContent ?? '')

function chooseFromStatusBar(label: string): void {
  press(indicator())
  const row = languageMenuRows().find((candidate) => labelOf(candidate) === label)
  if (!row) throw new Error(`no "${label}" row`)
  press(row)
}

describe('an Arabic project\'s own structure and words (ADR 0243 §2)', () => {
  const shape = (): (string | null)[][] =>
    studio().activeDocument?.sections.map((section) => [section.role ?? null, section.title]) ?? []

  it('a project made today seeds as it always has: in English, whatever the writer writes', async () => {
    await openNewProject()
    expect(sectionTitles()).toEqual(['Hook', 'Context', 'Payoff beat', 'CTA'])
    expect(studio().activeDocument?.title).toBe('Script')
  })

  it('setting Arabic gives an untouched script Arabic\'s own parts and names it «النص»; ⌘Z takes it all back', async () => {
    await openNewProject()
    const english = shape()
    const hookId = studio().activeDocument!.sections[0]!.id
    chooseFromStatusBar('Arabic')
    await flush()
    // The owner's structure (2026-09-26): an opening, the episode's points, a close. Not
    // the English list with its words swapped: three parts, not four, and neither
    // «الخطاف» nor the delivery's «دعوة لاتخاذ إجراء» (ADR 0219) is seeded.
    expect(shape()).toEqual([
      ['hook', 'المقدمة'],
      ['section', ''],
      ['cta', 'الخاتمة'],
    ])
    expect(headingTexts()).toEqual(['المقدمة', '', 'الخاتمة'])
    // The part that does the hook's job is the section the hook was, so the pin still
    // reads its first line.
    expect(studio().activeDocument!.sections[0]!.id).toBe(hookId)
    expect(studio().activeDocument?.title).toBe('النص')
    // No role word stands beside a heading that already says it.
    expect(markers()).toEqual([])
    // It is an edit of the script: saved when the writer saves.
    expect(studio().dirty).toBe(true)

    act(() => {
      studio().undo()
    })
    await flush()
    expect(shape()).toEqual(english)
    expect(studio().activeDocument?.title).toBe('Script')
    expect(activeProjectLanguages()).toBeNull()
  })

  it('names a retitled part\'s role by its Arabic part, and gives a point of the episode none', async () => {
    await openNewProject()
    chooseFromStatusBar('Arabic')
    await flush()
    const [opening, point] = studio().activeDocument!.sections
    act(() => {
      studio().editSection(opening!.id, { title: 'لماذا انفجرت' })
      studio().editSection(point!.id, { title: 'ما حدث في الليلة الأولى' })
    })
    await flush()
    expect(markers()).toEqual(['المقدمة'])
    const marker = host?.querySelector<HTMLElement>('.pc-marker')
    expect(marker?.getAttribute('lang')).toBe('ar')
  })

  it('in a script the writer began, keeps every title they typed and takes only the studio\'s words away', async () => {
    await openNewProject()
    const [hook, context] = studio().activeDocument!.sections
    act(() => {
      studio().editSection(hook!.id, { title: 'Why it blew up' })
      studio().editSection(context!.id, { body: 'The writer began here.' })
    })
    await flush()
    expect(markers()).toEqual(['Hook'])

    chooseFromStatusBar('Arabic')
    await flush()
    // Arabic names no part for Context or Payoff beat, so those English words leave and the
    // headings wait for the writer's title; every role stays, so the promise pairs hold.
    expect(shape()).toEqual([
      ['hook', 'Why it blew up'],
      ['context', ''],
      ['payoff', ''],
      ['cta', 'الخاتمة'],
    ])
    expect(studio().activeDocument!.sections[1]!.body).toBe('The writer began here.')
    expect(markers()).toEqual(['المقدمة'])
  })

  it('a Short added to an Arabic project starts from an Arabic Short\'s own parts', async () => {
    await openNewProject()
    chooseFromStatusBar('Arabic')
    await flush()
    const projectId = studio().activeProject!.id
    await act(async () => {
      await studio().createDocument('format.short-video', projectId)
    })
    await flush()
    // «مقدمة · فكرة · ختام» (Engaz Media, 2025), each doing the Short's job in its place.
    expect(shape()).toEqual([
      ['cold-open', 'مقدمة'],
      ['turn', 'فكرة'],
      ['cta', 'ختام'],
    ])
  })
})

/* ---- the language is chosen when the project is made (the owner's ruling, 2026-09-26) -- */

/** File ▸ New project…, opened by the presses a writer makes; the window, once it has loaded. */
async function openNewProjectWindow(): Promise<HTMLElement> {
  const file = [...(host?.querySelectorAll<HTMLButtonElement>('.ed-menu-top') ?? [])].find(
    (button) => button.textContent?.trim() === 'File',
  )
  if (!file) throw new Error('no File menu')
  press(file)
  const drop = document.querySelector<HTMLElement>('.ed-menu-drop')
  // One row, no submenu: the kinds and the language are the window's (ADR 0243).
  expect([...(drop?.querySelectorAll<HTMLElement>('.ed-menu-item.has-sub') ?? [])].map(labelOf)).not.toContain(
    'New project',
  )
  const row = [...(drop?.querySelectorAll<HTMLElement>('.ed-menu-item') ?? [])].find(
    (item) => labelOf(item) === 'New project…',
  )
  if (!row) throw new Error('File has no New project… row')
  press(row)
  await lazyViewReady(() => host, '.sw-panel--new-project')
  return host!.querySelector<HTMLElement>('.sw-panel--new-project')!
}

const languageSelect = (window: HTMLElement): HTMLSelectElement =>
  window.querySelector<HTMLSelectElement>('.np-language__select')!
const typeChoices = (window: HTMLElement): HTMLInputElement[] => [
  ...window.querySelectorAll<HTMLInputElement>('input[name="np-type"]'),
]
const typeName = (radio: HTMLInputElement): string =>
  radio.closest('label')?.querySelector('.np-choice__name')?.textContent ?? ''
const buttonNamed = (window: HTMLElement, name: string): HTMLButtonElement =>
  [...window.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent?.trim() === name)!

/** Pick a row of the Language pop-up, as a writer's choice in it is delivered. */
function chooseLanguage(window: HTMLElement, id: string): void {
  const select = languageSelect(window)
  act(() => {
    select.value = id
    select.dispatchEvent(new Event('change', { bubbles: true }))
  })
}

/** The device's languages, as `navigator.languages` gives them. */
function deviceSpeaks(languages: readonly string[]): void {
  Object.defineProperty(navigator, 'languages', { configurable: true, get: () => languages })
}

describe('a project is made in the language chosen in the New project window', () => {
  afterEach(() => {
    delete (navigator as { languages?: unknown }).languages
  })

  it('opens from File ▸ New project… on the offered types, the first picked, and File ▸ Language\'s rows, on the device\'s language', async () => {
    deviceSpeaks(['en-US'])
    await openNewProject()
    const window = await openNewProjectWindow()
    expect(window.getAttribute('aria-label')).toBe('New project')
    expect(typeChoices(window).map(typeName)).toEqual(['YouTube video', 'Campaign', 'Podcast', 'Stand-up', 'Count it yourself'])
    expect(typeChoices(window).map((radio) => radio.checked)).toEqual([true, false, false, false, false])
    expect([...languageSelect(window).options].map((option) => option.textContent)).toEqual(ROWS)
    expect(languageSelect(window).value).toBe('en')
    // The keyboard lands on the picked type, where Enter creates it.
    expect(document.activeElement).toBe(typeChoices(window)[0])
  })

  it('opens on Arabic when the device\'s first language is Arabic', async () => {
    deviceSpeaks(['ar-EG', 'en-US'])
    await openNewProject()
    const window = await openNewProjectWindow()
    expect(languageSelect(window).value).toBe('ar')
  })

  it('Create makes the project in the chosen Arabic, and the next window opens on it', async () => {
    deviceSpeaks(['en-US'])
    await openNewProject()
    const window = await openNewProjectWindow()
    chooseLanguage(window, 'ar')
    const before = studio().activeProject!.id
    press(buttonNamed(window, 'Create'))
    await flush()
    await lazyViewReady(() => host)

    expect(host?.querySelector('.sw-panel--new-project')).toBeNull()
    expect(studio().activeProject!.id).not.toBe(before)
    expect(activeProjectLanguages()).toEqual(['ar'])
    expect(indicator().textContent).toBe('Arabic')
    expect(studio().activeDocument?.title).toBe('النص')
    expect(studio().activeDocument?.sections.map((section) => [section.role ?? null, section.title])).toEqual([
      ['hook', 'المقدمة'],
      ['section', ''],
      ['cta', 'الخاتمة'],
    ])
    // Born in Arabic, not changed to it: nothing to save and nothing to undo.
    expect(studio().dirty).toBe(false)

    // A fresh studio opens the window on the writer's last choice.
    unmount()
    await mount()
    await act(async () => {
      await studio().openProject(before)
    })
    await flush()
    await lazyViewReady(() => host)
    expect(languageSelect(await openNewProjectWindow()).value).toBe('ar')
  })

  it('Cancel makes nothing and remembers nothing', async () => {
    deviceSpeaks(['en-US'])
    await openNewProject()
    const count = projects.items.size
    const window = await openNewProjectWindow()
    chooseLanguage(window, 'ar')
    press(buttonNamed(window, 'Cancel'))
    await flush()
    expect(host?.querySelector('.sw-panel--new-project')).toBeNull()
    expect(projects.items.size).toBe(count)
    expect(languageSelect(await openNewProjectWindow()).value).toBe('en')
  })

  it('a double-click on a type makes it at once', async () => {
    deviceSpeaks(['en-US'])
    await openNewProject()
    const window = await openNewProjectWindow()
    const campaign = typeChoices(window).find((radio) => typeName(radio) === 'Campaign')!
    act(() => {
      campaign.closest('label')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    await flush()
    await lazyViewReady(() => host)
    expect(host?.querySelector('.sw-panel--new-project')).toBeNull()
    expect(studio().activeProject?.metadata?.projectTypeId).toBe('project.campaign')
    expect(activeProjectLanguages()).toEqual(['en'])
  })

  it('English makes the project in English, and File ▸ Language still changes it afterwards', async () => {
    deviceSpeaks(['en-US'])
    await openNewProject()
    press(buttonNamed(await openNewProjectWindow(), 'Create'))
    await flush()
    await lazyViewReady(() => host)
    expect(activeProjectLanguages()).toEqual(['en'])
    expect(indicator().textContent).toBe('English')
    expect(studio().activeDocument?.title).toBe('Script')
    expect(sectionTitles()).toEqual(['Hook', 'Context', 'Payoff beat', 'CTA'])

    press(fileLanguageRows().find((row) => labelOf(row) === 'Arabic')!)
    await flush()
    expect(activeProjectLanguages()).toEqual(['ar'])
    expect(studio().activeDocument?.title).toBe('النص')
  })
})
