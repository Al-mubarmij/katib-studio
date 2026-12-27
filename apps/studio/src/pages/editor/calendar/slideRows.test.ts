import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from '@katib/core'
import { placeOver } from './rowDrag'
import { digitsOf, sideOfRows, wordsCounted } from './slideRows'

const slides = (...bodies: string[]) => bodies.map((body, at) => ({ id: `s${at}`, role: 'slide', title: 'Slide', body })) as Section[]
const side = (rows: Section[], caption = '', page: 'rtl' | 'ltr' = 'ltr') =>
  sideOfRows({ id: 'd', sections: [...rows, { id: 'c', role: 'caption', title: '', body: caption }] } as unknown as StudioDocument, rows, page)

describe('the side slides are read from', () => {
  it('is the side of the slides’ own language, whatever the caption or the first word is in', () => {
    expect(side(slides('Rawa تفتح أبوابها في حي الملقا', '3 أيام'), 'Written in English, and much longer than the slides are.')).toBe('rtl')
    expect(side(slides('We roast on Wednesday', 'قهوة'), 'نحمّص مرة في الأسبوع، يوم الأربعاء. اللي يطلب بعد ظهر الثلاثاء')).toBe('ltr')
  })
  it('is the page’s while nothing is written', () => {
    expect(side(slides('', '5'), '', 'rtl')).toBe('rtl')
    expect(side(slides(''), '', 'ltr')).toBe('ltr')
  })
})

it('numbers are in the project’s digits', () => {
  const project = (numerals?: string) => ({ metadata: { numerals } }) as never
  expect([digitsOf(null, 'rtl'), digitsOf(project('arab'), 'ltr'), digitsOf(project('context'), 'rtl'), digitsOf(project('context'), 'ltr')]).toEqual(['latn', 'arab', 'arab', 'latn'])
  expect([wordsCounted(1), wordsCounted(0)]).toEqual(['1 word', '0 words'])
})

it('a row goes after every other whose middle it is past, from either side', () => {
  const down = [[0, 40], [40, 80], [80, 200]] as const
  expect([10, 21, 61, 139, 141].map((at) => placeOver(at, down))).toEqual([0, 1, 2, 2, 3])
  const fromRight = [[300, 250], [250, 200], [200, 150]] as const
  expect([290, 270, 210, 160].map((at) => placeOver(at, fromRight))).toEqual([0, 1, 2, 3])
})
