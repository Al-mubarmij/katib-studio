/**
 * EVERY FILE THAT LEAVES, MADE FROM ARABIC WRITING AND READ BACK (ADR 0243, "What holds it"; the owner,
 * 2026-12-30: "not only fix the arabic but ensure they never happen again").
 *
 * THE CENSUS. Nothing here is a list of files kept by hand: the folders come from every project type there is
 * and every item of its recipe, and the lists on their own from every call that hands somebody a file. So a
 * new type, item or list is asked for by its name the day it is written, before anybody opens it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import {
  assembleProductionPacket,
  buildPublishRegistry,
  captionsText,
  documentIsPredominantlyArabic,
  dubbingCsv,
  dubbingDapt,
  dubbingScript,
  exportMenuEntries,
  handedTitle,
  isJobScoped,
  NAME_BYTES,
  onScreenTextCsv,
  onScreenTextHtml,
  PATH_LENGTH,
  prepBlocks,
  pronunciationCsv,
  pronunciationHtml,
  publishItemsForArchive,
  quoteCardsHtml,
  quoteCardsText,
  shortsCsv,
  shortsHtml,
  shotListCsv,
  shotListHtml,
  translationCaptionsText,
  translationsOf,
  withDeliveryTitles,
  withRowsNamed,
  type ExportedFile,
  type ExportPresetId,
  type PublishContext,
  type PublishItem,
  type PublishPart,
  type StudioDocument,
} from '@katib/core'
import { factsPageHtml } from '@katib/core/factsPage'
import { guestSheet, guestSheetBlocks, guestSheetHtml } from '@katib/core/guestSheet'
import { pagesTogetherHtml } from '@katib/core/pagesTogether'
import { publishArchive } from '@katib/core/publishArchive'
import { cellsOf, isBare, latinIn, linesOfMarkup, linesOfText, waysRound } from '../../../../packages/core/src/testSupport/readBack'
import { briefFieldsIn, briefProfileFor, deliverablesProfileFor, fetchOfferedTypeData, formatFor, listProjectTypes, publishChromeFor, publishLanguageFor, publishRecipeFor, wholePublishRecipe, type ProjectType } from '@katib/packs'
import { withPages } from '@katib/packs/folderItems'
import { exportScript } from '@/features/session/exportScript'
import { prepFileOf, prepPageOf } from '@/pages/editor/brief/prepFile'
import { dubbingWordTable } from '@/pages/editor/deliverables/dubbingFiles'
import { deliveredIn, exportLabelsFor } from '@/pages/editor/deliverables/exportLabels'
import { partsOf } from '@/pages/editor/partsOfTypes'
import { jobFiles, withPictures } from '@/pages/editor/publish/jobFiles'
import { blocksDocxBytes, tableDocxBytes } from '@/shared/exportDocx'
import { sha256 } from '@/shared/sha256'
import { untilIn } from '@/shared/untilNotes'
import { zipIndex, zipText } from '@/shared/unzip'
import { unzipEntry } from '../testWord'
import { projectOf, WORDS, type Written } from './everyFileInArabic.seed'

/** What Export hands over, caught where it leaves. */
const { handed, printed } = vi.hoisted(() => ({ handed: [] as { filename: string; content?: string; bytes?: Uint8Array }[], printed: [] as { doc: unknown; options: unknown }[] }))
vi.mock('@/shared/download', () => ({ downloadFile: (file: { filename: string; content: string }) => handed.push(file), downloadBytes: (file: { filename: string; bytes: Uint8Array }) => handed.push(file) }))
vi.mock('@/shared/printScript', () => ({ printScript: (doc: unknown, options: unknown) => printed.push({ doc, options }) }))

vi.setConfig({ testTimeout: 60_000 })

const NOW = '2026-12-25T09:00:00.000Z'
const pace = {}

const wordOf = (bytes: Uint8Array): string => new TextDecoder().decode(unzipEntry(bytes, 'word/document.xml'))

interface Made {
  /** Its path in the folder, or its own name. */
  name: string
  artifact: string
  content: string
}
interface Folder {
  paths: readonly string[]
  filename: string
  files: Made[]
  empty: string[]
}

