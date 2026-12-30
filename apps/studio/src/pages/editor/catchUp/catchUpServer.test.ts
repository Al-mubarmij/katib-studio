/** What the list reads as opened, while the studio stands open (C9-7, ADR 0259 point 7). */
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { wasReminded } from './catchUpActs'
import { look, openedAt, refresh, useServerAnswer } from './catchUpServer'

const server = { opened: {} as Record<string, number>, told: [] as string[][], up: true, moved: [] as { id: number }[] }
/** The server's two answers. */
const answer = (url: string, init?: RequestInit) => {
  if (!server.up) return Promise.reject(new TypeError('offline'))
  const json = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } }))
  if (url.endsWith('/catch-up')) return json({ now: Date.now(), opened: server.opened, wrote: [], reminded: {}, people: [], moved: server.moved })
  server.told.push((JSON.parse(init?.body as string) as { pages: string[] }).pages)
  return json({ ok: true })
}

type Held = NonNullable<ReturnType<typeof useServerAnswer>[0]>
/** What the store holds, read as the list reads it. */
function read(id: string): Held {
  let held: Held | null = null
  const root = createRoot(document.createElement('div'))
  const Reader = () => {
    held = useServerAnswer(id)[0]
    return null
  }
  flushSync(() => root.render(createElement(Reader)))
  root.unmount()
  return held!
}
const settled = () => new Promise((resolve) => setTimeout(resolve, 50))
beforeEach(() => {
  Object.assign(server, { opened: { page: 1000, strings: 2000 }, told: [], up: true, moved: [] })
  vi.stubGlobal('fetch', vi.fn((url: RequestInfo | URL, init?: RequestInit) => answer(url as string, init)))
})
afterEach(() => vi.unstubAllGlobals())

describe('when a page was last opened, as the list reads it', () => {
  it('reads the times before it tells the server of the page open now', async () => {
    const id = 'one'
    look(id, 'page')
    expect(server.told).toEqual([])
    await vi.waitFor(() => expect(server.told).toEqual([['page']]))
  })

  it('a page gone to leaves the list, and comes back only with what is changed after it is left', async () => {
    const id = 'two'
    await refresh(id)
    const leaveFirst = look(id, 'page')
    let held = read(id)
    // It stood open as the project opened: nobody went to it, so it stays on the list.
    expect(openedAt(held, 'page')).toBe(1000)
    leaveFirst()
    const leave = look(id, 'strings')
    expect(openedAt(held, 'strings')).toBeNull()
    leave()
    expect(openedAt(held, 'strings')).toBeGreaterThan(Date.now() - 5000)
    // One nobody has opened reads from the first time this person was in the project.
    expect(openedAt(held, 'new')).toBe(1000)
    // A later answer does not move the times the list began with.
    server.opened = { page: 9000, strings: 9000 }
    await refresh(id)
    held = read(id)
    expect(openedAt(held, 'page')).toBe(1000)
    wasReminded(id, ['c1'], 'lina', 5)
    expect(held.answer?.reminded).toEqual({ 'c1 lina': 5 })
  })

  it('keeps the moves of a day it was told of, though the server counts from a later time now', async () => {
    const id = 'moves'
    server.moved = [{ id: 1 }, { id: 2 }]
    await refresh(id)
    server.moved = [{ id: 2 }, { id: 3 }]
    await refresh(id)
    expect(read(id).answer?.moved.map((one) => one.id)).toEqual([1, 2, 3])
  })

  it('offline, tells the server nothing', async () => {
    server.up = false
    const id = 'three'
    look(id, 'page')
    await settled()
    await settled()
    expect(server.told).toEqual([])
  })
})
