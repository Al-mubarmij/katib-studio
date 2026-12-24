import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  packagingOf,
  primaryOptionText,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { exportDocument } from '@katib/core/textExports'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from '../EditorPage'
import { RUNTIME_TARGET_SHOW, runtimeTargetHome } from '../RuntimeTargetPointer'

/**
 * Packaging, driven the way the writer drives it (ADR 0024): mount the real editor
 * page, make a YouTube video project, click the tree's Packaging row, and then only
 * touch the DOM. Nothing here reaches into the view's internals, so these tests
 * describe the product rather than the implementation.
 *
 * The page is mounted directly rather than through `AppShell`: this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002), and
 * everything under test — the project tree, the project bar's promise strip and the
 * Packaging view itself — belongs to the page.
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
let documents: MemoryDocuments

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  // jsdom implements no `scrollIntoView` at all, and the runtime-target pointer reveals
  // a row that really is below the fold of a scrolling panel. The same stub the other
  // reveal tests use (`MaterialsUsage`, `paceRoute`).
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: () => {},
  })
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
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

/** Every button in the Packaging view whose label reads exactly like this. */
function button(label: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>('button').find((el) => el.textContent?.trim() === label)
  if (!found) throw new Error(`no button "${label}"`)
  return found
}

/** Make a YouTube video project, write a real script into it, and open Packaging. */
async function openPackaging(sections?: { title: string; body: string }[]) {
  function Probe() { latest = useStudio(); return null }
  documents = new MemoryDocuments()
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(
    <StudioProvider storage={createBrowserStorage({ documents: documents, projects: new MemoryProjects() })}>
      <Probe />
      <EditorPage />
    </StudioProvider>,
  ))
  await act(async () => { await studio().createProjectOfType('project.long-video') })

  if (sections) {
    const seeded = studio().activeDocument?.sections ?? []
    for (const [index, section] of sections.entries()) {
      const target = seeded[index]
      if (!target) continue
      act(() => studio().editSection(target.id, { title: section.title, body: section.body }))
    }
  }
  act(() => treeRow('Packaging').click())
  // Packaging is fetched on demand now (ADR 0188) — wait for it to really mount.
  await lazyViewReady(() => host, '.pk-view')
}

/** Enough words that a section is comfortably longer than the 10-second minimum. */
function words(count: number): string {
  return Array.from({ length: count }, (_, i) => `word${i}`).join(' ')
}