/** Hand off with everything ticked, made as `useFolder.ts` makes it. */
async function folderOf(type: ProjectType, written: Written, code: 'ar' | 'en', long = false): Promise<Folder> {
  const whole = wholePublishRecipe(type.publishRecipeId!)!
  const { project, documents, takes, brief } = projectOf(type, written, { long })
  const profile = briefProfileFor(type.briefProfileId)
  const deliverables = deliverablesProfileFor(type.deliverablesProfileId)
  const language = publishLanguageFor(code)
  const chrome = publishChromeFor(code)
  const said = withPages(publishRecipeFor(whole, code), code === 'ar')
  const own = documents.filter(({ formatId }) => formatFor(formatId).deliverableSetIds?.includes(whole.id)).slice(0, whole.oneDocument ? 1 : undefined)
  const selection = new Set(said.items.map(({ id }) => id))
  const prepSheet = profile?.prepSheet ? prepPageOf({ profile, brief: brief(profile), documents: documents.map((document) => ({ document, title: document.title })), names: [], project }, code) : undefined
  const contextFor = (document: StudioDocument): PublishContext => ({
    document,
    labels: exportLabelsFor(deliverables, language),
    chapterClock: { speakingWpm: 150 },
    briefFields: briefFieldsIn(profile, code),
    brief: brief(profile),
    takes: takes(document.id),
    format: formatFor(document.formatId),
    pace,
    language,
    chrome,
    prepSheet,
    sectionNote: said.sectionNote,
    jobConstraints: document.constraints,
  })
  // As `useOutgoing` writes a page out.
  const written_ = (document: StudioDocument) => withRowsNamed(withDeliveryTitles(document, formatFor(document.formatId), language), formatFor(document.formatId))
  const parts = await partsOf(type.partsId, undefined, undefined)
  const studio = { activeProject: project, activeDocument: own[0]!, documents, readDocument: (id: string) => Promise.resolve(documents.find((page) => page.id === id)), materialSeam: {} } as unknown as Parameters<NonNullable<typeof parts.files>>[0]['studio']
  const typed = await parts.files?.({ document: own[0]!, language, research: () => '', studio, pace })
  const job = jobFiles({ project, title: project.title, who: project.title, at: NOW, recipe: said, contexts: own.map(written_).map(contextFor), typed: own.map((page) => withRowsNamed(page, formatFor(page.formatId))), changedSince: new Set(), made: typed, projects: written === 'ar' ? 'ar' : 'en', selection, versionOf: () => undefined })
  const recipe = withPictures(said, job.pictures)
  const packets: PublishPart[] = []
  const files: Made[] = []
  for (const document of own) {
    const context = { ...contextFor(written_(document)), made: job.made.of?.[document.id] ? { ...job.made, files: { ...job.made.files, ...job.made.of[document.id]!.files } } : job.made }
    const items: PublishItem[] = recipe.oneFolder && packets.length > 0 ? recipe.items.filter((item) => !isJobScoped(item)) : [...recipe.items]
    const options = { recipe: { ...recipe, items }, context, selection }
    const going = publishItemsForArchive(options)
    if (going.length === 0) continue
    const { packet, issues } = await assembleProductionPacket({ document, format: context.format!, definitionId: recipe.id, registry: buildPublishRegistry(options), generatedAt: NOW, sha256 })
    expect(issues.filter(({ severity }) => severity === 'error')).toEqual([])
    packets.push({ documentTitle: document.title, packet: packet!, items: going, runtimeSeconds: 90 })
    for (const { id, content } of packet!.artifacts) {
      if (typeof content === 'string') files.push({ name: going.flatMap((item) => item.files).find((file) => file.artifactId === id)?.filename ?? id, artifact: id, content })
      else if (content.length > 1) files.push({ name: `${id}.docx`, artifact: id, content: wordOf(content) })
    }
  }
  const archive = await publishArchive({ recipe, parts: packets, projectTitle: handedTitle(recipe, project.title, own[0]!.title), generatedAt: NOW, sha256, language, chrome, available: selection, handing: { who: project.title, changes: null, untilIn: untilIn(code, { day: String } as never), approvedOf: () => null, titleOf: (_, title) => title, labelIn: (_, label) => label } })
  const index = zipIndex(archive.bytes)!
  for (const path of index.keys()) if (/start\.html$|\.txt$|\.sha256$|\.json$/.test(path) && path.split('/').length < 3) files.push({ name: path, artifact: 'the first page and what is beside it', content: (await zipText(archive.bytes, index, path))! })
  const filled = new Set(files.filter(({ content }) => content.trim() !== '').map(({ artifact }) => artifact))
  return { files, paths: archive.paths, filename: archive.filename, empty: said.items.flatMap((item) => item.files.map(({ artifactId }) => artifactId)).filter((id) => ![...filled].some((one) => one === id || one.startsWith(`${id}.`) || one.startsWith(`${id}:`))) }
}

