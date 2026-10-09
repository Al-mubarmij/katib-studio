/**
 * Give a TrueType font another family name, by rewriting its `name` table (ADR 0151, row web-4).
 *
 * WHY. The site's Plex faces come as one family cut into subsets by script (Google's
 * `unicode-range` split: an `arabic` file and a `latin` file per weight, all named "IBM Plex Sans
 * Arabic"). A browser stitches the subsets by `unicode-range`. resvg, which draws the Arabic lines
 * of an Open Graph card (`og-rtl.mjs`), picks ONE face for a family and does not fall through to
 * another face of the same family: Arabic text drew as boxes when the Latin subset was picked
 * first, and Latin as boxes when the Arabic one was. It does fall through a `font-family` LIST,
 * glyph by glyph. So each subset is given a name of its own here, and the card says
 * `font-family="KatibOgArabic, KatibOgLatin"`.
 *
 * WHAT IT TOUCHES. Only the `name` table: family (1), subfamily (2), full name (4) and PostScript
 * name (6), as Windows Unicode records. Outlines, tables and metrics are the font's own. The
 * renamed copy is used to draw a generated PNG on this machine and is never served; the OFL
 * licence text for the original already ships (`public/fonts/LICENSES/`).
 */

const u16 = (buf, at) => buf.readUInt16BE(at)
const pad4 = (n) => (n + 3) & ~3

function checksum(buf) {
  let sum = 0
  const padded = Buffer.concat([buf, Buffer.alloc(pad4(buf.length) - buf.length)])
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0
  return sum
}

function nameTable(family, subfamily) {
  const records = [
    [1, family],
    [2, subfamily],
    [4, `${family} ${subfamily}`],
    [6, `${family.replace(/\s+/g, '')}-${subfamily.replace(/\s+/g, '')}`],
  ]
  const strings = records.map(([, text]) => Buffer.from(text, 'utf16le').swap16())
  const head = Buffer.alloc(6 + records.length * 12)
  head.writeUInt16BE(0, 0) // format 0
  head.writeUInt16BE(records.length, 2)
  head.writeUInt16BE(head.length, 4) // string storage offset
  let offset = 0
  records.forEach(([id], i) => {
    const at = 6 + i * 12
    head.writeUInt16BE(3, at) // platform: Windows
    head.writeUInt16BE(1, at + 2) // encoding: Unicode BMP
    head.writeUInt16BE(0x409, at + 4) // language: en-US
    head.writeUInt16BE(id, at + 6)
    head.writeUInt16BE(strings[i].length, at + 8)
    head.writeUInt16BE(offset, at + 10)
    offset += strings[i].length
  })
  return Buffer.concat([head, ...strings])
}

/** A copy of the TTF whose family is `family` and whose style is `subfamily`. */
export function renameFont(ttf, family, subfamily) {
  const tag = ttf.toString('latin1', 0, 4)
  if (tag !== '\0\x01\0\0' && tag !== 'true') throw new Error(`not a TrueType font (sfnt tag ${JSON.stringify(tag)})`)
  const count = u16(ttf, 4)
  const tables = []
  for (let i = 0; i < count; i++) {
    const at = 12 + i * 16
    const name = ttf.toString('latin1', at, at + 4)
    const offset = ttf.readUInt32BE(at + 8)
    const length = ttf.readUInt32BE(at + 12)
    tables.push({ name, data: name === 'name' ? nameTable(family, subfamily) : ttf.subarray(offset, offset + length) })
  }
  if (!tables.some((t) => t.name === 'name')) throw new Error('the font has no name table to rewrite')

  const directory = Buffer.alloc(12 + count * 16)
  ttf.copy(directory, 0, 0, 12)
  let offset = directory.length
  const body = []
  tables.forEach((table, i) => {
    const at = 12 + i * 16
    directory.write(table.name, at, 'latin1')
    directory.writeUInt32BE(checksum(table.data), at + 4)
    directory.writeUInt32BE(offset, at + 8)
    directory.writeUInt32BE(table.data.length, at + 12)
    const padded = Buffer.concat([table.data, Buffer.alloc(pad4(table.data.length) - table.data.length)])
    body.push(padded)
    offset += padded.length
  })
  return Buffer.concat([directory, ...body])
}
