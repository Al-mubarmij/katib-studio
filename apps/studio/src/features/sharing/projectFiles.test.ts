/**
 * A project's kept files between this device and the server (`projectFiles.ts`): a project that
 * arrives on the account naming files gets them in its own place from the device that holds
 * them, and a copy made of a project on the account fetches a file this device never held from
 * the project's place first. `fetch` is stubbed at the server's two material-file routes, as
 * `StudioProvider.materialFiles.test.tsx` stubs them.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LIMITS_ON_USE } from '@katib/core/sharedProject'
import { createMemoryMaterialFiles } from '@/shared/persistence/materialFilesStore'
import { filesFromServer, sendFilesToServer } from './projectFiles'

const bytes = (...values: number[]) => new Uint8Array(values).buffer

/** Answers each file route in turn from `answer`; every call is recorded as `METHOD path`. */
function server(answer: (method: string, path: string) => Response | Promise<Response>) {
  const asked: string[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init?: RequestInit) => {
      const method = init?.method ?? 'GET'
      const path = new URL(input).pathname
      asked.push(`${method} ${path}`)
      return answer(method, path)
    }),
  )
  return asked
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sending a project\'s files to its own place on the server', () => {
  it('sends every file of the project this device holds, and none it does not', async () => {
    const asked = server(() => new Response(JSON.stringify({ ok: true }), { status: 200 }))
    const store = createMemoryMaterialFiles()
    await store.put('k1', { type: 'image/png', bytes: bytes(1, 2) })
    await store.put('k3', { type: 'application/pdf', bytes: bytes(3) })
    const sent = await sendFilesToServer('srv-copy', ['k1', 'k2', 'k3'], store)
    expect(sent).toEqual({ ok: true, withheld: null })
    expect(asked).toEqual(['PUT /api/projects/srv-copy/materials/files/k1', 'PUT /api/projects/srv-copy/materials/files/k3'])
  })

  it('stops, to be tried again, when the server cannot be reached', async () => {
    const asked = server((_method, path) => {
      if (path.endsWith('/k2')) throw new TypeError('Failed to fetch')
      return new Response(JSON.stringify({ ok: true }), { status: 200 })
    })
    const store = createMemoryMaterialFiles()
    for (const key of ['k1', 'k2', 'k3']) await store.put(key, { type: 'image/png', bytes: bytes(1) })
    expect(await sendFilesToServer('srv-copy', ['k1', 'k2', 'k3'], store)).toEqual({ ok: false })
    expect(asked).toHaveLength(2)
  })

  it('goes on past a file the account has no room for, and says the limit once', async () => {
    server((_method, path) => (path.endsWith('/k1') ? new Response(JSON.stringify({ error: 'storage-full' }), { status: 413 }) : new Response(JSON.stringify({ ok: true }), { status: 200 })))
    const store = createMemoryMaterialFiles()
    for (const key of ['k1', 'k2']) await store.put(key, { type: 'image/png', bytes: bytes(1) })
    expect(await sendFilesToServer('srv-copy', ['k1', 'k2'], store)).toEqual({ ok: true, withheld: `Your projects are over the ${LIMITS_ON_USE.storageGigabytes} GB limit.` })
  })

  it('leaves a file the server refuses for a reason that is not a limit', async () => {
    server(() => new Response(JSON.stringify({ error: 'not-allowed' }), { status: 403 }))
    const store = createMemoryMaterialFiles()
    await store.put('k1', { type: 'image/png', bytes: bytes(1) })
    expect(await sendFilesToServer('srv-copy', ['k1'], store)).toEqual({ ok: true, withheld: null })
  })
})

describe('a file this device never held, from the project\'s place', () => {
  it('reads a file this device holds here, asking the server nothing', async () => {
    const asked = server(() => new Response(null, { status: 500 }))
    const store = createMemoryMaterialFiles()
    await store.put('k1', { type: 'image/png', bytes: bytes(7) })
    const found = await filesFromServer(store, 'srv-1').get('k1')
    expect(new Uint8Array(found!.bytes)).toEqual(new Uint8Array([7]))
    expect(asked).toEqual([])
  })

  it('fetches one it does not hold from the project\'s place, and keeps it for next time', async () => {
    const asked = server(() => new Response(bytes(9, 8), { status: 200, headers: { 'Content-Type': 'image/png' } }))
    const store = createMemoryMaterialFiles()
    const found = await filesFromServer(store, 'srv-1').get('k1')
    expect(found?.type).toBe('image/png')
    expect(new Uint8Array((await store.get('k1'))!.bytes)).toEqual(new Uint8Array([9, 8]))
    expect(asked).toEqual(['GET /api/projects/srv-1/materials/files/k1'])
  })

  it('has nothing when neither this device nor the server has it', async () => {
    server(() => new Response(JSON.stringify({ error: 'not-found' }), { status: 404 }))
    const store = createMemoryMaterialFiles()
    expect(await filesFromServer(store, 'srv-1').get('k1')).toBeNull()
    expect(await store.get('k1')).toBeNull()
  })
})
