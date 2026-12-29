/** A page in a search and as a shared link (C9-14, ADR 0259 point 11), from the packs' own records. */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { findFormat, previewFrameFor } from '@katib/packs'
import { ON_A_PAGE } from '@katib/packs/posts'
import { expectAxeClean } from '@/testA11y'
import { pageRows, type Context } from '../calendar/partRows'
import { LinkPreview } from './LinkPreview'

const PAGE = 'format.landing-page'
const frame = previewFrameFor(findFormat(PAGE)!) as Parameters<typeof LinkPreview>[0]['frame']
const page = (...parts: [role: string, body: string][]): StudioDocument =>
  ({ id: 'p', title: 'Opening page', formatId: PAGE, status: 'draft', createdAt: '', updatedAt: '', sections: parts.map(([role, body], n) => ({ id: `s${n}`, role, title: role, body })) })

let host: HTMLElement
let unmount = () => {}
beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  host = document.body.appendChild(document.createElement('div'))
})
afterEach(() => {
  unmount()
  host.remove()
  vi.unstubAllGlobals()
})
function draw(document: StudioDocument, onPick = vi.fn()) {
  const root = createRoot(host)
  act(() => root.render(<LinkPreview document={document} frame={frame} onPick={onPick} />))
  unmount = () => act(() => root.unmount())
  return onPick
}
const drawn = (name: string) => host.querySelector<HTMLElement>(`section[aria-label="${name}"]`)!

it('a shared link has the search’s words until it has its own, each by itself', async () => {
  const pick = draw(page(['headline', 'Not roasted yet'], ['seo-title', 'Rawa | Roasted after you order'], ['meta-description', '109 riyals a month.'], ['social-title', 'Your coffee has not been roasted yet']))
  for (const name of ['Search result, phone', 'Search result, computer']) {
    expect(drawn(name).textContent).toContain('Rawa | Roasted after you order')
    expect(drawn(name).textContent).toContain('109 riyals a month.')
  }
  expect(drawn('Shared link').textContent).toContain('Your coffee has not been roasted yet')
  expect(drawn('Shared link').textContent).toContain('109 riyals a month.')
  expect(host.textContent).not.toContain('Not roasted yet')
  act(() => drawn('Shared link').querySelector('button')!.click())
  act(() => drawn('Search result, phone').querySelector('button')!.click())
  expect(pick.mock.calls).toEqual([['s3'], ['s1']])
  await expectAxeClean(host)
})

it('what nobody has written is a bar and never the studio’s guess; with nothing written it says so', () => {
  draw(page(['headline', 'Not roasted yet'], ['meta-description', '109 riyals a month.']))
  expect(drawn('Search result, phone').querySelector('.link-title .sent-bar')).not.toBeNull()
  expect(drawn('Search result, phone').textContent).toBe('Search result, phone109 riyals a month.')
  unmount()
  draw(page(['headline', 'Not roasted yet'], ['seo-title', '  ']))
  expect(host.textContent).toBe('Nothing written yet')
})

it('Insert has each part once on a page of a site, a picture’s words as often as there are pictures', () => {
  const studio = { activeDocument: page(['headline', 'Not roasted yet'], ['seo-title', 'Rawa'], ['alt-text', 'An empty box']) }
  const rows = pageRows({} as never, () => studio as never) as { label: string; enabled: () => boolean; visible: (c: Context) => boolean }[]
  const on = (formatId: string) => ({ formatId, editor: null }) as Context
  expect(rows.map((row) => [row.label, row.enabled()])).toEqual([['SEO title', false], ['Meta description', true], ['Social title', true], ['Social description', true], ['Alt text', true]])
  const shown = (formatId: string) => rows.filter((row) => row.visible(on(formatId))).length
  expect(['format.landing-page', 'format.web-page', 'format.sales-page', 'format.newsletter', 'format.meta-ad'].map(shown)).toEqual([ON_A_PAGE.length, ON_A_PAGE.length, ON_A_PAGE.length, 0, 0])
})
