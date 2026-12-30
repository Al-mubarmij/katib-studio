import { describe, expect, it, vi } from 'vitest'
import { commands } from './again'
import { countWords } from './countWords'
import type { TypeActs } from '../typeParts'

/** COUNT AGAIN, the parts of it with no screen (ADR 0261 point 6). The rest is `e2e/count-again.spec.ts`. */

describe('what tells the times a list was counted apart', () => {
  const said = (question: string, project: Parameters<typeof countWords>[2], ...days: string[]) => days.map(countWords(question, null, project).timeOf(days))

  it('is the month, the month and its year, or the day', () => {
    expect(said('How many?', null, '2027-01-27', '2026-12-26')).toEqual(['January', 'December'])
    expect(said('How many?', null, '2027-01-27', '2026-12-26', '2026-01-26')).toEqual(['January 2027', 'December 2026', 'January 2026'])
    const days = said('How many?', null, '2027-01-27', '2027-01-03')
    expect(days.every((day) => /Jan/.test(day) && !/2027/.test(day))).toBe(true)
    expect(new Set(days).size).toBe(2)
  })

  it('is written as the project writes its days', () => {
    expect(said('كم؟', null, '2027-01-27', '2026-12-26')).toEqual(['يناير', 'ديسمبر'])
    expect(said('كم؟', { metadata: { numerals: 'arab' } }, '2027-01-27', '2027-01-03')).toEqual(['٢٧ يناير', '٣ يناير'])
  })
})

describe('Count again in the menus', () => {
  interface Row { id: string; label: string | (() => string); menu: string[]; visible: () => boolean; enabled: () => boolean; whyDisabled: () => string }
  const rows = (piles: unknown[]) => {
    const acts = { view: 'type.count', showView: vi.fn() } as unknown as TypeActs
    return (commands(acts, () => ({ activeDocument: { id: 'd', piles } }) as never) as Row[])
      .filter(({ visible }) => visible())
      .map(({ label, menu, enabled, whyDisabled }) => [typeof label === 'string' ? label : label(), menu.join(' '), enabled() || whyDisabled()])
  }
  const flats = { id: 'f', name: 'Flats', day: '2026-12-26' }

  it('is one row, and with more lists than one their names', () => {
    expect(rows([])).toEqual([['Count again', 'File', 'Count a list first.']])
    expect(rows([{ id: 'x', name: 'Not started' }])).toEqual([['Count again', 'File', 'Count a list first.']])
    expect(rows([flats, { ...flats, id: 'g', follows: 'f' }])).toEqual([['Count again', 'File', true]])
    expect(rows([flats, { id: 'c', name: 'Cars', day: '2026-12-26' }, { id: 'n', name: 'Not started' }])).toEqual([['Flats', 'File Count again', true], ['Cars', 'File Count again', true]])
  })

  it('goes on for a year', () => {
    const year = Array.from({ length: 12 }, (_, n) => ({ id: `m${n}`, name: 'Flats', day: `2026-${String(n + 1).padStart(2, '0')}-26`, ...(n && { follows: `m${n - 1}` }) }))
    expect(rows(year.slice(0, 11))[0]![2]).toBe(true)
    expect(rows(year)[0]![2]).toBe('A count holds up to 12 piles.')
  })
})
