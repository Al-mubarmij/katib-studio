/**
 * Katib core: THE FILES OF THE ONE FOLDER (ADR 0259 point 9), made once from every page that goes: `pages.html`,
 * the pages in the project's order with two languages beside each other; `strings.csv` and `strings.json`, a
 * row or an entry for each part with every language it is in; and a sheet for whoever loads the emails or the
 * phone messages. The ads' is `adSheet.ts`. Which pages go in which sheet is the type's own data
 * (`PublishRecipe.sheets`).
 *
 * Pure. Fetched with Hand off (ADR 0129).
 */
import { answerers, writtenUnits } from './answers'
import { toCsv } from './csv'
import type { StudioDocument } from './document'
import { autoDirAttrs, beside } from './deliveredWords'
import { escapeHtml } from './export'
import { handoffNoteOf } from './handoffNotes'
import { goneOut } from './goneOut'
import { fieldsIn, fieldWordsOf, senderOf, type SentAs } from './mergeFields'
import { inLanguageOrder, roomIn, type OutGroup, type OutRow, type OutSource } from './outPages'
import { dayIn, goneOutWords, momentIn, outWordsFor, type OutWords } from './folderWords'
import { languageNameIn, listComma } from './listWords'
import { dayOf, goesToOf, hourOf, leadsToOf } from './posts'
import type { Project } from './project'
import type { PublishRecipe } from './publish'
import type { PublishVersionPanel } from './publishArchive'
import { deliverySectionTitle, formatChromeTemplate, localizeDigits, type PublishChrome, type PublishLanguage } from './publishChrome'
import { aboutLine, MONO, plainBlocks, sheetPage, sheetTable, sheetWords, wordsOf, type SheetColumn, type Way } from './sheetPage'
import { hasKeyedStrings, type Format } from './types'

export const wayOf = (code: string): Way => (/^(arabic|ar|arz|ary|apc|afb|ajp|acm|acw|aeb|ayl|apd|fa|he|ur|hebrew|persian|urdu)\b/.test(code) ? 'rtl' : 'ltr')

/** What a part is called in the folder: its heading, or on a sheet whose headings are names, the kind of text it is. */
export function labelOf({ parts }: OutRow, { pages }: OutGroup, language: PublishLanguage): string {
  const at = Math.max(0, pages.findIndex((page) => page.language === language.code))
  const { format } = pages[0]!.source
  const part = parts.find((one) => pages[at]!.source.shown.sections.includes(one)) ?? parts[0]!
  if (!hasKeyedStrings(format)) return deliverySectionTitle(part, format, language).trim()
  const slot = format?.structureTemplate.find(({ role }) => role === part.role)
  return deliverySectionTitle({ ...part, title: slot?.label ?? '' }, format, language)
}

/** Who said yes to the whole page as it is now, and when. */
export function approvalOf(doc: StudioDocument, format: Format | null): { who: string; at: string } | null {
  const units = writtenUnits(doc, format ?? undefined).length
  const yes = answerers(doc, format ?? undefined).find(({ approved, asked, name }) => units > 0 && approved === units && !asked && name)
  return yes ? { who: yes.name, at: yes.last.createdAt } : null
}

/** What is said of a page beside its words, each on its own: that it has gone out, its day, who it goes to, where
 *  it leads, and that its words have changed since it went. */
export function saidOf({ shown: doc, format, changedSince }: OutSource, language: PublishLanguage): string[] {
  const words = outWordsFor(language)
  const out = goneOut(doc, format)
  const gone = out && goneOutWords(out.id, words)
  const [day, hour, to, leads] = [dayOf(doc), hourOf(doc), goesToOf(doc).trim(), leadsToOf(doc).trim()]
  return [[gone?.word, day ? dayIn(day, language) : '', hour ? localizeDigits(hour, language) : ''].filter(Boolean).join(listComma(language.code)), to && `${words.facts['@goesTo']}: ${beside(to, language.dir)}`, leads && `${words.facts['@leadsTo']}: ${beside(leads, language.dir)}`, changedSince && gone?.since].flatMap((one) => (one ? [one] : []))
}

/** Which of its saved versions a page is, for a reader who is sent one of several rounds (ADR 0198), and the
 *  writer's words about it. */
