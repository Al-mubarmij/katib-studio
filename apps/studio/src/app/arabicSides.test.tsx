import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { startPulse } from '@/pages/editor/pulse'

/**
 * WHAT STANDS AT A SIDE OF ARABIC WORDS AND IS NOT WORDS (ADR 0243, "What holds it"): the bar that
 * flashes on a section, and the two arrows beside a month.
 */
afterEach(() => vi.restoreAllMocks())

describe('the bar that flashes on a section', () => {
  const flashed = (html: string) => {
    const section = Object.assign(document.createElement('div'), { innerHTML: html })
    document.body.append(section)
    const animate = vi.fn<(frames: Keyframe[]) => Animation>()
    section.animate = animate
    vi.spyOn(window, 'getComputedStyle').mockImplementation((of) => ({ direction: (of as HTMLElement).closest<HTMLElement>('[dir]')?.dir ?? 'ltr', getPropertyValue: () => 'red' }) as unknown as CSSStyleDeclaration)
    startPulse(section)
    section.remove()
    return animate.mock.calls[0]![0].map(({ boxShadow }) => boxShadow)
  }
  it('stands where the words begin: at the right of an Arabic section', () => {
    expect(flashed('<h2 dir="rtl">السوق</h2><p dir="ltr">One</p>')).toEqual(Array(3).fill('inset -2px 0 0 red'))
    expect(flashed('<h2 dir="ltr">The market</h2>')).toEqual(Array(3).fill('inset 2px 0 0 red'))
  })
})

describe('the arrows beside a month', () => {
  const root = resolve(process.cwd(), 'src')
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.tsx') && !path.includes('.test.'))
  const months = files.map((path) => [path, readFileSync(resolve(root, path), 'utf8')] as const).filter(([, text]) => /['"]Previous month['"]/.test(text))
  it.each(months)('%s: they go the way its days run', (_, text) => {
    expect(text, 'the days of an Arabic month run to the left: turn the two icons by `words.rtl`').toMatch(/words\.rtl \? (\[ChevronRightIcon, ChevronLeftIcon\]|-left)/)
  })
  it('there are two, the desk’s and the phone’s', () => expect(months).toHaveLength(2))
})
