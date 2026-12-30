/**
 * The writer's own remarks leave only when they are ticked (ADR 0259 point 9). Options considered has the reason
 * written beside each line that was not chosen, some of it said to nobody: pages ticked after For the client was
 * pressed brought it along, greyed at the press and ticked by itself later.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { briefOf, type StudioDocument, type DocTakes } from '@katib/core'
import { findFormat } from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE, CAMPAIGN_DELIVERABLES_PROFILE, CAMPAIGN_PUBLISH_RECIPE } from '@katib/packs/campaign'
import { StudioProvider } from '@/features/session/StudioProvider'
import { HelpLinkProvider } from '@/shared/helpLink'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { WAIT_MS } from '@/testWaits'
import { forgetKeptChoices } from './keptChoices'
import { PublishView } from './PublishView'

const NOW = '2026-12-30T09:00:00.000Z'
const page = (id: string, body: string): StudioDocument => ({
  id,
  title: `Page ${id}`,
  formatId: 'format.landing-page',
  status: 'draft',
  sections: [{ id: `${id}-1`, role: 'headline', title: 'Headline', body }],
  createdAt: NOW,
  updatedAt: NOW,
})
const written = page('written', 'Your coffee is not roasted yet.')
const TAKES: DocTakes = {
  anchors: [{ id: 'a1', sectionId: 'written-1', text: 'Headline\nYour coffee is not roasted yet.', currentId: null }],
  takes: [{ id: 't1', anchorId: 'a1', text: 'Fresh every morning.', preview: 'Fresh every morning.', name: '', note: 'I miss this one. It is false until you order.', state: 'kept', createdAt: NOW }],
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
  while (!done() && Date.now() < deadline) await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 5))))
  if (!done()) throw new Error(`never happened: ${what}`)
}
const box = (label: string) => [...host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].find(({ labels }) => labels?.[0]?.textContent?.startsWith(label))!
const press = (label: string) => act(() => [...host.querySelectorAll('button')].find(({ textContent }) => textContent === label)!.click())

function show() {
  const other = page('other', 'Order before Tuesday.')
  const format = findFormat('format.landing-page')!
  act(() =>
    root.render(
      <StudioProvider storage={createMemoryStorage()}>
        <HelpLinkProvider openHelp={() => {}}>
          <PublishView
            document={written}
            format={format}
            project={{ id: 'p1', title: 'Rawa' }}
            takes={TAKES}
            brief={briefOf(written)}
            ownWords={[]}
            projectDocuments={[written, other].map(({ id, title, formatId }) => ({ id, title, formatId, editsNotSaved: false }))}
            loadDocument={() => Promise.resolve(other)}
            formatOf={(id) => findFormat(id) ?? null}
            recipe={CAMPAIGN_PUBLISH_RECIPE}
            deliverablesProfile={CAMPAIGN_DELIVERABLES_PROFILE}
            briefProfile={CAMPAIGN_BRIEF_PROFILE}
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

it('is off until it is ticked, by hand or by the client’s pack while it is there', async () => {
  show()
  await until(() => box('Options considered') !== undefined && !box('Options considered').disabled, 'something in it')
  expect(box('Options considered').checked).toBe(false)
  await until(() => box('Pages').checked, 'the pages ticked')
  press('For the client')
  expect(box('Options considered').checked).toBe(true)
})

it('is not brought along by pages ticked after the pack was pressed', async () => {
  show()
  await until(() => box('Options considered') !== undefined && !box('Options considered').disabled, 'something in it')
  act(() => box('Page written').click())
  await until(() => box('Options considered').disabled, 'nothing in it')
  press('For the client')
  act(() => box('Page written').click())
  await until(() => !box('Options considered').disabled, 'something in it again')
  expect(box('Options considered').checked).toBe(false)
})
