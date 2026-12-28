import { describe, expect, it } from 'vitest'
import { zipArchive } from '@katib/core'
import { deflateRawSync } from 'node:zlib'
import { isTableFile, recordingType } from './clientFile'
import { readTable, TABLE_LIMITS, withTable } from './tableFile'

const csv = { name: 'reviews.csv', type: 'text/csv' }
const book = { name: 'reviews.xlsx', type: '' }
const utf8 = (text: string) => new TextEncoder().encode(text)
const utf16 = (text: string, little: boolean) => {
  const bytes = new Uint8Array(2 + text.length * 2)
  const view = new DataView(bytes.buffer)
  view.setUint16(0, 0xfeff, little)
  for (let at = 0; at < text.length; at += 1) view.setUint16(2 + at * 2, text.charCodeAt(at), little)
  return bytes
}
const WORDS = 'النجوم,المراجعة\n٢,وصلت متأخرة\n'
const ROWS = 'النجوم\tالمراجعة\n٢\tوصلت متأخرة'

const RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const workbook = (sheet: string) =>
  zipArchive(
    [
      { path: '_rels/.rels', content: `<Relationships><Relationship Id="a" Type="${RELS}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
      { path: 'xl/workbook.xml', content: '<workbook><sheets><sheet name="S" sheetId="1" r:id="b"/></sheets></workbook>' },
      { path: 'xl/_rels/workbook.xml.rels', content: `<Relationships><Relationship Id="b" Type="${RELS}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>` },
      { path: 'xl/worksheets/sheet1.xml', content: sheet },
    ],
    '2026-12-28T00:00:00.000Z',
  )

/** A ZIP of one deflated part, which `zipArchive` does not write. */
function deflated(path: string, content: Uint8Array): Uint8Array {
  const [name, raw] = [utf8(path), deflateRawSync(content)]
  const bytes = new Uint8Array(30 + name.length + raw.length + 46 + name.length + 22)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, 0x04034b50, true)
  view.setUint16(8, 8, true)
  view.setUint16(26, name.length, true)
  bytes.set(name, 30)
  bytes.set(raw, 30 + name.length)
  const at = 30 + name.length + raw.length
  view.setUint32(at, 0x02014b50, true)
  view.setUint16(at + 10, 8, true)
  view.setUint32(at + 20, raw.length, true)
  view.setUint16(at + 28, name.length, true)
  bytes.set(name, at + 46)
  const end = at + 46 + name.length
  view.setUint32(end, 0x06054b50, true)
  view.setUint16(end + 10, 1, true)
  view.setUint32(end + 16, at, true)
  return bytes
}

describe('a client’s spreadsheet', () => {
  it('reads a CSV in each way Arabic text files come', async () => {
    const arabic = new TextDecoder('windows-1256')
    const byChar = new Map(Array.from({ length: 256 }, (_, byte) => [arabic.decode(new Uint8Array([byte])), byte]))
    // No Arabic-Indic figures on that page, so its writer types Western ones.
    const old = Uint8Array.from(WORDS.replace('٢', '2'), (char) => byChar.get(char)!)
    for (const [way, bytes] of [['UTF-8', utf8(WORDS)], ['UTF-8 with its mark', utf8(`\uFEFF${WORDS}`)], ['UTF-16 LE', utf16(WORDS, true)], ['UTF-16 BE', utf16(WORDS, false)]] as const) expect(await readTable(csv, bytes), way).toEqual({ text: ROWS })
    expect(await readTable(csv, old)).toEqual({ text: ROWS.replace('٢', '2') })
  })
  it('reads a workbook from its own package, whatever it is named', async () => {
    const bytes = workbook('<worksheet><sheetData><row r="1"><c r="A1"><v>5</v></c></row></sheetData></worksheet>')
    expect(await readTable(book, bytes)).toEqual({ text: '5' })
    expect(await readTable(csv, bytes)).toEqual({ text: '5' })
  })
  it('says why one cannot be opened: damaged, with a password, or over what is kept', async () => {
    const whole = workbook('<worksheet><sheetData/></worksheet>')
    for (const [what, bytes] of [['nothing', new Uint8Array()], ['half', whole.slice(0, whole.length / 2)], ['not a workbook', utf8('hello')], ['no rows', whole], ['another package', zipArchive([{ path: 'a.txt', content: 'x' }], '2026-12-28T00:00:00.000Z')]] as const) expect(await readTable(book, bytes), what).toEqual({ problem: 'unreadable' })
    expect(await readTable(csv, new Uint8Array([1, 2, 0, 3]))).toEqual({ problem: 'unreadable' })
    const compound = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0]
    expect(await readTable(book, new Uint8Array(compound))).toEqual({ problem: 'unreadable' })
    expect(await readTable(book, new Uint8Array([...compound, ...[...'EncryptedPackage'].flatMap((letter) => [letter.charCodeAt(0), 0])]))).toEqual({ problem: 'password' })
    expect(await readTable(csv, utf8('a,b\n'.repeat(TABLE_LIMITS.rows + 1)))).toEqual({ problem: 'long' })
    expect(await readTable(csv, utf8(','.repeat(TABLE_LIMITS.columns) + 'x\n1,2'))).toEqual({ problem: 'long' })
    expect(await readTable(csv, utf8(`a,b\n1,${'م'.repeat(TABLE_LIMITS.bytes / 2)}`))).toEqual({ problem: 'long' })
  })
  it('stops at a part that swells without end', async () => {
    const bomb = deflated('_rels/.rels', new Uint8Array(TABLE_LIMITS.part + 1024).fill(32))
    expect(bomb.length).toBeLessThan(200_000)
    expect(await readTable(book, bomb)).toEqual({ problem: 'long' })
  })
  it('stands after words that were there, and never twice', () => {
    expect(withTable('', ROWS)).toEqual({ body: ROWS, table: 0 })
    expect(withTable('Lina sent it.\n', ROWS)).toEqual({ body: `Lina sent it.\n\n${ROWS}`, table: 15 })
    expect(withTable(`Mine.\n${ROWS}`, ROWS)).toEqual({ body: `Mine.\n${ROWS}`, table: 6 })
  })
})

it('knows a table and a recording by type or by name', () => {
  const tables = [['a.csv', ''], ['A.XLSX', ''], ['a.tsv', ''], ['x', 'text/csv'], ['a.xlsm', 'application/octet-stream']]
  const others = [['a.xls', 'application/vnd.ms-excel'], ['a.numbers', ''], ['a.pdf', 'application/pdf'], ['a.docx', '']]
  expect(tables.map(([name, type]) => isTableFile({ name: name!, type: type! }))).toEqual(tables.map(() => true))
  expect(others.map(([name, type]) => isTableFile({ name: name!, type: type! }))).toEqual(others.map(() => false))
  const sounds = [['PTT-20260207-WA0003.opus', '', 'audio/ogg'], ['call.m4a', 'audio/x-m4a', 'audio/mp4'], ['a.mp3', 'audio/mpeg', 'audio/mpeg'], ['a.wav', 'audio/wav', 'audio/wav'], ['a.ogg', 'audio/ogg; codecs=opus', 'audio/ogg'], ['film.mov', 'video/quicktime', null], ['film.mp4', '', null], ['call.m4a', 'application/octet-stream', 'audio/mp4'], ['a.png', 'image/png', null]]
  expect(sounds.map(([name, type]) => recordingType({ name: name!, type: type! }))).toEqual(sounds.map(([, , played]) => played))
})
