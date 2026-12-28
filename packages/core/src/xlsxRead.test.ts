import { describe, expect, it } from 'vitest'
import { shownFigure, TableTooLong, workbookSheets, type TableLimits } from './xlsxRead'

const LIMITS: TableLimits = { rows: 100, columns: 50, characters: 10_000 }
const RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'

function book(sheets: Record<string, string>, more: Record<string, string> = {}, workbook = ''): Record<string, string> {
  const names = Object.keys(sheets)
  return {
    '_rels/.rels': `<Relationships><Relationship Id="rId1" Type="${RELS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<?xml version="1.0"?><x:workbook xmlns:x="m" xmlns:r="${RELS}">${workbook}<x:sheets>${names.map((name, at) => `<x:sheet name="${name}" sheetId="${at + 1}" r:id="s${at}"/>`).join('')}</x:sheets></x:workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships>${names.map((_, at) => `<Relationship Id="s${at}" Type="${RELS}/worksheet" Target="${at % 2 ? '/xl/' : ''}worksheets/sheet${at + 1}.xml"/>`).join('')}<Relationship Id="a" Type="${RELS}/sharedStrings" Target="sharedStrings.xml"/><Relationship Id="b" Type="${RELS}/styles" Target="styles.xml"/></Relationships>`,
    ...Object.fromEntries(names.map((name, at) => [`xl/worksheets/sheet${at + 1}.xml`, `<worksheet><sheetData>${sheets[name]!}`])),
    ...more,
  }
}
const read = (parts: Record<string, string>, limits = LIMITS) => workbookSheets((path) => Promise.resolve(parts[path] ?? null), limits)
const cell = (ref: string, value: string, more = '') => `<c r="${ref}"${more}><v>${value}</v></c>`