describe('the Packaging node (ADR 0024)', () => {
  it('opens from the project tree, named — with no generated "For {doc} · published to" sentence (re-grounded 2026-08-21)', async () => {
    await openPackaging()
    expect(q('.pk-head__title').textContent).toBe('Packaging')
    // No surveyed tool prints a generated "For {document} · published to {destination}"
    // sentence (research/view-headers-and-standing-explainers.md) — which destination
    // this counts against is stated beside every limit and count on the page itself.
    expect(q('.pk-head__meta').textContent).not.toContain('YouTube')
    // HelpLink renders nothing outside a HelpLinkProvider, which this page-level mount
    // does not supply — its wiring is verified in AppShell's own tests.
    expect(host?.textContent).toContain('YouTube')
    // The standing "it's a drawing" disclaimer was cut studio-wide (direction 16,
    // register row 45) — the preview frame carries no on-page caption any more.
    expect(host?.textContent).not.toContain('not the real thing')
  })

  it('offers three title options by default, with exactly one chosen', async () => {
    await openPackaging()
    const radios = all<HTMLInputElement>('input[name="pk-primary-title"]')
    expect(radios).toHaveLength(3)
    expect(radios.filter((radio) => radio.checked)).toHaveLength(1)
    expect(radios[0]?.checked).toBe(true)
  })

  it('adds options without limit, and never removes one', async () => {
    await openPackaging()
    act(() => button('Add another title').click())
    expect(all('input[name="pk-primary-title"]')).toHaveLength(4)
    // There is no delete anywhere in the list: a rejected line stays available.
    const labels = all<HTMLButtonElement>('.pk-field button').map((el) => el.textContent ?? '')
    expect(labels.some((label) => /remove|delete/i.test(label))).toBe(false)
  })

  it('moves the chosen mark like a radio group, without touching the text', async () => {
    await openPackaging()
    const inputs = all<HTMLInputElement>('.pk-option__field .pk-input')
    setValue(inputs[1]!, 'The second idea')
    act(() => all<HTMLInputElement>('input[name="pk-primary-title"]')[1]!.click())

    const packaging = packagingOf(studio().activeDocument!)
    expect(primaryOptionText(packaging, 'title')).toBe('The second idea')
    expect(packaging.titles).toHaveLength(3)
  })

  it('marks up to three titles for the A/B test, and refuses a fourth with the number (ADR 0257 VD-12)', async () => {
    await openPackaging()
    act(() => button('Add another title').click())
    const marks = () => all<HTMLInputElement>('input[aria-label^="A/B test, Title"]')
    expect(marks()).toHaveLength(4)
    for (const index of [0, 1, 3]) act(() => marks()[index]!.click())
    expect(marks().map((mark) => mark.checked)).toEqual([true, true, false, true])
    expect(marks().map((mark) => mark.getAttribute('aria-disabled'))).toEqual([null, null, 'true', null])
    const why = marks()[2]!.getAttribute('aria-describedby')!
    expect(q(`#${why}`).textContent).toBe('YouTube tests up to 3 titles.')
    act(() => marks()[2]!.click())
    expect(packagingOf(studio().activeDocument!).titles.map((title) => title.test === true)).toEqual([true, true, false, true])
    // Thumbnail texts have their own three.
    expect(all('input[aria-label^="A/B test, Thumbnail text"][aria-disabled]')).toHaveLength(0)
    act(() => studio().undo())
    expect(marks().map((mark) => mark.checked)).toEqual([true, true, false, false])
  })

  it('lists the hook’s takes with how long each runs, and choosing one puts it in the script (ADR 0257 VD-12)', async () => {
    await openPackaging([{ title: 'Hook', body: words(50) }])
    const hook = () => studio().activeDocument!.sections.find((section) => section.role === 'hook')!
    act(() => studio().addTake(hook().id))
    act(() => studio().editSection(hook().id, { body: words(100) }))
    const radios = () => all<HTMLInputElement>('input[name="pk-hook"]')
    const time = (index: number) => q(`#${radios()[index]!.getAttribute('aria-describedby')!}`).textContent
    expect(radios()).toHaveLength(2)
    const [live, other] = radios()[0]!.checked ? [0, 1] : [1, 0]
    expect(time(live)).toBe('About 44 seconds, 14 more than the 30 YouTube measures.')
    expect(time(other)).toBe('About 22 seconds')
    act(() => radios()[other]!.click())
    expect(hook().body).toBe(words(50))
    expect(radios().map((radio) => radio.checked)).toEqual(live === 0 ? [false, true] : [true, false])
    act(() => studio().undo())
    expect(hook().body).toBe(words(100))
  })

  it('says plainly when a title is past YouTube’s 100-character limit', async () => {
    await openPackaging()
    const first = all<HTMLInputElement>('.pk-option__field .pk-input')[0]!

    setValue(first, 'a'.repeat(40))
    // Well under the limit, the counter stays quiet rather than nagging.
    expect(q('.pk-option .pk-count').className).toContain('is-quiet')

    setValue(first, 'a'.repeat(101))
    const count = q('.pk-option .pk-count')
    expect(count.className).toContain('is-over')
    // The WORDS carry the state, not only the colour.
    expect(count.textContent).toContain('1 character too many')
    expect(count.textContent).toContain('100')
  })

  it('shows how many words a thumbnail text has, beside the convention', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input').find((field) => field.getAttribute('aria-label')?.startsWith('Thumbnail text'))!, 'سر السوق القديم')
    const count = all<HTMLElement>('.pk-option .pk-count').find((shown) => shown.textContent === '3 words')
    expect(count).toBeDefined()
    // A quiet count is drawn in no ink at all.
    expect(count!.className).not.toContain('is-quiet')
  })

  it('counts what a reader counts, so Arabic and emoji are not double-counted', async () => {
    await openPackaging()
    const first = all<HTMLInputElement>('.pk-option__field .pk-input')[0]!
    // 100 flag emoji is 400 UTF-16 units but exactly 100 characters: not over.
    setValue(first, '🇪🇬'.repeat(100))
    expect(q('.pk-option .pk-count').className).not.toContain('is-over')
    setValue(first, '🇪🇬'.repeat(101))
    expect(q('.pk-option .pk-count').className).toContain('is-over')
  })

  it('derives chapters from the script’s sections and the speaking clock', async () => {
    await openPackaging([
      { title: 'Hook', body: words(120) },
      { title: 'Context', body: words(300) },
      { title: 'Payoff beat', body: words(200) },
      { title: 'CTA', body: words(60) },
    ])
    const stamps = all('.pk-chapter__stamp').map((el) => el.textContent)
    expect(stamps[0]).toBe('00:00')
    expect(stamps).toHaveLength(4)
    const labels = all<HTMLInputElement>('.pk-chapter__label').map((el) => el.value)
    expect(labels).toEqual(['Hook', 'Context', 'Payoff beat', 'CTA'])
  })

  it('states YouTube’s three chapter rules against the list, as facts', async () => {
    await openPackaging([
      { title: 'Hook', body: words(120) },
      { title: 'Context', body: words(300) },
      { title: 'Payoff beat', body: words(200) },
      { title: 'CTA', body: words(60) },
    ])
    // Scoped to the chapters section: P6 (ADR 0082) added a SECOND `.pk-finding` list
    // (the Arabic rendering check), the same shipped pattern reused rather than a new
    // one — so a plain `.pk-finding` query now finds both.
    const findings = all('[aria-labelledby="pk-chapters-label"] .pk-finding')
    expect(findings).toHaveLength(3)
    // First 00:00, at least three, each at least ten seconds — all satisfied here.
    expect(findings.every((el) => el.className.includes('is-met'))).toBe(true)
    expect(findings.map((el) => el.textContent).join(' ')).toContain('00:00')
  })

  it('names the chapters that run under ten seconds instead of scoring the script', async () => {
    await openPackaging([
      { title: 'Hook', body: words(120) },
      { title: 'Aside', body: 'two words' },
      { title: 'Payoff beat', body: words(200) },
      { title: 'CTA', body: words(60) },
    ])
    const length = all('[aria-labelledby="pk-chapters-label"] .pk-finding').find((el) =>
      el.textContent?.includes('10 seconds'),
    )
    expect(length?.className).not.toContain('is-met')
    expect(length?.textContent).toContain('Aside')
    expect(length?.querySelector('.pk-finding__mark')?.textContent).toBe('Not yet')
  })

  /* ---- the runtime target's pointer (F6, C-051; ADR 0050 §6b) ---------------- */

  /**
   * Packaging is where the run's writer looked SECOND for how long the video should be,
   * and the reason is on this page: everything here that states a duration is DERIVED
   * from words already written. The goal is the one number they set themselves, and it
   * stays in the Inspector (ADR 0013).
   */
  it('says where the runtime target lives, beside the line that states the runtime', async () => {
    await openPackaging()
    const notes = all<HTMLElement>('.pk-field__note').map((el) => el.textContent ?? '')
    expect(notes.some((text) => text.includes(runtimeTargetHome("script")))).toBe(true)
    // In the Chapters field, next to the pace sentence — not somewhere else on the page.
    const chapters = q('[aria-labelledby="pk-chapters-label"]')
    expect(chapters.textContent).toContain(runtimeTargetHome("script"))
    // The pace and the target are two different numbers with two different homes, and
    // the pointer does not pretend to be a second copy of the field.
    expect(all('#pk-chapters-label ~ input')).toHaveLength(0)
  })

  it('TAKES the writer to the row — it opens the dock and puts the keyboard in the field', async () => {
    await openPackaging()
    // The defect's own state: the fact's home not on screen at all. The absence is the
    // positive control — jsdom focuses happily inside a hidden container, so asserting
    // "focus landed" on its own would prove nothing (HANDOFF constraint 7).
    act(() => q<HTMLButtonElement>('[aria-label="Hide properties"]').click())
    expect(all('#ed-insp-target-minutes')).toHaveLength(0)

    act(() => button(RUNTIME_TARGET_SHOW).click())

    const field = q<HTMLInputElement>('#ed-insp-target-minutes')
    expect(window.document.activeElement).toBe(field)
    // The PROPERTIES tablist specifically — the preview has a tab strip of its own.
    expect(
      q('[role="tablist"][aria-label="Properties"] [role="tab"][aria-selected="true"]').textContent,
    ).toBe('Inspector')
    // Packaging is still what the writer is looking at: a pointer reveals, it does not
    // navigate away.
    expect(all('.pk-view')).toHaveLength(1)
  })

  it('a chapter label is an override — blanking it goes back to the section title', async () => {
    await openPackaging([
      { title: 'Hook', body: words(120) },
      { title: 'Context', body: words(300) },
      { title: 'Payoff beat', body: words(200) },
      { title: 'CTA', body: words(60) },
    ])
    const label = all<HTMLInputElement>('.pk-chapter__label')[0]!
    setValue(label, 'Why I quit')
    expect(packagingOf(studio().activeDocument!).chapterLabels).toEqual({
      [studio().activeDocument!.sections[0]!.id]: 'Why I quit',
    })
    setValue(all<HTMLInputElement>('.pk-chapter__label')[0]!, '')
    expect(packagingOf(studio().activeDocument!).chapterLabels).toBeUndefined()
    expect(all<HTMLInputElement>('.pk-chapter__label')[0]!.value).toBe('Hook')
  })

  it('drops the derived chapters into the description, once', async () => {
    await openPackaging([
      { title: 'Hook', body: words(120) },
      { title: 'Context', body: words(300) },
      { title: 'Payoff beat', body: words(200) },
      { title: 'CTA', body: words(60) },
    ])
    act(() => button('Add the chapters').click())
    const description = packagingOf(studio().activeDocument!).description
    expect(description.split('\n')[0]).toBe('00:00 Hook')
    expect(description).toContain('CTA')

    act(() => button('Add the chapters').click())
    expect(packagingOf(studio().activeDocument!).description).toBe(description)
  })

  it('drops the script’s existing sources into the description as plain text', async () => {
    await openPackaging()
    act(() => void studio().addMaterial())
    const material = studio().activeDocument!.materials![0]!
    act(() => studio().editMaterial(material.id, { title: 'The report' }))
    act(() => studio().addMaterialSource(material.id))
    const sourceId = studio().activeDocument!.materials![0]!.sources[0]!.id
    act(() =>
      studio().editMaterialSource(material.id, sourceId, 'https://example.org/report'),
    )
    act(() => button('Add the sources').click())
    const description = packagingOf(studio().activeDocument!).description
    expect(description).toContain('Sources')
    expect(description).toContain('The report — https://example.org/report')
    // Plain text, not Markdown a description would publish literally.
    expect(description).not.toContain('**')
  })

  it('offers a sponsorship line to edit, and says the description alone is not enough', async () => {
    await openPackaging()
    act(() => button('Add a sponsorship line').click())
    expect(packagingOf(studio().activeDocument!).description).toContain('sponsored')
    expect(host?.textContent).toContain('FTC')
    expect(host?.textContent).toMatch(/in the video itself/i)
  })

  // P5 (ADR 0080): "who funded/supplied" and "what they restricted" compose into the
  // button's line once either is filled, in place of the one fixed fallback sentence.
  it('composes who funded this and what they restricted into the sponsorship line', async () => {
    await openPackaging()
    const funder = q<HTMLInputElement>('#pk-sponsor-funder')
    const restriction = q<HTMLInputElement>('#pk-sponsor-restriction')
    setValue(funder, 'Acme Co.')
    setValue(restriction, 'They had no editorial control over the script.')
    act(() => button('Add a sponsorship line').click())
    const description = packagingOf(studio().activeDocument!).description
    expect(description).toContain('This video is sponsored by Acme Co.')
    expect(description).toContain('They had no editorial control over the script.')
    // The fixed fallback line is the FALLBACK, not appended alongside the composed one.
    expect(description).not.toContain('Thank you to [sponsor]')
  })

  it('falls back to the fixed disclosure line when neither sponsor field is filled', async () => {
    await openPackaging()
    act(() => button('Add a sponsorship line').click())
    expect(packagingOf(studio().activeDocument!).description).toContain(
      'This video is sponsored. Thank you to [sponsor] for supporting the channel.',
    )
  })

  it('marks where “Show more” falls, and says it is an estimate', async () => {
    await openPackaging()
    const description = q<HTMLTextAreaElement>('.pk-textarea--tall')
    setValue(description, 'x'.repeat(300))
    expect(q('.pk-fold__marker').textContent).toContain('Show more')
    // Pinned quote updated 2026-08-31 (de-slop sweep): the label says "an estimate"
    // once, without the "not a limit" negation.
    expect(q('.pk-fold__label').textContent).toMatch(/an estimate/i)
  })

  it('counts tags against YouTube’s 500', async () => {
    await openPackaging()
    const tags = all<HTMLTextAreaElement>('.pk-textarea').at(-2)!
    setValue(tags, 'a'.repeat(501))
    expect(q('.pk-field .pk-count.is-over')).not.toBeNull()
    // YouTube's own words about how little tags matter moved to the Help page in N6 —
    // it is explanation, not a label a value needs. `helpContent.test.ts` guards that
    // it is still said somewhere, so the rule did not leave with the paragraph.
    expect(host?.textContent).not.toContain('minimal role')
  })

  it('takes a pinned comment, and invents no limit for it', async () => {
    await openPackaging()
    const pinned = all<HTMLTextAreaElement>('.pk-textarea').at(-1)!
    setValue(pinned, 'Timestamps are in the description. What should I cover next?')
    expect(packagingOf(studio().activeDocument!).pinnedComment).toContain('Timestamps')
    // No counter under it: YouTube publishes no comment limit to count against.
    const pinnedField = pinned.closest('.pk-field')
    expect(pinnedField?.querySelector('.pk-count')).toBeNull()
  })
})

