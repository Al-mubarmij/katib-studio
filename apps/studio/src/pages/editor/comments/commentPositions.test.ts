import { describe, expect, it } from 'vitest'
import { cardWantsTop, cardsFit, columnWidthWanted, sectionsTouched, spanTopIn, stackCards, wordsBoxIn } from './commentPositions'

describe('stackCards — the cards stand beside their words and give way to each other', () => {
  it('leaves a card at its words when nothing is in the way', () => {
    const tops = stackCards([{ id: 'a', anchorTop: 100, height: 60 }], null)
    expect(tops.get('a')).toBe(100)
  })

  it('pushes a card down until it clears the one above, with the gap', () => {
    const tops = stackCards(
      [
        { id: 'a', anchorTop: 100, height: 60 },
        { id: 'b', anchorTop: 120, height: 40 },
        { id: 'c', anchorTop: 400, height: 40 },
      ],
      null,
      8,
    )
    expect(tops.get('a')).toBe(100)
    expect(tops.get('b')).toBe(168)
    // Far enough away to stand at its own words.
    expect(tops.get('c')).toBe(400)
  })

  it('lays the cards out in the order of their words, whatever order they came in', () => {
    const tops = stackCards(
      [
        { id: 'late', anchorTop: 300, height: 40 },
        { id: 'early', anchorTop: 100, height: 40 },
      ],
      null,
    )
    expect(tops.get('early')).toBe(100)
    expect(tops.get('late')).toBe(300)
  })

  it('keeps the picked card at its words and moves the others away above and below', () => {
    const tops = stackCards(
      [
        { id: 'a', anchorTop: 100, height: 60 },
        { id: 'b', anchorTop: 130, height: 60 },
        { id: 'c', anchorTop: 140, height: 60 },
      ],
      'b',
      8,
    )
    expect(tops.get('b')).toBe(130)
    // Above: pushed up to clear the picked card.
    expect(tops.get('a')).toBe(130 - 8 - 60)
    // Below: pushed down past it.
    expect(tops.get('c')).toBe(130 + 60 + 8)
  })

  it('never places a card above the top of the page: the stack falls back to top-down', () => {
    const tops = stackCards(
      [
        { id: 'a', anchorTop: 0, height: 60 },
        { id: 'b', anchorTop: 10, height: 60 },
      ],
      'b',
      8,
    )
    expect(tops.get('a')).toBe(0)
    expect(tops.get('b')).toBe(68)
  })
})

describe('spanTopIn — a span’s top in the scroller’s content', () => {
  it('is the same number scrolled or not', () => {
    const scroller = document.createElement('div')
    const span = document.createElement('span')
    scroller.append(span)
    document.body.append(scroller)
    scroller.getBoundingClientRect = () => ({ top: 50 }) as DOMRect
    span.getBoundingClientRect = () => ({ top: 250 }) as DOMRect
    Object.defineProperty(scroller, 'scrollTop', { value: 0, configurable: true })
    expect(spanTopIn(span, scroller)).toBe(200)
    // Scrolled by 120: the span reads 120 higher on screen, and the answer holds.
    span.getBoundingClientRect = () => ({ top: 130 }) as DOMRect
    Object.defineProperty(scroller, 'scrollTop', { value: 120, configurable: true })
    expect(spanTopIn(span, scroller)).toBe(200)
    scroller.remove()
  })
})

describe('wordsBoxIn — where a comment’s words stand, first line to last', () => {
  it('reads the top of the first span and the bottom of the last, in the scroller’s content', () => {
    const scroller = document.createElement('div')
    const first = document.createElement('span')
    const last = document.createElement('span')
    scroller.append(first, last)
    scroller.getBoundingClientRect = () => ({ top: 50 }) as DOMRect
    first.getBoundingClientRect = () => ({ top: 250, bottom: 274 }) as DOMRect
    last.getBoundingClientRect = () => ({ top: 274, bottom: 298 }) as DOMRect
    Object.defineProperty(scroller, 'scrollTop', { value: 100, configurable: true })
    expect(wordsBoxIn(first, last, scroller)).toEqual({ top: 300, bottom: 348 })
    // One span, read once.
    expect(wordsBoxIn(first, first, scroller)).toEqual({ top: 300, bottom: 324 })
  })
})