describe('a workbook', () => {
  it('gives its strings, its figures and its formulas’ last results, each in its own column', async () => {
    const parts = book(
      { Reviews: `<row r="1">${cell('A1', '0', ' t="s"')}${cell('C1', '1', ' t="s"')}</row><row r="3"><c r="A3"><v>1</v></c><c r="B3" t="inlineStr"><is><r><t>ما </t></r><r><t xml:space="preserve">وصلت &amp; "بردت"</t></r></is></c><c r="C3" t="str"><f>A3&amp;"x"</f><v>1x</v></c><c r="D3" t="b"><v>1</v></c><c r="E3" t="e"><v>#N/A</v></c></row></sheetData>` },
      { 'xl/sharedStrings.xml': '<sst><si><t>Stars</t></si><si><r><rPr><b/></rPr><t>Re</t></r><r><t>view_x000D_</t></r><rPh sb="0" eb="1"><t>no</t></rPh></si></sst>' },
    )
    expect(await read(parts)).toEqual([{ name: 'Reviews', rows: [['Stars', '', 'Review\r'], ['1', 'ما وصلت & "بردت"', '1x', 'TRUE', '#N/A']] }])
  })
  it('writes days in both of Excel’s calendars, and a figure as its format has it', async () => {
    const styles = '<styleSheet><numFmts><numFmt numFmtId="164" formatCode="dd/mm/yyyy;@"/></numFmts><cellStyleXfs><xf numFmtId="9"/></cellStyleXfs><cellXfs><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="164"/><xf numFmtId="4"/></cellXfs></styleSheet>'
    const row = `<row>${cell('A1', '46060', ' s="1"')}${cell('B1', '46060', ' s="2"')}${cell('C1', '1234.5', ' s="3"')}${cell('D1', '4.0999999999999996')}</row>`
    expect((await read(book({ a: row }, { 'xl/styles.xml': styles })))[0]!.rows).toEqual([['2026-02-07', '07/02/2026', '1,234.50', '4.1']])
    expect((await read(book({ a: `<row>${cell('A1', '44598', ' s="1"')}</row>` }, { 'xl/styles.xml': styles }, '<workbookPr date1904="1"/>')))[0]!.rows).toEqual([['2026-02-07']])
  })
  it('gives a cell merged down to each of its rows, and one merged across once', async () => {
    const parts = book({ a: `<row r="1">${cell('A1', '9')}</row><row r="2">${cell('A2', '7')}${cell('B2', '1')}</row><row r="3">${cell('B3', '2')}</row><row r="9">${cell('B9', '3')}</row></sheetData><mergeCells><mergeCell ref="A1:C1"/><mergeCell ref="A2:A1048576"/></mergeCells>` })
    expect((await read(parts))[0]!.rows).toEqual([['9'], ['7', '1'], ['7', '2'], ['7', '3']])
  })
  it('reads every sheet but a hidden one, and a hidden row', async () => {
    const parts = book({ One: `<row r="1" hidden="1">${cell('A1', '1')}</row>`, Two: `<row>${cell('A1', '2')}</row>`, Lists: `<row>${cell('A1', '3')}</row>` })
    parts['xl/workbook.xml'] = parts['xl/workbook.xml']!.replace('name="Lists"', 'name="Lists" state="hidden"')
    expect(await read(parts)).toEqual([{ name: 'One', rows: [['1']] }, { name: 'Two', rows: [['2']] }])
  })
  it('stops at a table over its limits, before it holds it', async () => {
    const many = Array.from({ length: 101 }, (_, at) => `<row r="${at + 1}">${cell(`A${at + 1}`, '1')}</row>`).join('')
    await expect(read(book({ a: many }))).rejects.toBeInstanceOf(TableTooLong)
    await expect(read(book({ a: `<row>${cell('XFD1', '1')}</row>` }))).rejects.toBeInstanceOf(TableTooLong)
    await expect(read(book({ a: `<row>${cell('A1', 'x'.repeat(10_001), ' t="str"')}</row>` }))).rejects.toBeInstanceOf(TableTooLong)
  })
  it('is not one with no workbook in it, and half a sheet gives the rows it has', async () => {
    await expect(read({})).rejects.toThrow()
    expect((await read(book({ a: `<row>${cell('A1', '1')}</row><row><c r="A2"><v>2` })))[0]!.rows).toEqual([['1']])
  })
})

it('writes a figure as Excel shows it', () => {
  const shown: [number, string | undefined, string][] = [
    [0.1 + 0.2, undefined, '0.3'], [962791234567, 'General', '962791234567'], [0.456, '0%', '46%'], [0.456, '0.0%', '45.6%'], [1234567.891, '#,##0.00', '1,234,567.89'],
    [-1234, '#,##0;(#,##0)', '(1,234)'], [-3, '0.0', '-3.0'], [0, '0;-0;"none"', 'none'], [12.5, '"JOD" #,##0.00', 'JOD 12.50'], [12.5, '[$د.أ.‏-2C01] #,##0.00', 'د.أ.‏ 12.50'], [7, '000', '007'],
    [1500000, '0.0,,"M"', '1.5M'], [2.5, '0.##', '2.5'], [2, '0.##', '2'], [12345, '0.00E+00', '12345'], [5, '[>3]"high";"low"', '5'], [3, '0 "stars"', '3 stars'], [4, 'General" ★"', '4 ★'],
    [46060.6, 'd mmm yyyy h:mm AM/PM', '7 Feb 2026 2:24 PM'], [46060, 'dddd, d mmmm yyyy', 'Saturday, 7 February 2026'], [46060, '[$-2010401]d mmmm yyyy', '7 فبراير 2026'], [1.5, '[h]:mm', '36:00'], [0.1, 'mm:ss', '24:00'], [46060, '[$-F800]dddd, mmmm dd, yyyy', '2026-02-07'],
  ]
  for (const [value, format, expected] of shown) expect(shownFigure(value, format), `${value} in ${format}`).toBe(expected)
})