export function versionWords(version: PublishVersionPanel | undefined, { version: say }: PublishChrome, language: PublishLanguage): string[] {
  if (!version) return []
  const figures = (of: number) => localizeDigits(String(of), language)
  const { since } = version
  return [
    formatChromeTemplate(version.label ? say.panelTemplate : say.unnamedTemplate, { label: version.label ?? '', number: figures(version.number), total: figures(version.total), date: momentIn(version.savedAt, language) }),
    ...(version.note ? [version.note] : []),
    ...(since ? [formatChromeTemplate(say.sinceTemplate, { number: figures(since.number), added: figures(since.addedSections), removed: figures(since.removedSections), changed: figures(since.changedSections), before: figures(since.wordsBefore), after: figures(since.wordsAfter) })] : []),
    ...(version.unsaved ? [say.unsaved] : []),
  ]
}

export interface OutPagesOptions {
  title: string
  who: string
  generatedAt: string
  language: PublishLanguage
  /** The folder a page stands in, by its name. */
  folderOf: (page: string) => string | null
  /** Whether the names its parts go out by stand under them: the folder has them as strings too. */
  keys: (page: string) => boolean
  /** The lines that say which version of a page this is. */
  versionOf?: (doc: StudioDocument) => readonly string[]
  /** Where the picture of a part is in the folder; `''` is the page's own. */
  pictureOf?: (doc: StudioDocument, on: string) => string | null
}

/** The place of a page in `pages.html`. */
export const anchorOf = (page: string): string => `p-${page.replace(/[^\w-]/g, '-')}`

export function pagesHtml(groups: readonly OutGroup[], options: OutPagesOptions): string {
  const { language, title, who, generatedAt, folderOf } = options
  const words = outWordsFor(language)
  const own = { code: language.code, dir: language.dir }
  const written = groups.filter(({ rows }) => rows.length > 0)
  const titleOf = ({ pages }: OutGroup) => pages.map(({ source }) => sheetWords(source.shown.title.trim(), own)).join(' · ')
  const inFolders: { folder: string | null; groups: OutGroup[] }[] = []
  for (const group of written) {
    const folder = folderOf(group.pages[0]!.source.typed.id)
    if (inFolders.at(-1)?.folder === folder) inFolders.at(-1)!.groups.push(group)
    else inFolders.push({ folder, groups: [group] })
  }
  const foldered = inFolders.some(({ folder }) => folder !== null)
  const list = (of: readonly OutGroup[]) => `<ul>${of.map((group) => `<li><a href="#${anchorOf(group.pages[0]!.source.typed.id)}">${titleOf(group)}</a></li>`).join('')}</ul>`
  const heading = foldered ? 'h3' : 'h2'
  return sheetPage(
    title,
    own,
    [
      `<h1>${sheetWords(title, own)}</h1>`,
      `<p class="about">${escapeHtml(aboutLine([...(who ? [words.for(who)] : []), momentIn(generatedAt, language)], language.dir))}</p>`,
      ...(written.length > 1 ? [`<nav aria-label="${escapeHtml(words.pages)}">`, ...inFolders.map(({ folder, groups: of }) => (folder === null ? list(of) : `<p class="about">${sheetWords(folder, own)}</p>${list(of)}`)), '</nav>'] : []),
      ...inFolders.flatMap(({ folder, groups: of }) => [
        ...(folder === null ? [] : [`<h2>${sheetWords(folder, own)}</h2>`]),
        ...of.flatMap((group) => [
          `<${heading} id="${anchorOf(group.pages[0]!.source.typed.id)}">${titleOf(group)}</${heading}>`,
          ...group.pages.flatMap(({ source, language: code }) => {
            const { typed, format } = source
            const yes = approvalOf(typed, format)
            const lines = [...saidOf(source, language), ...(yes ? [words.approved(yes.who, momentIn(yes.at, language))] : [])]
            const by = group.pages.length > 1 && lines.length > 0 ? [languageNameIn(code, language.code)] : []
            const picture = options.pictureOf?.(typed, '')
            const versions = options.versionOf?.(typed) ?? []
            return [
              ...(lines.length > 0 ? [`<p class="about" dir="auto">${escapeHtml(aboutLine([...by, ...lines], language.dir))}</p>`] : []),
              ...(picture ? [`<p class="about">${pictureLink(picture)}</p>`] : []),
              ...versions.map((line) => `<p class="about"${autoDirAttrs(line, language)}>${escapeHtml(line)}</p>`),
            ]
          }),
          ...rowsTable(group, options, words),
        ]),
      ]),
    ],
    [
      'h2,h3{font-size:1.25rem;line-height:1.35;margin:3rem 0 0;scroll-margin-top:1rem}',
      'h2:has(+h3){font-size:1.375rem}',
      'nav{margin-block-start:1.5rem}',
      'nav ul{margin:0;padding:0;list-style:none}',
      'nav .about{margin-block-start:.75rem}',
      'a{color:#9a3a22}',
      'thead th:first-child{padding-inline-start:0}',
      'tbody th{font-weight:400;color:#1a1a1a;min-width:8rem;max-width:14rem}',
      `code{font:.8125rem/1.5 ${MONO};color:#555;overflow-wrap:anywhere;unicode-bidi:isolate}`,
      'td img{display:block;max-width:12rem;max-height:12rem;margin-block-end:.5rem}',
      '.words{font-size:1.125rem}',
    ],
  )
}

