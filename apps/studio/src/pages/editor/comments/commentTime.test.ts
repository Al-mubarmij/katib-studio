import { describe, expect, it } from 'vitest'
import { answeredWhen } from '../answers/answering'
import { byLink, commentTime, commentWhen } from './commentTime'

const createdAt = '2026-03-04T10:00:00.000Z'
const verdict = { said: 'approved' as const, covers: [] }
const fromSentPage = { id: 'p1', forWhom: '' }

describe('an answer by link says so beside the name that was typed (ADR 0259 point 3)', () => {
  it('in the comments and under Answers, and nothing else says it', () => {
    expect(commentWhen({ createdAt, verdict, fromSentPage })).toBe(`${commentTime(createdAt)}, by link`)
    expect(answeredWhen({ createdAt, verdict, fromSentPage } as never)).toMatch(/, by link$/)
    expect(byLink({ verdict, fromSentPage })).toBe(', by link')
    for (const own of [{ verdict }, { fromSentPage }, {}]) expect(commentWhen({ createdAt, ...own })).toBe(commentTime(createdAt))
    expect(answeredWhen({ createdAt, verdict } as never)).not.toContain('by link')
  })
})
