import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type DocTakes, type ShotRow, type StudioDocument, type TimelineLane } from '@katib/core'
import { TimelineLanes } from './TimelineLanes'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** No alternates filed — the state every lane except Takes is indifferent to. */
const NO_TAKES: DocTakes = { anchors: [], takes: [] }

/** The Video script tempo, so a card's width in a test means what it means in the app. */
const TEMPO = 150

function documentWith(overrides: Partial<StudioDocument> = {}): StudioDocument {
  return {
    id: 'piece',
    title: 'Timeline fixture',
    formatId: 'format.test',
    status: 'draft',
    sections: [
      { id: 'first', title: 'First', body: 'The first moment.', threads: ['Plot'] },
      { id: 'second', title: 'Second', body: 'The payoff arrives.', threads: ['Character'], reel: true },
      { id: 'third', title: 'Third', body: 'A marked ending.', reel: true },
    ],
    promises: [
      {
        id: 'promise',
        setupSectionId: 'second',
        payoffSectionId: 'third',
        setupText: 'The payoff arrives.',
        createdAt: '2026-08-13T00:00:00.000Z',
      },
    ],
    createdAt: '2026-08-13T00:00:00.000Z',
    updatedAt: '2026-08-13T00:00:00.000Z',
    ...overrides,
  }
}

function render(document: StudioDocument, lanes: readonly TimelineLane[], ladderId?: string) {
  return renderToStaticMarkup(
    <TimelineLanes
      document={document}
      lanes={lanes}
      onJump={() => undefined}
      renderCurve={() => <p data-testid="curve">Existing curve</p>}
      takes={NO_TAKES}
      tempoWpm={TEMPO}
      ladderId={ladderId}
    />,
  )
}

function laneCards(markup: string, lane: TimelineLane): string[] {
  const host = document.createElement('div')
  host.innerHTML = markup
  return [...host.querySelectorAll(`[data-timeline-lane="${lane}"] .ed-timeline-card-title`)].map(
    (node) => node.textContent ?? '',
  )
}

