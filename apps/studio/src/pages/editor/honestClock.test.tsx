import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createProject,
  ARABIC_SPEAKING_BAND,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
  type Format,
  plansLengths,
  statesAPace,
} from '@katib/core'
import { listFormats } from '@katib/packs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { PreferencesProvider, usePreferences } from '@/features/preferences/PreferencesProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'

/**
 * THE HONEST CLOCK, ON THE SCREENS THAT SHOW IT (F3, ADR 0042).
 *
 * The core resolution is pinned in `@katib/core` (`speakingClockBasis`, `paceBasis`,
 * `arabicScriptShare`). What those tests cannot see is whether the screens actually
 * SAY it — which is the whole finding: the numbers were never wrong arithmetic, they
 * were an English pace applied silently, printed three ways, and one of them printed
 * twice. So this file drives the real editor page and reads only the DOM.
 *
 * The page is mounted inside `PreferencesProvider` as well as `StudioProvider`, because
 * the pace ladder's middle rung IS a preference: outside that provider every surface
 * reads the shipped default and the caution's own route is a no-op.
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

/** A project of the writer's own: the Notebook has a page of its own (ADR 0262). */
const OWN = createProject({ id: 'own', now: '2026-01-01T00:00:00.000Z' })

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>([[OWN.id, OWN]])
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null
let preferences: ReturnType<typeof usePreferences> | null = null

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
  preferences = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

/** The preferences API the Preferences window itself writes through. */
function prefs(): ReturnType<typeof usePreferences> {
  if (!preferences) throw new Error('Preferences did not mount')
  return preferences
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
 * Every button on screen whose label reads exactly like this, if any — its visible
 * text OR, for an icon-only control (F5 relocated the lens toggles to icon-only
 * status-bar buttons, C-055), its `aria-label`.
 */
function buttons(label: string): HTMLButtonElement[] {
  return all<HTMLButtonElement>('button').filter(
    (el) => el.textContent?.trim() === label || el.getAttribute('aria-label') === label,
  )
}

function mount() {
  function Probe() { latest = useStudio(); return null }
  function PreferencesProbe() { preferences = usePreferences(); return null }
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  const testStorage = createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })
  act(() => root?.render(
    <PreferencesProvider storage={testStorage}>
      <PreferencesProbe />
      <StudioProvider storage={testStorage}>
        <Probe />
        <EditorPage />
      </StudioProvider>
    </PreferencesProvider>,
  ))
}

const ENGLISH = 'The reactor was already unstable when the test began that night.'
const ARABIC = 'لم يكن المفاعل مستقرا حين بدأ الاختبار في تلك الليلة الطويلة.'

/** Open a document of one Format and write one body into its first section. */
async function openScript(formatId: string, body: string) {
  mount()
  await act(async () => { await studio().refreshLibrary(); await studio().createDocument(formatId, OWN.id); await studio().refreshLibrary() })
  const first = studio().activeDocument?.sections[0]
  if (!first) throw new Error('the seeded document has no section')
  act(() => studio().editSection(first.id, { body }))
}

/**
 * A whole YouTube video PROJECT, with one body written into the Script's first section —
 * the tree's Packaging and Deliverables nodes exist only inside a project.
 */
async function openProject(body: string) {
  mount()
  await act(async () => { await studio().createProjectOfType('project.long-video') })
  const first = studio().activeDocument?.sections[0]
  if (!first) throw new Error('the seeded project has no script section')
  act(() => studio().editSection(first.id, { title: 'Hook', body }))
}

function treeRow(label: string): HTMLElement {
  const rows = all<HTMLElement>('[role="treeitem"]')
  const row = rows.find((el) => el.querySelector('.pt-label')?.textContent === label)
  if (!row) throw new Error(`tree row "${label}" not found`)
  return row
}

/** One button whose label reads exactly like this. */
function button(label: string): HTMLButtonElement {
  const found = buttons(label)[0]
  if (!found) throw new Error(`no button "${label}"`)
  return found
}

/** The Inspector's Time row, if the open Format has a clock at all (ADR 0215). */
function timeRow(): HTMLElement | undefined {
  return all<HTMLElement>('.ed-insp-row').find(
    (row) => row.querySelector('.ed-insp-key')?.textContent === 'Time',
  )
}

/** The Inspector note that states what the two clocks counted. */
function clocksNote(): HTMLElement {
  const note = all<HTMLElement>('.ed-insp-note').find((el) =>
    el.textContent?.startsWith('Counted from your words'),
  )
  if (!note) throw new Error('the Inspector states no method for its clocks')
  return note
}

