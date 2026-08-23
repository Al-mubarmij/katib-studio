import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { briefOf, type StudioDocument } from '@katib/core'
import {
  LONG_VIDEO_BRIEF_PROFILE,
  LONG_VIDEO_FORMAT,
  LONG_VIDEO_PUBLISH_RECIPE,
  deliverablesProfileFor,
} from '@katib/packs'
import type * as DownloadModuleNamespace from '@/shared/download'
import { HelpLinkProvider } from '@/shared/helpLink'
import { PublishView } from './PublishView'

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
        source: 'IAEA',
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
function renderJob(): { script: StudioDocument; short: StudioDocument } {
  const script = makeDocument()
  const short: StudioDocument = {
    ...makeDocument(),
    id: 'd2',
    title: 'The test that failed',
    formatId: 'format.short-video',
  }
  const profile = deliverablesProfileFor('deliverables.long-video')
  if (!profile) throw new Error('the long-video deliverables profile is missing')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <HelpLinkProvider openHelp={() => {}}>
        <PublishView
          document={script}
          format={LONG_VIDEO_FORMAT}
          project={{ id: 'p1', title: 'Why Chernobyl Exploded' }}
          brief={briefOf(script)}
          projectDocuments={[
            { id: script.id, title: script.title, formatId: script.formatId },
            { id: short.id, title: short.title, formatId: short.formatId },
          ]}
          loadDocument={(id) => Promise.resolve(id === short.id ? short : undefined)}
          formatOf={() => LONG_VIDEO_FORMAT}
          recipe={LONG_VIDEO_PUBLISH_RECIPE}
          deliverablesProfile={profile}
          briefProfile={LONG_VIDEO_BRIEF_PROFILE}
          chapterClock={{ speakingWpm: 150 }}
          dirty={false}
          now={() => NOW}
        />
      </HelpLinkProvider>,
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

function render(pace?: { speakingWpm?: number; readingWpm?: number }): void {
  const doc = makeDocument()
  const profile = deliverablesProfileFor('deliverables.long-video')
  if (!profile) throw new Error('the long-video deliverables profile is missing')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      // Wrapped, because "How this works" is only offered where the shell provides it —
      // and this test's job is to prove the view offers the way back to the prose that
      // moved into Help in N6.
      <HelpLinkProvider openHelp={() => {}}>
        <PublishView
          document={doc}
          format={LONG_VIDEO_FORMAT}
          project={{ id: 'p1', title: 'Why Chernobyl Exploded' }}
          brief={briefOf(doc)}
          projectDocuments={[{ id: doc.id, title: doc.title, formatId: doc.formatId }]}
          loadDocument={() => Promise.resolve(undefined)}
          formatOf={() => LONG_VIDEO_FORMAT}
          recipe={LONG_VIDEO_PUBLISH_RECIPE}
          deliverablesProfile={profile}
          briefProfile={LONG_VIDEO_BRIEF_PROFILE}
          chapterClock={{ speakingWpm: 150 }}
          pace={pace}
          dirty={false}
          now={() => NOW}
        />
      </HelpLinkProvider>,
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

  it('is called Hand off, and says it makes a folder on disk rather than a web page', () => {
    render()
    // Not "Publish" (means the web everywhere else) and not "Package" (would collide
    // with this studio's own Packaging node). The heading and the sentence carry it.
    expect(host?.querySelector('.pb-head__title')?.textContent).toBe('Hand off')
    const blurb = host?.querySelector('.pb-head__blurb')?.textContent ?? ''
    expect(blurb).toContain('Nothing is uploaded anywhere')
    // How this differs from the other three export promises moved to Help in N6 — the
    // view keeps the one operative sentence and links to the page. `helpContent.test.ts`
    // guards that the four promises are still told apart somewhere.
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
    expect(outcome).toContain('00-START-HERE.html')
    // Every inner name carries the project's slug (ADR 0030 / R8).
    expect(outcome).toContain('01-script/why-chernobyl-exploded-teleprompter.txt')
    expect(outcome).not.toContain('04-working-notes')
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
    expect(button?.getAttribute('title')).toBe('Tick at least one thing to put in the folder first.')
    // And it really refuses: greyed by ARIA alone still receives the click.
    act(() => button?.click())
    expect(saved).toHaveLength(0)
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

  it('counts the whole job, and drops to one document when the writer unticks one', async () => {
    renderJob()
    await settle()
    const facts = () => host?.querySelector('.pb-run__facts')?.textContent ?? ''
    expect(facts()).toContain('2 documents')
    const boxes = [...(host?.querySelectorAll<HTMLInputElement>('.pb-scope .pb-item__check') ?? [])]
    act(() => boxes[1]?.click())
    expect(facts()).toContain('1 document')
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
    expect(button?.getAttribute('title')).toBe('Tick at least one document first.')
  })

  it('says the item choice applies to every document it hands off', async () => {
    renderJob()
    await settle()
    const notes = [...(host?.querySelectorAll('.pb-list .pb-folder__label') ?? [])].map(
      (el) => el.textContent ?? '',
    )
    expect(notes.some((note) => note.includes('every document you hand off'))).toBe(true)
  })
})

/* ---- the packet's own delivery language (ADR 0101) --------------------------------
 *
 * End to end, through the REAL Arabic catalog (`@katib/packs`'s `publishChromeFor`),
 * not a synthetic double — `deliverableExports.test.ts`/`publish.test.ts` already prove
 * the MECHANISM works for any RTL language; this proves the actual wiring picks Arabic
 * for a predominantly-Arabic script and English for everything else, with no picker.
 */
describe('the packet’s own delivery language, chosen with no picker (ADR 0101)', () => {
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

  function renderDocument(doc: StudioDocument): void {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    const profile = deliverablesProfileFor('deliverables.long-video')
    if (!profile) throw new Error('the long-video deliverables profile is missing')
    act(() => {
      root?.render(
        <HelpLinkProvider openHelp={() => {}}>
          <PublishView
            document={doc}
            format={LONG_VIDEO_FORMAT}
            project={{ id: 'p1', title: doc.title }}
            brief={briefOf(doc)}
            projectDocuments={[{ id: doc.id, title: doc.title, formatId: doc.formatId }]}
            loadDocument={() => Promise.resolve(undefined)}
            formatOf={() => LONG_VIDEO_FORMAT}
            recipe={LONG_VIDEO_PUBLISH_RECIPE}
            deliverablesProfile={profile}
            briefProfile={LONG_VIDEO_BRIEF_PROFILE}
            chapterClock={{ speakingWpm: 150 }}
            dirty={false}
            now={() => NOW}
          />
        </HelpLinkProvider>,
      )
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

  it('a predominantly-Arabic script defaults the whole packet to Arabic chrome and RTL, with no picker shown', async () => {
    renderDocument(makeArabicDocument())
    // No language control anywhere on the surface — ADR 0101 defers the picker; the
    // default alone must do the whole job.
    expect(host?.querySelector('[class*="language"]')).toBeNull()
    await makeTheFolder()
    const text = archiveText()
    expect(text).toContain('dir="rtl"')
    expect(text).toContain('lang="ar"')
    // The index page's own title suffix and naming-rule paragraph, in Arabic — real
    // words from `@katib/packs`'s `PUBLISH_CHROME_AR`, not a placeholder.
    expect(text).toContain('ابدأ من هنا')
    expect(text).toContain('ملاحظة حول الأسماء')
    // The English chrome equivalents are gone from this packet entirely.
    expect(text).not.toContain('— start here')
    expect(text).not.toContain('A note on names')
    // The writer's own Arabic script survives untouched (nothing here retranslates it).
    expect(text).toContain('لم يكن قلب المفاعل هو ما فشل أولاً')
  })
})