/** Every list and page that is handed over on its own, by the function that makes it. */
async function aloneOf(type: ProjectType, written: Written, code: 'ar' | 'en'): Promise<Made[]> {
  const { project, documents, brief } = projectOf(type, written)
  const w = WORDS[written]
  const files: Made[] = []
  const add = (artifact: string, { filename, content }: Pick<ExportedFile, 'filename' | 'content'>) => files.push({ name: filename, artifact, content })
  const word = async (artifact: string, bytes: Promise<Uint8Array>) => add(artifact, { filename: `${artifact}.docx`, content: wordOf(await bytes) })
  const language = publishLanguageFor(code)
  const profile = deliverablesProfileFor(type.deliverablesProfileId)
  for (const document of documents) {
    const format = formatFor(document.formatId)
    const own = deliveredIn(profile, { document, language: code, project })
    const { labels, chrome } = own
    if (profile) {
      add('shotListCsv', shotListCsv(document, labels, undefined, language, chrome))
      add('shotListHtml', shotListHtml(document, labels, undefined, language, chrome))
      add('onScreenTextCsv', onScreenTextCsv(document, labels, language, chrome))
      add('onScreenTextHtml', onScreenTextHtml(document, labels, language, chrome))
      add('quoteCardsText', quoteCardsText(document, labels, language, chrome))
      add('quoteCardsHtml', quoteCardsHtml(document, labels, language, chrome))
      add('pronunciationCsv', pronunciationCsv(document, chrome))
      add('pronunciationHtml', pronunciationHtml(document, language, chrome))
      add('shortsCsv', shortsCsv(document, labels, format, pace, language, chrome))
      add('shortsHtml', shortsHtml(document, labels, format, pace, language, chrome))
      add('captionsText', captionsText(document, labels, chrome))
      add('translationCaptionsText', translationCaptionsText(document, translationsOf(document)[0]!, labels, chrome))
      if (labels.dubbing) {
        const script = dubbingScript(document, format, pace)
        const options = { words: labels.dubbing, format, language }
        add('dubbingCsv', dubbingCsv(document, script, options))
        add('dubbingDapt', dubbingDapt(document, script, script.languages[0]!, options))
        await word('dubbingWordTable', tableDocxBytes(dubbingWordTable(document.title, script, options)))
      }
    }
    // Export says its few words in the language of the writing, whichever the folder's is.
    if ((code === 'ar') === documentIsPredominantlyArabic(document))
      for (const { id, disabled } of exportMenuEntries(format)) {
        if (disabled) continue
        handed.length = printed.length = 0
        await exportScript(document, project, id as ExportPresetId, () => undefined)
        for (const { filename, content, bytes } of handed) add(id, { filename, content: content ?? wordOf(bytes!) })
        const { manuscriptPrintHtml } = await import('@katib/core')
        for (const { doc, options } of printed) add(id, { filename: `${id}.html`, content: manuscriptPrintHtml(doc as StudioDocument, options as never) })
        expect(handed.length + printed.length, `${id} of ${format.label}`).toBe(1)
      }
  }
  const [first] = documents
  add('pagesTogetherHtml', { filename: 'pages.html', content: pagesTogetherHtml({ project: project.title, from: w.person, language, pages: documents.map((document) => ({ document, format: formatFor(document.formatId) })), pictures: [] }) })
  const fact = { id: 'fact', what: w.name, ar: WORDS.ar.quote, en: WORDS.latin.quote, onlyIf: w.lines[1], proof: { quote: w.lines[0] } } as unknown as Parameters<typeof factsPageHtml>[0]['facts'][number]['fact']
  add('factsPageHtml', { filename: 'facts.html', content: factsPageHtml({ project: project.title, from: w.person, language, facts: [{ fact, places: [] }] }) })
  const briefs = briefProfileFor(type.briefProfileId)
  const prep = briefs?.prepSheet && prepFileOf({ profile: briefs, brief: brief(briefs), documents: documents.map((document) => ({ document, title: document.title })), names: [], project }, code)
  if (prep) await word('prepBlocks', blocksDocxBytes(prep.title, prepBlocks({ ...prep, said: [] })))
  const episode = documents.find(({ formatId }) => formatId === 'format.podcast-interview')
  if (episode) {
    const sheet = guestSheet({ project, episode, format: formatFor(episode.formatId), template: { ...first!, sections: [{ id: 'told', role: 'for-guest', title: '', body: w.lines[0] }] }, language })
    add('guestSheetHtml', { filename: 'guest.html', content: guestSheetHtml(sheet) })
    await word('guestSheetBlocks', blocksDocxBytes(sheet.episode, guestSheetBlocks(sheet)))
  }
  return files
}

