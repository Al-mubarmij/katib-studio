import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type StudioDocument } from '@katib/core'
import { findFormat, previewFrameFor, type PreviewFrame } from '@katib/packs'
import { expectAxeClean } from '@/testA11y'
import { AdCardLens } from './AdCardLens'

/**
 * THE RESULT CARD AND THE FEED CARD (ADR 0233), drawn from real pack records.
 *
 * The frames come from `previewFrameFor` rather than from literals written here: the
 * seam is the whole availability rule (ADR 0222 §7), so a test that invented its own
 * frame would prove the drawing and not the declaration.
 *
 * What is pinned is what a writer can SEE and PRESS — the lines drawn, the words between
 * them, the ones left out, and the section each press opens. Nothing here measures
 * pixels: the clamp is asserted as the class that draws it, because jsdom has no layout
 * and a fold is the browser's to make (`PackagingPreview.tsx`'s first rule).
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

const googleFrame = previewFrameFor(findFormat('format.google-search-ad')!)!
const microsoftFrame = previewFrameFor(findFormat('format.microsoft-search-ad')!)!
const metaFrame = previewFrameFor(findFormat('format.meta-ad')!)!

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.unstubAllGlobals()
})

/** A document of the given Format with exactly these sections — nothing else matters here. */
function adDocument(
  formatId: string,
  sections: { id: string; role: string; title: string; body: string }[],
): StudioDocument {
  return { id: 'ad1', title: 'An ad', formatId, status: 'draft', sections } as unknown as StudioDocument
}

function draw(document: StudioDocument, frame: PreviewFrame, onPick: (id: string) => void = () => {}) {
  act(() => {
    root?.render(
      <AdCardLens document={document} format={null} frame={frame} onPick={onPick} />,
    )
  })
}

function all<T extends Element>(selector: string): T[] {
  return [...(host?.querySelectorAll<T>(selector) ?? [])]
}

function text(selector: string): string {
  return host?.querySelector(selector)?.textContent ?? ''
}

const headline = (n: number) => ({
  id: `h${n}`,
  role: 'headline',
  title: `Headline ${n}`,
  body: `Headline number ${n}`,
})

describe('the search result card draws the first lines and says whose choice it is', () => {
  it('draws the first three headlines of four, joined by the destination’s separator', () => {
    draw(adDocument('format.google-search-ad', [headline(1), headline(2), headline(3), headline(4)]), googleFrame)
    const line = text('.ad-card__headline')
    expect(line).toContain('Headline number 1')
    expect(line).toContain('Headline number 3')
    // The fourth is written and not drawn — Google shows three, and the note under the
    // card is where that is said, not a count on the card.
    expect(line).not.toContain('Headline number 4')
    expect(line).toContain(googleFrame.headlineSeparator!)
    expect(all('.ad-card__headline .ad-card__slot')).toHaveLength(3)
  })

  it('joins the first two descriptions into one paragraph', () => {
    const sections = [
      headline(1),
      { id: 'd1', role: 'description', title: 'Description 1', body: 'First description.' },
      { id: 'd2', role: 'description', title: 'Description 2', body: 'Second description.' },
      { id: 'd3', role: 'description', title: 'Description 3', body: 'Third description.' },
    ]
    draw(adDocument('format.google-search-ad', sections), googleFrame)
    const paragraph = text('.ad-card__description')
    expect(paragraph).toBe('First description. Second description.')
    expect(all('.ad-card__description .ad-card__slot')).toHaveLength(2)
  })

  it('shows a path’s spaces as underscores for Microsoft, and as typed for Google', () => {
    const sections = [
      headline(1),
      { id: 'p1', role: 'display-path', title: 'Path 1', body: 'two words' },
    ]
    draw(adDocument('format.microsoft-search-ad', sections), microsoftFrame)
    expect(text('.ad-card__url')).toContain('two_words')

    draw(adDocument('format.google-search-ad', sections), googleFrame)
    expect(text('.ad-card__url')).toContain('two words')
  })

  it('draws the second path only where the first one is written', () => {
    const second = { id: 'p2', role: 'display-path', title: 'Path 2', body: 'offers' }
    // Path 2 alone: the destinations publish that it only shows with path 1, so the one
    // written line is the one drawn, in the first position.
    draw(adDocument('format.google-search-ad', [headline(1), second]), googleFrame)
    expect(all('.ad-card__path')).toHaveLength(1)

    draw(
      adDocument('format.google-search-ad', [
        headline(1),
        { id: 'p1', role: 'display-path', title: 'Path 1', body: 'shop' },
        second,
      ]),
      googleFrame,
    )
    expect(all('.ad-card__path')).toHaveLength(2)
    expect(text('.ad-card__url')).toContain('/shop')
    expect(text('.ad-card__url')).toContain('/offers')
  })

  it('opens the section a pressed line came from', () => {
    const picked: string[] = []
    draw(adDocument('format.google-search-ad', [headline(1), headline(2)]), googleFrame, (id) =>
      picked.push(id),
    )
    const button = all<HTMLButtonElement>('.ad-card__headline .ad-card__slot')[1]!
    expect(button.getAttribute('aria-label')).toBe('Open Headline 2')
    act(() => button.click())
    expect(picked).toEqual(['h2'])
  })

  it('says plainly when a line has not been written yet', async () => {
    draw(adDocument('format.google-search-ad', []), googleFrame)
    expect(text('.ad-card__headline')).toBe('No headline yet')
    expect(text('.ad-card__description')).toBe('No description yet')
    expect(all('.ad-card__path')).toHaveLength(0)
    expect(all('.w-empty')).toHaveLength(2)
    await expectAxeClean(host!)
  })

  it('prints the frame’s own label, note and source under the card', () => {
    draw(adDocument('format.google-search-ad', [headline(1)]), googleFrame)
    expect(text('.ad-lens__label')).toBe(googleFrame.label)
    const notes = all('.ad-lens__note').map((node) => node.textContent)
    expect(notes).toEqual([googleFrame.note, googleFrame.noteSource])
  })
})