describe('the preview', () => {
  it('draws one frame per surface, and switches between them', async () => {
    await openPackaging()
    const tabs = all<HTMLButtonElement>('.pk-preview .ed-tab').map((el) => el.textContent)
    // Home feed joined the four in N5 — ADR 0024's deferral of it, revisited.
    expect(tabs).toEqual(['Search', 'Suggested', 'Mobile', 'Thumbnail only', 'Home feed'])
    expect(q('.pk-frame').className).toContain('pk-frame--search')

    act(() => all<HTMLButtonElement>('.pk-preview .ed-tab')[3]!.click())
    expect(q('.pk-frame').className).toContain('pk-frame--thumbnail')

    act(() => all<HTMLButtonElement>('.pk-preview .ed-tab')[4]!.click())
    expect(q('.pk-frame').className).toContain('pk-frame--home')
  })

  /**
   * Accessibility audit finding — the surface picker hand-rolled `role="tab"` buttons
   * with no `role="tabpanel"` anywhere in the file and no arrow-key navigation. Fixed
   * by reusing the shared `TabStrip`/`TabPanel` every other tabbed container already
   * uses (Properties, Shelf, the Navigator).
   */
  it('wires the surface picker as a real tablist over a real tabpanel', async () => {
    await openPackaging()
    const strip = q('.pk-preview [role="tablist"]')
    expect(strip.getAttribute('aria-label')).toBe('Preview surface')
    const tabs = all<HTMLButtonElement>('.pk-preview [role="tab"]')
    expect(tabs).toHaveLength(5)
    expect(tabs[0]!.getAttribute('aria-selected')).toBe('true')
    expect(tabs[0]!.tabIndex).toBe(0)
    expect(tabs[1]!.tabIndex).toBe(-1)

    const panel = q('.pk-preview [role="tabpanel"]')
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[0]!.id)
    expect(panel.getAttribute('id')).toBe(tabs[0]!.getAttribute('aria-controls'))
  })

  /**
   * The whole reason ADR 0024 deferred this surface: a home feed is mostly OTHER
   * people's videos, and drawing invented ones would be the fabrication ADR 0004
   * forbids. The tiles are shapes with nothing in them, and this is the guard.
   */
  it('draws neighbours as empty tiles — no invented title, channel or count', async () => {
    await openPackaging()
    act(() => all<HTMLButtonElement>('.pk-preview .ed-tab')[4]!.click())

    const neighbours = all('.pk-neighbour')
    expect(neighbours).toHaveLength(2)
    for (const tile of neighbours) {
      // A plate and two grey bars, and not one character of text.
      expect(tile.textContent).toBe('')
      expect(tile.querySelector('.pk-neighbour__plate')).not.toBeNull()
      expect(tile.getAttribute('aria-hidden')).toBe('true')
    }
    // The writer's own tile still carries their own words, between the two.
    expect(q('.pk-home__mine')).not.toBeNull()
  })

  it('shows the writer’s own words in the frame', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'The Tuesday I quit')
    expect(q('.pk-frame__title').textContent).toBe('The Tuesday I quit')
  })

  it('invents no channel name and no view count — only obvious placeholders', async () => {
    await openPackaging()
    expect(all('.pk-chrome__bar').length).toBeGreaterThan(0)
    // Asserted STRUCTURALLY rather than by its old caption, which moved to Help in N6:
    // what enforces the rule is that the placeholders are empty bars, not that a
    // sentence beside them says so.
    expect(all('.pk-chrome__bar').every((bar) => bar.textContent?.trim() === '')).toBe(true)
    // The image slot says there is no image rather than drawing a fake one.
    expect(q('.pk-thumb__empty').textContent).toMatch(/no thumbnail text/i)
  })

  it('flips a candidate in the frame WITHOUT changing which one is chosen', async () => {
    await openPackaging()
    const inputs = all<HTMLInputElement>('.pk-option__field .pk-input')
    setValue(inputs[0]!, 'First idea')
    setValue(inputs[1]!, 'Second idea')

    const chips = all<HTMLButtonElement>('.pk-flipper .pk-chip')
    act(() => chips[1]!.click())

    expect(q('.pk-frame__title').textContent).toBe('Second idea')
    expect(q('.pk-flipper__note').textContent).toMatch(/chosen one is unchanged/i)
    // The record still says the first one is chosen.
    expect(primaryOptionText(packagingOf(studio().activeDocument!), 'title')).toBe('First idea')
  })

  it('produces no file: exports read sections, and packaging is not one', async () => {
    await openPackaging([{ title: 'Hook', body: 'The opening line.' }])
    const before = exportDocument(studio().activeDocument!, 'export.plaintext').content
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'A title nobody exports')
    setValue(q<HTMLTextAreaElement>('.pk-textarea--tall'), 'A description nobody exports')

    const after = exportDocument(studio().activeDocument!, 'export.plaintext').content
    expect(after).toBe(before)
    expect(after).not.toContain('nobody exports')
    // Nor does the script-plus-sources export, which is the one that goes furthest.
    expect(exportDocument(studio().activeDocument!, 'export.script-sources').content).not.toContain(
      'nobody exports',
    )
  })
})

