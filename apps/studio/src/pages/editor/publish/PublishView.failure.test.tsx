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
import { createBrowserStorage, StudioStorageContext } from '@/shared/persistence/studioStorage'
import { forgetKeptChoices } from './keptChoices'
import { PublishView } from './PublishView'

/**
 * THE HAND-OFF AUDIT'S ONE REAL, UNCAUGHT GAP (ADR 0128).
 *
 * `run()` had no `try`/`catch` of its own: an unexpected failure BELOW the packet
 * engine's own fail-closed refusal (`assembleProductionPacket`'s `assembly.ok`
 * check, already covered by `PublishView.test.tsx`'s own tests) — a browser
 * download-API error, a corrupt digest, `publishArchive`'s own "artifact claimed by
 * no recipe item" throw — left `outcome` stuck on `'working'` forever, with the
 * button reading "Making it…" and nothing telling the writer why: an unhandled
 * rejection, not a message. This is a READ-ONLY export (nothing here ever writes to
 * the source document, the project, or the durable save), so the only thing this gap
 * put at risk was the writer's own understanding of what happened.
 *
 * A separate file, not an addition to `PublishView.test.tsx`, so this one test's own
 * `downloadBytes` mock (made to throw) cannot leak into that file's thirty-odd other
 * tests, which need the real success-path stub.
 */

type DownloadModule = typeof DownloadModuleNamespace

vi.mock('@/shared/download', async (importOriginal) => {
  const real = await importOriginal<DownloadModule>()
  return {
    ...real,
    downloadBytes: () => {
      throw new Error('the browser refused the download')
    },
  }
})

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
    ],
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

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
})

afterEach(() => {
  forgetKeptChoices()
  act(() => root?.unmount())
  host?.remove()
  root = null
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const testStorage = createBrowserStorage()

function render(): void {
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
            now={() => NOW}
          />
        </HelpLinkProvider>
      </StudioStorageContext.Provider>,
    )
  })
}

/** Click "Make the folder" and wait until the outcome settles either way. */
async function makeTheFolderAndWait(): Promise<void> {
  const button = host?.querySelector<HTMLButtonElement>('.pb-run__go')
  if (!button) throw new Error('no publish button')
  act(() => {
    button.click()
  })
  for (let i = 0; i < 200; i += 1) {
    const outcome = host?.querySelector('.pb-outcome')?.textContent ?? ''
    if (outcome !== '') break
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
  // A couple more ticks so the re-render from the state update has settled.
  for (let i = 0; i < 2; i += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
  }
}

describe('a failure below the engine’s own fail-closed refusal (ADR 0128)', () => {
  it('says so, and lets the writer try again — never stuck on "Making it…"', async () => {
    render()
    await makeTheFolderAndWait()

    const button = host?.querySelector<HTMLButtonElement>('.pb-run__go')
    expect(button?.textContent).toBe('Make the folder')
    expect(button?.getAttribute('aria-disabled')).toBeNull()

    const outcome = host?.querySelector('.pb-outcome')?.textContent ?? ''
    // The engine's own fail-closed header ("nothing was written" — the SAME line the
    // `assembly.ok === false` refusal already renders, proved by the next test) plus
    // this failure's own honest reason.
    expect(outcome).toContain('Nothing was written')
    expect(outcome).toContain('Sorry, something unexpected stopped it. Try again.')
  })

  it('reuses the SAME refused-outcome shape the engine’s own fail-closed refusal renders, not a second one', async () => {
    render()
    await makeTheFolderAndWait()
    // The engine's own refusal renders "Nothing was written. The folder is made in
    // one piece or not at all:" — the unexpected-failure branch shares that same
    // line, and the same list markup, rather than a differently-worded surface.
    expect(host?.querySelectorAll('.pb-outcome__paths li').length).toBe(1)
  })
})
