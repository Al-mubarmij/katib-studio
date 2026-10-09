import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  COARSE_QUERY,
  COMPACT_QUERY,
  MEDIUM_QUERY,
  useArrangement,
  useCompactShell,
  useWindowClass,
  windowClassOf,
  type Arrangement,
  type WindowClass,
} from './useCompactShell'

/**
 * The window's size class (ADR 0247 point 8): Material's compact, medium and expanded, read
 * live from the window's width.
 */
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
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** A window whose width the test sets, answering the two queries the hook asks. */
function stubWindowWidth(initial: number) {
  let width = initial
  const lists = new Map<string, { listeners: Set<(event: MediaQueryListEvent) => void> }>()
  const matches = (query: string) =>
    query === COMPACT_QUERY ? width < 600 : query === MEDIUM_QUERY ? width >= 600 && width < 840 : false
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => {
      const entry = lists.get(query) ?? { listeners: new Set() }
      lists.set(query, entry)
      return {
        get matches() {
          return matches(query)
        },
        media: query,
        addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) => entry.listeners.add(listener),
        removeEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) => entry.listeners.delete(listener),
      }
    }),
  )
  return (next: number) => {
    width = next
    for (const [query, entry] of lists) {
      for (const listener of entry.listeners) listener({ matches: matches(query), media: query } as MediaQueryListEvent)
    }
  }
}

function Probe({ onClass }: { onClass: (value: WindowClass) => void }) {
  onClass(useWindowClass())
  return null
}

describe('the window size class (ADR 0247 point 8)', () => {
  it('is compact under 600, medium from 600 to 839, and expanded from 840', () => {
    expect(windowClassOf(375)).toBe('compact')
    expect(windowClassOf(599)).toBe('compact')
    expect(windowClassOf(600)).toBe('medium')
    expect(windowClassOf(744)).toBe('medium')
    expect(windowClassOf(839)).toBe('medium')
    expect(windowClassOf(840)).toBe('expanded')
    expect(windowClassOf(1280)).toBe('expanded')
  })

  it('is compact under 480 tall at any width: a phone on its side is a phone (the phone design\'s §1.3)', () => {
    expect(windowClassOf(844, 390)).toBe('compact')
    expect(windowClassOf(932, 430)).toBe('compact')
    expect(windowClassOf(1280, 479)).toBe('compact')
    expect(windowClassOf(1280, 480)).toBe('expanded')
    expect(windowClassOf(744, 1133)).toBe('medium')
  })

  it('asks the window with range queries, so 600 itself is medium', () => {
    expect(COMPACT_QUERY).toBe('(width < 37.5rem), (height < 30rem)')
    expect(MEDIUM_QUERY).toBe('(37.5rem <= width < 52.5rem) and (height >= 30rem)')
  })

  it('is the desk where a window answers no width query, as a test double that stubs every query false does', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    const seen: WindowClass[] = []
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(<Probe onClass={(value) => seen.push(value)} />))
    expect(seen.at(-1)).toBe('expanded')
  })

  it('says compact exactly where the class is compact: the phone\'s stack and the wall read this', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const resize = stubWindowWidth(599)
    const seen: boolean[] = []
    function Compact() {
      seen.push(useCompactShell())
      return null
    }
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(<Compact />))
    expect(seen.at(-1)).toBe(true)
    act(() => resize(600))
    expect(seen.at(-1)).toBe(false)
  })

  it('reads the class on the first render and follows the window as it changes', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const resize = stubWindowWidth(375)
    const seen: WindowClass[] = []
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(<Probe onClass={(value) => seen.push(value)} />))
    expect(seen[0]).toBe('compact')
    act(() => resize(744))
    expect(seen.at(-1)).toBe('medium')
    act(() => resize(1024))
    expect(seen.at(-1)).toBe('expanded')
    act(() => resize(600))
    expect(seen.at(-1)).toBe('medium')
  })

  it('is expanded where the window cannot be asked, so nothing phone-shaped reaches a desk', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    vi.stubGlobal('matchMedia', undefined)
    const seen: WindowClass[] = []
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => root?.render(<Probe onClass={(value) => seen.push(value)} />))
    expect(seen.at(-1)).toBe('expanded')
  })
})

describe('the arrangement (ADR 0247 point 8; the tablet design, Part 3.1)', () => {
  /** A window of this width whose first pointer is, or is not, a finger. */
  function arrangementAt(width: number, coarse: boolean): Arrangement {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches:
        query === COMPACT_QUERY
          ? width < 600
          : query === MEDIUM_QUERY
            ? width >= 600 && width < 840
            : query === COARSE_QUERY
              ? coarse
              : false,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }))
    const seen: Arrangement[] = []
    function Probe() {
      seen.push(useArrangement())
      return null
    }
    const host = document.createElement('div')
    document.body.append(host)
    const probe = createRoot(host)
    act(() => probe.render(<Probe />))
    act(() => probe.unmount())
    host.remove()
    return seen.at(-1) as Arrangement
  }

  it('a touch window from 840 is a tablet: an iPad on its side is not a desk', () => {
    expect(arrangementAt(1194, true)).toBe('tablet')
    expect(arrangementAt(1366, true)).toBe('tablet')
    expect(arrangementAt(840, true)).toBe('tablet')
  })

  it('a window from 600 to 839 is a tablet with either pointer', () => {
    expect(arrangementAt(744, true)).toBe('tablet')
    expect(arrangementAt(744, false)).toBe('tablet')
  })

  it('the desk is 840 and wider with a fine first pointer, and a compact window is a phone', () => {
    expect(arrangementAt(840, false)).toBe('desk')
    expect(arrangementAt(1440, false)).toBe('desk')
    expect(arrangementAt(375, true)).toBe('phone')
    expect(arrangementAt(599, false)).toBe('phone')
  })
})