describe('one number once, in the status bar (ADR 0042 §4)', () => {
  it('a spoken Format prints the speaking figure ONCE — the ticker keeps it', async () => {
    await openScript('format.long-video', ENGLISH)
    const clocks = q('.ed-statusbar-clocks').textContent ?? ''
    const length = q('.ed-statusbar-length').textContent ?? ''
    // The duplicate the run reported ("Speaking ≈ 8 min · … · 8 min run") is gone: the
    // clocks item states the reading figure, and the ticker beside it the speaking one.
    expect(clocks).toMatch(/^Reading ≈/)
    expect(clocks).not.toContain('Speaking')
    expect(length).toContain('min run')
    // ADR 0015's two clocks both survive — one of them simply moved home, and neither
    // number is missing from the bar.
    expect(clocks).toContain('≈')
  })

  it('a reading Format states no speaking figure at all (ADR 0169)', async () => {
    // It used to state one, and this test used to assert it. A Newsletter is read
    // silently: `clockTempos` hands every Format the core's 150-wpm speaking rate when
    // the Format names no spoken clock of its own, and the bar printed that number as
    // "Speaking ≈ …" — a pace for a delivery that never happens.
    await openScript('format.newsletter', ENGLISH)
    const clocks = q('.ed-statusbar-clocks').textContent ?? ''
    expect(clocks).toContain('Reading')
    expect(clocks).not.toContain('Speaking')
    expect(q('.ed-statusbar-length').textContent).toContain('read')
    // And its method line says only what it counted, with no speaking half.
    const title = q('.ed-statusbar-clocks').getAttribute('title') ?? ''
    expect(title).toContain('reading at 240 words a minute')
    expect(title).not.toContain('Speaking')
  })

  it('a Short states the speaking figure ONCE too — the seconds ticker keeps it (ADR 0169)', async () => {
    // The rule the long-video case above proves, applied where the old `run-min` test
    // could not reach: a Short is spoken and measured in seconds, so it double-printed
    // the very figure ADR 0042 §4 exists to print once.
    await openScript('format.short-video', ENGLISH)
    const clocks = q('.ed-statusbar-clocks').textContent ?? ''
    expect(clocks).toMatch(/^Reading ≈/)
    expect(clocks).not.toContain('Speaking')
    // The ticker carries the speaking figure, and now carries its basis with it (§1).
    expect(q('.ed-statusbar-length').getAttribute('title')).toContain('at 150 words a minute')
  })

  it('the ticker that now carries the speaking figure carries its basis too (§1)', async () => {
    await openScript('format.long-video', ENGLISH)
    const title = q('.ed-statusbar-length').getAttribute('title') ?? ''
    expect(title).toContain('at 150 words a minute')
    expect(title).toContain("the Format's clock")
    // And it is the SAME sentence the clocks item states — one basis, not two.
    expect(title).toBe(q('.ed-statusbar-clocks').getAttribute('title'))
  })

  it('a reading Format’s ticker states a reading figure, so it borrows no speaking basis', async () => {
    await openScript('format.newsletter', ENGLISH)
    expect(q('.ed-statusbar-length').getAttribute('title')).toBeNull()
    expect(q('.ed-statusbar-clocks').getAttribute('title')).toContain('Counted from your words')
  })
})

describe('every pace-bearing figure states its basis (ADR 0042 §1)', () => {
  it('the Inspector says what the clocks counted, in the ladder’s own words', async () => {
    await openScript('format.long-video', ENGLISH)
    const note = clocksNote().textContent ?? ''
    expect(note).toContain('reading at 240 words a minute')
    expect(note).toContain("Speaking at 150 words a minute — the Format's clock")
    // The Format's own citation rides with it rather than being restated here.
    expect(note).toContain('National Center for Voice and Speech')
  })

  it('the writer’s own pace replaces the Format’s clock, and says whose it is', async () => {
    await openScript('format.long-video', ENGLISH)
    act(() => prefs().setPreferences({ speakingWpm: 120 }))

    const note = clocksNote().textContent ?? ''
    expect(note).toContain('Speaking at 120 words a minute — your pace.')
    expect(note).not.toContain("the Format's clock")
    // Every figure moves with it, including the ticker that carries the speaking clock.
    expect(q('.ed-statusbar-length').getAttribute('title')).toContain('your pace')
  })

  it('the writer’s own pace silences the Arabic caution — they already answered it', async () => {
    await openScript('format.long-video', ARABIC)
    expect(clocksNote().textContent).toContain('an English pace')

    act(() => prefs().setPreferences({ speakingWpm: 115 }))

    expect(clocksNote().textContent).toContain('at 115 words a minute — your pace.')
    expect(clocksNote().textContent).not.toContain('an English pace')
    expect(buttons('Set your own pace')).toHaveLength(0)
  })
})

