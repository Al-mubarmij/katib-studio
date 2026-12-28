import { describe, expect, it } from 'vitest'
import { playerTime, secondsOf, spokenAt, spokenWords, timesIn } from './timesInWords'

const said = (text: string, length?: number) => timesIn(text, length).map(({ start, end, seconds }) => [text.slice(start, end), seconds])

describe('a time in the words under a recording', () => {
  it('is read with hours or without, in brackets or alone, in any digits', () => {
    expect(said('At 14:20 she says it, [1:02:05] again, and «١٤:٢٠» in Arabic, ۰:۳۰ last.')).toEqual([['14:20', 860], ['1:02:05', 3725], ['١٤:٢٠', 860], ['۰:۳۰', 30]])
    expect(said('(0:07) … 100:09')).toEqual([['0:07', 7], ['100:09', 6009]])
  })
  it('keeps a direction mark that stands inside it', () => {
    expect(said('مها ١٤\u200F:٢٠')).toEqual([['١٤\u200F:٢٠', 860]])
  })
  it('reads the lines of a subtitle file', () => {
    expect(said('00:14:20,500 --> 00:14:25.000')).toEqual([['00:14:20,500', 860.5], ['00:14:25.000', 865]])
  })
  it('stops at the end of a sentence', () => {
    expect(said('She laughs at 3:10. Then 4:05, 4:10.5 and on.')).toEqual([['3:10', 190], ['4:05', 245], ['4:10', 250]])
  })
  it('leaves a score, a ratio and what no clock holds', () => {
    expect(said('We won 3:1, at 16:9, 14:75, 1:2:03, 12:345 and v2:30b.')).toEqual([])
    expect(said('1:75:10 and 01:02:03:04')).toEqual([])
  })
  it('leaves an hour of the day where the words say it is one', () => {
    expect(said('Call at 3:15 pm, or 10:30 a.m. الساعة ٣:١٥، أو ٤:٣٠ مساءً، أو ٥:١٠ ص')).toEqual([])
    expect(said('[7/2/2026, 14:20] Lina: hello, 2026-02-07 14:21:03, 14:22, 07/02/2026')).toEqual([])
    expect(said('٧/٢/٢٠٢٦، ١٤:٢٠')).toEqual([])
    expect(said('2:10 مها تضحك')).toEqual([['2:10', 130]])
  })
  it('leaves one past the end of the recording', () => {
    expect(said('4:12 and 4:13 and 25:07', 251.4)).toEqual([['4:12', 252]])
  })
})

describe('the line that is being spoken', () => {
  const text = 'Call with Maha, 25 minutes\n0:00\nHello, can you hear me?\n\n14:20\nI want to open the cupboard\nand find it. As at 2:10 I said.\n- [20:05] Quoted by first name.\n'
  const spoken = spokenWords(text, timesIn(text))
  it('runs from a line that opens with a time to the next that does', () => {
    expect(spoken.map(({ start, end }) => text.slice(start, end))).toEqual(['0:00\nHello, can you hear me?', '14:20\nI want to open the cupboard\nand find it. As at 2:10 I said.', '- [20:05] Quoted by first name.'])
    expect([5, 859.9, 860, 1300].map((now) => spokenAt(spoken, now)?.seconds)).toEqual([0, 0, 860, 1205])
    expect(spokenAt(spoken.slice(1), 5)).toBeNull()
  })
  it('knows one after the name of who speaks', () => {
    for (const line of ['Maha 14:20', 'Maha (14:20): I want it.', 'مها [١٤:٢٠]: بدي', 'مها، ١٤:٢٠']) expect(spokenWords(line, timesIn(line)), line).toHaveLength(1)
    for (const line of ['She said it at 14:20 and laughed.', 'See 14:20 and 15:10.']) expect(spokenWords(line, timesIn(line)), line).toHaveLength(0)
  })
  it('gives the second some words are said at', () => {
    expect(secondsOf(text, text.indexOf('open the cupboard'))).toBe(860)
    expect(secondsOf(text, 3)).toBeNull()
  })
})

it('writes a place as a player does', () => {
  expect([0, 59.9, 252, 3725].map(playerTime)).toEqual(['0:00', '0:59', '4:12', '1:02:05'])
})