describe('format-driven Timeline lanes', () => {
  it('renders only declared lanes, in the format declaration order', () => {
    const host = document.createElement('div')
    host.innerHTML = render(documentWith(), ['reels', 'sections', 'promises'])

    expect([...host.querySelectorAll('[data-timeline-lane]')].map((node) => node.getAttribute('data-timeline-lane'))).toEqual([
      'reels',
      'sections',
      'promises',
    ])
    expect(host.textContent).not.toContain('Keywords')
    expect(host.textContent).not.toContain('Curves')
  })

  it('shows Reels only when configured and only for marked sections', () => {
    const document = documentWith()
    const absent = render(document, ['sections'])
    const present = render(document, ['reels'])

    expect(absent).not.toContain('data-timeline-lane="reels"')
    expect(laneCards(present, 'reels')).toEqual(['Second', 'Third'])
  })

  it('shows Held Beats in Section then beat order, with duration, Bidi text and jump targets', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const source = documentWith({
      heldBeats: [
        { id: 'second-a', sectionId: 'second', durationSeconds: 4, intention: 'دعها تتنفس', createdAt: '2026-08-13T00:00:00.000Z' },
        { id: 'first-a', sectionId: 'first', durationSeconds: 2, intention: 'look', createdAt: '2026-08-13T00:00:01.000Z' },
        { id: 'first-b', sectionId: 'first', durationSeconds: 6, createdAt: '2026-08-13T00:00:02.000Z' },
      ],
    })
    const onJump = vi.fn<(id: string) => void>()
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(
      <TimelineLanes
        document={source}
        lanes={['held-beats']}
        onJump={onJump}
        renderCurve={() => null}
        takes={NO_TAKES}
        tempoWpm={TEMPO}
      />,
    ))

    const buttons = [...container.querySelectorAll<HTMLButtonElement>('[data-timeline-lane="held-beats"] button')]
    expect(buttons.map((button) => button.textContent)).toEqual([
      expect.stringContaining('First'),
      expect.stringContaining('First'),
      expect.stringContaining('Second'),
    ])
    expect(container.textContent).toContain('2 sec')
    expect(container.textContent).toContain('6 sec')
    expect(container.textContent).toContain('4 sec')
    expect([...container.querySelectorAll('bdi.isolate-auto')].map((node) => node.textContent))
      .toEqual(expect.arrayContaining(['look', 'دعها تتنفس']))
    act(() => buttons[2]?.click())
    expect(onJump).toHaveBeenCalledWith('second')
  })

  it('keeps every positional lane in document order after a reorder', () => {
    const document = documentWith()
    const reordered = { ...document, sections: [document.sections[2]!, document.sections[0]!, document.sections[1]!] }

    expect(laneCards(render(document, ['sections', 'threads', 'reels', 'promises']), 'sections')).toEqual([
      'First',
      'Second',
      'Third',
    ])
    expect(laneCards(render(reordered, ['sections', 'threads', 'reels', 'promises']), 'sections')).toEqual([
      'Third',
      'First',
      'Second',
    ])
    expect(laneCards(render(reordered, ['threads']), 'threads')).toEqual(['First', 'Second'])
    expect(laneCards(render(reordered, ['reels']), 'reels')).toEqual(['Third', 'Second'])
  })

  it('uses the existing jump seam for section, thread, promise, and reel cards', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const onJump = vi.fn<(id: string) => void>()
    const mount = document.createElement('div')
    container = mount
    document.body.append(mount)
    root = createRoot(mount)
    act(() => {
      root?.render(
        <TimelineLanes
          document={documentWith()}
          lanes={['sections', 'threads', 'promises', 'reels']}
          onJump={onJump}
          renderCurve={() => null}
          takes={NO_TAKES}
          tempoWpm={TEMPO}
        />,
      )
    })

    const card = (lane: TimelineLane): HTMLButtonElement => {
      const button = mount.querySelector<HTMLButtonElement>(`[data-timeline-lane="${lane}"] button`)
      if (!button) throw new Error(`${lane} lane needs a jumpable card`)
      return button
    }
    const promiseCards = (): HTMLButtonElement[] =>
      [...mount.querySelectorAll<HTMLButtonElement>('[data-timeline-lane="promises"] button')]
    act(() => card('sections').click())
    act(() => card('threads').click())
    act(() => promiseCards()[0]?.click())
    act(() => promiseCards()[1]?.click())
    act(() => card('reels').click())

    expect(onJump.mock.calls).toEqual([['first'], ['first'], ['second'], ['third'], ['second']])
  })

  it('names empty and unavailable source data without inventing a destination', () => {
    const source = documentWith({
      sections: [],
      promises: [
        {
          id: 'missing',
          setupSectionId: 'cut-section',
          setupText: 'Still visible, but no longer on the page.',
          createdAt: '2026-08-13T00:00:00.000Z',
        },
      ],
    })
    const host = document.createElement('div')
    host.innerHTML = render(source, ['sections', 'threads', 'promises', 'reels'])

    expect(host.textContent).toContain('No sections yet.')
    expect(host.textContent).toContain('No keywords yet.')
    expect(host.textContent).toContain('The setup section is gone.')
    expect(host.textContent).toContain('Nothing marked as a Short yet.')
    expect(host.querySelector('[data-timeline-lane="promises"] button')).toBeNull()
  })

  it('isolates Arabic and mixed-direction manuscript text', () => {
    const source = documentWith({
      sections: [
        {
          id: 'arabic',
          title: 'مقدمة 2026',
          body: 'هذا نص عربي مع English 42.',
          threads: ['رحلة A1'],
          reel: true,
        },
      ],
      promises: [],
    })
    const host = document.createElement('div')
    host.innerHTML = render(source, ['sections', 'threads', 'reels'])

    expect(host.textContent).toContain('مقدمة 2026')
    expect(host.textContent).toContain('هذا نص عربي مع English 42.')
    expect(host.querySelectorAll('bdi.isolate-auto')).not.toHaveLength(0)
  })

  it('distinguishes an open promise from a marked payoff whose section is gone', () => {
    const source = documentWith({
      promises: [
        {
          id: 'open',
          setupSectionId: 'first',
          setupText: 'An open setup.',
          createdAt: '2026-08-13T00:00:00.000Z',
        },
        {
          id: 'dangling-payoff',
          setupSectionId: 'second',
          payoffSectionId: 'removed-payoff',
          setupText: 'A setup with a removed payoff.',
          createdAt: '2026-08-13T00:01:00.000Z',
        },
      ],
    })
    const host = document.createElement('div')
    host.innerHTML = render(source, ['promises'])

    expect(host.textContent).toContain('No payoff marked')
    expect(host.textContent).toContain('Payoff section is gone.')
    expect(host.querySelectorAll('[data-timeline-lane="promises"] button')).toHaveLength(2)
  })

  it('keeps a live payoff jumpable when its setup section is gone', () => {
    const source = documentWith({
      sections: [{ id: 'payoff', title: 'Live payoff', body: 'The kept ending.' }],
      promises: [
        {
          id: 'missing-setup',
          setupSectionId: 'removed-setup',
          payoffSectionId: 'payoff',
          setupText: 'The removed setup remains visible.',
          createdAt: '2026-08-13T00:00:00.000Z',
        },
      ],
    })
    const host = document.createElement('div')
    host.innerHTML = render(source, ['promises'])

    expect(host.textContent).toContain('The setup section is gone.')
    // The card's own duration rides in the label too (§ below) — a value drawn purely
    // as CSS width is otherwise invisible to a screen reader.
    expect(
      host.querySelector<HTMLButtonElement>('[data-timeline-lane="promises"] button')?.getAttribute('aria-label'),
    ).toMatch(/^Open Payoff — Live payoff — \d+:\d\d$/)
  })

  it('gates the existing curve strip through the declared Curves lane', () => {
    expect(render(documentWith(), ['sections'])).not.toContain('data-testid="curve"')
    expect(render(documentWith(), ['curves'])).toContain('data-testid="curve"')
  })

  /**
   * Accessibility audit finding — a card's duration lived ONLY in its CSS width
   * (`--lane-width`), invisible to a screen reader, and `aria-label="Open {title}"`
   * suppressed even the card's own visible preview text. Fixed the way TensionStrip
   * and the held-beats card already do it: the value rides in the label.
   */
  it("states a card's own duration in its label, not only in its width", () => {
    const source = documentWith({
      sections: [{ id: 'one', title: 'One', body: `${'word '.repeat(60)}`, threads: ['Plot'] }],
    })
    const host = document.createElement('div')
    host.innerHTML = render(source, ['threads'])
    const button = host.querySelector<HTMLButtonElement>('[data-timeline-lane="threads"] button')
    expect(button?.getAttribute('aria-label')).toMatch(/^Open One — \d+:\d\d$/)
  })

  /**
   * N5 — a card's WIDTH is its duration (design audit §C, "underpowered"). Before this,
   * every card in every lane drew at the same fixed 13rem, so the shelf could not say
   * anything about where the time in a script actually goes.
   */
  describe('a card is as wide as it is long', () => {
    /** `--lane-width`, in rem, off a rendered card. */
    const widths = (markup: string, lane: TimelineLane): number[] => {
      const host = document.createElement('div')
      host.innerHTML = markup
      return [...host.querySelectorAll<HTMLElement>(`[data-timeline-lane="${lane}"] .ed-timeline-card`)].map(
        (card) => Number.parseFloat(/--lane-width:\s*([\d.]+)rem/.exec(card.getAttribute('style') ?? '')?.[1] ?? 'NaN'),
      )
    }

    it('draws a longer section wider than a shorter one', () => {
      const source = documentWith({
        sections: [
          { id: 'short', title: 'Short', body: 'Two words.', threads: ['Plot'] },
          { id: 'long', title: 'Long', body: `${'word '.repeat(300)}`, threads: ['Plot'] },
        ],
      })
      const [shortCard, longCard] = widths(render(source, ['threads']), 'threads')
      expect(shortCard).toBeDefined()
      expect(longCard).toBeDefined()
      expect(longCard!).toBeGreaterThan(shortCard!)
    })

    it('clamps at both ends, so no card is unreadable or runs away', () => {
      const source = documentWith({
        sections: [
          { id: 'empty', title: 'Empty', body: '', threads: ['Plot'] },
          { id: 'huge', title: 'Huge', body: `${'word '.repeat(5000)}`, threads: ['Plot'] },
        ],
      })
      for (const width of widths(render(source, ['threads']), 'threads')) {
        expect(width).toBeGreaterThanOrEqual(9)
        expect(width).toBeLessThanOrEqual(14)
      }
    })

    it('reads the FORMAT’s tempo, so width and the speaking clock cannot disagree', () => {
      const source = documentWith({
        sections: [{ id: 'one', title: 'One', body: `${'word '.repeat(60)}`, threads: ['Plot'] }],
      })
      const slow = renderToStaticMarkup(
        <TimelineLanes document={source} lanes={['threads']} onJump={() => undefined} renderCurve={() => null} takes={NO_TAKES} tempoWpm={60} />,
      )
      const fast = renderToStaticMarkup(
        <TimelineLanes document={source} lanes={['threads']} onJump={() => undefined} renderCurve={() => null} takes={NO_TAKES} tempoWpm={600} />,
      )
      // The same words take longer to say at 60wpm than at 600, so the card is wider.
      expect(widths(slow, 'threads')[0]!).toBeGreaterThan(widths(fast, 'threads')[0]!)
    })
  })

  /**
   * N5 — the Takes lane. It exists because takes were the ONE per-section instrument
   * with no document-wide view anywhere (interaction QA finding 12).
   */
  describe('Takes lane', () => {
    const takesFor = (sectionId: string, count: number): DocTakes => ({
      anchors: [{ id: 'anchor', sectionId, text: 'Second\n\nThe payoff arrives.', currentId: null }],
      takes: Array.from({ length: count }, (_, i) => ({
        id: `take-${i}`,
        anchorId: 'anchor',
        text: `An alternate ${i}.`,
        preview: `An alternate ${i}.`,
        name: '',
        note: '',
        state: 'kept' as const,
        createdAt: '2026-08-17T00:00:00.000Z',
      })),
    })

    const renderTakes = (source: StudioDocument, takes: DocTakes) =>
      renderToStaticMarkup(
        <TimelineLanes document={source} lanes={['takes']} onJump={() => undefined} renderCurve={() => null} takes={takes} tempoWpm={TEMPO} />,
      )

    it('says so plainly when nothing has been filed', () => {
      expect(renderTakes(documentWith(), NO_TAKES)).toContain('No takes yet.')
    })

    it('lists only the sections that actually have takes, and counts them', () => {
      const markup = renderTakes(documentWith(), takesFor('second', 2))
      const host = document.createElement('div')
      host.innerHTML = markup
      const cards = [...host.querySelectorAll('[data-timeline-lane="takes"] .ed-timeline-card')]
      expect(cards).toHaveLength(1)
      expect(cards[0]?.textContent).toContain('Second')
      expect(cards[0]?.textContent).toContain('2 takes')
    })

    it('counts kept takes only — a cut take is not an alternate in play', () => {
      const takes = takesFor('second', 2)
      takes.takes[0]!.state = 'cut'
      const host = document.createElement('div')
      host.innerHTML = renderTakes(documentWith(), takes)
      expect(host.querySelector('[data-timeline-lane="takes"] .ed-timeline-card')?.textContent).toContain('1 take')
    })
  })

  /**
   * P7 Feature B (ADR 0095) — the footage-coverage bar. A 1-D positioned bar over the
   * video's own estimated runtime, reusing `shotCoverage` (ADR 0078); a gap is a plain,
   * unmarked stretch of the bar, never a second marked-up object.
   */
  describe('Exposure lane', () => {
    const shotRow = (overrides: Partial<ShotRow> = {}): ShotRow => ({
      id: 'shot-1',
      anchor: { id: 'anchor-1', sectionId: 'first', start: 0, end: 3, quote: 'The', prefix: '', suffix: '', state: 'attached' },
      visual: 'Wide shot of the desk',
      footageType: 'footage.original',
      source: '',
      notes: '',
      createdAt: '2026-08-13T00:00:00.000Z',
      ...overrides,
    })

    it('says so plainly when nothing has been shot-marked', () => {
      const host = document.createElement('div')
      host.innerHTML = render(documentWith(), ['exposure'])
      expect(host.textContent).toContain('No footage marked yet.')
      expect(host.querySelector('[data-timeline-lane="exposure"] .ed-exposure-bar')).toBeNull()
    })

    it('draws one segment per marked shot, positioned on the shared clock — never a grid', () => {
      const source = documentWith({
        deliverables: {
          shots: [
            shotRow({ id: 'a', anchor: { id: 'anc-a', sectionId: 'first', start: 0, end: 3, quote: 'The', prefix: '', suffix: '', state: 'attached' } }),
            shotRow({ id: 'b', anchor: { id: 'anc-b', sectionId: 'second', start: 4, end: 10, quote: 'payoff', prefix: 'The ', suffix: ' arrives.', state: 'attached' }, visual: 'Close on the reveal' }),
          ],
        },
      })
      const host = document.createElement('div')
      host.innerHTML = render(source, ['exposure'])
      const bar = host.querySelector('[data-timeline-lane="exposure"] .ed-exposure-bar')
      expect(bar).not.toBeNull()
      // No table, no cells — the settled 1-D form (`research/coverage-and-exposure-views.md`).
      expect(host.querySelector('[data-timeline-lane="exposure"] table')).toBeNull()
      const segments = [...host.querySelectorAll<HTMLElement>('[data-timeline-lane="exposure"] .ed-exposure-segment')]
      expect(segments).toHaveLength(2)
      for (const segment of segments) {
        const style = segment.getAttribute('style') ?? ''
        const left = Number.parseFloat(/--exposure-left:\s*([\d.]+)%/.exec(style)?.[1] ?? 'NaN')
        const width = Number.parseFloat(/--exposure-width:\s*([\d.]+)%/.exec(style)?.[1] ?? 'NaN')
        expect(left).toBeGreaterThanOrEqual(0)
        expect(left).toBeLessThanOrEqual(100)
        expect(width).toBeGreaterThan(0)
      }
    })

    it('names the position with the honest "~" estimate, and the length without one', () => {
      const source = documentWith({
        deliverables: { shots: [shotRow()] },
      })
      const host = document.createElement('div')
      host.innerHTML = render(source, ['exposure'])
      const label = host.querySelector('[data-timeline-lane="exposure"] .ed-exposure-segment')?.getAttribute('aria-label')
      expect(label).toContain('Wide shot of the desk')
      expect(label).toMatch(/about ~\d+:\d\d into the video/)
      expect(label).toMatch(/about \d+:\d\d of footage/)
    })

    it('jumps to the shot’s own section, the same seam every other lane uses', () => {
      globalThis.IS_REACT_ACT_ENVIRONMENT = true
      const onJump = vi.fn<(id: string) => void>()
      const source = documentWith({
        deliverables: {
          shots: [shotRow({ anchor: { id: 'anc-c', sectionId: 'third', start: 0, end: 1, quote: 'A', prefix: '', suffix: '', state: 'attached' } })],
        },
      })
      container = document.createElement('div')
      document.body.append(container)
      root = createRoot(container)
      act(() =>
        root?.render(
          <TimelineLanes
            document={source}
            lanes={['exposure']}
            onJump={onJump}
            renderCurve={() => null}
            takes={NO_TAKES}
            tempoWpm={TEMPO}
          />,
        ),
      )
      const segment = container.querySelector<HTMLButtonElement>('[data-timeline-lane="exposure"] .ed-exposure-segment')
      expect(segment).not.toBeNull()
      act(() => segment?.click())
      expect(onJump).toHaveBeenCalledWith('third')
    })

    it('is declared only for the Format that has footage to cover, per the lane list this test suite already exercises', () => {
      // The lane's own availability is pack data (`packages/packs/src/formats.ts`), not
      // asserted here — this only confirms the lane stays silent unless declared, the
      // same rule every other lane already proves in "renders only declared lanes" above.
      const source = documentWith({ deliverables: { shots: [shotRow()] } })
      const absent = render(source, ['sections'])
      expect(absent).not.toContain('data-timeline-lane="exposure"')
    })
  })
})