describe('the pinned promise strip', () => {
  it('pins the chosen title and the script’s own opening line', async () => {
    await openPackaging([{ title: 'Hook', body: 'I quit my job on a Tuesday.' }])
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'The Tuesday I quit')

    expect(q('.promise-strip__title').textContent).toBe('The Tuesday I quit')
    expect(q('.promise-strip__hook').textContent).toBe('I quit my job on a Tuesday.')
    expect(host?.querySelector('.promise-strip__placeholder')).toBeNull()
  })

  it('follows the chosen option rather than the first one written', async () => {
    await openPackaging()
    const inputs = all<HTMLInputElement>('.pk-option__field .pk-input')
    setValue(inputs[0]!, 'First idea')
    setValue(inputs[2]!, 'Third idea')
    act(() => all<HTMLInputElement>('input[name="pk-primary-title"]')[2]!.click())
    expect(q('.promise-strip__title').textContent).toBe('Third idea')
  })
})

describe('packaging is document-owned writing (ADR 0024)', () => {
  it('a packaging edit is undoable on the studio’s one undo route', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'A title')
    expect(studio().canUndo).toBe(true)

    act(() => studio().undo())
    expect(primaryOptionText(packagingOf(studio().activeDocument!), 'title')).toBe('')

    act(() => studio().redo())
    expect(primaryOptionText(packagingOf(studio().activeDocument!), 'title')).toBe('A title')
  })

  it('marks the manuscript unsaved, and survives an explicit save', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'A saved title')
    expect(studio().dirty).toBe(true)

    await act(async () => { await studio().save() })
    const stored = documents.docs.get(studio().activeDocument!.id)
    expect(primaryOptionText(packagingOf(stored!), 'title')).toBe('A saved title')
  })

  it('writes no packaging field at all onto a document nobody has packaged', async () => {
    await openPackaging()
    await act(async () => { await studio().save() })
    expect(documents.docs.get(studio().activeDocument!.id)?.packaging).toBeUndefined()
  })
})

