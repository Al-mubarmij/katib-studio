import { describe, expect, it } from 'vitest'
import { foldLine, linesWith, readBroughtList } from './broughtList'

describe('a list, one to a line', () => {
  it('takes the bullets and numbers off, and keeps an address apart from the words', () => {
    expect(readBroughtList('1. First thing\n• Second thing https://example.org/a?b=1\n٣- الشيء الثالث\n\n– Fourth').lines).toEqual([
      { text: 'First thing' },
      { text: 'Second thing', address: 'https://example.org/a?b=1' },
      { text: 'الشيء الثالث' },
      { text: 'Fourth' },
    ])
  })

  it('leaves none of a plain list out, short lines too', () => {
    expect(readBroughtList(Array.from({ length: 40 }, (_, n) => `Tea ${n}`).join('\n')).lines.some(({ aside }) => aside)).toBe(false)
  })

  it('keeps an address only where it is http or https, and markup as the characters it is', () => {
    expect(readBroughtList('javascript:alert(1)\nfile:///etc/passwd\n<img src=x onerror=alert(1)> a flat\ndata:text/html,hello').lines).toEqual([
      { text: 'javascript:alert(1)' },
      { text: 'file:///etc/passwd' },
      { text: '<img src=x onerror=alert(1)> a flat' },
      { text: 'data:text/html,hello' },
    ])
  })
})

describe('a page copied whole', () => {
  it('leaves the page round the headlines out, each line in its place', () => {
    const lines = readBroughtList(['The Paper', 'More', 'Aid convoy reaches the town after three weeks', '3 hours ago', 'The Paper', 'More', 'Who is paying for the war in the south?', 'قبل ٣ ساعات', 'By Made Up Name', 'About this site today · Terms · Help'].join('\n')).lines
    expect(lines.map(({ aside }) => aside ?? false)).toEqual([true, true, false, true, true, true, false, true, true, true])
  })
})

describe('a table', () => {
  it('leaves the names of the columns out, and says who each is from', () => {
    expect(readBroughtList('الطبق;المطعم;السعر\nفول بالجبنة;مطعم الركن;١٢\n"كسرة; بملاح";بيت خالتي;٢٥').lines).toEqual([
      { text: 'الطبق', from: 'المطعم', aside: true },
      { text: 'فول بالجبنة', from: 'مطعم الركن' },
      { text: 'كسرة; بملاح', from: 'بيت خالتي' },
    ])
  })

  it('reads cells pasted from a spreadsheet, with the address in a column of its own', () => {
    expect(readBroughtList('A flat by the sea\thttps://example.org/1\nTwo rooms, no lift\thttps://example.org/2').lines).toEqual([
      { text: 'A flat by the sea', address: 'https://example.org/1' },
      { text: 'Two rooms, no lift', address: 'https://example.org/2' },
    ])
  })

  it('does not take writing with commas in it for a table', () => {
    expect(readBroughtList('Two rooms, a hall\nOne room, a hall, a lift\nA studio').lines.map(({ text }) => text)).toEqual(['Two rooms, a hall', 'One room, a hall, a lift', 'A studio'])
  })
})

describe('a feed', () => {
  it('reads markup in a title as words, and no address but http', () => {
    const feed = '<rss><channel><item><title>&lt;b&gt;Bold&lt;/b&gt; &amp; <![CDATA[<script>alert(1)</script>loud]]></title><link>javascript:alert(1)</link></item></channel></rss>'
    expect(readBroughtList(feed).lines).toEqual([{ text: '<b>Bold</b> & alert(1) loud' }])
  })
})

it('finds a word however it is spelt', () => {
  const lines = ['مقتل عشرة في مدينة الفاشر', 'جنوبُ السودان: قمّة جديدة', 'South Sudan talks'].map((text, at) => ({ id: String(at), text }))
  expect([...linesWith(lines, 'مدينه')]).toEqual(['0'])
  expect([...linesWith(lines, 'جنوب السودان')]).toEqual(['1'])
  expect([...linesWith(lines, 'south')]).toEqual(['2'])
  expect(linesWith(lines, '  ').size).toBe(0)
  expect(foldLine('أمسِ')).toBe('امس')
})
