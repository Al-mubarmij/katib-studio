/**
 * Katib core: the prep sheet (ADR 0257 VD-20). Before the writing, everything the job already holds
 * on its subject, in one reading: the brief as it is filled in, each material with where it came from
 * and the words marked in it, the names and terms, the keywords, and where the writer's other projects
 * say a name or a keyword they ticked. A part with nothing in it is not there.
 *
 * It is made each time from what the project holds and never kept. A material's own words are in it
 * only as far as the writer marked them. Which parts there are and their order is the brief profile's
 * (`BriefProfile.prepSheet`), and its words are the pack's (`prepSheetWords.ts`).
 *
 * The page on the screen reads `PrepSheet`; the printed page, the Word file and the hand-off's file
 * are the same blocks (`prepBlocks`), so no two of them can say another thing.
 *
 * Fetched with the sheet and with Hand off, never at the start (ADR 0129). Pure.
 */
import type { Brief } from './brief'
import { isolateAuto } from './bidiIsolate'
import { beside, inQuotes } from './deliveredWords'
import { jobKeywords, materialSourceTexts, type MaterialItem, type Section } from './document'
import { blockDirection, escapeHtml, type ManuscriptBlock, type ManuscriptBlockKind } from './export'
import { blocksPrintHtml } from './printHtml'
import type { LexiconEntry } from './lexicon'
import { phraseFinder } from './motifs'
import type { OwnWords } from './joinedLetters'
import type { TermRenameInput } from './renameTerm'
import { termPlaceIn, termPlaceLine, type TermPlace } from './termPlaces'
import type { TextRun } from './textMarks'

/** The parts a sheet may have, in no order of their own. */
export type PrepPart = 'brief' | 'materials' | 'names' | 'keywords' | 'said'

/** What a production calls the parts of its sheet, in one language. */
export interface PrepWords {
  /** The language these words are in, which a file's own is. */
  language: { code: string; dir: 'ltr' | 'rtl' }
  name: string
  parts: Readonly<Record<PrepPart, string>>
  /** The brief's fields by their id, where the profile's own labels are in another language. */
  fields?: Readonly<Record<string, string>>
  untitled: string
  untitledSection: string
  untitledMaterial: string
  /** Between two words of a list. */
  comma: string
}

export interface PrepPassage {
  id: string
  quote: string
  keywords: readonly string[]
}

export interface PrepMaterial {
  material: MaterialItem
  sources: string[]
  passages: PrepPassage[]
}

export interface PrepSheet {
  brief: { id: string; label: string; text: string }[]
  materials: PrepMaterial[]
  names: LexiconEntry[]
  keywords: string[]
}

export interface PrepSheetInput {
  fields: readonly { id: string; label: string; choices?: readonly { id: string; label: string }[] }[]
  brief: Brief
  /** Every document of the project, in its order. */
  documents: readonly TermRenameInput[]
  /** The project's own materials (ADR 0259 point 2), of which each document has those it names. */
  shared?: readonly MaterialItem[]
  names: readonly LexiconEntry[]
  words: PrepWords
}

/** What the project holds on its subject, read out of its brief, its documents and its names. */
export function prepSheet({ fields, brief, documents, shared = [], names, words }: PrepSheetInput): PrepSheet {
  const materials = new Map<string, PrepMaterial>()
  const has = (material: MaterialItem): PrepMaterial => {
    const held = materials.get(material.id) ?? { material, sources: materialSourceTexts(material), passages: [] }
    materials.set(material.id, held)
    return held
  }
  for (const { document } of documents) {
    for (const material of document.materials ?? []) {
      // Several documents have the same material: one entry, and the marks of them all.
      const held = has(material)
      const marked = (document.markedPassages ?? []).filter((passage) => passage.material.materialId === material.id)
      for (const { id, material: at, keywords } of marked.sort((a, b) => a.material.start - b.material.start)) {
        if (!held.passages.some((passage) => passage.id === id)) held.passages.push({ id, quote: at.quote, keywords })
      }
    }
  }
  shared.forEach(has)
  return {
    brief: fields.flatMap(({ id, label, choices }) => {
      const kept = (brief.fields[id] ?? '').trim()
      const text = choices ? (choices.find((choice) => choice.id === kept)?.label ?? '') : kept
      return text ? [{ id, label: words.fields?.[id] ?? label, text }] : []
    }),
    materials: [...materials.values()].filter(({ material, sources, passages }) => material.title.trim() !== '' || sources.length > 0 || passages.length > 0),
    names: names.filter((entry) => entry.word.trim() !== ''),
    keywords: jobKeywords(documents.map(({ document }) => document)),
  }
}