describe('the Arabic rendering check (ROOM-007, P6, ADR 0082)', () => {
  it('reports "None found" for a fresh, all-English project', async () => {
    await openPackaging()
    const marks = all('[aria-labelledby="pk-bidi-label"] .pk-finding__mark').map((el) => el.textContent)
    expect(marks).toEqual(['None found'])
  })

  it('names WHICH field an un-isolated Latin run was found in, over an Arabic-dominant description', async () => {
    await openPackaging()
    setValue(
      q<HTMLTextAreaElement>('.pk-textarea--tall'),
      'هذا النص يحتوي على كلمتين English و Second بداخل فقرة عربية طويلة بما يكفي.',
    )
    const finding = q('[aria-labelledby="pk-bidi-label"] .pk-finding')
    expect(finding.className).not.toContain('is-met')
    expect(q('[aria-labelledby="pk-bidi-label"] .pk-finding__mark').textContent).toBe('Found')
    expect(finding.textContent).toContain('un-isolated')
  })

  it('says nothing about whether the PROJECT is Arabic — clean English text stays clean', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'A perfectly ordinary English title')
    const marks = all('[aria-labelledby="pk-bidi-label"] .pk-finding__mark').map((el) => el.textContent)
    expect(marks).toEqual(['None found'])
  })
})

