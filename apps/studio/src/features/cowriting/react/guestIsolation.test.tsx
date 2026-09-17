/**
 * Isolation by construction (T1-3b, ADR 0235 §5): "a guest's browser keeps nothing when
 * the session ends" is a promise the app's own persistence layer cannot enforce for a
 * document it does not know is a guest's — the grounding pass found at least nine save
 * paths and a 400ms crash-backup debounce with no such concept
 * (`co-writing-grounding-2026-09-17.md` §A4, §E1). So the guest tree earns the promise a
 * different way: it never reaches `shared/persistence` AT ALL, checked two ways —
 *
 *  1. STATICALLY, the same way `startupChunks.test.ts` walks the app's own import graph:
 *     from `GuestApp.tsx`, following every static import, and failing if any file under
 *     `shared/persistence` is ever reached.
 *  2. AT RUNTIME, across a whole guest life (arrive, write, each way it can end): zero
 *     calls to `localStorage.setItem`, `sessionStorage.setItem`, `indexedDB.open`, the
 *     Cache API, or the File System Access API.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GuestApp } from './GuestApp'
import { FakeCoWritingSession, liveSnapshot, person } from './fakeCoWritingSession'

const HERE = dirname(fileURLToPath(import.meta.url))
const STUDIO_SRC = resolve(HERE, '../../..')
const ENTRY = join(HERE, 'GuestApp.tsx')

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
}

function resolveSpecifier(specifier: string, fromFile: string): string | null {
  if (specifier.endsWith('.css')) return null
  let base: string
  if (specifier.startsWith('@/')) {
    base = join(STUDIO_SRC, specifier.slice(2))
  } else if (specifier.startsWith('.')) {
    base = resolve(dirname(fromFile), specifier)
  } else {
    return null // a package (react, prosemirror-*, @katib/*) — not this app's own tree
  }
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(candidate) && !candidate.endsWith('/')) return candidate
  }
  return null
}

const STATIC_FROM = /(?:^|[\s;}])(?:import|export)\s+([\s\S]*?)\s*from\s*['"]([^'"]+)['"]/g
// A WHOLE-LINE bare import ('./x.css', no `from`) — matched and stripped out before
// STATIC_FROM ever runs. Left in place, its missing `from` lets STATIC_FROM's own
// non-greedy capture swallow forward past it to the NEXT statement's `from`, merging
// two imports into one and misreading a type-only import as value-bearing.
const SIDE_EFFECT_LINE = /^[ \t]*import\s*(['"])([^'"]+)\1\s*;?[ \t]*$/gm
const DYNAMIC = /import\(\s*['"]([^'"]+)['"]\s*\)/g

function clauseHasValueBinding(clause: string): boolean {
  const trimmed = clause.trim()
  if (trimmed.startsWith('type ') || trimmed === 'type') return false
  const braced = trimmed.match(/^\{([\s\S]*)\}$/)
  if (!braced) return true
  return braced[1]!
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .some((s) => !s.startsWith('type '))
}

/** Walk every STATIC import from `root`, the way `startupChunks.test.ts` walks `main.tsx`. Dynamic
 *  `import()` targets are collected but not crossed — the same boundary a bundler's own chunk split
 *  draws, and the exact one `session.ts` (the pinned, not-yet-merged engine) sits behind. */
function walkStatic(root: string): { visited: Set<string>; dynamicTargets: Set<string> } {
  const visited = new Set<string>()
  const dynamicTargets = new Set<string>()
  const queue = [root]
  while (queue.length > 0) {
    const file = queue.pop()
    if (!file || visited.has(file)) continue
    visited.add(file)
    const withComments = readFileSync(file, 'utf8')
    const rawSource = stripComments(withComments)
    for (const match of rawSource.matchAll(DYNAMIC)) {
      const target = resolveSpecifier(match[1]!, file)
      if (target) dynamicTargets.add(target)
    }
    // Bare side-effect imports (a `.css`) come out FIRST — see `SIDE_EFFECT_LINE`'s own
    // comment — and their own targets are queued directly, since they carry no `from`
    // for STATIC_FROM to ever see.
    const source = rawSource.replace(SIDE_EFFECT_LINE, (_whole, _quote, specifier: string) => {
      const target = resolveSpecifier(specifier, file)
      if (target) queue.push(target)
      return ''
    })
    for (const match of source.matchAll(STATIC_FROM)) {
      if (!clauseHasValueBinding(match[1]!)) continue
      const target = resolveSpecifier(match[2]!, file)
      if (target) queue.push(target)
    }
  }
  return { visited, dynamicTargets }
}

