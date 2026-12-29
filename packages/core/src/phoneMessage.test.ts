import { describe, expect, it } from 'vitest'
import { countMessage, wideningIn } from './phoneMessage'
import { PUBLISHED_ESCAPED, PUBLISHED_PLAIN } from './phoneMessage.published'

const ARABIC = 'روا: اطلب قبل 12 ظهرًا ونحمّص قهوتك غدًا rawa.example/r'

describe('how a phone message is charged (ADR 0259)', () => {
  it('counts every letter of the published alphabet as one, and those behind the escape as two', () => {
    expect(PUBLISHED_PLAIN).toHaveLength(126)
    for (const sign of PUBLISHED_PLAIN) expect([sign, countMessage(sign)]).toEqual([sign, { used: 1, room: 160, messages: 1, firstEnds: null }])
    for (const sign of PUBLISHED_ESCAPED) expect([sign, countMessage(sign)]).toEqual([sign, { used: 2, room: 160, messages: 1, firstEnds: null }])
    expect(countMessage([...PUBLISHED_PLAIN, 'Ç'].join('')).room).toBe(160)
  })

  it('has no other letter in it', () => {
    const published = new Set([...PUBLISHED_PLAIN, ...PUBLISHED_ESCAPED, 'Ç'])
    for (let code = 0; code < 0xd800; code += 1) {
      const sign = String.fromCodePoint(code)
      if ((countMessage(sign).room === 160) !== published.has(sign)) throw new Error(`U+${code.toString(16)}`)
    }
  })

  it('holds 160 plain letters, and 153 to each part of a longer one', () => {
    expect(countMessage('a'.repeat(160))).toEqual({ used: 160, room: 160, messages: 1, firstEnds: null })
    expect(countMessage('a'.repeat(161))).toEqual({ used: 161, room: 160, messages: 2, firstEnds: 153 })
    expect(countMessage('a'.repeat(306)).messages).toBe(2)
    expect(countMessage('a'.repeat(307)).messages).toBe(3)
  })

  it('holds 70 of any other, and 67 to each part', () => {
    expect(countMessage('ن'.repeat(70))).toEqual({ used: 70, room: 70, messages: 1, firstEnds: null })
    expect(countMessage('ن'.repeat(71))).toEqual({ used: 71, room: 70, messages: 2, firstEnds: 67 })
    expect(countMessage('ن'.repeat(134)).messages).toBe(2)
    expect(countMessage('ن'.repeat(135)).messages).toBe(3)
  })

  it('counts an Arabic message with a link, Latin numbers and harakat as they are typed', () => {
    expect(countMessage(ARABIC)).toEqual({ used: ARABIC.length, room: 70, messages: 1, firstEnds: null })
    expect(countMessage('قهوة').used).toBe(4)
    expect(countMessage('قَهْوَة').used).toBe(7)
    expect(countMessage('12').room).toBe(160)
    expect(countMessage('١٢')).toMatchObject({ used: 2, room: 70 })
    expect(countMessage('سطر\nسطر').used).toBe(7)
    expect(countMessage('one\ntwo')).toMatchObject({ used: 7, room: 160 })
  })

  it('counts an emoji as two and a flag as four, and never cuts one in half', () => {
    expect(countMessage('☕').used).toBe(1)
    expect(countMessage('🙂')).toMatchObject({ used: 2, room: 70 })
    expect(countMessage('🇸🇦').used).toBe(4)
    // 66 and then an emoji: it does not fit in what is left of the first, and goes whole to the second.
    expect(countMessage(`${'ن'.repeat(66)}🙂${'ن'.repeat(10)}`)).toMatchObject({ used: 78, messages: 2, firstEnds: 66 })
    expect(countMessage(`${'a'.repeat(152)}€${'a'.repeat(20)}`)).toMatchObject({ used: 174, messages: 2, firstEnds: 152 })
    // So 134 can need three.
    expect(countMessage(`${'ن'.repeat(66)}🙂${'ن'.repeat(66)}`)).toMatchObject({ used: 134, messages: 3 })
  })

  it('is no message while nothing is written', () => {
    expect(countMessage('')).toEqual({ used: 0, room: 160, messages: 0, firstEnds: null })
  })

  it('names what takes a plain message to 70, and types it plainly', () => {
    const typed = 'Order by noon – we’ll roast “yours” tomorrow…'
    expect(countMessage(typed).room).toBe(70)
    expect(wideningIn(typed)).toEqual({ signs: ['–', '’', '“', '”', '…'], plain: 'Order by noon - we\'ll roast "yours" tomorrow...' })
    expect(countMessage(wideningIn(typed)!.plain!).room).toBe(160)
  })

  it('names one that has no plain form, and offers none', () => {
    expect(wideningIn('Open now 🙂')).toEqual({ signs: ['🙂'], plain: null })
    expect(wideningIn('A “crème brûlée”')).toEqual({ signs: ['“', 'û', '”'], plain: null })
  })

  it('says nothing of a plain message, or of one in Arabic', () => {
    expect(wideningIn('Order by noon - rawa.example/r')).toBeNull()
    expect(wideningIn('قالت: “غدًا”')).toBeNull()
    expect(wideningIn('Rawa – روا')).toBeNull()
  })
})
