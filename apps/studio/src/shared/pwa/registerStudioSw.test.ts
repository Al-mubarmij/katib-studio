import { beforeEach, describe, expect, it, vi } from 'vitest'
import { registerPreloadErrorRecovery, registerStudioSw } from './registerStudioSw'

// `virtual:pwa-register` is a Vite virtual module — it does not exist as a real
// file, so it is mocked by its specifier rather than a file path. Every other test
// in this codebase that touches a service-worker-registering path mocks THIS
// module instead (`registerStudioSw.ts` is the one file that imports the virtual
// specifier), never the virtual id directly.
const registerSWMock = vi.fn<(options: unknown) => (reload?: boolean) => Promise<void>>()
vi.mock('virtual:pwa-register', () => ({
  registerSW: (options: unknown) => registerSWMock(options),
}))

interface CapturedOptions {
  onNeedRefresh: () => void
  onRegisterError: (error: unknown) => void
}

beforeEach(() => {
  registerSWMock.mockClear()
})

describe('registerStudioSw — the one bridge to virtual:pwa-register (ADR 0113)', () => {
  it('calls onNeedRefresh with a plain update() that activates the waiting worker and reloads', () => {
    const updateSW = vi.fn(() => Promise.resolve())
    registerSWMock.mockReturnValue(updateSW)
    const onNeedRefresh = vi.fn()

    registerStudioSw({ onNeedRefresh, onRegisterError: vi.fn() })
    const options = registerSWMock.mock.calls[0]![0] as CapturedOptions
    options.onNeedRefresh()

    expect(onNeedRefresh).toHaveBeenCalledTimes(1)
    const update = onNeedRefresh.mock.calls[0]![0] as () => void
    // The caller only ever sees a plain () => void — never the raw updateSW, and
    // never asked to decide the `reloadPage` argument itself.
    update()
    expect(updateSW).toHaveBeenCalledWith(true)
  })

  it('never calls onNeedRefresh on its own — only when the plugin says a worker is waiting', () => {
    registerSWMock.mockReturnValue(vi.fn())
    const onNeedRefresh = vi.fn()
    registerStudioSw({ onNeedRefresh, onRegisterError: vi.fn() })
    expect(onNeedRefresh).not.toHaveBeenCalled()
  })

  it('passes a registration failure straight through, never throwing', () => {
    registerSWMock.mockReturnValue(vi.fn())
    const onRegisterError = vi.fn()
    registerStudioSw({ onNeedRefresh: vi.fn(), onRegisterError })

    const options = registerSWMock.mock.calls[0]![0] as CapturedOptions
    const error = new Error('registration failed')
    expect(() => options.onRegisterError(error)).not.toThrow()
    expect(onRegisterError).toHaveBeenCalledWith(error)
  })
})

describe('registerPreloadErrorRecovery (ADR 0130)', () => {
  it('calls the handler when the real vite:preloadError event fires on window', () => {
    const onPreloadError = vi.fn()
    registerPreloadErrorRecovery(onPreloadError)

    // Vite dispatches a real window event with this exact name when a dynamic
    // import of a hashed chunk fails (vite.dev/guide/build). jsdom can dispatch
    // the EVENT — only the underlying network failure is unreproducible here,
    // which is why ADR 0130 also records a live manual verification.
    window.dispatchEvent(new Event('vite:preloadError'))
    expect(onPreloadError).toHaveBeenCalledTimes(1)

    window.dispatchEvent(new Event('vite:preloadError'))
    expect(onPreloadError).toHaveBeenCalledTimes(2)
  })

  it('does nothing until the event actually fires', () => {
    const onPreloadError = vi.fn()
    registerPreloadErrorRecovery(onPreloadError)
    expect(onPreloadError).not.toHaveBeenCalled()
  })
})
