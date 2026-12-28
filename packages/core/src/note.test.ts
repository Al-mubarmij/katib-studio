import { describe, expect, it } from 'vitest'
import { createProject, defaultProject } from './project'
import { firstLineAsName, named, namedByFirstLine, nameOfNote } from './note'

const doc = (...bodies: string[]) => ({ title: '', sections: bodies.map((body, i) => ({ id: `s${i}`, title: '', body })) }) as unknown as Parameters<typeof named>[0]

describe("a note's name is its first line (ADR 0262)", () => {
  it('is the first line with words in it, in either language, its spaces closed up', () => {
    expect(nameOfNote(doc('\n\n  فكرة   عن القهوة \n\nA second line'))).toBe('فكرة عن القهوة')
    expect(nameOfNote(doc('', 'the second section speaks'))).toBe('the second section speaks')
    expect(nameOfNote(doc('  \n\n '))).toBe('')
  })

  it('is cut at a word when the line is a whole page', () => {
    const name = firstLineAsName([Array(60).fill('word').join(' ')])
    expect(name.length).toBeLessThanOrEqual(101)
    expect(name).toMatch(/word…$/)
    expect(firstLineAsName(['x'.repeat(300)])).toBe(`${'x'.repeat(100)}…`)
  })

  it('hands back the same document when the name is already right', () => {
    const once = named(doc('A line'))
    expect(once.title).toBe('A line')
    expect(named(once)).toBe(once)
  })

  it('follows the line only in the Notebook, and only where there are no headings', () => {
    const home = defaultProject('')
    const made = createProject({ id: 'p', now: '' })
    expect(namedByFirstLine({ drawnBy: 'x' } as never, home)).toBe(true)
    expect(namedByFirstLine({ stages: [] } as never, home)).toBe(true)
    expect(namedByFirstLine({ drawnBy: 'x' } as never, made)).toBe(false)
    expect(namedByFirstLine({} as never, home)).toBe(false)
    expect(namedByFirstLine(null, home)).toBe(false)
  })
})