/** The values of a data file; its keys are its form. */
const saidIn = (value: unknown): string[] => (typeof value === 'string' ? linesOfText(value) : value && typeof value === 'object' ? Object.values(value).flatMap(saidIn) : [])

const linesOf = ({ name, content }: Made): string[] => {
  if (/\.(html|xml|ttml|docx|psc)$/.test(name)) return linesOfMarkup(content)
  if (/\.json$/.test(name)) return saidIn(JSON.parse(content))
  if (/\.csv$/.test(name)) return cellsOf(content)
  return linesOfText(content)
}

await fetchOfferedTypeData()
const TYPES = listProjectTypes().filter(({ publishRecipeId }) => publishRecipeId !== undefined)

/** What is written in Latin letters in an Arabic file, and why each is. A line comes off this list and never goes on it
 *  but for a name that is a name in Arabic too, or what a machine reads. */
const LATIN: readonly (readonly [RegExp, string])[] = [
  [/\bQ\p{L}+/gu, "the writer's own words in the other language"],
  [/\bWord\b/g, 'the program'],
  [/\bPodlove Publisher\b/g, 'the program'],
  [/(?<!\p{L})(Instagram|X|TikTok|Snapchat|Spotlight|Google|Microsoft|Meta)(?!\p{L})/gu, 'the platforms write their own names so in Arabic'],
  [/\bA\/B\b/g, 'the name of the test, which YouTube in Arabic writes so'],
  [/\bSHA-256\b|\bshasum -a 256 <file>|\bGet-FileHash\b/g, 'the sum, and the two commands that make it'],
  [/\b[0-9a-f]{64}\b/g, 'the sum itself'],
  [/\[INSTRUCTIONS\]/g, 'the mark a caption program looks for'],
  [/\bAD-\d+(-\d+)?-(AR|EN)\b/g, "an ad's own code, as an ad account wants it"],
  [/^[\u2068]?(Heading|Label|Button|Hint|Error message|Empty state|Alternative text)( \d+)?[\u2069]?$/g, "a string's key, the same in every language; its Arabic name stands beside it"],
  [/^[\u2068]?[a-z]+(-[a-z]+)*\.[a-z0-9-]+[\u2069]?$/g, 'the same key, with its page before it'],
  [/\bhttps?:\S+/g, 'an address'],
  [/\bWEBVTT\b/g, 'the first line of a caption file'],
  [/\.(html|csv|txt|md|docx|json|zip|ttml|psc|xml|vtt|srt|sha256)\b/g, "a file's ending"],
]
/** A piece of a path said by the page or the list that is beside it: ADR 0259 point 9 names folders in both. */
const segmentsOf = (paths: readonly string[]) => [...new Set(paths.flatMap((path) => path.split('/')))].sort((a, b) => b.length - a.length)
const withoutNames = (line: string, names: readonly string[]) => names.reduce((left, one) => left.replaceAll(one, ' '), line)

/** What nobody reads as a sentence: a name and its value for a program. */
const forAMachine = ({ name }: Made) => name.endsWith('.json')
/** The writer's words in the other of their two languages, which stand beside theirs in the same file. */
const inTheOther = (written: Written, line: string) => (written === 'ar' ? line.replace(/\bQ\p{L}+(?:[^\p{L}\n]+Q\p{L}+)*/gu, ' ') : Object.values(WORDS.ar).flat().sort((a, b) => b.length - a.length).reduce((left, one) => left.replaceAll(one, ' '), line))

const bareIn = (files: readonly Made[], written: Written, names: readonly string[]): string[] =>
  files.filter((file) => !forAMachine(file)).flatMap((file) =>
    linesOf(file).flatMap((said) => {
      const line = inTheOther(written, withoutNames(said, names))
      const bare = written === 'ar' ? isBare(line, /\p{Script=Arabic}+/u, /\p{Script=Latin}{2,}/u) : isBare(line, /\bQ\p{L}+(?:[^\p{L}]+Q\p{L}+)*/u, /\p{Script=Arabic}/u)
      return bare ? [`${file.artifact}: ${said.slice(0, 200)}`] : []
    }))