export const isPrepSheetEmpty = (sheet: PrepSheet): boolean => Object.values(sheet).every((part: readonly unknown[]) => part.length === 0)

/** A name's word and its other spellings. */
export const spellingsOf = ({ word, aliases }: Pick<LexiconEntry, 'word' | 'aliases'>): string[] => [word, ...(aliases ?? [])].map((spelling) => spelling.trim()).filter(Boolean)

/* ---- what was said before ---------------------------------------------------------------- */

/** A document of another project, as much of it as is looked in. */
export interface SaidIn {
  documentId: string
  title: string
  projectTitle: string
  /** The project's id on the server, for one that opens through it. */
  sharedId?: string
  updatedAt: string
  sections: readonly Section[]
}

/** One place, and whose it is. */
export interface SaidPlace extends TermPlace {
  projectTitle: string
  sharedId?: string
}

/**
 * Looks for a word in one document: whole, in any of its spellings, its letter case and an Arabic
 * word's joined letters making no other word of it, as a motif's uses are found (`motifs.ts`). A title
 * is looked in as well as the writing under it.
 */
export function saidFinder(spellings: readonly string[], stems?: OwnWords['stems']): (doc: SaidIn) => SaidPlace[] {
  // The longest first, so a shorter spelling inside it finds its spot taken, as in `termPlaces`.
  const finders = [...spellings].sort((a, b) => b.length - a.length).map((spelling) => phraseFinder(spelling, stems))
  return (doc) =>
    doc.sections.flatMap((section) =>
      (['title', 'body'] as const).flatMap((field) => {
        const found: { start: number; end: number }[] = []
        for (const find of finders) {
          for (const at of find(section[field])) if (!found.some((other) => other.start < at.end && at.start < other.end)) found.push(at)
        }
        return found
          .sort((a, b) => a.start - b.start)
          .map((at) => ({
            ...termPlaceIn({ id: doc.documentId }, doc.title, section, { sectionId: section.id, field, ...at }),
            projectTitle: doc.projectTitle,
            ...(doc.sharedId !== undefined && { sharedId: doc.sharedId }),
          }))
      }),
    )
}

/** Where a place stands: its project, its document and its section, each keeping its own direction. */
export const saidWhere = (place: SaidPlace, words: Pick<PrepWords, 'untitled' | 'untitledSection'>): string[] => [
  place.projectTitle.trim() || words.untitled,
  place.documentTitle.trim() || words.untitled,
  place.sectionTitle.trim() || words.untitledSection,
]

/* ---- on paper ---------------------------------------------------------------------------- */

export interface PrepFile {
  /** The project's name, over the sheet's. */
  title: string
  sheet: PrepSheet
  parts: readonly PrepPart[]
  words: PrepWords
  /** What a material is, where the writer said so. */
  kindOf: (material: MaterialItem) => string | undefined
  /** Where a source is a web address, the address it opens. */
  hrefOf: (source: string, material: MaterialItem) => string | null
  /** The words ticked, each with every place it was found. */
  said?: readonly { word: string; places: readonly SaidPlace[] }[]
}

/** The sheet as blocks, for a printed page, a Word file and the hand-off's file. What only opens in
 *  the studio is words here; a source's own web address stays a link. */