describe('the Arabic caution (ADR 0042 §2)', () => {
  it('an Arabic script counted at the English clock says so, and offers the way out', async () => {
    await openScript('format.long-video', ARABIC)
    const note = clocksNote().textContent ?? ''
    expect(note).toContain('an English pace')
    expect(note).toContain(ARABIC_SPEAKING_BAND)
    // The caution is never a dead end: the control that answers it sits in the sentence.
    expect(buttons('Set your own pace')).toHaveLength(1)
  })

  it('an English script is never cautioned, and never offered the link', async () => {
    await openScript('format.long-video', ENGLISH)
    expect(clocksNote().textContent).not.toContain('an English pace')
    expect(buttons('Set your own pace')).toHaveLength(0)
  })

  it('the caution changes the sentence and NOTHING about the number', async () => {
    await openScript('format.long-video', ARABIC)
    const arabicTicker = q('.ed-statusbar-length').textContent ?? ''
    // The same words in Latin script produce the same clock — the caution is a label.
    expect(arabicTicker).toContain('min run')
    expect(clocksNote().textContent).toContain('150 words a minute')
  })
})

describe('the same sentence on every surface that counts a pace (ADR 0042 §1/§2)', () => {
  it('the teleprompter states its basis, and cautions an Arabic read where it is read', async () => {
    await openProject(ARABIC)
    act(() => button('Teleprompter').click())
    // The teleprompter is a read lens, fetched on demand now (ADR 0188) — wait for it
    // to really mount.
    await lazyViewReady(() => host, '.tp-lens')

    // The method used to be a hover-only `title` tooltip; it is now a basis card (ADR
    // 0079) — its content is in the DOM regardless of whether it has been opened.
    expect(q('.tp-readout').closest('.basis-card')?.textContent).toContain('an English pace')
    // In the prompter the caution is a control on its own line, not only in the card:
    // this is the one screen a presenter reads mid-take.
    expect(buttons('Measured Arabic reads slower — set your own pace')).toHaveLength(1)
  })

  it('the teleprompter says nothing extra for an English read', async () => {
    await openProject(ENGLISH)
    act(() => button('Teleprompter').click())
    // The teleprompter is a read lens, fetched on demand now (ADR 0188) — wait for it
    // to really mount.
    await lazyViewReady(() => host, '.tp-lens')

    expect(q('.tp-readout').closest('.basis-card')?.textContent).toContain("the Format's clock")
    expect(buttons('Measured Arabic reads slower — set your own pace')).toHaveLength(0)
  })

  it('Packaging’s chapter times state the basis they were counted at', async () => {
    await openProject(ENGLISH)
    act(() => treeRow('Packaging').click())
    // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pk-view')

    const note = all<HTMLElement>('.pk-field__note').find((el) =>
      el.textContent?.startsWith('Counted from your words'),
    )
    expect(note?.textContent).toContain("at 150 words a minute — the Format's clock")
    // Pinned quote updated 2026-08-31 (de-slop sweep): the estimate hedge stays, said once.
    expect(note?.textContent).toContain('The times are estimates')
  })

  it('Packaging cautions an Arabic script, with the way out in the sentence', async () => {
    await openProject(ARABIC)
    act(() => treeRow('Packaging').click())
    // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.pk-view')

    const note = all<HTMLElement>('.pk-field__note').find((el) =>
      el.textContent?.includes('an English pace'),
    )
    expect(note).toBeDefined()
    expect(note?.textContent).toContain(ARABIC_SPEAKING_BAND)
    expect(note?.querySelector('button')?.textContent).toBe('Set your own pace')
  })

  it('the Shorts list states the pace its downloadable durations were counted at', async () => {
    await openProject(ENGLISH)
    // One row, "Shorts to cut", among the document's own rows opens the list (ADR 0247).
    act(() => treeRow('Shorts to cut').click())
    // Deliverables is fetched on demand now (ADR 0188) — wait for it to really mount.
    await lazyViewReady(() => host, '.dl-view')

    const note = all<HTMLElement>('.dl-facts__src').find((el) =>
      el.textContent?.startsWith('Each duration is counted'),
    )
    // A writer choosing whether to download should not have to open the file to learn
    // what pace it counted at (ADR 0042 §3).
    expect(note?.textContent).toContain("at 150 words a minute — the Format's clock")
  })
})

/**
 * THE RULE, NOT THE INSTANCES. The finding was not four wrong numbers; it was four
 * surfaces each resolving a pace for themselves. A DOM test proves what today's screens
 * say — this proves the next one cannot quietly grow a fifth resolution, the same
 * technique `shortsClock.test.ts` uses on the Shorts lens for the same reason.
 */
const source = (path: string) => readFileSync(join(__dirname, path), 'utf8')

