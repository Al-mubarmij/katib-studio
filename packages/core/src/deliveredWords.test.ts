import { describe, expect, it } from 'vitest'
import { beside, inQuotes, nameInQuotes } from './deliveredWords'

const bare = (text: string) => text

describe('the writer’s words in a line of the studio’s (ADR 0243)', () => {
  it('quotes Arabic words in « » and the rest in “ ”, and never twice', () => {
    expect(inQuotes('النيل', bare)).toBe('«النيل»')
    expect(inQuotes('قهوة Blend', bare)).toBe('«قهوة Blend»')
    expect(inQuotes('The Nile', bare)).toBe('“The Nile”')
    expect(inQuotes('89', bare)).toBe('“89”')
    expect(inQuotes('«النيل»', bare)).toBe('«النيل»')
    expect(inQuotes('“The Nile”', bare)).toBe('“The Nile”')
  })
  it('isolates only words that can turn the line round', () => {
    expect(beside('Blend 3', 'rtl')).toBe('\u2068Blend 3\u2069')
    expect(beside('النيل', 'rtl')).toBe('النيل')
    expect(beside('النيل', 'ltr')).toBe('\u2068النيل\u2069')
    expect(beside('The Nile', 'ltr')).toBe('The Nile')
  })
  it('names an Arabic section inside an English sentence without moving what stands beside it', () => {
    expect(`${nameInQuotes('الخطاف')} has nothing written in it.`).toBe('«\u2068الخطاف\u2069» has nothing written in it.')
    expect(nameInQuotes('Hook')).toBe('“Hook”')
  })
})
