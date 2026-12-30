import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tooltipTextOf } from '@/testTooltip'
import { briefOf, markSourceNeed, type DocumentVersion, type Project, type StudioDocument } from '@katib/core'
import {
  LONG_VIDEO_BRIEF_PROFILE,
  LONG_VIDEO_FORMAT,
  SHORT_VIDEO_FORMAT,
  LONG_VIDEO_PUBLISH_RECIPE,
  deliverablesProfileFor,
  publishRecipeFor,
  publishRecipeVocabFor,
} from '@katib/packs'
import type * as DownloadModuleNamespace from '@/shared/download'
import { HelpLinkProvider } from '@/shared/helpLink'
import { expectAxeClean } from '@/testA11y'
import { createBrowserStorage, StudioStorageContext } from '@/shared/persistence/studioStorage'
import { forgetKeptChoices } from './keptChoices'
import { PublishView } from './PublishView'

/** The one storage door (T1-8) — `PublishView` reads a job-mate's takes through it. */
const testStorage = createBrowserStorage()

/**
 * File ▸ Hand off (ADR 0027), driven through the DOM.
 *
 * The one thing every test here is really about: the writer's own material does not
 * leave the studio unless the writer says so. That is checked at the checkbox (what is
 * ticked when the view opens) and at the bytes (what is actually in the archive), so a
 * regression in either place is caught.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

type DownloadModule = typeof DownloadModuleNamespace

const NOW = '2026-08-16T09:30:00.000Z'

function makeDocument(): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: LONG_VIDEO_FORMAT.id,
    status: 'draft',
    sections: [
      {
        id: 's1',
        role: 'hook',
        title: 'Hook',
        body: 'It was not the reactor that failed first.',
      },
      {
        id: 's2',
        role: 'context',
        title: 'Context',
        body: 'The test began at midnight.',
      },
    ],
    materials: [
      {
        id: 'm1',
        title: 'INSAG-7',
        sources: [{ id: 's1', text: 'IAEA' }],
        body: 'MY PRIVATE RESEARCH NOTE',
      },
    ],
    brief: { fields: { 'key-message': 'MY PRIVATE ONE IDEA' } },
    packaging: {
      titles: [{ id: 'title-1', text: 'Why Chernobyl Exploded' }],
      primaryTitleId: 'title-1',
      thumbnailTexts: [{ id: 'thumb-1', text: 'THE TEST' }],
      description: 'What actually happened.',
      tags: 'chernobyl',
      pinnedComment: '',
    },
    createdAt: NOW,
    updatedAt: NOW,
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
/** Every file the view actually handed to the browser, so the bytes can be read back. */
let saved: { filename: string; bytes: Uint8Array }[] = []

// Only `save()` is stubbed out — the honest-message and byte-formatting helpers are
// the REAL ones, so a change to what a download claims is caught here rather than
// asserted against a fake (F4, C-039/C-040).
vi.mock('@/shared/download', async (importOriginal) => {
  const real = await importOriginal<DownloadModule>()
  return {
    ...real,
    downloadFile: () => ({ filename: '', bytes: 0 }),
    downloadBytes: (file: { filename: string; mime: string; bytes: Uint8Array }) => {
      saved.push({ filename: file.filename, bytes: file.bytes })
      return { filename: file.filename, bytes: file.bytes.length }
    },
  }
})

/**
 * The chosen scope (ADR 0037 §3). `render` hands the view a job of ONE document, which
 * is the whole of ADR 0027's behaviour; this renders a job of two so the choice exists.
 */
function renderJob(
  options: { shortEditsNotSaved?: boolean; dirty?: boolean; unsaved?: ReadonlySet<string>; named?: { project: string; script: string; short: string; body?: string } } = {},
): { script: StudioDocument; short: StudioDocument } {
  const { named } = options
  const made = makeDocument()
  const written = named?.body ? { ...made, sections: made.sections.map((section) => ({ ...section, body: named.body! })) } : made
  const script = named ? { ...written, title: named.script } : written
  const short: StudioDocument = {
    ...written,
    id: 'd2',
    title: named?.short ?? 'The test that failed',
    formatId: 'format.short-video',
  }
  const profile = deliverablesProfileFor('deliverables.long-video')
  if (!profile) throw new Error('the long-video deliverables profile is missing')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioStorageContext.Provider value={testStorage}>
        <HelpLinkProvider openHelp={() => {}}>
          <PublishView
            document={script}
            format={LONG_VIDEO_FORMAT}
            project={{ id: 'p1', title: named?.project ?? 'Why Chernobyl Exploded' }}
            takes={{ anchors: [], takes: [] }}
            brief={briefOf(script)}
            ownWords={[]}
            projectDocuments={[
              { id: script.id, title: script.title, formatId: script.formatId, editsNotSaved: false },
              {
                id: short.id,
                title: short.title,
                formatId: short.formatId,
                editsNotSaved: options.shortEditsNotSaved === true,
              },
            ]}
            loadDocument={(id) => Promise.resolve(id === short.id ? short : undefined)}
            formatOf={(id) => (id === short.formatId ? SHORT_VIDEO_FORMAT : LONG_VIDEO_FORMAT)}
            recipe={LONG_VIDEO_PUBLISH_RECIPE}
            deliverablesProfile={profile}
            briefProfile={LONG_VIDEO_BRIEF_PROFILE}
            chapterClock={{ speakingWpm: 150 }}
            packagingProfile={null}
            dirty={options.dirty === true}
            unsaved={options.unsaved}
            versions={[]}
            now={() => NOW}
          />
        </HelpLinkProvider>
      </StudioStorageContext.Provider>,
    )
  })
  return { script, short }
}

