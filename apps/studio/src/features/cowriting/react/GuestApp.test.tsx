/**
 * The whole guest life (T1-3b, ADR 0235): arrival, the page, and each way it can end.
 * `joinCoWriting` itself is stubbed throughout — driven here against
 * `FakeCoWritingSession`, the same fake `useCoWritingHost.test.ts` and
 * `guestIsolation.test.tsx` use — but the rest of `../session` (`CoWritingJoinError`
 * included) is kept real: `GuestApp`'s catch block does a real `instanceof` check
 * against it, so a mock that dropped it would make every rejection test throw from
 * inside the component instead of testing anything. The real engine driven end to
 * end (real `joinCoWriting`, real relay behaviour) lives in `joinRefusal.test.tsx`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GuestApp } from './GuestApp'
import { FakeCoWritingSession, endedSnapshot, liveSnapshot, person } from './fakeCoWritingSession'
import type { CoWritingEndReason } from '../session'
import type * as SessionModule from '../session'

vi.mock('@/features/cowriting/session', async (importOriginal) => {
  const actual = await importOriginal<typeof SessionModule>()
  return { ...actual, joinCoWriting: vi.fn() }
})
import * as sessionModule from '../session'
const joinCoWriting = vi.mocked(sessionModule.joinCoWriting)

const SEED = {
  doc: {
    type: 'doc',
    content: [
      { type: 'title', content: [{ type: 'text', text: 'A shared piece' }] },
      {
        type: 'section',
        attrs: { id: 's1', role: '' },
        content: [
          { type: 'heading', attrs: { marker: '' }, content: [] },
          {
            type: 'paragraph',
            attrs: { sep: '\n\n', dir: '' },
            content: [{ type: 'text', text: 'Already on the page' }],
          },
        ],
      },
    ],
  },
}

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  joinCoWriting.mockReset()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount() {
  root = createRoot(container)
  act(() => root!.render(<GuestApp sessionId={'a'.repeat(22)} keyBytes={new Uint8Array(32)} />))
}

function typeName(name: string) {
  const input = container.querySelector('input')!
  Object.defineProperty(input, 'value', { value: name, configurable: true })
  void act(() => input.dispatchEvent(new Event('input', { bubbles: true })))
}

async function continueArrival() {
  const form = container.querySelector('form')!
  await act(async () => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('arrival', () => {
  it('is one labelled name field, one button, and the one line saying what this is', () => {
    mount()
    expect(container.querySelector('h1')?.textContent).toBe('Write together')
    const input = container.querySelector('input')!
    const label = container.querySelector('label')!
    expect(label.textContent).toBe('Your name')
    expect(label.getAttribute('for')).toBe(input.id)
    expect(container.querySelectorAll('input')).toHaveLength(1)
    expect(container.querySelector('button')?.textContent).toBe('Continue')
    expect(container.querySelector('.cowriting-guest-note')?.textContent).toBe(
      "You will write on someone else's page. Nothing is kept on this device.",
    )
  })

  it('a non-link boot never reaches this component at all — see main.test.tsx', () => {
    // Documented here rather than asserted: GuestApp is reached only through
    // `main.tsx`'s own `parseLiveLink` branch (main.test.tsx covers that decision).
    expect(true).toBe(true)
  })
})

describe('reaching the page', () => {
  it('shows "Connecting…" while `joinCoWriting` is pending, then the seed once it resolves', async () => {
    let resolveJoin!: (value: Awaited<ReturnType<typeof sessionModule.joinCoWriting>>) => void
    joinCoWriting.mockReturnValue(
      new Promise((resolve) => {
        resolveJoin = resolve
      }),
    )
    mount()
    typeName('Amina')
    const form = container.querySelector('form')!
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(container.querySelector('[role="status"]')?.textContent).toBe('Connecting…')

    const fake = new FakeCoWritingSession({ role: 'guest', snapshot: liveSnapshot([]) })
    await act(async () => {
      resolveJoin({ session: fake, seed: SEED })
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(container.textContent).toContain('Already on the page')
    expect(fake.attachedViews).toHaveLength(1)
  })

  it('an immediately-ended join (full, no-session, …) never shows the page at all', async () => {
    const fake = new FakeCoWritingSession({ role: 'guest', snapshot: endedSnapshot('full') })
    joinCoWriting.mockResolvedValue({ session: fake, seed: SEED })
    mount()
    typeName('Amina')
    await continueArrival()

    expect(container.textContent).not.toContain('Already on the page')
    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      'Five people are already writing. Try again later.',
    )
    expect(fake.attachedViews).toHaveLength(0)
    expect(fake.detachCount).toBe(1)
  })
})

describe('every way it ends, said plainly', () => {
  const CASES: [CoWritingEndReason, string][] = [
    ['host-ended', 'The writer ended it.'],
    ['host-away', 'The writer left, so it ended.'],
    ['too-long', 'It ran for twelve hours and ended.'],
    ['full', 'Five people are already writing. Try again later.'],
    ['no-session', 'This invitation no longer works.'],
  ]

  for (const [reason, text] of CASES) {
    it(`"${reason}" reads "${text}", the page unmounted`, async () => {
      const fake = new FakeCoWritingSession({ role: 'guest', snapshot: liveSnapshot([]) })
      joinCoWriting.mockResolvedValue({ session: fake, seed: SEED })
      mount()
      typeName('Amina')
      await continueArrival()
      expect(container.textContent).toContain('Already on the page')

      act(() => fake.emit(endedSnapshot(reason)))

      expect(container.querySelector('[role="status"]')?.textContent).toBe(text)
      expect(container.textContent).not.toContain('Already on the page')
      expect(container.querySelector('.pc-editor')).toBeNull()
    })
  }

  it('a failed `joinCoWriting` reads plainly, never a stack trace', async () => {
    joinCoWriting.mockRejectedValue(new Error('the relay refused the socket'))
    mount()
    typeName('Amina')
    await continueArrival()
    expect(container.querySelector('[role="status"]')?.textContent).toBe(
      'Something went wrong. Ask for a new invitation.',
    )
  })

  it('a `CoWritingJoinError` rejection reads its OWN reason, not the generic sentence', async () => {
    // The defect this guards against: `joinCoWriting` never resolves with an
    // already-ended session for a relay refusal (full/no-session/a wrong secret) — it
    // REJECTS with the reason the relay gave, and the catch block used to discard it,
    // always showing the generic sentence regardless of what actually happened.
    joinCoWriting.mockRejectedValue(new sessionModule.CoWritingJoinError('no-session', 'This link has ended.'))
    mount()
    typeName('Amina')
    await continueArrival()
    expect(container.querySelector('[role="status"]')?.textContent).toBe('This invitation no longer works.')
  })

  it('leaving reads "You left." and detaches, without waiting on the engine', async () => {
    const fake = new FakeCoWritingSession({ role: 'guest', snapshot: liveSnapshot([]) })
    joinCoWriting.mockResolvedValue({ session: fake, seed: SEED })
    mount()
    typeName('Amina')
    await continueArrival()

    const leave = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Leave')!
    void act(() => leave.dispatchEvent(new MouseEvent('click', { bubbles: true })))

    expect(container.querySelector('[role="status"]')?.textContent).toBe('You left.')
    expect(fake.endCount).toBe(1)
    expect(fake.detachCount).toBe(1)
  })
})

describe('the people here', () => {
  it('names who is here, marking "(you)" — and nobody else\'s name', async () => {
    const fake = new FakeCoWritingSession({
      role: 'guest',
      snapshot: liveSnapshot([
        person({ peer: 'me', name: 'Amina', isYou: true }),
        person({ peer: 'them', name: 'Yusuf', isHost: true }),
      ]),
    })
    joinCoWriting.mockResolvedValue({ session: fake, seed: SEED })
    mount()
    typeName('Amina')
    await continueArrival()

    const names = [...container.querySelectorAll('[aria-label="The people here"] li')].map(
      (li) => li.textContent,
    )
    expect(names).toEqual(['Amina (you)', 'Yusuf'])
  })
})
