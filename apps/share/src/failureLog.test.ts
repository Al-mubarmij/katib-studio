/**
 * The log line for a swallowed failure (G-3, ADR 0240 §2): the place, the project's id, the
 * error's name and code, and never its message. Each place that writes one is tested in its
 * own suite (`sharingRoutes.test.ts`, `commentNotices.test.ts`, `accounts.test.ts`,
 * `projectRoom.test.ts`), each with an error whose message holds an address.
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { failureLine, logBetterAuth, logFailure, logRejections } from './failureLog'
import { loggedText } from './testSupport/loggedText'

afterEach(() => {
  vi.restoreAllMocks()
})

const sendError = () => Object.assign(new Error('could not send to writer@example.com'), { code: 'E_RATE_LIMIT_EXCEEDED' })

describe('a failure\'s log line', () => {
  it('holds the place, the project, the error\'s name and code, and not its message', () => {
    expect(failureLine('comment-email', sendError(), 'project-1')).toEqual({
      failure: 'comment-email',
      projectId: 'project-1',
      name: 'Error',
      code: 'E_RATE_LIMIT_EXCEEDED',
    })
  })

  it('writes "other" for a name or a code that is not a plain word, so no address gets in', () => {
    const odd = Object.assign(new Error('x'), { code: 'writer@example.com' })
    odd.name = 'Refused writer@example.com'
    expect(failureLine('sharing-email', odd)).toEqual({ failure: 'sharing-email', projectId: null, name: 'other', code: 'other' })
  })

  it('names what was thrown when it is not an Error, and has no code then', () => {
    expect(failureLine('project-access', 'writer@example.com')).toEqual({ failure: 'project-access', projectId: null, name: 'string', code: null })
  })

  it('goes to console.error as one line', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    logFailure('history-snapshot', new TypeError('R2 is down'), 'project-1')
    expect(error).toHaveBeenCalledTimes(1)
    expect(error).toHaveBeenCalledWith({ failure: 'history-snapshot', projectId: 'project-1', name: 'TypeError', code: null })
  })

  it('writes one line for each send of a batch that failed, and none for those that went', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const results = await Promise.allSettled([Promise.resolve(), Promise.reject(sendError()), Promise.reject(sendError())])
    logRejections('sharing-email', results)
    expect(error).toHaveBeenCalledTimes(2)
    expect(loggedText(error.mock.calls)).not.toContain('@')
  })
})

describe('Better Auth\'s own log lines', () => {
  it('keep its words and each error\'s name and code, and leave out anything else it passes', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    logBetterAuth('error', 'Failed to run background task:', sendError(), { email: 'writer@example.com' }, 'writer@example.com')
    logBetterAuth('warn', 'User not found')
    expect(error).toHaveBeenCalledWith({ betterAuth: 'Failed to run background task:', errors: [{ name: 'Error', code: 'E_RATE_LIMIT_EXCEEDED' }] })
    expect(warn).toHaveBeenCalledWith({ betterAuth: 'User not found', errors: [] })
    expect(loggedText([...error.mock.calls, ...warn.mock.calls])).not.toContain('@')
  })
})
