import { describe, expect, it } from 'vitest'
import { CSV_BOM, csvField, csvRow, isFormulaLike, toCsv } from './csv'

describe('CSV fields follow RFC 4180', () => {
  it('quotes every field, so a comma can never shift a column', () => {
    expect(csvField('plain')).toBe('"plain"')
    expect(csvField('Wide shot, then push in')).toBe('"Wide shot, then push in"')
  })

  it('doubles an embedded double quote rather than escaping it with a backslash', () => {
    expect(csvField('He said "no"')).toBe('"He said ""no"""')
  })

  it('keeps a line break inside the quoted field', () => {
    expect(csvField('line one\nline two')).toBe('"line one\nline two"')
  })

  it('writes an empty field as an empty quoted field', () => {
    expect(csvField('')).toBe('""')
  })
})

describe('CSV fields are safe against formula injection (OWASP)', () => {
  it('names exactly the leading characters a spreadsheet reads as a formula', () => {
    for (const leader of ['=', '+', '-', '@', '\t', '\r', '\n']) {
      expect(isFormulaLike(`${leader}anything`)).toBe(true)
    }
    expect(isFormulaLike('')).toBe(false)
    expect(isFormulaLike('a normal note')).toBe(false)
  })

  it('names the full-width operators too (OWASP, January 2026)', () => {
    for (const leader of ['＝', '＋', '－', '＠']) {
      expect(isFormulaLike(`${leader}SUM(A1:A9)`)).toBe(true)
      expect(csvField(`${leader}SUM(A1:A9)`)).toBe(`"\t${leader}SUM(A1:A9)"`)
    }
  })

  it('a hyphen INSIDE a sentence is just a hyphen — only the first character decides', () => {
    expect(isFormulaLike('re-record this line')).toBe(false)
    expect(csvField('re-record this line')).toBe('"re-record this line"')
  })

  it('prefixes a formula-leading cell with a tab inside the quoted field', () => {
    // OWASP: the quote/escape techniques do not survive Excel saving and re-opening;
    // the tab prefix does.
    expect(csvField('=SUM(A1:A9)')).toBe('"\t=SUM(A1:A9)"')
    expect(csvField('-- check this with the producer')).toBe('"\t-- check this with the producer"')
    expect(csvField('@sponsor read')).toBe('"\t@sponsor read"')
  })
})

describe('a CSV file', () => {
  it('leads with the UTF-8 BOM so a spreadsheet reads Arabic instead of symbols', () => {
    const csv = toCsv([['العنوان', 'ملاحظة']])
    expect(csv.startsWith(CSV_BOM)).toBe(true)
    expect(csv).toContain('"العنوان"')
  })

  it('separates records with CRLF and terminates the last one', () => {
    expect(toCsv([['a', 'b'], ['c', 'd']])).toBe(`${CSV_BOM}"a","b"\r\n"c","d"\r\n`)
  })

  it('is empty rather than a lone BOM when there is nothing to write', () => {
    expect(toCsv([])).toBe('')
  })

  it('joins one record with commas', () => {
    expect(csvRow(['one', 'two, three'])).toBe('"one","two, three"')
  })
})
