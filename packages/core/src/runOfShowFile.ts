/**
 * THE RUN OF SHOW IN THE HAND-OFF (ADR 0238 P-3c; `patterns/a-run-of-show.md`): the table on the
 * screen, as a page to print and as a CSV, from the same rows and at the same pace
 * (`runOfShow.ts`). A column nothing is in is left out, as the shot list's are.
 *
 * Its words are the folder's language's. Arabic television has no name of its own for the sheet, and
 * writes «ترتيب الفقرات» and «تسلسل فقرات البرنامج» for what is on it; the words here are those, in plain
 * Arabic (ADR 0243 §2), and wait for a native reading as every new Arabic word does.
 */
import { toCsv } from './csv'
import { hasRunOfShow } from './cutOrder'
import { beside } from './deliveredWords'
import { tablePage } from './deliverableExports'
import type { Section, StudioDocument } from './document'
import { counted, listComma } from './listWords'
import type { PaceDefaults } from './pace'
import { soundCueOf } from './partNotes'
import { formatLength, partsWithNoLength, SAID, timeOf } from './plannedLength'
import { DEFAULT_PUBLISH_LANGUAGE, deliverySectionTitle, localizeDigits, type PublishLanguage } from './publishChrome'
import { RUN_FACTS, runFacts, runOfShow, type RunFactWords, type RunRow } from './runOfShow'
import { spokenWpm } from './targets'
import type { Format } from './types'

/** A part as a file of the hand-off names it: its title, or its job where it has none, so a break
 *  nobody titled is still in the script. `paid` puts the job before a title that does not say it. */
export function partTitle(section: Section, format: Format | null, language?: PublishLanguage, paid = false): string {
  const title = deliverySectionTitle(section, format, language).trim()
  const slot = format?.structureTemplate.find(({ role }) => role === section.role)
  if (!slot) return title
  const job = slot.labels?.[language?.code ?? 'en'] ?? slot.label
  const says = [slot.label, ...Object.values(slot.labels ?? {})].some((word) => word.toLowerCase() === title.toLowerCase())
  return title === '' ? job : paid && !says ? `${job} · ${beside(title, language?.dir ?? 'ltr')}` : title
}

interface RunFile {
  document: StudioDocument
  format: Format | null
  pace?: PaceDefaults
  language?: PublishLanguage
}

interface RunWords {
  name: string
  heads: readonly [starts: string, part: string, cue: string, said: string, length: string, by: string, promises: string, cut: string]
  said: typeof SAID
  setup: string
  payoff: string
  facts: RunFactWords
}
const EN: RunWords = { name: 'Run of show', heads: ['Starts', 'Part', 'Sound cue', 'Said', 'Length', 'Must start by', 'Promises', 'Cut first'], said: SAID, setup: 'Setup', payoff: 'Payoff', facts: RUN_FACTS }
const AR: RunWords = {
  name: 'ترتيب الفقرات',
  heads: ['البداية', 'الفقرة', 'الصوت', 'كيف تقال', 'المدة', 'تبدأ قبل', 'الوعود', 'تُحذف أولًا'],
  said: { read: 'كما هي مكتوبة', notes: 'من النقاط', free: 'ارتجالًا' },
  setup: 'وعد',
  payoff: 'وفاء',
  facts: {
    end: (time) => `النهاية المتوقعة ${time}`,
    target: (time) => `المدة المطلوبة ${time}`,
    over: (time) => `تزيد عليها ${time}`,
    under: (time) => `تقل عنها ${time}`,
    onTime: 'بالمدة المطلوبة',
    open: (count) => counted(count, 'ar', { one: 'فقرة واحدة بلا مدة', two: 'فقرتان بلا مدة', few: '{count} فقرات بلا مدة', other: '{count} فقرة بلا مدة' }),
  },
}

type Column = { time?: true; of: (row: RunRow, title: string, words: RunWords) => string }
const COLUMNS: readonly Column[] = [
  { time: true, of: ({ start }) => formatLength(start) },
  { of: (_row, title) => title },
  { of: ({ section }) => soundCueOf(section).trim() },
  { of: ({ length }, _title, { said }) => said[length.said] },
  { time: true, of: ({ length }) => timeOf(length) ?? '' },
  { time: true, of: ({ mustStartBy }) => (mustStartBy === null ? '' : formatLength(mustStartBy)) },
  { of: ({ tease }, _title, { setup, payoff }) => [tease.setup && setup, tease.payoff && payoff].filter(Boolean).join(listComma(setup === AR.setup ? 'ar' : 'en')) },
  { time: true, of: ({ cut }) => (cut === null ? '' : String(cut)) },
]

function tableOf({ document, format, pace, language = DEFAULT_PUBLISH_LANGUAGE }: RunFile) {
  const words = language.code.startsWith('ar') ? AR : EN
  const said = (text: string) => localizeDigits(text, language)
  if (!hasRunOfShow(format)) return null
  const run = runOfShow(document, format, spokenWpm(document, format, pace))
  if (run.rows.length === 0) return null
  // A part that is paid for is named with its job, as on the screen, where its title does not say it.
  const title = ({ section, fixed }: RunRow) => partTitle(section, format, language, fixed)
  const columns = COLUMNS.map((column, at) => ({ ...column, name: words.heads[at]! })).filter(({ of }) => run.rows.some((row) => of(row, title(row), words) !== ''))
  const { end, rest } = runFacts(run, partsWithNoLength(document, format), words.facts)
  return {
    name: words.name,
    facts: said([end, ...rest.map((one) => one.words)].join(' · ')),
    header: columns.map(({ name }) => name),
    rows: run.rows.map((row) => columns.map(({ of, time }) => (time ? said : String)(of(row, title(row), words)))),
    ltrColumns: columns.flatMap(({ time }, at) => (time ? [at] : [])),
  }
}

export function runOfShowCsv(from: RunFile): string {
  const table = tableOf(from)
  return table ? toCsv([table.header, ...table.rows]) : ''
}

export function runOfShowHtml(from: RunFile): string {
  const table = tableOf(from)
  if (!table) return ''
  const { facts, name, ...columns } = table
  return tablePage({ documentTitle: from.document.title, pageTitle: name, note: facts, language: from.language, oneSide: true, ...columns })
}