describe('no surface resolves a pace of its own (ADR 0042 §1)', () => {
  it.each([
    ['packaging/PackagingView.tsx'],
    ['deliverables/DeliverablesView.tsx'],
  ])('%s counts through the ladder, not through the bare Format clock', (path) => {
    const text = source(path)
    expect(text).toContain('spokenWpm(')
    expect(text).toContain('paceBasis(')
    // `clockTempos` reads the Format's own clock past the document's own target — the
    // exact step that let a packaged chapter list disagree with the screen it came from.
    expect(text).not.toContain('clockTempos(')
  })

  it('the chapter clock a packet is built from is the ladder’s own number', () => {
    // One resolution, at the top of the page, handed to Packaging and to Hand off alike.
    expect(source('EditorPage.tsx')).toContain('spokenWpm(activeDocument, activeFormat, pace)')
  })

  it('the prompter and the Shorts lens state the basis they already counted at', () => {
    for (const path of ['TeleprompterLens.tsx', 'ReelsLens.tsx']) {
      expect(source(path)).toContain('paceBasis(activeDocument, activeFormat, pace)')
    }
  })

  // The it.each above names the surfaces F3 SWEPT — which is exactly why it could not
  // catch the two it MISSED: the Shelf's Timeline cards and the Inspector's per-section
  // Runtime row, both left counting at the bare Format clock while every other surface
  // honoured the writer's pace (ADR 0042 addendum, 2026-08-20). A guard written for the
  // surfaces that happened to be broken can only ever catch those surfaces — ADR 0039's
  // lesson, the same one theFoldHasACue.test.ts states. So this is the ROOT rule instead:
  // NO editor surface may reach for the raw `DEFAULT_WPM` default at all. Every spoken
  // duration on screen resolves through the pace-aware ladder (`spokenWpm` /
  // `formatClockWpm` / `clockTempos`), which is the one place the fallback belongs.
  // This walks the whole tree, so a THIRD surface that drifts fails the build unasked.
  it('NO editor surface reaches for the raw DEFAULT_WPM — the ladder owns the fallback', () => {
    const offenders: string[] = []
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
          if (readFileSync(full, 'utf8').includes('DEFAULT_WPM')) {
            offenders.push(relative(__dirname, full))
          }
        }
      }
    }
    walk(__dirname)
    expect(offenders).toEqual([])
  })
})

/**
 * A FORMAT THAT STATES NO PACE STATES NO READING FIGURE (ADR 0215).
 *
 * `Format.tempoWpm` is optional and its omission means something \u2014 "omitted where
 * tempo is meaningless (a tagline)", in the field's own words, which is the sentence the
 * Naming sheet's own declaration quotes back. `clockTempos` hands a Format that omits it
 * the core's fallback reading rate anyway, and until this the two clock surfaces printed
 * the result: "Reading \u2248 0 min" on a sheet of single lines.
 *
 * The sweep below reads the REGISTRY rather than a list written here, so a Format that
 * lands later is covered the day it lands rather than the day somebody remembers to add a
 * case. That is the point of the change: ADR 0206 asked the length UNIT and so reached
 * the ad Formats alone, and two later units arrived with the same defect and recorded it
 * rather than being covered by it (ADR 0207's limits, ADR 0212 \u00a75).
 */
describe('the reading figure follows the Format\u2019s own declaration (ADR 0215)', () => {
  it.each(listFormats())('$id shows a clock only if it states a pace', async (format: Format) => {
    await openScript(format.id, 'Katib\nDeewan\nMirqam')
    // An episode's parts are given their lengths, and those are its time (ADR 0238).
    const clock = statesAPace(format) && !plansLengths(format)
    expect(all('.ed-statusbar-clocks')).toHaveLength(clock ? 1 : 0)
    expect(timeRow() !== undefined).toBe(clock)
  })

  it('leaves a clockless Format the number it IS measured in', async () => {
    // The clocks item goes; the ticker beside it stays, because a naming sheet really is
    // measured in lines and that figure is the Format's own.
    await openScript('format.naming', 'Katib\nDeewan\nMirqam')
    expect(all('.ed-statusbar-clocks')).toHaveLength(0)
    expect(q('.ed-statusbar-length').textContent).toBeTruthy()
    // And nothing else in the bar quotes a pace at it.
    expect(q('.ed-statusbar-length').getAttribute('title')).toBeNull()
  })

  it('keeps both where a pace is stated, spoken and read alike', async () => {
    await openScript('format.long-video', ENGLISH)
    expect(q('.ed-statusbar-clocks').textContent).toMatch(/^Reading \u2248/)
    expect(timeRow()?.textContent).toContain('\u2248')

    await openScript('format.newsletter', ENGLISH)
    expect(q('.ed-statusbar-clocks').textContent).toMatch(/^Reading \u2248/)
    expect(timeRow()?.textContent).toContain('Reading \u2248')
  })
})
