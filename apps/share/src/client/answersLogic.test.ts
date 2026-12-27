import { describe, expect, it } from 'vitest'
import { answersShown, checkAnswer, whenAnswered } from './answersLogic'

const at = (id: string, on: string, said: 'approved' | 'change', createdAt: string) => ({ id, on, said, createdAt })

describe('the answers on a sent page', () => {
  it('shows the last one to each thing', () => {
    const shown = answersShown([at('a', '1', 'approved', '2026-02-16T10:00:00.000Z'), at('b', '2', 'approved', '2026-02-16T10:01:00.000Z'), at('c', '1', 'change', '2026-02-16T10:02:00.000Z')])
    expect(shown.map(({ id }) => id).sort()).toEqual(['b', 'c'])
  })

  it('asks for a name always, and for words with a request', () => {
    expect(checkAnswer('approved', '', '')).toBe('name')
    expect(checkAnswer('approved', '', 'طارق')).toBeNull()
    expect(checkAnswer('change', ' ', 'طارق')).toBe('body')
    expect(checkAnswer('change', 'أقصر', 'طارق')).toBeNull()
  })

  it('says the day and the hour in the page\'s language, with the digits the studio uses', () => {
    const iso = new Date(2026, 1, 16, 9, 5).toISOString()
    expect(whenAnswered(iso, false)).toBe('16 February, 09:05')
    expect(whenAnswered(iso, true)).toBe('16 فبراير، 09:05')
  })
})
