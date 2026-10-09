import { describe, expect, it, vi } from 'vitest'
import { BLOCKED_BY_ANOTHER_TAB } from '@/shared/persistence/keptConnection'
import { errorNotice } from './notice'
import { loadFailureNotice } from './loadFailure'

/** What a failed read of the library tells the writer, by what failed (roadmap row L13). */
const FAILED = errorNotice('Sorry, your documents could not be loaded.')

function blocked(): Error {
  const error = new Error('held')
  error.name = BLOCKED_BY_ANOTHER_TAB
  return error
}

describe('a read of the library that failed', () => {
  it('says nothing when the browser refuses the site its storage: trying again cannot help', () => {
    expect(loadFailureNotice(new DOMException('The operation is insecure.', 'SecurityError'), FAILED, vi.fn(), vi.fn())).toBeNull()
  })

  it('offers the newer studio when the database is newer than this tab', () => {
    const reload = vi.fn()
    const retry = vi.fn()
    const notice = loadFailureNotice(new DOMException('older', 'VersionError'), FAILED, retry, reload)
    expect(notice).toMatchObject({ kind: 'info', text: 'A new version of Katib Studio is ready.', sticky: true })
    expect(notice?.action?.label).toBe('Reload to update')
    notice?.action?.run()
    expect(reload).toHaveBeenCalledTimes(1)
    expect(retry).not.toHaveBeenCalled()
  })

  it('asks for the other tab to be closed when an older studio holds the database', () => {
    const retry = vi.fn()
    const notice = loadFailureNotice(blocked(), FAILED, retry, vi.fn())
    expect(notice).toMatchObject({ kind: 'error', text: 'Katib Studio is open in another tab. Close the other tabs, then try again.' })
    expect(notice?.action?.label).toBe('Try again')
    notice?.action?.run()
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('says the read\'s own sentence with Try again for anything else', () => {
    const retry = vi.fn()
    const notice = loadFailureNotice(new DOMException('lost', 'UnknownError'), FAILED, retry, vi.fn())
    expect(notice).toMatchObject({ kind: 'error', text: 'Sorry, your documents could not be loaded.' })
    expect(notice?.sticky).toBeUndefined()
    expect(notice?.action?.label).toBe('Try again')
    notice?.action?.run()
    expect(retry).toHaveBeenCalledTimes(1)
  })
})
