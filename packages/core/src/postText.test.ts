import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import type { ParagraphDirectionSpan } from './paragraphDirection'
import { hashtagsIn, mentionsIn, postText } from './postText'

const RLM = '\u200F'
const LRM = '\u200E'
const pasted = (body: string, paragraphDirections?: ParagraphDirectionSpan[], beside = '') => {
  const section = { id: 'c', title: 'Caption', body, ...(paragraphDirections && { paragraphDirections }) } as Section
  return postText({ id: 'd', sections: [section, { id: 'x', title: '', body: beside }] } as unknown as StudioDocument, section)
}

describe('the words of a post as they are pasted (ADR 0258)', () => {
  it('is the caption in one piece, with every line break and nothing else', () => {
    const caption = 'Nine riyals.\n\nThe beans, the milk,\nthe baker and the rent 🥐\n\n#coffee #riyadh'
    expect(pasted(`\n${caption}\n\n`)).toBe(caption)
  })

  it('holds an Arabic line that opens with a Latin word or a number to the right', () => {
    expect(pasted('Rawa تفتح أبوابها في الرياض صباح الأحد')).toBe(`${RLM}Rawa تفتح أبوابها في الرياض صباح الأحد`)
    expect(pasted('9 ريالات للكوب')).toBe(`${RLM}9 ريالات للكوب`)
    expect(pasted('٩ ريالات للكوب')).toBe(`${RLM}٩ ريالات للكوب`)
    expect(pasted('“V60” بثمانية عشر ريالًا فقط')).toBe(`${RLM}“V60” بثمانية عشر ريالًا فقط`)
  })

  it('leaves an Arabic line that opens with an Arabic letter as it is, whatever stands before it', () => {
    for (const line of ['قهوة Rawa في الرياض', '☕️ قهوة الصباح', '#قهوة_الرياض #قهوة', '«قهوة» أولى', 'قَهْوَةٌ مُحَمَّصَة']) expect(pasted(line)).toBe(line)
  })

  it('holds an English line that opens with an Arabic quotation to the left', () => {
    expect(pasted('«قهوة الصباح» is what the first customer called it')).toBe(`${LRM}«قهوة الصباح» is what the first customer called it`)
    expect(pasted('“قهوة الصباح اليوم في الرياض كلها” is what she said')).toBe(`${LRM}“قهوة الصباح اليوم في الرياض كلها” is what she said`)
    expect(pasted('Rawa, “روا”, is a café')).toBe('Rawa, “روا”, is a café')
  })

  it('reads each line of its own, Arabic and the English under it', () => {
    expect(pasted('Rawa تفتح يوم الأحد في الرياض\nأهلًا بكم\n\n“أهلًا” from all of us\n9 riyals a cup')).toBe(`${RLM}Rawa تفتح يوم الأحد في الرياض\nأهلًا بكم\n\n${LRM}“أهلًا” from all of us\n9 riyals a cup`)
  })

  it('goes by the direction the writer set, over its own reading', () => {
    expect(pasted('Rawa Coffee Roasters: روا', [{ start: 0, end: 24, dir: 'rtl' }])).toBe(`${RLM}Rawa Coffee Roasters: روا`)
    expect(pasted('روا opens', [{ start: 0, end: 9, dir: 'ltr' }])).toBe(`${LRM}روا opens`)
    // Of its own paragraph alone.
    expect(pasted('Rawa: روا\n\nRawa: روا', [{ start: 11, end: 20, dir: 'rtl' }], 'One more English part of this post')).toBe(`Rawa: روا\n\n${RLM}Rawa: روا`)
  })

  it('goes by the post where a line has as much of one as of the other', () => {
    expect(pasted('Rawa Coffee قهوة الرياض', undefined, 'نص عربي طويل يقول إن المنشور كله بالعربية')).toBe(`${RLM}Rawa Coffee قهوة الرياض`)
    expect(pasted('Rawa Coffee قهوة الرياض', undefined, 'A long English part that says what the whole post is written in')).toBe('Rawa Coffee قهوة الرياض')
  })

  it('leaves alone a line that carries a mark, one with no letter, and an empty one', () => {
    for (const line of [`${RLM}Rawa تفتح أبوابها في الرياض`, '🥐🥐🥐', '966 50 000 0000', '']) expect(pasted(line)).toBe(line)
  })
})

describe('what a caption tags and names', () => {
  it('finds hashtags in both scripts, with their marks and underscores', () => {
    expect(hashtagsIn('نفتتح #قهوة_الرياض #قَهوة #RawaOpening2027 و#روا')).toEqual(['#قهوة_الرياض', '#قَهوة', '#RawaOpening2027'])
    expect(hashtagsIn('#1 in town, a&#b, rawa.sa/#menu')).toEqual([])
    expect(hashtagsIn('#a#b #2027')).toEqual(['#a'])
  })

  it('finds the accounts named, and no e-mail address', () => {
    expect(mentionsIn('With @rawa.sa and @hala_roasts. Write to hi@rawa.sa')).toEqual(['@rawa.sa', '@hala_roasts'])
  })
})