describe('a counted slot and its published cap (ADR 0208)', () => {
  it('prints whose limit it is under the field, not only on the Help page', async () => {
    await openPackaging()
    // The description states its 5,000 twice — YouTube's Help page in characters, its
    // Data API in bytes — so both sentences stand under the field they cap.
    const note = all('.pk-field__note').map((el) => el.textContent ?? '')
    expect(note.some((text) => text.includes('5,000 characters'))).toBe(true)
    expect(note.some((text) => text.includes('stated in bytes rather than characters'))).toBe(true)
    // …and how it counted, because a measure carries its label (ADR 0004).
    expect(note.some((text) => text.includes('a letter carrying a diacritic is one character'))).toBe(true)
  })

  it('stays quiet while there is room, the way GOV.UK’s counter does', async () => {
    await openPackaging()
    setValue(q<HTMLTextAreaElement>('.pk-textarea--tall'), 'A short description.')
    expect(q('#pk-description-count + .pk-count').className).toContain('is-quiet')
  })

  it('counts an Arabic description against the BYTE limit, which it reaches first', async () => {
    await openPackaging()
    // 2,600 Arabic letters: inside YouTube's 5,000-CHARACTER limit and already past its
    // 5,000-BYTE one. Before ADR 0208 this field said "2,400 characters remaining".
    setValue(q<HTMLTextAreaElement>('.pk-textarea--tall'), 'م'.repeat(2600))
    const shown = all('.pk-count')
      .map((el) => el.textContent ?? '')
      .join(' | ')
    expect(shown).toContain('200 UTF-8 bytes too many')
    // Both running numbers stay on screen, because the writer cannot see bytes.
    expect(shown).toContain('2,600 characters · 5,200 UTF-8 bytes')
  })

  it('counts an English description against the character limit, where the two agree', async () => {
    await openPackaging()
    setValue(q<HTMLTextAreaElement>('.pk-textarea--tall'), 'a'.repeat(4990))
    const shown = all('.pk-count')
      .map((el) => el.textContent ?? '')
      .join(' | ')
    expect(shown).toContain('10 characters left of 5,000')
  })

  it('changes the WORDS over the limit, never only a colour (WCAG 1.4.1)', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'T'.repeat(106))
    const shown = all('.pk-count')
      .map((el) => el.textContent ?? '')
      .join(' | ')
    expect(shown).toContain('6 characters too many — YouTube’s limit is 100')
  })
})