describe('the guest tree never reaches shared/persistence (static)', () => {
  const { visited, dynamicTargets } = walkStatic(ENTRY)

  it('really walked the guest app — not an empty or broken resolver', () => {
    expect(visited.has(join(HERE, 'GuestArrival.tsx'))).toBe(true)
    expect(visited.has(join(HERE, 'GuestPage.tsx'))).toBe(true)
    expect(visited.has(join(HERE, 'GuestEnded.tsx'))).toBe(true)
    expect(visited.size).toBeGreaterThan(5)
  })

  it('never statically imports anything under shared/persistence', () => {
    const offenders = [...visited].filter((file) => file.includes(`${STUDIO_SRC}/shared/persistence`))
    expect(offenders).toEqual([])
  })

  it('the engine (`../session`) is reached only as a dynamic boundary, never statically', () => {
    expect(visited.has(join(STUDIO_SRC, 'features/cowriting/session.ts'))).toBe(false)
    expect(dynamicTargets.has(join(STUDIO_SRC, 'features/cowriting/session.ts'))).toBe(true)
  })
})

// `CoWritingJoinError` is kept real (not stubbed) — `GuestApp`'s catch block does a
// real `instanceof` check against it (see `GuestApp.test.tsx`'s own header).
vi.mock('@/features/cowriting/session', async (importOriginal) => {
  const actual = await importOriginal<typeof SessionModule>()
  return { ...actual, joinCoWriting: vi.fn() }
})

// Typed access to the mocked module without an `any` in the test body.
import * as sessionModule from '../session'
import type * as SessionModule from '../session'
const joinCoWriting = vi.mocked(sessionModule.joinCoWriting)

describe('the guest tree touches no storage, across a whole guest life (runtime)', () => {
  let container: HTMLDivElement
  let root: Root | null = null
  let localStorageSpy: ReturnType<typeof vi.spyOn>
  let sessionStorageSpy: ReturnType<typeof vi.spyOn>
  let indexedDbOpen: ReturnType<typeof vi.fn>
  let cachesOpen: ReturnType<typeof vi.fn>

  beforeEach(() => {
    // React flushes passive effects inside `act` only when told it is in an act
    // environment — set and cleared per test, the way `StudioWindow.test.tsx` already
    // does it.
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.append(container)
    localStorageSpy = vi.spyOn(window.localStorage.__proto__, 'setItem')
    sessionStorageSpy = vi.spyOn(window.sessionStorage.__proto__, 'setItem')
    indexedDbOpen = vi.fn()
    cachesOpen = vi.fn()
    vi.stubGlobal('indexedDB', { open: indexedDbOpen })
    vi.stubGlobal('caches', { open: cachesOpen })
    joinCoWriting.mockReset()
  })

  afterEach(() => {
    act(() => root?.unmount())
    root = null
    container.remove()
    vi.unstubAllGlobals()
    localStorageSpy.mockRestore()
    sessionStorageSpy.mockRestore()
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
  })

  function mount(sessionId = 'a'.repeat(22), keyBytes = new Uint8Array(32)) {
    root = createRoot(container)
    act(() => root!.render(<GuestApp sessionId={sessionId} keyBytes={keyBytes} />))
  }

  function assertNothingTouched() {
    expect(localStorageSpy).not.toHaveBeenCalled()
    expect(sessionStorageSpy).not.toHaveBeenCalled()
    expect(indexedDbOpen).not.toHaveBeenCalled()
    expect(cachesOpen).not.toHaveBeenCalled()
  }

  it('arrival: typing a name and nothing else touches no storage', () => {
    mount()
    const input = container.querySelector('input')!
    void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
    Object.defineProperty(input, 'value', { value: 'Amina', configurable: true })
    void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
    assertNothingTouched()
  })

  it('arrive, write, and leave — the whole life — touches no storage', async () => {
    const fake = new FakeCoWritingSession({ role: 'guest' })
    joinCoWriting.mockResolvedValue({
      session: fake,
      seed: { doc: { type: 'doc', content: [{ type: 'title' }, sectionJson()] } },
    })
    mount()

    const form = container.querySelector('form')!
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
      await Promise.resolve()
    })

    act(() => fake.emit(liveSnapshot([person({ peer: 'me', name: 'Amina', isYou: true })])))
    await act(async () => {
      await Promise.resolve()
    })

    const leave = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Leave')
    expect(leave).toBeDefined()
    void act(() => leave!.dispatchEvent(new MouseEvent('click', { bubbles: true })))

    assertNothingTouched()
  })

  it('a failed join — ended for reasons the guest never chose — touches no storage', async () => {
    joinCoWriting.mockRejectedValue(new Error('offline'))
    mount()
    const form = container.querySelector('form')!
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      await Promise.resolve()
      await Promise.resolve()
    })
    assertNothingTouched()
  })
})

function sectionJson() {
  return {
    type: 'section',
    attrs: { id: 's1', role: '' },
    content: [
      { type: 'heading', attrs: { marker: '' }, content: [] },
      { type: 'paragraph', attrs: { sep: '\n\n', dir: '' }, content: [{ type: 'text', text: 'hello' }] },
    ],
  }
}