const pictureLink = (path: string) => `<a href="${escapeHtml(encodeURI(path))}"><bdi>${escapeHtml(path.split('/').at(-1)!)}</bdi></a>`

function rowsTable(group: OutGroup, { language, keys, pictureOf }: OutPagesOptions, words: OutWords): string[] {
  const { rows, languages, pages } = group
  const docOf = (row: OutRow) => pages.find(({ source }) => source.shown.sections.includes(row.parts[0]!))!.source.typed
  const notes = rows.map(({ parts }) => [...new Set(parts.map((part) => handoffNoteOf(part).trim()).filter(Boolean))].join('\n\n'))
  const columns: SheetColumn[] = [
    ...languages.map((code): SheetColumn => ({
      head: languageNameIn(code, language.code),
      dir: wayOf(code),
      large: true,
      cells: rows.map(({ cells }) => {
        const cell = cells[code]
        return cell ? (cell.words === undefined ? wordsOf(cell.part, wayOf(code)) : plainBlocks(cell.words, wayOf(code))) : []
      }),
    })),
    ...(notes.some(Boolean) ? [{ head: words.notes, dir: language.dir, cells: notes.map((note) => plainBlocks(note, language.dir)) }] : []),
  ]
  const heads = rows.map((row) => {
    const picture = row.parts.map(({ id }) => pictureOf?.(docOf(row), id)).find(Boolean)
    const label = labelOf(row, group, language)
    return [
      ...(label ? [sheetWords(label, language)] : []),
      ...(keys(docOf(row).id) ? [`<code dir="ltr">${escapeHtml(row.key)}</code>`] : []),
      ...(picture ? [pictureLink(picture)] : []),
    ].join('<br>')
  })
  return sheetTable(words.section, heads, columns, language)
}

/** One row for each part that has words, whatever page it is on. */
export function stringsCsv(groups: readonly OutGroup[], language: PublishLanguage): string {
  const words = outWordsFor(language)
  const rows = groups.flatMap((group) => group.rows.map((row) => ({ group, row, room: roomIn(row, group.pages[0]!.source.format) })))
  if (rows.length === 0) return ''
  const codes = inLanguageOrder(groups.flatMap(({ languages }) => languages))
  const rooms = rows.some(({ room }) => room)
  const said = languageLabels(codes, language)
  return toCsv([
    [words.key, words.page, words.section, ...said, ...(rooms ? [words.room, ...said.map((name) => `${words.over}${words.comma}${name}`)] : []), words.notes],
    ...rows.map(({ group, row, room }) => [
      row.key,
      [...new Set(group.pages.map(({ source }) => source.typed.title.trim()))].join(' / '),
      labelOf(row, group, language),
      ...codes.map((code) => (row.cells[code] ? (row.cells[code].words ?? row.cells[code].part.body).trim() : '')),
      ...(rooms ? [room ? String(room.room) : '', ...codes.map((code) => (room?.over[code] ? String(room.over[code]) : ''))] : []),
      [...new Set(row.parts.map((part) => handoffNoteOf(part).trim()).filter(Boolean))].join('\n'),
    ]),
  ])
}
const languageLabels = (codes: readonly string[], { code }: PublishLanguage): string[] => codes.map((one) => languageNameIn(one, code))