/**
 * THE AWARENESS-LADDER RIBBON (ADR 0216) — the sales page's blocks in document order,
 * each showing the rung the writer marked it for.
 *
 * The three things worth pinning: it reads DOCUMENT order rather than ladder order (the
 * point is the sequence the page climbs, including where it doubles back), it shows only
 * marked blocks, and it counts nothing — there is no readout anywhere saying a rung is
 * missing, which is the one thing this lane refuses (ADR 0004).
 */
describe('the awareness-ladder ribbon', () => {
  const marked = () =>
    documentWith({
      sections: [
        { id: 'first', title: 'Lead', body: 'The problem, in their words.', stage: 'problem-aware' },
        { id: 'second', title: 'Proof', body: 'A result to rest on.' },
        { id: 'third', title: 'Offer', body: 'The terms and the ask.', stage: 'unaware' },
      ],
    })

  function laneMeta(markup: string): string[] {
    const host = document.createElement('div')
    host.innerHTML = markup
    return [...host.querySelectorAll('[data-timeline-lane="stages"] .ed-timeline-card-meta')].map(
      (node) => node.textContent ?? '',
    )
  }

  it('shows the marked blocks in DOCUMENT order, with each rung’s own plain name', () => {
    const markup = render(marked(), ['stages'], 'ladder.reader-awareness')
    expect(laneCards(markup, 'stages')).toEqual(['Lead', 'Offer'])
    // Document order, not ladder order: `most-aware` is the last rung and the block
    // marked `unaware` is the last block, and the ribbon says so.
    expect(laneMeta(markup)).toEqual(['That something is wrong', 'Nothing at all'])
  })

  it('leaves an unmarked block out, exactly as the keywords lane leaves an untagged one out', () => {
    expect(laneCards(render(marked(), ['stages'], 'ladder.reader-awareness'), 'stages')).not.toContain('Proof')
  })

  it('says so plainly when nothing is marked yet, and never that something is missing', () => {
    const markup = render(documentWith(), ['stages'], 'ladder.reader-awareness')
    expect(markup).toContain('No blocks marked yet.')
    expect(markup).not.toMatch(/missing|incomplete|of 5|coverage/i)
  })

  it('shows a rung id it cannot resolve rather than a blank card', () => {
    const later = documentWith({
      sections: [{ id: 'first', title: 'Lead', body: 'Words.', stage: 'a-rung-from-a-later-build' }],
    })
    expect(laneMeta(render(later, ['stages'], 'ladder.reader-awareness'))).toEqual([
      'a-rung-from-a-later-build',
    ])
  })

  it('renders nothing at all for a Format that does not declare the lane', () => {
    expect(render(marked(), ['sections'])).not.toContain('data-timeline-lane="stages"')
  })
})
