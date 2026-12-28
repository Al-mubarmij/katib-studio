import { describe, expect, it } from 'vitest'
import { csvRows } from './csvRead'
import { cellText, columnValues, rowOf, rowsShown, tablesIn, tableText, WHOLE_TABLE } from './sourceTable'

const csv = (raw: string) => tableText([{ name: 'x', rows: csvRows(raw) }])
const shownIn = (body: string, from = 0) => tablesIn(body, from).map(({ rows, heading, columns }) => [heading, ...rows].map((row) => Array.from({ length: columns }, (_, at) => cellText(body, row, at))))

describe('a CSV as a material’s text', () => {
  it('is a line to a row and a tab between two cells, whichever separator the file has', () => {
    for (const separator of [',', ';', '\t']) expect(csv(['Stars', 'Name', 'Review'].join(separator) + '\r\n' + ['2', 'رنا', 'ما وصلت'].join(separator) + '\r\n'), separator).toBe('Stars\tName\tReview\n2\tرنا\tما وصلت')
    expect(csv('sep=;\na;b,c\n1;2,5')).toBe('a\tb,c\n1\t2,5')
  })
  it('keeps a cell with the separator, a quotation mark, a line break or a tab on its own line', () => {
    expect(csv('Name,Review\nRana,"Late, again.\nShe said ""never""\t!"\nLina, "spaced"')).toBe('Name\tReview\nRana\tLate, again. She said "never" !\nLina\tspaced')
  })
  it('keeps the place of an empty cell, and leaves out an empty row and the empty end of one', () => {
    const body = csv('a,b,c\n,2,\n,,\n1,,3')
    expect(body).toBe('a\tb\tc\n\t2\n1\t\t3')
    expect(shownIn(body)).toEqual([[['a', 'b', 'c'], ['', '2', ''], ['1', '', '3']]])
  })
  it('chooses the separator that breaks the lines alike, not the one that is there most', () => {
    expect(csv('Name;Review\nRana;Late, cold, and small\nLina;Fine, thanks')).toBe('Name\tReview\nRana\tLate, cold, and small\nLina\tFine, thanks')
    expect(csv('One column\nالأول\nالثاني')).toBe('One column\nالأول\nالثاني')
  })
  it('reads a file that ends inside a quotation', () => {
    expect(csv('a,b\n1,"two')).toBe('a\tb\n1\ttwo')
  })
})

describe('the table read back from the text', () => {
  it('finds each cell where its words stand, after words that were there before', () => {
    const before = 'What Lina wrote with it.\n\n'
    const body = before + 'Stars\tReview\n2\tLate again\n5\tGood'
    const [table] = tablesIn(body, before.length)
    expect(table!.rows.map(({ number, cells }) => [number, ...cells.map(({ start, end }) => body.slice(start, end))])).toEqual([[1, '2', 'Late again'], [2, '5', 'Good']])
    expect(rowOf([table!], body.indexOf('again'))).toEqual({ sheet: 0, row: 1 })
    expect(rowOf([table!], 3)).toBeNull()
  })
  it('names the sheets where there are several, and not where there is one', () => {
    const body = tableText([{ name: 'Jordan', rows: [['a', 'b'], ['1', '2']] }, { name: 'Empty', rows: [['', ' ']] }, { name: 'السعودية', rows: [['c'], ['3']] }])
    expect(body).toBe('Jordan\na\tb\n1\t2\n\nالسعودية\nc\n3')
    expect(tablesIn(body).map(({ name, rows }) => [name, rows.length])).toEqual([['Jordan', 1], ['السعودية', 1]])
    expect(tableText([{ name: 'Only', rows: [['a']] }, { name: 'Empty', rows: [] }])).toBe('a')
    expect(tableText([])).toBe('')
  })
  it('takes the lines above the headings as the table’s title', () => {
    const body = 'Reviews, Jordan\nFebruary\nStars\tDate\tName\tReview\n1\t2 Feb\tRana\tLate'
    const [table] = tablesIn(body)
    expect(table!.above.map(({ start, end }) => body.slice(start, end))).toEqual(['Reviews, Jordan', 'February'])
    expect(table!.rows).toHaveLength(1)
    expect(table!.columns).toBe(4)
  })
})

describe('a table narrowed and put in order', () => {
  const body = csv('Stars,Date,Name,Price\n5,10/2/2026,Rana,"1,200"\n1,2/2/2026,أمل,90\n2,13/1/2026,Zaid,\n1,1/2/2026,Bana,٢٠٠')
  const table = tablesIn(body)[0]!
  const names = (view: Parameters<typeof rowsShown>[2]) => rowsShown(body, table, view).map((row) => cellText(body, row, 2))
  it('keeps the picked values of each column', () => {
    expect(names(WHOLE_TABLE)).toEqual(['Rana', 'أمل', 'Zaid', 'Bana'])
    expect(names({ kept: { 0: ['1', '2'] }, sorted: null })).toEqual(['أمل', 'Zaid', 'Bana'])
    expect(names({ kept: { 0: ['1', '2'], 2: ['Bana', 'Rana'] }, sorted: null })).toEqual(['Bana'])
    expect(names({ kept: { 0: [] }, sorted: null })).toEqual([])
  })
  it('sorts figures as figures, days as days and words as words, an empty cell last either way', () => {
    expect(names({ kept: {}, sorted: { column: 0, down: false } })).toEqual(['أمل', 'Bana', 'Zaid', 'Rana'])
    expect(names({ kept: {}, sorted: { column: 1, down: false } })).toEqual(['Zaid', 'Bana', 'أمل', 'Rana'])
    expect(names({ kept: {}, sorted: { column: 3, down: false } })).toEqual(['أمل', 'Bana', 'Rana', 'Zaid'])
    expect(names({ kept: {}, sorted: { column: 3, down: true } })).toEqual(['Rana', 'Bana', 'أمل', 'Zaid'])
  })
  it('reads a month that is named, in either language, and one that stands first', () => {
    const days = (raw: string[]) => columnValues(raw.join('\n'), tablesIn(['Day', ...raw].join('\n'))[0]!.rows.map((row) => ({ ...row, cells: row.cells.map(({ start, end }) => ({ start: start - 4, end: end - 4 })) })), 0).map(({ text }) => text)
    expect(days(['7 March 2026', '٢ شباط ٢٠٢٦', 'Feb 1, 2026'])).toEqual(['Feb 1, 2026', '٢ شباط ٢٠٢٦', '7 March 2026'])
    expect(days(['3/14/2026', '12/1/2025', '4/2/2026 1:05 PM', '4/2/2026 9:00'])).toEqual(['12/1/2025', '3/14/2026', '4/2/2026 9:00', '4/2/2026 1:05 PM'])
  })
  it('lists what a column holds, each once with its rows', () => {
    expect(columnValues(body, table.rows, 0)).toEqual([{ text: '1', rows: 2 }, { text: '2', rows: 1 }, { text: '5', rows: 1 }])
    expect(columnValues(body, table.rows, 3).at(-1)).toEqual({ text: '', rows: 1 })
  })
})
