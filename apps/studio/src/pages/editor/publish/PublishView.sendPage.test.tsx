/**
 * "Send a page…" on Hand off (ADR 0235 L-2). Availability is pack data by recipe
 * (`@katib/packs/pagesToSend`): the video names its editor's page, one item holding one HTML
 * file; the copy deck names none, and its
 * Hand off shows nothing of it. The control sits beside Make the folder, greyed with its reason
 * while the page has nothing in it, and opens the Send a page window. The page it sends is the
 * one the folder writes, each section carrying its id.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { briefOf, type PublishRecipe, type StudioDocument } from '@katib/core'
import {
  LONG_VIDEO_BRIEF_PROFILE,
  LONG_VIDEO_FORMAT,
  LONG_VIDEO_PUBLISH_RECIPE,
  deliverablesProfileFor,
} from '@katib/packs'
import { CAMPAIGN_PUBLISH_RECIPE } from '@katib/packs/campaign'
import type * as PagesToSendModule from '@katib/packs/pagesToSend'
import { StudioProvider } from '@/features/session/StudioProvider'
import { HelpLinkProvider } from '@/shared/helpLink'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { tooltipTextOf } from '@/testTooltip'
import { WAIT_MS } from '@/testWaits'
import { forgetKeptChoices } from './keptChoices'
import { PublishView } from './PublishView'

// The real table is read through `importActual` below; these two recipe ids stand in for a type
// whose page can be empty, and for one that names none.
vi.mock('@katib/packs/pagesToSend', () => ({
  PAGES_TO_SEND: { 'publish.long-video': 'editor-handoff', 'publish.captions-only': 'captions' },
}))

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const NOW = '2026-10-16T09:00:00.000Z'

function documentWith(body: string): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: LONG_VIDEO_FORMAT.id,
    status: 'draft',
    sections: [{ id: 's1', role: 'hook', title: 'Hook', body }],
    createdAt: NOW,
    updatedAt: NOW,
  }
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  forgetKeptChoices()
  act(() => root.unmount())
  host.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + WAIT_MS
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

function show(recipe: PublishRecipe, doc: StudioDocument) {
  const profile = deliverablesProfileFor('deliverables.long-video')
  act(() =>
    root.render(
      <StudioProvider storage={createMemoryStorage()}>
        <HelpLinkProvider openHelp={() => {}}>
          <PublishView
            document={doc}
            format={LONG_VIDEO_FORMAT}
            project={{ id: 'p1', title: doc.title }}
            takes={{ anchors: [], takes: [] }}
            brief={briefOf(doc)}
            ownWords={[]}
            projectDocuments={[{ id: doc.id, title: doc.title, formatId: doc.formatId, editsNotSaved: false }]}
            loadDocument={() => Promise.resolve(undefined)}
            formatOf={() => LONG_VIDEO_FORMAT}
            recipe={recipe}
            deliverablesProfile={profile}
            briefProfile={LONG_VIDEO_BRIEF_PROFILE}
            chapterClock={{ speakingWpm: 150 }}
            packagingProfile={null}
            dirty={false}
            versions={[]}
            now={() => NOW}
          />
        </HelpLinkProvider>
      </StudioProvider>,
    ),
  )
}

const sendButton = () => [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) => button.textContent === 'Send a page…')

describe('the page a recipe can send', () => {
  it('the video names its editor’s page, and a campaign the sheet somebody posts from: each one item holding one HTML file', async () => {
    const { PAGES_TO_SEND } = await vi.importActual<typeof PagesToSendModule>('@katib/packs/pagesToSend')
    const item = LONG_VIDEO_PUBLISH_RECIPE.items.find((candidate) => candidate.id === PAGES_TO_SEND[LONG_VIDEO_PUBLISH_RECIPE.id])
    expect(item?.files.map((file) => file.filename)).toEqual(['editor-handoff.html'])
    const sheet = CAMPAIGN_PUBLISH_RECIPE.items.find((candidate) => candidate.id === PAGES_TO_SEND[CAMPAIGN_PUBLISH_RECIPE.id])
    expect(sheet?.files.map((file) => file.filename)).toEqual(['posts-to-publish.html'])
    expect(Object.keys(PAGES_TO_SEND)).toEqual([LONG_VIDEO_PUBLISH_RECIPE.id, 'publish.podcast', CAMPAIGN_PUBLISH_RECIPE.id])
  })
})

describe('Send a page… on Hand off', () => {
  it('sits beside Make the folder and opens the Send a page window', async () => {
    show(LONG_VIDEO_PUBLISH_RECIPE, documentWith('It was not the reactor that failed first.'))
    const bar = host.querySelector('.pb-run__bar')!
    expect([...bar.querySelectorAll('button')].map((button) => button.textContent)).toEqual(['Send a page…', 'Make the folder'])
    expect(sendButton()!.getAttribute('aria-disabled')).toBeNull()
    act(() => sendButton()!.click())
    await until(() => document.querySelector('[role="dialog"][aria-label="Send a page"]') !== null, 'the window')
  })

  it('is greyed with its reason while the page has nothing in it', () => {
    // The editor's page always holds its headings, so an item that can be empty stands in.
    show({ ...LONG_VIDEO_PUBLISH_RECIPE, id: 'publish.captions-only' }, documentWith(''))
    expect(sendButton()!.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(sendButton())).toBe('Nothing written yet')
    act(() => sendButton()!.click())
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('is not there for a recipe that names no page', () => {
    show({ ...LONG_VIDEO_PUBLISH_RECIPE, id: 'publish.names-none' }, documentWith('Words.'))
    expect(sendButton()).toBeUndefined()
  })
})
