import { describe, expect, it } from 'vitest'
import { isolateAuto, isolateLtr } from './bidiIsolate'

const FSI = '⁨'
const LRI = '⁦'
const RLI = '\u2067'
const PDI = '⁩'

describe('isolateAuto wraps a run in FSI…PDI (UAX #9)', () => {
  it('opens with FIRST STRONG ISOLATE and closes with POP DIRECTIONAL ISOLATE', () => {
    expect(isolateAuto('hello')).toBe(`${FSI}hello${PDI}`)
  })

  it('is the exact scheme StudioProvider.isolateNoticeText used inline before the promotion', () => {
    // The app's own pre-promotion literal: `⁨${text}⁩`. Byte-for-byte the same.
    const text = 'Anatoly Dyatlov'
    expect(isolateAuto(text)).toBe(`⁨${text}⁩`)
  })

  it('says the direction of text in both scripts, the one most of its words are in, and alters nothing', () => {
    expect(isolateAuto('CHOSEN: لماذا لا')).toBe(`${RLI}CHOSEN: لماذا لا${PDI}`)
    expect(isolateAuto('«طازة كل يوم» is wrong twice.')).toBe(`${LRI}«طازة كل يوم» is wrong twice.${PDI}`)
  })

  it('wraps an empty string, producing just the two control characters', () => {
    expect(isolateAuto('')).toBe(`${FSI}${PDI}`)
  })
})

describe('isolateLtr wraps a run in LRI…PDI', () => {
  it('opens with LEFT-TO-RIGHT ISOLATE and closes with POP DIRECTIONAL ISOLATE', () => {
    expect(isolateLtr('2026-08-23T00:00:00.000Z')).toBe(`${LRI}2026-08-23T00:00:00.000Z${PDI}`)
  })

  it('is a different control character from isolateAuto, both closing on the same PDI', () => {
    const text = 'doc-1'
    expect(isolateLtr(text)).not.toBe(isolateAuto(text))
    expect(isolateLtr(text).endsWith(PDI)).toBe(true)
    expect(isolateAuto(text).endsWith(PDI)).toBe(true)
  })
})