/** Let the scope's one document load settle. */
async function settle(): Promise<void> {
  for (let i = 0; i < 5; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}

function render(
  pace?: { speakingWpm?: number; readingWpm?: number },
  options: { dirty?: boolean } = {},
): void {
  renderDocument(makeDocument(), pace, options)
}

/**
 * The same render, over a document the test names — so a second call can hand the SAME
 * mounted view a document that has gained something, which is how ADR 0218's "an item
 * ticks itself the moment it is filled" is checked without unmounting.
 */
function renderDocument(
  doc: StudioDocument,
  pace?: { speakingWpm?: number; readingWpm?: number },
  options: { dirty?: boolean } = {},
): void {
  const profile = deliverablesProfileFor('deliverables.long-video')
  if (!profile) throw new Error('the long-video deliverables profile is missing')
  if (!host) {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  }
  act(() => {
    root?.render(
      // Wrapped, because "How this works" is only offered where the shell provides it —
      // and this test's job is to prove the view offers the way back to the prose that
      // moved into Help in N6.
      <StudioStorageContext.Provider value={testStorage}>
        <HelpLinkProvider openHelp={() => {}}>
          <PublishView
            document={doc}
            format={LONG_VIDEO_FORMAT}
            project={{ id: 'p1', title: 'Why Chernobyl Exploded' }}
            takes={{ anchors: [], takes: [] }}
            brief={briefOf(doc)}
            ownWords={[]}
            projectDocuments={[
              { id: doc.id, title: doc.title, formatId: doc.formatId, editsNotSaved: false },
            ]}
            loadDocument={() => Promise.resolve(undefined)}
            formatOf={() => LONG_VIDEO_FORMAT}
            recipe={LONG_VIDEO_PUBLISH_RECIPE}
            deliverablesProfile={profile}
            briefProfile={LONG_VIDEO_BRIEF_PROFILE}
            chapterClock={{ speakingWpm: 150 }}
            pace={pace}
            packagingProfile={null}
            dirty={options.dirty === true}
            versions={[]}
            now={() => NOW}
          />
        </HelpLinkProvider>
      </StudioStorageContext.Provider>,
    )
  })
}

function checkbox(itemId: string): HTMLInputElement {
  const element = host?.querySelector<HTMLInputElement>(`#pb-item-${itemId}`)
  if (!element) throw new Error(`no checkbox for “${itemId}”`)
  return element
}

/** Click the button and let the async assembly settle. */
async function makeTheFolder(): Promise<void> {
  const button = host?.querySelector<HTMLButtonElement>('.pb-run__go')
  if (!button) throw new Error('no publish button')
  act(() => {
    button.click()
  })
  // The packet engine awaits a real SHA-256 per artifact, which resolves on the task
  // queue rather than the microtask queue — so this waits on timers, not on `then`.
  //
  // It waits for the OUTCOME rather than for a fixed number of ticks. A fixed 20 ticks
  // was enough on an idle machine and not always enough with the rest of the suite
  // running beside it, which made these three tests fail perhaps one run in four
  // (found 2026-08-17). The cap is a backstop so a genuine hang still fails the test
  // rather than hanging the suite.
  const before = saved.length
  for (let i = 0; i < 200 && saved.length === before; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
  // Two more once the bytes are out, so the outcome the view then renders has settled.
  for (let i = 0; i < 2; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}

function archiveText(): string {
  const last = saved.at(-1)
  if (!last) throw new Error('nothing was saved')
  return new TextDecoder().decode(last.bytes)
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  saved = []
})

afterEach(() => {
  forgetKeptChoices()
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
})

describe('the Hand off view', () => {
  it('ticks the out items and leaves the writer’s own material unticked', () => {
    render()
    expect(checkbox('script').checked).toBe(true)
    expect(checkbox('packaging').checked).toBe(true)
    expect(checkbox('brief').checked).toBe(false)
    expect(checkbox('research').checked).toBe(false)
    expect(checkbox('comments').checked).toBe(false)
  })

  it('is axe-clean (ADR 0123)', async () => {
    render()
    await expectAxeClean(host!)
  })

  it('shows the internal items rather than hiding them, and says they are yours', () => {
    render()
    const brief = host?.querySelector('#pb-item-brief')?.closest('.pb-item')
    expect(brief?.textContent).toContain('Brief')
    expect(brief?.textContent).toContain('off unless you say so')
  })

  it('names what can never be in the folder at all', () => {
    render()
    const never = host?.querySelector('.pb-folder--never')?.textContent ?? ''
    expect(never).toContain('Cuts')
    expect(never).toContain('Versions')
  })

  it('greys an item with nothing in it and will not let it be ticked', () => {
    render()
    // Nobody has written a quote card or marked a short in this document.
    expect(checkbox('quote-cards').disabled).toBe(true)
    expect(checkbox('shorts').disabled).toBe(true)
    expect(checkbox('script').disabled).toBe(false)
  })

  it('is called Hand off, not Publish or Package — the name alone tells it apart', () => {
    render()
    // Not "Publish" (means the web everywhere else) and not "Package" (would collide
    // with this studio's own Packaging node). The heading carries it.
    expect(host?.querySelector('.pb-head__title')?.textContent).toBe('Hand off')
    // The "makes a folder, nothing is uploaded" sentence moved fully into the Help
    // page (direction 16, register row 45) — only the quiet link stays on the page
    // itself. `helpContent.test.ts` guards the four export promises are still told
    // apart somewhere.
    expect(host?.querySelector('.pb-head__blurb')).toBeNull()
    expect(host?.textContent).not.toContain('Nothing is uploaded anywhere')
    expect(host?.querySelector('.ed-help-link')).not.toBeNull()
  })

  it('writes an archive whose bytes hold no brief, research or comment', async () => {
    render()
    await makeTheFolder()
    expect(saved).toHaveLength(1)
    const text = archiveText()
    expect(text).toContain('It was not the reactor that failed first.')
    expect(text).not.toContain('MY PRIVATE ONE IDEA')
    expect(text).not.toContain('MY PRIVATE RESEARCH NOTE')
    // The hand-off date is on the ZIP's own name too (ADR 0086), so two hand-offs of
    // the same project are distinguishable by name alone.
    expect(saved[0]?.filename).toBe('Why Chernobyl Exploded — 2026-08-16.zip')
  })

  it('carries the brief into the archive once the writer ticks it', async () => {
    render()
    act(() => {
      checkbox('brief').click()
    })
    await makeTheFolder()
    expect(archiveText()).toContain('MY PRIVATE ONE IDEA')
  })

  /* ---- the honest clock reaches the folder (ADR 0042 §3) --------------------- */

  it('the chapters file states the pace it was counted at, in the ladder’s own words', async () => {
    render()
    await makeTheFolder()
    // Not the file's own sentence about the number — the one every screen states.
    expect(archiveText()).toContain("at 150 words a minute — the Format's clock.")
  })

  it('the writer’s own pace reaches the handed-off file, so it cannot disagree with the screen', async () => {
    render({ speakingWpm: 120 })
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('at 120 words a minute — your pace.')
    expect(text).not.toContain("the Format's clock")
  })

  it('reports the paths it wrote, so nothing about the folder is a surprise', async () => {
    render()
    await makeTheFolder()
    const outcome = host?.querySelector('.pb-outcome')?.textContent ?? ''
    expect(outcome).toContain('start.html')
    expect(outcome).toContain('pages.html')
    // Every inner name carries the project's slug (ADR 0030 / R8).
    expect(outcome).toContain('01-script/why-chernobyl-exploded-teleprompter.txt')
    expect(outcome).not.toContain('04-working-notes')
  })

  /** The list and the folder ask one function (`placesOf`), so what is promised is what is made (ADR 0243 §5). */
  it.each([
    ['short names', { project: 'The Nile', script: 'Script', short: 'Short' }],
    ['long names', { project: 'The whole story of the flood that took one town in one night', script: 'The full script of the first episode of the flood and after', short: 'A short about the door that nobody in the town would open' }],
    ['long Arabic names', { project: 'مقياس النهر: كيف أغرق الفيضان مدينةً كاملةً في ليلة واحدة من صيف 1946', script: 'النص الكامل للحلقة الأولى عن فيضان النيل وما تركه وراءه في المدينة', short: 'مقطع قصير عن الباب الأزرق الذي لم يفتحه أحد', body: 'لم يخبر أحد أهل البلدة، ولم يسألهم أحد عن السبب.' }],
  ])('names each file in its list as the folder does: %s', async (_name, named) => {
    renderJob({ named })
    await settle()
    act(() => checkbox('brief').click())
    const listed = [...host!.querySelectorAll('.pb-item')].filter((row) => row.querySelector<HTMLInputElement>('input')!.checked && !row.textContent.includes('Nothing in this yet')).flatMap((row) => [...row.querySelectorAll('.pb-item__files bdi')].map((name) => name.textContent))
    expect(listed.length).toBeGreaterThan(6)
    expect(listed.some((name) => name.endsWith('brief.txt'))).toBe(true)
    await makeTheFolder()
    const made = new Set([...host!.querySelectorAll('.pb-outcome__paths li')].map((path) => path.textContent.split('/').at(-1)!))
    // The pinned comment is empty here, so it is no file.
    expect(listed.filter((name) => !made.has(name) && !name.endsWith('pinned-comment.txt'))).toEqual([])
  })

  /**
   * TWO MEASUREMENTS, ONE QUESTION (F4, C-040).
   *
   * The production run read "4 documents · 25 items · about 270 KB" before the run and
   * "43 files, 298 KB" after it, and reported the second number as wrong. Neither was:
   * the first line counted logical ITEMS and estimated CONTENT bytes, the second counted
   * physical FILES and real archive bytes. Two different questions, shown as if they
   * were the same one. Both lines now count files.
   */
  it('counts FILES before the run, so the two lines answer the same question', async () => {
    render()
    // The pages to read are made by what is fetched with Hand off.
    await vi.waitFor(() => expect(host?.textContent).toContain('pages.html'))
    const before = host?.querySelector('.pb-run__facts')?.textContent ?? ''
    const promised = Number(/·\s*(\d+)\s*files?\s*·/.exec(before)?.[1] ?? '-1')
    expect(promised, `the pre-flight line should count files: ${before}`).toBeGreaterThan(0)
    await makeTheFolder()
    const paths = host?.querySelectorAll('.pb-outcome__paths li').length ?? 0
    expect(paths).toBe(promised)
  })

  it('never says "Saved" — the browser has the file, a disk may not (F4, C-040)', async () => {
    render()
    await makeTheFolder()
    const outcome = host?.querySelector('.pb-outcome__line')?.textContent ?? ''
    expect(outcome).not.toMatch(/\bSaved\b/i)
    expect(outcome).toContain('Your browser has it')
    // And it still names the file and states a real size, so it is not merely vaguer.
    expect(outcome).toContain('.zip')
    expect(outcome).toMatch(/\d+ (bytes|KB|MB)/)
  })

  it('will not run with everything unticked', () => {
    render()
    for (const id of [
      'script',
      'script-sources',
      'packaging',
      'editor-handoff',
      'shot-list',
      'captions',
      'pronunciation',
    ]) {
      const box = checkbox(id)
      if (box.checked)
        act(() => {
          box.click()
        })
    }
    const button = host?.querySelector<HTMLButtonElement>('.pb-run__go')
    // `aria-disabled`, not the attribute (F6, C-052; ADR 0047 §2). It used to grey
    // natively and say nothing at all, which nobody had to notice while it sat four
    // screens below the fold — and which is on screen the whole time now that the bar is
    // pinned to the foot of the page. A natively disabled button takes no pointer
    // events, so the reason could never have been read off its tooltip.
    expect(button?.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(button)).toBe('Tick at least one thing to put in the folder first.')
    // And it really refuses: greyed by ARIA alone still receives the click.
    act(() => button?.click())
    expect(saved).toHaveLength(0)
  })
})

/* ---- what is ticked is what is there (ADR 0218) ------------------------------ */

describe('what starts ticked', () => {
  /** Every "ticked but has nothing written in it" line the report is showing. */
  function emptyTickedFindings(): string[] {
    return [...(host?.querySelectorAll('.pb-finding[data-kind="empty-selected"]') ?? [])].map(
      (el) => el.textContent ?? '',
    )
  }

  it('complains about no box the writer can see is not ticked', () => {
    render()
    // Before ADR 0218 this fixture — a written script with the deliverables not yet
    // filled — opened Hand off on six of these at once, one per empty item, each naming
    // a box drawn unticked and greyed two screens below it.
    expect(emptyTickedFindings()).toEqual([])
    // What is left is what the report exists to say: the writer's own material is being
    // held back, which is a choice, not a gap.
    const kinds = new Set(
      [...(host?.querySelectorAll('.pb-finding') ?? [])].map((el) => el.getAttribute('data-kind')),
    )
    expect([...kinds]).toEqual(['held-back'])
  })

  it('leaves an item with nothing in it off, and says on the row why', () => {
    render()
    expect(checkbox('pronunciation').checked).toBe(false)
    expect(checkbox('pronunciation').disabled).toBe(true)
    const note = host?.querySelector('#pb-item-pronunciation-note')?.textContent ?? ''
    expect(note).toBe('Nothing in this yet.')
  })

  it('ticks an item the moment the writer fills it, without asking them to find the box', () => {
    render()
    expect(checkbox('pronunciation').checked).toBe(false)
    renderDocument({
      ...makeDocument(),
      deliverables: {
        terms: [{ id: 't1', term: 'Chernobyl', respelling: 'chur-NOH-bil' }],
      },
    })
    // The default is recomputed, not frozen at mount: this is the one thing seeding the
    // set from `availability` once could never do.
    expect(checkbox('pronunciation').checked).toBe(true)
    expect(checkbox('pronunciation').disabled).toBe(false)
  })

  it('keeps the writer’s own answer when the document changes underneath it', () => {
    render()
    act(() => checkbox('script').click())
    expect(checkbox('script').checked).toBe(false)
    renderDocument({
      ...makeDocument(),
      deliverables: {
        terms: [{ id: 't1', term: 'Chernobyl', respelling: 'chur-NOH-bil' }],
      },
    })
    // A hand on a box outranks the default, and goes on outranking it.
    expect(checkbox('script').checked).toBe(false)
    expect(checkbox('pronunciation').checked).toBe(true)
  })
})

/* ---- the pre-hand-off readiness checklist (P8 item 1, ADR 0088) -------------- */

describe('the "What’s ready" checklist', () => {
  it('marks the work that is present as ready, and the rest as not yet — the SAME fact the tick-list already ticks and greys', () => {
    render()
    const rows = [...(host?.querySelectorAll('.pb-checklist__row') ?? [])]
    const byLabel = new Map(
      rows.map((row) => [row.querySelector('.pb-checklist__label')?.textContent ?? '', row]),
    )
    // Present in the document — the tick-list leaves these enabled.
    expect(byLabel.get('Script')?.getAttribute('data-state')).toBe('ready')
    expect(byLabel.get('Script')?.textContent).toContain('Ready')
    expect(byLabel.get('Packaging text')?.getAttribute('data-state')).toBe('ready')
    // Nothing written — the tick-list greys these out (`checkbox(id).disabled`).
    expect(byLabel.get('Quote cards')?.getAttribute('data-state')).toBe('missing')
    expect(byLabel.get('Quote cards')?.textContent).toContain('Nothing written yet')
    expect(byLabel.get('Shorts to cut')?.getAttribute('data-state')).toBe('missing')
    expect(checkbox('quote-cards').disabled).toBe(true)
    expect(checkbox('shorts').disabled).toBe(true)
  })

  it('is about the work, not the writer’s own material — Brief, Research and Comments are held-back choices, not readiness gaps', () => {
    render()
    const labels = [...(host?.querySelectorAll('.pb-checklist__label') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(labels).not.toContain('Brief')
    expect(labels).not.toContain('Research')
    expect(labels).not.toContain('Comments')
  })

  it('never shows a score, a percentage or a colour-only verdict — only the row’s own words', () => {
    render()
    const text = host?.querySelector('.pb-checklist')?.textContent ?? ''
    expect(text).not.toMatch(/%|\/\s*\d+\b/)
  })
})

/* ---- the chosen scope: the whole job, or one document (N8, ADR 0037 §3) ------ */

describe('choosing what to hand off', () => {
  it('asks nothing when the job is one document', () => {
    render()
    expect(host?.querySelector('.pb-scope')).toBeNull()
    // And it still names the document its items come from, as it always did.
    const notes = [...(host?.querySelectorAll('.pb-list .pb-folder__label') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(notes.some((note) => note.includes('Why Chernobyl Exploded'))).toBe(true)
  })

  it('lists every document in the job, ticked, with its size beside it', async () => {
    const { script, short } = renderJob()
    await settle()
    const boxes = [...(host?.querySelectorAll<HTMLInputElement>('.pb-scope .pb-item__check') ?? [])]
    expect(boxes).toHaveLength(2)
    // The default is the WHOLE JOB — Scrivener's compile group, not "whatever is open".
    expect(boxes.every((box) => box.checked)).toBe(true)
    const labels = [...(host?.querySelectorAll('.pb-scope .pb-item__label') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(labels[0]).toContain(script.title)
    expect(labels[0]).toContain('open')
    expect(labels[1]).toContain(short.title)
    // The size, as Premiere's Project Manager shows it beside its own checkboxes.
    const notes = [...(host?.querySelectorAll('.pb-scope .pb-item__note') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(notes[1]).toMatch(/about \d/)
  })

  // A folder missing a document without saying so is worse than no folder (ADR 0037 §3). The other
  // documents are read after the page opens, and a quick press came before them.
  it('pressed before the other document is read, waits for it and makes the whole folder', async () => {
    renderJob()
    act(() => host!.querySelector<HTMLButtonElement>('.pb-run__go')!.click())
    expect(host!.querySelector('.pb-run__go')?.textContent).toBe('Making it…')
    // What makes the prep sheet is fetched as well, which takes longer than a turn of the queue.
    await vi.waitFor(async () => {
      await settle()
      expect(saved).toHaveLength(1)
    }, { timeout: 4000 })
    expect(archiveText()).toContain('the-test-that-failed')
  })

  it('counts the whole job, and drops to one document when the writer unticks one', async () => {
    renderJob()
    await settle()
    const facts = () => host?.querySelector('.pb-run__facts')?.textContent ?? ''
    expect(facts()).toContain('2 documents')
    const boxes = [...(host?.querySelectorAll<HTMLInputElement>('.pb-scope .pb-item__check') ?? [])]
    act(() => boxes[1]?.click())
    expect(facts()).toContain('1 document')
  })

  it('remembers what was unticked when the writer goes back to a page and returns', async () => {
    renderJob()
    await settle()
    const boxes = () => [...(host?.querySelectorAll<HTMLInputElement>('.pb-scope .pb-item__check') ?? [])]
    act(() => boxes()[1]!.click())
    act(() => root!.unmount())
    host!.remove()
    renderJob()
    await settle()
    expect(boxes().map((box) => box.checked)).toEqual([true, false])
  })

  it('will not run with every document unticked', async () => {
    renderJob()
    await settle()
    const boxes = [...(host?.querySelectorAll<HTMLInputElement>('.pb-scope .pb-item__check') ?? [])]
    act(() => {
      boxes[0]?.click()
      boxes[1]?.click()
    })
    const button = host?.querySelector<HTMLButtonElement>('.pb-run__go')
    expect(button?.getAttribute('aria-disabled')).toBe('true')
    // The sentence names the list that is empty. Telling a writer to tick an ITEM when
    // what they unticked is the DOCUMENT would send them to the wrong half of the page.
    expect(tooltipTextOf(button)).toBe('Tick at least one document first.')
  })

  it('says the item choice applies to every document it hands off', async () => {
    renderJob()
    await settle()
    const notes = [...(host?.querySelectorAll('.pb-list .pb-folder__label') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(notes.some((note) => note.includes('every document you hand off'))).toBe(true)
  })

  /**
   * THE PANE AND THE FOLDER AGREE ABOUT UNSAVED WORK (ADR 0217). The header used to
   * promise the whole folder was made from what is on screen; only the open document
   * is. These two say what is actually true, in the two places a writer reads.
   */
  it('names the document the folder will take from its last save, and does not refuse over it', async () => {
    const { script, short } = renderJob({ shortEditsNotSaved: true })
    await settle()
    const findings = [...(host?.querySelectorAll('.pb-finding') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    const said = findings.find((text) => text.includes('you have not saved'))
    expect(said).toBeDefined()
    // It names WHICH document, because a job's report cannot be acted on otherwise, and
    // it names the way out rather than leaving the writer to guess at one.
    expect(said).toContain(short.title)
    expect(said).toContain('Open it, choose Restore, and save.')
    expect(said).not.toContain(script.title)
    // A statement, never a gate: the folder can still be written.
    expect(
      host?.querySelector('.pb-finding[data-kind="unsaved"]')?.getAttribute('data-kind'),
    ).toBe('unsaved')
    expect(host?.querySelector('.pb-preflight__lead')?.textContent).toContain(
      'The folder can be written',
    )
  })

  it('says nothing about a document whose last save is what the writer is looking at', async () => {
    renderJob()
    await settle()
    const findings = [...(host?.querySelectorAll('.pb-finding') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(findings.some((text) => text.includes('you have not saved'))).toBe(false)
  })

  it('says of the open document, and of a page left open, that the folder takes the edits not saved', async () => {
    renderJob({ dirty: true })
    await settle()
    const note = () => host?.querySelector('.pb-head__note')?.textContent ?? ''
    expect(note()).toBe('This document has edits you have not saved. The folder takes it as it is on screen, so those edits are in it.')
    act(() => root?.unmount())
    renderJob({ unsaved: new Set(['d2']) })
    await settle()
    expect(note()).toBe('Some documents have edits you have not saved. The folder takes them as they are on screen, so those edits are in it.')
  })
})

/**
 * PER-RECIPIENT PACKAGES (P8 item 4, FILM-009, ADR 0103) — a preset button PRE-FILLS
 * the same `selection` state a hand-toggled checkbox writes to; it never invents a new
 * item or a new file, only a named subset of `LONG_VIDEO_PUBLISH_RECIPE.items`. These
 * tests read the REAL pack data, the same way the delivery-language block below reads
 * the real Arabic catalog, so a preset naming an item the recipe no longer has is
 * caught here rather than only in production.
 */
function presetButtons(): HTMLButtonElement[] {
  return [...(host?.querySelectorAll<HTMLButtonElement>('.pb-presets__button') ?? [])]
}

function presetButton(label: string): HTMLButtonElement {
  const button = presetButtons().find((candidate) => candidate.textContent === label)
  if (!button) throw new Error(`no preset button labelled “${label}”`)
  return button
}

describe('per-recipient packages (P8 item 4, FILM-009, ADR 0103)', () => {
  it('every preset names only item ids the recipe actually has — no drift', () => {
    const itemIds = new Set(LONG_VIDEO_PUBLISH_RECIPE.items.map((item) => item.id))
    for (const preset of LONG_VIDEO_PUBLISH_RECIPE.turnoverPresets ?? []) {
      for (const id of preset.itemIds) {
        expect(
          itemIds.has(id),
          `preset “${preset.id}” names item “${id}”, which the recipe does not have`,
        ).toBe(true)
      }
    }
  })

  it('offers one plain button per named package, above the tick-list', () => {
    render()
    const labels = presetButtons().map((button) => button.textContent)
    expect(labels).toEqual(['Editor pack', 'Translator pack', 'Captioner pack'])
  })

  it('a press ticks exactly its named subset, and unticks everything else the writer had not hand-toggled', () => {
    render()
    const preset = LONG_VIDEO_PUBLISH_RECIPE.turnoverPresets?.find((candidate) => candidate.id === 'editor')
    if (!preset) throw new Error('no editor preset in the recipe')
    act(() => {
      presetButton(preset.label).click()
    })
    for (const item of LONG_VIDEO_PUBLISH_RECIPE.items) {
      const box = checkbox(item.id)
      const wanted = preset.itemIds.includes(item.id) && !box.disabled
      expect(box.checked, item.id).toBe(wanted)
    }
  })

  it('never ticks an item the preset names but that has nothing written into it yet', () => {
    render()
    // quote-cards is part of the editor preset (an editor needs them if any exist) but
    // this fixture has written none — the same fact the "greys an item" test above
    // already confirms leaves it disabled.
    const preset = LONG_VIDEO_PUBLISH_RECIPE.turnoverPresets?.find((candidate) => candidate.id === 'editor')
    expect(preset?.itemIds).toContain('quote-cards')
    act(() => {
      presetButton(preset?.label ?? '').click()
    })
    expect(checkbox('quote-cards').disabled).toBe(true)
    expect(checkbox('quote-cards').checked).toBe(false)
  })

  it('pre-fills a starting point, never a lock — a ticked box can still be hand-toggled off afterward', () => {
    render()
    const preset = LONG_VIDEO_PUBLISH_RECIPE.turnoverPresets?.find((candidate) => candidate.id === 'translator')
    if (!preset) throw new Error('no translator preset in the recipe')
    act(() => {
      presetButton(preset.label).click()
    })
    expect(checkbox('script').checked).toBe(true)
    act(() => {
      checkbox('script').click()
    })
    expect(checkbox('script').checked).toBe(false)
  })
})

/* ---- the packet's own delivery language (ADR 0101/0102) ---------------------------
 *
 * End to end, through the REAL Arabic catalog (`@katib/packs`'s `publishChromeFor`,
 * `deliverablesVocabOverlayFor`, `publishRecipeFor`) — not a synthetic double.
 * `deliverableExports.test.ts`/`publish.test.ts` already prove the CHROME mechanism
 * works for any RTL language, and `exportLabels.test.ts` already proves the pack
 * VOCABULARY overlay in isolation; what belongs here is the actual WIRING: the default
 * picks Arabic for a predominantly-Arabic script (ADR 0101), the picker ADR 0102 added
 * lets the writer OVERRIDE that default in either direction, and the recipe's own
 * words (folder labels, item notes, the index page's `blurb`) come out translated too.
 */
describe('the packet’s own delivery language, chosen with a real picker (ADR 0101/0102)', () => {
  function makeArabicDocument(): StudioDocument {
    return {
      ...makeDocument(),
      title: 'لماذا انفجر تشيرنوبل',
      sections: [
        {
          id: 's1',
          role: 'hook',
          title: 'الافتتاحية',
          body: 'لم يكن قلب المفاعل هو ما فشل أولاً في تلك الليلة الطويلة عند بريبيات.',
        },
        {
          id: 's2',
          role: 'context',
          title: 'السياق',
          body: 'بدأ الاختبار عند منتصف الليل، وكان فريق المناوبة الليلية غير مدرَّب على هذا الإجراء بالذات.',
        },
      ],
    }
  }

  function renderDocument(doc: StudioDocument, projectLanguage: string | null = null): void {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    const profile = deliverablesProfileFor('deliverables.long-video')
    if (!profile) throw new Error('the long-video deliverables profile is missing')
    act(() => {
      root?.render(
        <StudioStorageContext.Provider value={testStorage}>
          <HelpLinkProvider openHelp={() => {}}>
            <PublishView
              document={doc}
              format={LONG_VIDEO_FORMAT}
              project={{ id: 'p1', title: doc.title }}
              takes={{ anchors: [], takes: [] }}
              brief={briefOf(doc)}
              ownWords={[]}
              projectDocuments={[
                { id: doc.id, title: doc.title, formatId: doc.formatId, editsNotSaved: false },
              ]}
              loadDocument={() => Promise.resolve(undefined)}
              formatOf={() => LONG_VIDEO_FORMAT}
              recipe={LONG_VIDEO_PUBLISH_RECIPE}
              deliverablesProfile={profile}
              briefProfile={LONG_VIDEO_BRIEF_PROFILE}
              chapterClock={{ speakingWpm: 150 }}
              packagingProfile={null}
              dirty={false}
              versions={[]}
              projectLanguage={projectLanguage}
              now={() => NOW}
            />
          </HelpLinkProvider>
        </StudioStorageContext.Provider>,
      )
    })
  }

  function languageSelect(): HTMLSelectElement {
    const element = host?.querySelector<HTMLSelectElement>('#pb-language')
    if (!element) throw new Error('no delivery-language picker')
    return element
  }

  /** The same `value` + `change` event pattern `DeliverablesView.test.tsx` already uses. */
  function chooseLanguage(code: string): void {
    const select = languageSelect()
    act(() => {
      select.value = code
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
  }

  it('an English (or mixed-script) document hands off exactly the packet it always has', async () => {
    renderDocument(makeDocument())
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('<html lang="en">')
    expect(text).not.toContain('dir="rtl"')
    expect(text).toContain('start here')
  })

  it('a predominantly-Arabic script defaults the picker to Arabic, and the packet follows', async () => {
    renderDocument(makeArabicDocument())
    // The picker itself is real now (ADR 0102), and it starts on the same default ADR
    // 0101 shipped with no picker at all.
    expect(languageSelect().value).toBe('ar')
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('dir="rtl"')
    expect(text).toContain('lang="ar"')
    // The index page's own title suffix and folder-order paragraph, in Arabic — real
    // words from `@katib/packs`'s `PUBLISH_CHROME_AR`, not a placeholder. (Both quoted
    // fragments track the `namingRule` strings ADR 0027's round-two pass cut down to
    // the folder order alone.)
    expect(text).toContain('ابدأ من هنا')
    expect(text).toContain('المجلدات المرقّمة')
    // The English chrome equivalents are gone from this packet entirely.
    expect(text).not.toContain('— start here')
    expect(text).not.toContain('The numbered folders')
    // The writer's own Arabic script survives untouched (nothing here retranslates it).
    expect(text).toContain('لم يكن قلب المفاعل هو ما فشل أولاً')
  })

  it('an English document defaults the picker to English, and the writer can OVERRIDE it to Arabic (ADR 0102)', async () => {
    renderDocument(makeDocument())
    expect(languageSelect().value).toBe('en')
    chooseLanguage('ar')
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('dir="rtl"')
    expect(text).toContain('lang="ar"')
    expect(text).toContain('ابدأ من هنا')
    // The RECIPE's own words — never touched by ADR 0101's chrome pass — now come out
    // translated too (ADR 0102): the index page's `blurb` and a folder's own label,
    // read verbatim from `publishRecipeVocab.ts`'s overlay. (The pinned label moved to
    // the 03 folder's when ADR 0027's round-two pass cut the 01 label down to 'النص',
    // too short a fragment to pin on its own.)
    expect(text).toContain('كل ما يلزم لتصوير هذا الفيديو ومونتاجه ونشره')
    expect(text).toContain('ما يحتاجه المونتاج')
    // The caption file's own two sentences (`deliverablesVocab.ts`) — pack vocabulary,
    // not packet chrome, and previously English-only even inside an Arabic packet.
    expect(text).toContain('هذه مسودة بلا توقيت')
    // None of the equivalent English recipe words survive in this packet.
    expect(text).not.toContain('Everything needed to record, edit and publish this video')
  })

  it('starts on the project\'s language when the writer set one, whatever the letters say (ADR 0243 §1)', () => {
    renderDocument(makeDocument(), 'ar')
    expect(languageSelect().value).toBe('ar')
    act(() => root?.unmount())
    host?.remove()
    renderDocument(makeArabicDocument(), 'en')
    expect(languageSelect().value).toBe('en')
  })

  it('reads the writing, as before, when the project is Automatic or in both languages', () => {
    // Both name no one language, so the hand-off gets null, the same as Automatic.
    renderDocument(makeArabicDocument(), null)
    expect(languageSelect().value).toBe('ar')
  })

  it('an Arabic document defaults the picker to Arabic, and the writer can OVERRIDE it back to English', async () => {
    renderDocument(makeArabicDocument())
    expect(languageSelect().value).toBe('ar')
    chooseLanguage('en')
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('<html lang="en">')
    expect(text).not.toContain('<html lang="ar"')
    expect(text).toContain('Everything needed to record, edit and publish this video')
    expect(text).not.toContain('كل ما يلزم لتصوير هذا الفيديو')
  })

  it('offers exactly the languages the catalog actually has a real translation for', () => {
    renderDocument(makeDocument())
    const options = [...languageSelect().querySelectorAll('option')].map((option) => ({
      value: option.value,
      text: option.textContent,
    }))
    expect(options).toEqual(
      expect.arrayContaining([
        { value: 'ar', text: 'Arabic' },
        { value: 'en', text: 'English' },
      ]),
    )
    // Every OTHER subtitle language `LONG_VIDEO_DELIVERABLES_PROFILE.languages` carries
    // (French, Spanish, …) has no real chrome/vocabulary translation yet, so none of
    // them appears here — an uncatalogued option would silently hand back English text
    // while claiming to be something else.
    expect(options).toHaveLength(2)
  })
})

/* ---- the recipe's own words, translated (ADR 0102) --------------------------------
 *
 * Direct, non-DOM tests of `publishRecipeFor`/`publishRecipeVocabFor` — the same
 * function `PublishView` calls to build `deliveryRecipe`. Beyond proving the
 * translation is applied, these are a PARITY guard: `publishRecipeVocab.ts`'s Arabic
 * catalog hand-lists every item id and file `artifactId`, so a future edit to
 * `LONG_VIDEO_PUBLISH_RECIPE` (a new item, a renamed id) that forgets its Arabic entry
 * fails here rather than silently shipping an untranslated row inside an "Arabic"
 * packet.
 */
describe('the recipe’s own words, translated for the chosen language (ADR 0102)', () => {
  it('returns the SAME recipe object when no language, or English, is given', () => {
    expect(publishRecipeFor(LONG_VIDEO_PUBLISH_RECIPE, undefined)).toBe(LONG_VIDEO_PUBLISH_RECIPE)
    expect(publishRecipeFor(LONG_VIDEO_PUBLISH_RECIPE, 'en')).toBe(LONG_VIDEO_PUBLISH_RECIPE)
    expect(publishRecipeFor(LONG_VIDEO_PUBLISH_RECIPE, 'fr')).toBe(LONG_VIDEO_PUBLISH_RECIPE)
  })

  it('the Arabic overlay names every item id and folder name the recipe actually has — no drift', () => {
    const overlay = publishRecipeVocabFor(LONG_VIDEO_PUBLISH_RECIPE.id, 'ar')
    if (!overlay) throw new Error('no Arabic overlay for the long-video recipe')
    for (const item of LONG_VIDEO_PUBLISH_RECIPE.items) {
      expect(overlay.items, `no Arabic entry for item “${item.id}”`).toHaveProperty(item.id)
    }
    for (const folder of LONG_VIDEO_PUBLISH_RECIPE.folders) {
      expect(overlay.folders, `no Arabic label for folder “${folder.name}”`).toHaveProperty(folder.name)
    }
    // And the reverse: every key the overlay names is a real id/folder — a stale entry
    // (an id the recipe no longer has) would otherwise sit unnoticed forever.
    const itemIds = new Set(LONG_VIDEO_PUBLISH_RECIPE.items.map((item) => item.id))
    for (const key of Object.keys(overlay.items)) {
      expect(itemIds.has(key), `overlay names item “${key}”, which the recipe no longer has`).toBe(true)
    }
    const folderNames = new Set(LONG_VIDEO_PUBLISH_RECIPE.folders.map((folder) => folder.name))
    for (const key of Object.keys(overlay.folders)) {
      expect(folderNames.has(key), `overlay names folder “${key}”, which the recipe no longer has`).toBe(true)
    }
  })

  it('translates every item’s label and note, and every folder’s label, leaving every id/structural field untouched', () => {
    const translated = publishRecipeFor(LONG_VIDEO_PUBLISH_RECIPE, 'ar')
    expect(translated).not.toBe(LONG_VIDEO_PUBLISH_RECIPE)
    expect(translated.id).toBe(LONG_VIDEO_PUBLISH_RECIPE.id)
    expect(translated.blurb).not.toBe(LONG_VIDEO_PUBLISH_RECIPE.blurb)
    expect(translated.items).toHaveLength(LONG_VIDEO_PUBLISH_RECIPE.items.length)
    translated.items.forEach((item, index) => {
      const original = LONG_VIDEO_PUBLISH_RECIPE.items[index]
      if (!original) throw new Error('recipe item count mismatch')
      // Identity: never translated, or the archive stops assembling correctly.
      expect(item.id).toBe(original.id)
      expect(item.folder).toBe(original.folder)
      expect(item.nature).toBe(original.nature)
      expect(item.scope).toBe(original.scope)
      expect(item.files).toHaveLength(original.files.length)
      item.files.forEach((file, fileIndex) => {
        const originalFile = original.files[fileIndex]
        expect(file.artifactId).toBe(originalFile?.artifactId)
        expect(file.filename).toBe(originalFile?.filename)
        expect(file.subfolder).toBe(originalFile?.subfolder)
      })
      // Words: translated.
      expect(item.label).not.toBe(original.label)
      expect(item.note).not.toBe(original.note)
    })
    translated.folders.forEach((folder, index) => {
      const original = LONG_VIDEO_PUBLISH_RECIPE.folders[index]
      expect(folder.name).toBe(original?.name)
      expect(folder.label).not.toBe(original?.label)
    })
  })

  it('translates a per-file note where the recipe declares one, and falls back to the translated item note otherwise', () => {
    const translated = publishRecipeFor(LONG_VIDEO_PUBLISH_RECIPE, 'ar')
    const shotList = translated.items.find((item) => item.id === 'shot-list')
    if (!shotList) throw new Error('no “shot-list” item')
    // Both files under `shot-list` declare their OWN note in the English recipe.
    expect(shotList.files.every((file) => file.note !== undefined)).toBe(true)
    expect(new Set(shotList.files.map((file) => file.note)).size).toBe(shotList.files.length)
    // `script`’s two files declare their own notes too since ADR 0027’s round-two
    // pass (they used to fall back to the item note, which repeated one sentence
    // beside both files) — so each carries its own distinct translated note here.
    const script = translated.items.find((item) => item.id === 'script')
    if (!script) throw new Error('no “script” item')
    expect(script.files.every((file) => file.note !== undefined)).toBe(true)
    expect(new Set(script.files.map((file) => file.note)).size).toBe(script.files.length)
  })
})

/**
 * THE VERSION PANEL REACHES THE FOLDER (ADR 0198, roadmap M7).
 *
 * The renderer and the panel's own assembly are covered in core. What is covered HERE is
 * the wiring this unit added: the view picks the writer's latest save, hands it to the
 * archive, and a recipe that declares no panel still writes the same bytes it always did.
 */
describe('the version this folder was handed off at', () => {
  function version(id: string, createdAt: string, label: string, note: string, body: string): DocumentVersion {
    const snapshot = { ...makeDocument(), sections: [{ id: 's1', title: 'Cold open', body }] }
    return { id, docId: 'doc-1', label, createdAt, wordCount: body.split(' ').length, note, snapshot }
  }
  const FIRST = version('v1', '2026-08-01T09:00:00.000Z', '2026-08-01T09:00:00.000Z', '', 'one two')
  const SECOND = version('v2', '2026-08-14T09:00:00.000Z', 'Second round', 'Cut the discount from the open.', 'one two three')

  function renderWithVersions(versions: readonly DocumentVersion[], panel: boolean, dirty = false): void {
    const doc = makeDocument()
    const profile = deliverablesProfileFor('deliverables.long-video')
    if (!profile) throw new Error('the long-video deliverables profile is missing')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    act(() => {
      root?.render(
        <StudioStorageContext.Provider value={testStorage}>
          <HelpLinkProvider openHelp={() => {}}>
            <PublishView
              document={doc}
              format={LONG_VIDEO_FORMAT}
              project={{ id: 'p1', title: 'Why Chernobyl Exploded' }}
              brief={briefOf(doc)}
              projectDocuments={[
                { id: doc.id, title: doc.title, formatId: doc.formatId, editsNotSaved: false },
              ]}
              loadDocument={() => Promise.resolve(undefined)}
              formatOf={() => LONG_VIDEO_FORMAT}
              recipe={panel ? { ...LONG_VIDEO_PUBLISH_RECIPE, versionPanel: true } : LONG_VIDEO_PUBLISH_RECIPE}
              deliverablesProfile={profile}
              briefProfile={LONG_VIDEO_BRIEF_PROFILE}
              ownWords={[]}
              chapterClock={{ speakingWpm: 150 }}
              packagingProfile={null}
              takes={{ anchors: [], takes: [] }}
              dirty={dirty}
              versions={versions}
              now={() => NOW}
            />
          </HelpLinkProvider>
        </StudioStorageContext.Provider>,
      )
    })
  }

  it('prints the LATEST save, the writer’s own note, and the counts since the save before it', async () => {
    renderWithVersions([FIRST, SECOND], true)
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('Second round — V2 of 2, saved')
    expect(text).toContain('Cut the discount from the open.')
    expect(text).toContain('Since V1 —')
    // Nothing was said about unsaved writing, because the view was handed `dirty={false}`.
    expect(text).not.toContain('writing done after that version was saved')
  })

  it('says the writing moved on when the document is dirty', async () => {
    renderWithVersions([FIRST, SECOND], true, true)
    await makeTheFolder()
    expect(archiveText()).toContain('This folder also carries writing done after that version was saved.')
  })

  it('says nothing when the project type declares no panel, versions or not', async () => {
    renderWithVersions([FIRST, SECOND], false)
    await makeTheFolder()
    expect(archiveText()).not.toContain('Second round — V2 of 2')
  })

  it('says nothing when the writer has never saved a version — there is no round to name', async () => {
    renderWithVersions([], true)
    await makeTheFolder()
    expect(archiveText()).not.toContain('<h2>Version</h2>')
  })
})

describe('the report’s words', () => {
  it('are the studio’s for an Arabic folder too, and name words that still need a source', () => {
    const doc = makeDocument()
    const section = doc.sections[0]!
    section.body = 'لم يكن المفاعل هو أول ما فشل في تلك الليلة، بل الاختبار نفسه وما سبقه من قرارات.'
    for (const other of doc.sections.slice(1)) other.body = 'بدأ كل شيء قبل ذلك بوقت طويل.'
    const marked = markSourceNeed(doc, section.id, 0, 14, { id: 'n1', on: '2026-08-01' })
    renderDocument(marked)
    expect(host!.querySelector<HTMLSelectElement>('.pb-head__lang-select')!.value).toBe('ar')
    const said = [...host!.querySelectorAll('.pb-finding')].map((row) => row.textContent ?? '')
    expect(said.some((line) => line.includes(`«\u2068${section.body.slice(0, 14)}\u2069» still needs a source.`))).toBe(true)
    // What the studio itself says holds no Arabic but the writer's own words.
    expect(said.join(' ').replaceAll(section.body.slice(0, 14), '')).not.toMatch(/\p{Script=Arabic}/u)
  })
})

describe('whom the folder is for, and what changed since they had one (ADR 0259 point 9)', () => {
  let project: Project
  let writing: StudioDocument
  function Wrapped({ mayEdit }: { mayEdit: boolean }) {
    const [held, setHeld] = useState(project)
    const doc = writing
    project = held
    return (
      <StudioStorageContext.Provider value={testStorage}>
        <PublishView
          document={doc} format={LONG_VIDEO_FORMAT} project={held} takes={{ anchors: [], takes: [] }} brief={briefOf(doc)} ownWords={[]}
          projectDocuments={[{ id: doc.id, title: doc.title, formatId: doc.formatId, editsNotSaved: false }]}
          loadDocument={() => Promise.resolve(undefined)} formatOf={() => LONG_VIDEO_FORMAT} recipe={LONG_VIDEO_PUBLISH_RECIPE}
          deliverablesProfile={deliverablesProfileFor('deliverables.long-video')} briefProfile={LONG_VIDEO_BRIEF_PROFILE} chapterClock={{ speakingWpm: 150 }}
          packagingProfile={null} dirty={false} versions={[]} now={() => NOW}
          onChangeProject={((change: (now: Project) => Project) => Promise.resolve(setHeld(change)))} editLimit={mayEdit ? null : ('comment')}
        />
      </StudioStorageContext.Provider>
    )
  }
  const mount = async (mayEdit = true) => {
    writing = makeDocument()
    project = { id: 'p-hand', title: 'Chernobyl', documentIds: ['doc-1'], createdAt: NOW, updatedAt: NOW } as never
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await open(mayEdit)
  }
  const open = async (mayEdit = true) => {
    act(() => root!.render(null))
    act(() => root!.render(<Wrapped mayEdit={mayEdit} />))
    await vi.waitFor(async () => { await settle(); expect(host!.textContent).toContain('pages.html') })
  }
  const giveTo = async (name: string) => {
    const field = host!.querySelector<HTMLInputElement>('input[list]')!
    act(() => {
      field.focus()
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, name)
      field.dispatchEvent(new Event('input', { bubbles: true }))
    })
    act(() => field.blur())
    await settle()
  }

  it('keeps the words that went, and sets the old over the new the next time; Undo lets go of one that never went', async () => {
    await mount()
    await giveTo('Sara')
    expect(host!.textContent).not.toContain('What changed')
    await makeTheFolder()
    expect(project.handOvers).toHaveLength(1)
    expect(project.handOvers![0]!.for).toBe('Sara')
    expect(host!.textContent).toContain('Kept as given to Sara')
    // She goes back to the page, writes, and opens Hand off again.
    writing = { ...writing, sections: writing.sections.map((one, at) => (at === 0 ? { ...one, body: 'It was the water that failed first.' } : one)) }
    await open()
    expect(host!.textContent).toContain('What changed')
    expect([...host!.querySelectorAll('del, ins')].map((one) => one.textContent)).toEqual(['not ', 'reactor', 'water'])
    await expectAxeClean(host!)
    await makeTheFolder()
    expect(project.handOvers).toHaveLength(2)
    act(() => [...host!.querySelectorAll('button')].find((one) => one.textContent === 'Undo')!.click())
    await settle()
    expect(project.handOvers).toHaveLength(1)
  })

  it('makes a folder for somebody who may not change the project, and keeps nothing of it', async () => {
    await mount(false)
    await giveTo('Sara')
    await makeTheFolder()
    expect(project.handOvers).toBeUndefined()
    expect(host!.textContent).not.toContain('Kept as given')
  })
})