describe('the feed card draws a post at a phone’s width', () => {
  const feedSections = [
    { id: 'pt', role: 'primary-text', title: 'Primary text', body: 'The paragraph above the image.' },
    { id: 'h1', role: 'headline', title: 'Headline', body: 'The bold line.' },
    { id: 'de', role: 'description', title: 'Description', body: 'The quieter line.' },
    { id: 'cta', role: 'call-to-action', title: 'Call to action', body: 'Learn more' },
  ]

  it('draws its four slots, the image plate and the folded primary text', async () => {
    draw(adDocument('format.meta-ad', feedSections), metaFrame)
    expect(text('.ad-card__primary')).toBe('The paragraph above the image.')
    expect(text('.ad-card__feed-headline')).toBe('The bold line.')
    expect(text('.ad-card__feed-description')).toBe('The quieter line.')
    expect(text('.ad-card__cta')).toBe('Learn more')
    expect(all('.ad-card__image')).toHaveLength(1)
    // The fold is the browser's, drawn by the clamp — never a count of characters.
    expect(all('.ad-card__primary .ad-card__slot--clamped')).toHaveLength(1)
    await expectAxeClean(host!)
  })

  it('opens the section behind each of its lines', () => {
    const picked: string[] = []
    draw(adDocument('format.meta-ad', feedSections), metaFrame, (id) => picked.push(id))
    for (const button of all<HTMLButtonElement>('.ad-card__slot')) act(() => button.click())
    expect(picked).toEqual(['pt', 'h1', 'de', 'cta'])
  })

  it('says what has not been written, and draws a bar where the button’s words go', () => {
    draw(adDocument('format.meta-ad', []), metaFrame)
    expect(text('.ad-card__primary')).toBe('No primary text yet')
    expect(text('.ad-card__feed-headline')).toBe('No headline yet')
    expect(text('.ad-card__feed-description')).toBe('No description yet')
    expect(all('.ad-card__cta .ad-card__bar--cta')).toHaveLength(1)
  })
})

describe('the writer’s own words, in their own direction', () => {
  it('puts an Arabic headline inside a bdi, so the chrome around it stays put', () => {
    draw(
      adDocument('format.google-search-ad', [
        { id: 'h1', role: 'headline', title: 'العنوان', body: 'تأمين سيارتك في دقائق' },
      ]),
      googleFrame,
    )
    const isolated = host!.querySelector('.ad-card__headline bdi')
    expect(isolated).not.toBeNull()
    expect(isolated!.textContent).toBe('تأمين سيارتك في دقائق')
    expect(host!.querySelector('.ad-card__headline')!.getAttribute('dir')).toBe('auto')
  })
})
