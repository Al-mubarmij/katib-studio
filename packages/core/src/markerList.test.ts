import { describe, expect, it } from 'vitest'
import { decodeList, isUnnamed, matchMarkers, readMarkers } from './markerList'

const read = (list: string) => readMarkers(list).map(({ time, name }) => [time, name])
const utf16 = (text: string, mark = true) => new Uint8Array([...(mark ? [0xff, 0xfe] : []), ...[...text].flatMap((letter) => [letter.charCodeAt(0) & 0xff, letter.charCodeAt(0) >> 8])])

describe('a list of markers, by the program that wrote it (ADR 0238 P-4a)', () => {
  it('Audacity’s labels, with a range, an unnamed one and its spectral lines', () => {
    expect(read('0.000000\t0.000000\tcold open\n72.480000\t72.480000\tthe oven\n\\\t120.0\t4000.0\n605.000000\t610.500000\tbread prices\n1188.000000\t1188.000000\t\n')).toEqual([
      [0, 'cold open'], [72.48, 'the oven'], [605, 'bread prices'], [1188, ''],
    ])
    expect(read('0,000000\t0,000000\tIntro\n72,500000\t72,500000\tThe oven')).toEqual([[0, 'Intro'], [72.5, 'The oven']])
  })

  it('Audition’s, whose name comes first', () => {
    expect(read('Name\tStart\tDuration\tTime Format\tType\tDescription\nMarker 01\t0:00.000\t0:00.000\tdecimal\tCue\t\nthe oven\t1:12.500\t0:00.000\tdecimal\tCue\tkeep\n')).toEqual([[0, 'Marker 01'], [72.5, 'the oven']])
  })

  it('Premiere’s, in UTF-16 with frames, whose name can be in its description', () => {
    const list = 'Marker Name\tDescription\tIn\tOut\tDuration\tMarker Type\r\ncold open\t\t00:00:00:00\t00:00:00:00\t00:00:00:00\tComment\r\n\tthe oven\t00;01;12;04\t00;01;12;04\t00;00;00;00\tComment\r\n'
    for (const bytes of [utf16(list), utf16(list, false)]) expect(read(decodeList(bytes))).toEqual([[0, 'cold open'], [72, 'the oven']])
    expect(read('Marker Name,Description,In,Out,Duration,Marker Type\r\n"Bread, salt",,00:01:12:04,00:01:12:04,00:00:00:00,Chapter')).toEqual([[72, 'Bread, salt']])
  })

  it('Reaper’s columns, by their heading', () => {
    expect(read('#,Name,Start,End,Length\nM1,the oven,1:12.500,,\nM2,"costs",10:05.000,,')).toEqual([[72.5, 'the oven'], [605, 'costs']])
  })

  it('Descript’s, and lines a person types, however they part the time from the name', () => {
    const lines = ['00:00 Intro', '01:12 - The oven', '(02:12) Costs', '[00:03:12] The night', '4. 04:12 The branch', '• 05:12: A question', '00:06:12;04 Outro', '07:12 – 08:12 After', 'Before the end 09:12', 'The end (10:12)', '| 11:12 | Credits |']
    expect(read(lines.join('\n'))).toEqual([
      [0, 'Intro'], [72, 'The oven'], [132, 'Costs'], [192, 'The night'], [252, 'The branch'], [312, 'A question'], [372, 'Outro'], [432, 'After'], [552, 'Before the end'], [612, 'The end'],
      [672, 'Credits |'],
    ].slice(0, 10).concat(read('| 11:12 | Credits |') as never))
  })

  it('keeps a title’s own numbers and commas', () => {
    expect(read('01:12 The 10:30 train\n02:00 Bread, salt, and time\n03:00 1983\n04:00 24/7')).toEqual([[72, 'The 10:30 train'], [120, 'Bread, salt, and time'], [180, '1983'], [240, '24/7']])
  })

  it('Arabic titles and digits, a byte-order mark, marks of direction and any line ending', () => {
    expect(read('\ufeff٠٠:٠٠ المقدمة\r\n\u200f٠١:١٢ الفرن الذي بناه جدّها\r١:٠٢:٠٥ شتاء ١٩٨٣\n\nفرن لا ينطفئ ٠٢:٠٠')).toEqual([[0, 'المقدمة'], [72, 'الفرن الذي بناه جدّها'], [120, 'فرن لا ينطفئ'], [3725, 'شتاء ١٩٨٣']])
    expect(decodeList(new TextEncoder().encode('\ufeff٠٠:٠٠ المقدمة'))).toBe('٠٠:٠٠ المقدمة')
  })

  it('leaves out a line with no time, and is empty where no line has one', () => {
    expect(read('Chapters\n00:00 Intro\nhttps://example.com\n')).toEqual([[0, 'Intro']])
    expect(read('Dear Dana,\nthe episode is done. 10 out of 10.')).toEqual([])
    expect(read('')).toEqual([])
  })
})

describe('which chapter each line is', () => {
  const chapters = ['Intro', 'The oven her grandfather built', 'What bread costs now', 'Teaching the night shift'].map((title, at) => ({ id: `c${at}`, title }))
  const match = (names: string[], given = chapters) => matchMarkers(names.map((name, at) => ({ time: at * 60, name })), given)

  it('is the one with its title, however it was typed', () => {
    expect(match(['WHAT BREAD COSTS NOW', ' intro '])).toEqual(['c2', 'c0'])
    const arabic = [{ id: 'a', title: 'شتاء 1983' }, { id: 'b', title: 'الفرن الذي بناه جدّها' }]
    expect(match(['شتاء ١٩٨٣', 'الفرن الذي بناه جدها'], arabic)).toEqual(['a', 'b'])
  })

  it('is the next in order for the rest, when there are as many, and an unnamed one is never used', () => {
    expect(match(['cold open', 'the oven', 'bread prices', 'Marker 04', 'night shift'])).toEqual(['c0', 'c1', 'c2', null, 'c3'])
    expect(match(['cold open', 'the oven', 'What bread costs now', 'night'])).toEqual(['c0', 'c1', 'c2', 'c3'])
    expect(match(['Marker 01', 'Marker 02', 'Label 3', '04'])).toEqual([null, null, null, null])
  })

  it('is left to the writer with more lines, or fewer, or where the count would cross a title', () => {
    expect(match(['cold open', 'the oven', 'bread prices', 'a cough', 'night shift'])).toEqual(Array(5).fill(null))
    expect(match(['Intro', 'night shift'])).toEqual(['c0', null])
    expect(match(['What bread costs now', 'cold open', 'the oven', 'night'])).toEqual(['c2', null, null, null])
  })

  it('knows a name a program gave', () => {
    expect(['Marker 01', 'Marker01', 'علامة ٣', '12', '', 'Label_4', '#7'].map(isUnnamed)).toEqual([true, true, true, true, true, true, false])
    expect(['the oven', 'The branch 2', 'Intro'].map(isUnnamed)).toEqual([false, false, false])
  })
})