describe('cardWantsTop — level with the words in the lane, under them over the page', () => {
  it('stands a card in the lane level with the first line of its words', () => {
    expect(cardWantsTop({ top: 443, bottom: 491 }, false)).toBe(443)
  })

  it('stands a floating card under the last line of its words, with the gap, so it hides none of them', () => {
    expect(cardWantsTop({ top: 443, bottom: 491 }, true, 8)).toBe(499)
  })
})

describe('cardsFit and columnWidthWanted — the cards stand beside the column the writer chose', () => {
  it('fits when the centre holds the column and the lane, and not a pixel short', () => {
    expect(cardsFit(1100, 659, 300)).toBe(true)
    expect(cardsFit(958, 659, 300)).toBe(false)
    expect(cardsFit(959, 659, 300)).toBe(true)
    // A centre not laid out yet is given the benefit, as before.
    expect(cardsFit(0, 659, 300)).toBe(true)
    // A column that asks for the whole pane leaves no room for the lane.
    expect(cardsFit(4000, Number.POSITIVE_INFINITY, 300)).toBe(false)
  })

  it('reads the column’s cap: a length is its width, a share of the pane or none is all of it', () => {
    const column = document.createElement('div')
    document.body.append(column)
    column.style.maxWidth = '600px'
    expect(columnWidthWanted(column)).toBe(600)
    column.style.maxWidth = '100%'
    expect(columnWidthWanted(column)).toBe(Number.POSITIVE_INFINITY)
    column.style.maxWidth = 'none'
    expect(columnWidthWanted(column)).toBe(Number.POSITIVE_INFINITY)
    // No stylesheet to ask: no answer, and the caller keeps its studied default.
    column.style.maxWidth = ''
    expect(columnWidthWanted(column)).toBeUndefined()
    column.remove()
  })
})

describe('sectionsTouched — which sections a batch of mutations reached', () => {
  function editor(): { root: HTMLElement; first: HTMLElement; second: HTMLElement } {
    const root = document.createElement('div')
    const first = document.createElement('section')
    first.setAttribute('data-section-id', 's1')
    first.innerHTML = '<p>one</p>'
    const second = document.createElement('section')
    second.setAttribute('data-section-id', 's2')
    second.innerHTML = '<p>two</p>'
    root.append(first, second)
    return { root, first, second }
  }

  it('names the section a text change is in, and no other', () => {
    const { root, second } = editor()
    const text = second.querySelector('p')!.firstChild!
    const record = { target: text } as unknown as MutationRecord
    expect(sectionsTouched([record], root)).toEqual({ all: false, sectionIds: new Set(['s2']) })
  })

  it('means everything when the editor’s root itself changed (a section added or removed)', () => {
    const { root } = editor()
    const record = { target: root, type: 'childList' } as unknown as MutationRecord
    expect(sectionsTouched([record], root).all).toBe(true)
  })

  it('means nothing when only an attribute of the root changed (the editor marking itself focused)', () => {
    const { root } = editor()
    const record = { target: root, type: 'attributes', attributeName: 'class' } as unknown as MutationRecord
    expect(sectionsTouched([record], root)).toEqual({ all: false, sectionIds: new Set() })
  })

  it('collects every section a batch touched', () => {
    const { root, first, second } = editor()
    const records = [{ target: first.querySelector('p')! }, { target: second.querySelector('p')! }] as unknown as MutationRecord[]
    expect(sectionsTouched(records, root)).toEqual({ all: false, sectionIds: new Set(['s1', 's2']) })
  })
})