export function prepBlocks({ title, sheet, parts, words, kindOf, hrefOf, said = [] }: PrepFile): ManuscriptBlock[] {
  const blocks: ManuscriptBlock[] = []
  const { dir } = words.language
  const add = (kind: ManuscriptBlockKind, runs: readonly TextRun[], reads = runs.map((run) => run.text).join(''), href?: string | null) => {
    const text = runs.map((run) => run.text).join('')
    if (text.trim()) blocks.push({ kind, text, runs, rtl: blockDirection(dir === 'rtl', reads) === 'rtl', ...(href && { href }) })
  }
  const plain = (text: string): TextRun => ({ text, marks: [] })
  const bold = (text: string): TextRun => ({ text, marks: text ? [{ kind: 'bold', start: 0, end: text.length }] : [] })
  /** The writer's lines, each from its own side. */
  const lines = (kind: ManuscriptBlockKind, text: string) => text.split(/\n+/).forEach((line) => add(kind, [plain(line.trim())]))

  /** Facts under an entry: on the entry's side, each reading its own way. */
  const facts = (list: readonly string[], under: string, between = words.comma, href?: string | null) => {
    const side = blockDirection(dir === 'rtl', under)
    add('note', [plain(list.map((fact) => (blockDirection(dir === 'rtl', fact) === side ? fact : isolateAuto(fact))).join(between))], under, href)
  }

  const write: Record<PrepPart, () => void> = {
    brief: () =>
      sheet.brief.forEach(({ label, text }) => {
        add('cue', [bold(label)])
        lines('paragraph', text)
      }),
    materials: () =>
      sheet.materials.forEach(({ material, sources, passages }) => {
        const title = material.title.trim() || words.untitledMaterial
        add('cue', [bold(title)])
        facts([kindOf(material) ?? ''], title)
        sources.forEach((source) => facts([source], title, '', hrefOf(source, material)))
        passages.forEach(({ quote, keywords }) => {
          lines('paragraph', inQuotes(quote.trim(), (words) => words))
          facts(keywords, quote)
        })
      }),
    names: () =>
      sheet.names.forEach((entry) => {
        const [word, ...others] = spellingsOf(entry)
        add('cue', [bold(word!)])
        facts(others, word!)
        lines('paragraph', entry.note ?? '')
      }),
    keywords: () => add('paragraph', [plain(sheet.keywords.join(words.comma))]),
    said: () =>
      said.forEach(({ word, places }) => {
        if (places.length === 0) return
        add('cue', [bold(word)])
        places.forEach((place) => {
          const line = termPlaceLine(place, false)
          add('paragraph', [plain(line.before), bold(line.words), plain(line.after)], place.paragraph)
          facts(saidWhere(place, words), place.paragraph, ' · ')
        })
      }),
  }

  add('title', [plain(title.trim())])
  add('cue', [bold(words.name)])
  for (const part of parts) {
    const from = blocks.length
    write[part]()
    if (blocks.length === from) continue
    const heading = words.parts[part]
    blocks.splice(from, 0, { kind: 'section-title', text: heading, runs: [plain(heading)], rtl: dir === 'rtl' })
  }
  return blocks
}

/** The sheet as a page anybody can open, for the hand-off's folder; nothing for an empty sheet. */
export function prepSheetHtml(file: PrepFile): string {
  if (isPrepSheetEmpty(file.sheet)) return ''
  const { name, language } = file.words
  return [
    '<!doctype html>',
    `<html lang="${language.code}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(beside(file.title, file.words.language.dir))} · ${escapeHtml(name)}</title>`,
    '<style>',
    'body{font:16px/1.6 system-ui,sans-serif;margin:2rem auto;max-width:44rem;padding:0 1rem;color:#1a1a1a;background:#fff;overflow-wrap:anywhere}',
    'h1{font-size:1.6rem;margin:0 0 .25rem}',
    'h2{font-size:1.2rem;margin:2rem 0 .5rem}',
    'p{margin:0 0 .5rem}',
    '.pr-cue{margin-top:1rem}',
    '.pr-note{color:#555;font-size:.9rem}',
    '</style>',
    '</head>',
    '<body>',
    blocksPrintHtml(prepBlocks(file), language.code),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
