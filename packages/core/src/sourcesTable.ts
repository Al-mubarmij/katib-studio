/**
 * Katib core: the sources table of the hand-off (ADR 0257 VD-15), for a fact-checker. Each linked
 * line with its sources and their kinds, then the lines the writer marked as needing one. Null where
 * the document has neither. The same words linked twice are one line; different words, though they
 * cross, are lines of their own, so no word is said to rest on a source it was not linked to. Pure.
 */
import { isolateAuto } from './bidiIsolate'
import { materialCredit, type MaterialItem, type MaterialPassageLink, type StudioDocument } from './document'
import { listSemicolon } from './listComma'
import { deliveryDate, deliverySectionTitle, type PublishChrome, type PublishLanguage } from './publishChrome'
import { sourceNeedsOf } from './sourceNeeds'
import { linkedLines } from './sourcesOfLines'
import type { Format } from './types'

export function sourcesTable(
  doc: StudioDocument,
  { chrome, language, format }: { chrome: PublishChrome; language: PublishLanguage; format?: Format | null },
): { header: string[]; rows: string[][] } | null {
  const says = chrome.sourcesTable
  /** A source by its title, or by where it came from or the words taken from it where it has none. */
  const source = ({ link, material }: { link: MaterialPassageLink; material: MaterialItem }) => {
    const title = material.title.trim()
    const where = materialCredit({ ...material, title: '' }, language.code)
    const kind = says.kinds[material.kind ?? '']
    const named = isolateAuto(`${title || where || link.material.quote}${kind ? ` (${kind})` : ''}`)
    return title && where ? `${named} — ${isolateAuto(where)}` : named
  }
  const lines = doc.sections.flatMap((section) => {
    const byWords = new Map<string, { at: { start: number; end: number }; quote: string; sources: Set<string> }>()
    for (const each of linkedLines(doc, section.id)) {
      const { start, end, quote } = each.link.manuscript
      const line = byWords.get(`${start}-${end}`) ?? { at: { start, end }, quote, sources: new Set<string>() }
      line.sources.add(source(each))
      byWords.set(`${start}-${end}`, line)
    }
    const title = deliverySectionTitle(section, format, language)
    return [...byWords.values()]
      .sort((a, b) => a.at.start - b.at.start || a.at.end - b.at.end)
      .map(({ quote, sources }) => [title, quote, [...sources].join(listSemicolon(language.code)), '', ''])
  })
  const open = doc.sections.flatMap((section) =>
    sourceNeedsOf(section).map((need) => [deliverySectionTitle(section, format, language), need.quote, '', deliveryDate(`${need.on}T12:00`, language), need.reason ?? '']),
  )
  const rows = [...lines, ...open]
  if (rows.length === 0) return null
  const header = [chrome.sectionHeader, says.lineHeader, says.sourcesHeader, says.needsHeader, says.reasonHeader]
  // A column nothing is in is left out, the line's own excepted.
  const kept = header.map((_, column) => column < 2 || rows.some((row) => row[column] !== ''))
  const keep = (row: string[]) => row.filter((_, column) => kept[column])
  return { header: keep(header), rows: rows.map(keep) }
}