const latinInside = (files: readonly Made[], names: readonly string[]): string[] =>
  files.flatMap((file) => linesOf(file).flatMap((said) => { const words = latinIn(withoutNames(said, names), LATIN.map(([one]) => one)); return words.length > 0 ? [`${file.artifact}: "${words.join(' ')}" in ${said.slice(0, 160)}`] : [] }))
const wrongSides = (files: readonly Made[]): string[] =>
  files.filter(({ name }) => /\.html$/.test(name)).flatMap(({ artifact, content }) =>
    ([['ar', 'rtl'], ['latin', 'ltr']] as const).flatMap(([written, way]) =>
      WORDS[written].lines.flatMap((line) => line.split('\n')).flatMap((line) => waysRound(content, line).filter((dir) => dir !== way && dir !== 'auto').map((dir) => `${artifact}: "${line.slice(0, 40)}" stands in ${dir ?? 'nothing with a direction'}`))))
/** A Latin comma, semicolon or question mark between Arabic words, and two times with an arrow between them, whose order
 *  a reader of Arabic sees turned round (ADR 0243 §6). YouTube's Tags are parted by a Latin comma. */
const latinMarks = (files: readonly Made[]): string[] =>
  files.filter((file) => !forAMachine(file) && file.artifact !== 'publish.packaging.tags').flatMap((file) => linesOf(file).filter((line) => /\p{Script=Arabic}[\p{M}\u2069»)]*\s?[,;?](?=[\s\u2066-\u2068]*\p{Script=Arabic}|\s*$)|\S;\s+\S|\p{Nd}[\u2069\s]*[→←–][\u2066-\u2068\s~]*\p{Nd}/u.test(line)).map((line) => `${file.artifact}: ${line.slice(0, 120)}`))
/** Word turns `left` and `right` round in a paragraph that runs from the right, so an Arabic one has its way and no side.
 *  A name at the head of an English sheet stands on the sheet's side (ADR 0243 point 6); what is written never does. */
const wrongParagraphs = (files: readonly Made[], code: 'ar' | 'en'): string[] =>
  files.filter(({ name }) => name.endsWith('.docx')).flatMap(({ artifact, content }) =>
    [...content.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].flatMap(([paragraph]) => {
      const words = paragraph.replace(/<[^>]+>/g, '')
      const starts = /\p{L}/u.exec(words)?.[0] ?? ''
      const wrong = /<w:jc /.test(paragraph) ? 'has a side of its own' : /\p{Script=Arabic}/u.test(starts) && (code === 'ar' || WORDS.ar.lines.some((line) => line.includes(words) || words.includes(line))) && !/<w:bidi\/>/.test(paragraph) ? 'does not run from the right' : ''
      return wrong ? [`${artifact}: "${words.slice(0, 60)}" ${wrong}`] : []
    }))

/** An item of a folder this project cannot fill, and why. */
const NOT_MADE: Readonly<Record<string, string>> = { 'publish.pictures': "the writer's own pictures: nothing is written in them, and their names are `fileNames.test.ts`'s" }

describe.each(TYPES.map((type) => ({ id: type.id, type })))('everything $id hands over', ({ type }) => {
  it('has every item of the folder in it', async () => {
    expect((await folderOf(type, 'ar', 'ar')).empty.filter((id) => !(id in NOT_MADE)), 'give these words in `everyFileInArabic.seed.ts`').toEqual([])
  })
  it('has no English in it but the writer’s, and none of its marks', async () => {
    const folder = await folderOf(type, 'ar', 'ar')
    expect(latinInside(folder.files, segmentsOf(folder.paths))).toEqual([])
    const alone = await aloneOf(type, 'ar', 'ar')
    expect(latinInside(alone, [])).toEqual([])
    expect(latinMarks([...folder.files, ...alone])).toEqual([])
  })
  it.each([['latin', 'ar'], ['ar', 'en']] as const)('keeps the writer’s words apart from the sentence round them: %s in an %s folder', async (written, code) => {
    const folder = await folderOf(type, written, code)
    expect(bareIn(folder.files, written, segmentsOf(folder.paths))).toEqual([])
    expect(bareIn(await aloneOf(type, written, code), written, [])).toEqual([])
  })
  it.each([['ar', 'ar'], ['latin', 'ar'], ['ar', 'en']] as const)('starts each block of words on its own side: %s in an %s folder', async (written, code) => {
    const files = [...(await folderOf(type, written, code)).files, ...(await aloneOf(type, written, code))]
    expect(wrongSides(files)).toEqual([])
    expect(wrongParagraphs(files, code)).toEqual([])
  })
  it.each(['ar', 'latin'] as const)('has names and paths a computer takes, however long the writer’s are: %s', async (written) => {
    const { paths, filename } = await folderOf(type, written, 'ar', true)
    expect([filename, ...paths.flatMap((path) => path.split('/'))].filter((name) => new TextEncoder().encode(name).length > NAME_BYTES)).toEqual([])
    expect(paths.filter((path) => path.length > PATH_LENGTH)).toEqual([])
    expect(new Set(paths.map((path) => path.normalize('NFC').toLowerCase())).size).toBe(paths.length)
  })
})