describe('the story spine (PUB-017, P6, ADR 0082)', () => {
  it('always shows the angle, title and description rows, empty state included — never a gate', async () => {
    await openPackaging()
    const labels = all('[aria-labelledby="pk-spine-label"] .pk-spine__label').map((el) => el.textContent)
    expect(labels).toEqual(['The angle (Brief)', 'Packaging title', 'Description opens with'])
    const texts = all('[aria-labelledby="pk-spine-label"] .pk-spine__text')
    expect(texts.every((el) => el.textContent === 'Nothing written yet.')).toBe(true)
  })

  it('reads the chosen title and the description’s own first line, live', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'The Tuesday I quit')
    setValue(q<HTMLTextAreaElement>('.pk-textarea--tall'), 'Opening line.\n\nMore below.')
    const texts = all('[aria-labelledby="pk-spine-label"] .pk-spine__text').map((el) => el.textContent)
    expect(texts).toEqual(['Nothing written yet.', 'The Tuesday I quit', 'Opening line.'])
  })

  it('has no comparison logic — every row reads the same, never coloured or marked as a verdict', async () => {
    await openPackaging()
    setValue(all<HTMLInputElement>('.pk-option__field .pk-input')[0]!, 'A title')
    const rows = all('[aria-labelledby="pk-spine-label"] .pk-spine__row')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((row) => !row.className.includes('is-met') && !row.className.includes('is-warn'))).toBe(
      true,
    )
  })
})