/** Every string by its name, with each language it is in: `{"cta.book": {"en": "Book", "ar": "احجز"}}`. */
export function stringsJson(groups: readonly OutGroup[]): string {
  const all: Record<string, Record<string, string>> = {}
  for (const { rows } of groups)
    for (const { key, cells } of rows) for (const [code, { part, words }] of Object.entries(cells)) if ((words ?? part.body).trim()) all[key] = { ...all[key], [code]: (words ?? part.body).trim() }
  return Object.keys(all).length > 0 ? `${JSON.stringify(all, null, 2)}\n` : ''
}

/** A row for each email, or each wording of a phone message, in each language it is in. */
export function sentCsv(project: Pick<Project, 'metadata'> | null, groups: readonly OutGroup[], as: SentAs, inbox: { subject: string; second: string }, language: PublishLanguage): string {
  const words = outWordsFor(language)
  const { email: heads, message } = words
  /** Whoever loads them does not send one twice. */
  const out = groups.some(({ pages }) => pages.some(({ source: { typed, format } }) => goneOut(typed, format)))
  const rows = groups.flatMap(({ pages, languages, rows: parts }) =>
    languages.flatMap((code) => {
      const page = pages.find((one) => one.language === code) ?? pages[0]!
      const { typed, format } = page.source
      const gone = goneOut(typed, format)
      const cells = parts.flatMap(({ cells: { [code]: cell } }) => (cell ? [{ role: cell.part.role, words: (cell.words ?? cell.part.body).trim() }] : []))
      if (cells.length === 0) return []
      const only = (role: string) => cells.filter((cell) => cell.role === role).map(({ words }) => words).join('\n')
      const body = cells.filter(({ role }) => as === 'sms' || (role !== inbox.subject && role !== inbox.second)).map(({ words }) => words)
      const missing = [...new Set(cells.flatMap(({ words }) => fieldsIn(words)))].map((field) => `${field}: ${fieldWordsOf(project, field).missing ?? ''}`.trim())
      const of = [typed.title.trim(), ...(out ? [gone ? goneOutWords(gone.id, words).word : ''] : []), dayOf(typed) ?? '', hourOf(typed) ?? '', goesToOf(typed).trim(), senderOf(project, as), languageNameIn(code, language.code)]
      return as === 'sms' ? body.map((words) => [...of, words, missing.join('\n')]) : [[...of, only(inbox.subject), only(inbox.second), body.join('\n\n'), missing.join('\n')]]
    }),
  )
  if (rows.length === 0) return ''
  return toCsv([[as === 'sms' ? message.name : heads.name, ...(out ? [words.status] : []), heads.day, heads.hour, heads.to, heads.from, heads.language, ...(as === 'sms' ? [message.body] : [heads.subject, heads.second, heads.body]), heads.missing], ...rows])
}

/** The pages an item is made of, by the recipe's own data; null where it is each page's own. */
export function pagesIn(recipe: Pick<PublishRecipe, 'sheets'>, item: string, sources: readonly OutSource[]): OutSource[] | null {
  const sheet = recipe.sheets?.[item]
  if (!sheet) return null
  const has = ({ pieces = [], formats = [] }: typeof sheet, { typed, format }: OutSource) => formats.includes(typed.formatId) || (format?.piece !== undefined && pieces.includes(format.piece))
  if (!sheet.others) return sources.filter((source) => has(sheet, source))
  const { others } = sheet
  return sources.filter((source) => !others.includes(source.typed.formatId) && !Object.values(recipe.sheets!).some((one) => has(one, source)))
}

/** One file of every page's own: its text under the page's title, or its table with the page before each row. */
export function joinedText(files: readonly { title: string; text: string }[]): string {
  const has = files.filter(({ text }) => text.trim())
  return has.length === 0 ? '' : has.length === 1 ? has[0]!.text : `${has.map(({ title, text }) => `${title}\n${'='.repeat(Math.max(3, [...title].length))}\n\n${text.trim()}`).join('\n\n\n')}\n`
}
export function joinedCsv(files: readonly { title: string; rows: readonly (readonly string[])[] }[], language: PublishLanguage): string {
  const has = files.filter(({ rows }) => rows.length > 1)
  return has.length === 0 ? '' : toCsv([[outWordsFor(language).page, ...has[0]!.rows[0]!], ...has.flatMap(({ title, rows }) => rows.slice(1).map((row) => [title, ...row]))])
}