/* ---- Nothing is handed over that this file has not made ------------------------------------- */

const SRC = join(process.cwd(), 'src')
const sourcesUnder = (dir: string): string[] => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((path) => /\.tsx?$/.test(path) && !/\.(test|seed)\.|testSupport/.test(path)).map((path) => join(dir, path))

/** Every place in the studio that gives somebody a file, and what above makes it. */
const HANDED_BY: Readonly<Record<string, string>> = {
  'features/session/exportScript.ts': 'Export, preset by preset',
  'features/session/materialFileActs.ts': "the writer's own file, as it came",
  'pages/account/AccountWindow.tsx': "the account's own data: `accountExport.test.ts`",
  'pages/editor/brief/usePrepSheet.ts': 'prepBlocks',
  'pages/editor/deliverables/DeliverablesView.tsx': 'the lists, one by one',
  'pages/editor/deliverables/PhoneDeliverables.tsx': 'captionsText, translationCaptionsText',
  'pages/editor/deliverables/PhonePronunciation.tsx': 'pronunciationCsv',
  'pages/editor/deliverables/PhoneScreenNotes.tsx': 'onScreenTextCsv, quoteCardsText',
  'pages/editor/deliverables/PhoneShorts.tsx': 'shortsCsv',
  'pages/editor/deliverables/PhoneShotList.tsx': 'shotListCsv, shotListHtml',
  'pages/editor/deliverables/ScreenNotesView.tsx': 'onScreenTextCsv, quoteCardsText',
  'pages/editor/deliverables/dubbingFiles.ts': 'dubbingCsv, dubbingDapt, dubbingWordTable',
  'pages/editor/podcast/useGuestSheet.ts': 'guestSheetBlocks',
  'pages/editor/publish/useFolder.ts': 'the folder',
  'pages/editor/sets/printList.ts': 'listHtml',
  'shared/persistence/ktbArchive.ts': "the project's own file, which only the studio reads",
}
it('knows every place that gives somebody a file', () => {
  const sites = sourcesUnder(SRC).filter((path) => !/shared\/(download|printScript)\.ts$/.test(path) && /(?<![.\w])(downloadFile|downloadBytes|printBlocks|printScript|printSheet)\(/.test(readFileSync(path, 'utf8')))
  expect(sites.map((path) => path.slice(SRC.length + 1)).sort(), 'make what a new one hands over in `aloneOf`, and name it here').toEqual(Object.keys(HANDED_BY).sort())
})

/** The functions of core that make one and are reached another way above. */
const MADE_THROUGH: Readonly<Record<string, string>> = { manuscriptPrintHtml: 'Export, as PDF', prepSheetHtml: 'the folder, by `prepPageOf`', toEmailHtml: 'Export, as an email' }
it('knows every function that makes a page or a table', () => {
  const core = join(process.cwd(), '../../packages/core/src')
  const makers = sourcesUnder(core).flatMap((path) => [...readFileSync(path, 'utf8').matchAll(/^export (?:const|function) (\w+(?:Html|Csv|Json|Dapt|Podlove)|proofPage|\w+Text(?=\([^)]*\): ExportedFile))\b/gm)].map(([, name]) => name!))
  const folder = [...sourcesUnder(core), ...sourcesUnder(join(SRC, 'pages/editor/calendar')), ...sourcesUnder(join(SRC, 'pages/editor/podcast')), ...sourcesUnder(join(SRC, 'pages/editor/publish'))].map((path) => readFileSync(path, 'utf8')).join('\n')
  const here = readFileSync(join(SRC, 'app/everyFileInArabic.test.ts'), 'utf8')
  expect(makers.filter((name) => !here.includes(`'${name}'`) && !new RegExp(`(?<!function )\\b${name}\\(`).test(folder)).sort()).toEqual(Object.keys(MADE_THROUGH))
})