describe('the premiere moment (ADR 0144)', () => {
  it('offers the destination’s own scheduled-start field, as a real date-time control', async () => {
    await openPackaging()
    const field = q<HTMLInputElement>('.pk-premiere')
    expect(field.type).toBe('datetime-local')
    // The field's NAME comes from the destination profile, never from the view.
    expect(q('#pk-premiere-label').textContent).toBe('Premiere time')
    // And it says where the mechanism is published, the way every limit here does.
    expect(q('#pk-premiere-source').textContent).toContain('YouTube Help')
    expect(field.getAttribute('aria-describedby')).toBe('pk-premiere-source')
  })

  it('stores exactly what was typed, and clearing it leaves nothing behind', async () => {
    await openPackaging()
    setValue(q<HTMLInputElement>('.pk-premiere'), '2026-09-04T19:00')
    expect(packagingOf(studio().activeDocument!).premiereAt).toBe('2026-09-04T19:00')
    setValue(q<HTMLInputElement>('.pk-premiere'), '')
    expect(packagingOf(studio().activeDocument!).premiereAt).toBeUndefined()
  })

  it('offers no countdown length — that is a platform setting, not written material', async () => {
    await openPackaging()
    expect(all('input, select, textarea').some((el) =>
      (el.getAttribute('aria-labelledby') ?? '').includes('countdown'),
    )).toBe(false)
  })
})
