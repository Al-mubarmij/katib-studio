import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type StudioDocument } from '@katib/core'
import {
  LONG_VIDEO_BRIEF_PROFILE,
  LONG_VIDEO_FORMAT,
  LONG_VIDEO_PUBLISH_RECIPE,
  deliverablesProfileFor,
} from '@katib/packs'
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
        rights: 'Cleared.',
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

vi.mock('@/shared/download', () => ({
  downloadFile: () => {},
  downloadBytes: (file: { filename: string; mime: string; bytes: Uint8Array }) => {
    saved.push({ filename: file.filename, bytes: file.bytes })
  },
}))

function render(): void {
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
          document={makeDocument()}
          format={LONG_VIDEO_FORMAT}
          project={{ id: 'p1', title: 'Why Chernobyl Exploded' }}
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
    expect(saved[0]?.filename).toBe('Why Chernobyl Exploded.zip')
  })

  it('carries the brief into the archive once the writer ticks it', async () => {
    render()
    act(() => {
      checkbox('brief').click()
    })
    await makeTheFolder()
    expect(archiveText()).toContain('MY PRIVATE ONE IDEA')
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
    expect(button?.disabled).toBe(true)
  })
})
