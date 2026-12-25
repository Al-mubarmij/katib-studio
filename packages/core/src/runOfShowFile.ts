/**
 * THE RUN OF SHOW IN THE HAND-OFF (ADR 0238 P-3c; `patterns/a-run-of-show.md`): the table on the
 * screen, as a page to print and as a CSV, from the same rows and at the same pace
 * (`runOfShow.ts`). A column nothing is in is left out, as the shot list's are.
 *
 * Its words are English in every delivery: no Arabic word for them was found attested (ADR 0219).
 */
import { toCsv } from './csv'
import { hasRunOfShow } from './cutOrder'
import { tablePage } from './deliverableExports'
import type { Section, StudioDocument } from './document'
import type { PaceDefaults } from './pace'
import { soundCueOf } from './partNotes'
import { formatLength, partsWithNoLength, SAID, timeOf } from './plannedLength'
import { deliverySectionTitle, type PublishLanguage } from './publishChrome'
import { runFacts, runOfShow, type RunRow } from './runOfShow'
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
  return title === '' ? job : paid && !says ? `${job} · ${title}` : title
}

interface RunFile {
  document: StudioDocument
  format: Format | null
  pace?: PaceDefaults
  language?: PublishLanguage
}

const COLUMNS: readonly { name: string; time?: true; of: (row: RunRow, title: string) => string }[] = [
  { name: 'Starts', time: true, of: ({ start }) => formatLength(start) },
  { name: 'Part', of: (_row, title) => title },
  { name: 'Sound cue', of: ({ section }) => soundCueOf(section).trim() },
  { name: 'Said', of: ({ length }) => SAID[length.said] },
  { name: 'Length', time: true, of: ({ length }) => timeOf(length) ?? '' },
  { name: 'Must start by', time: true, of: ({ mustStartBy }) => (mustStartBy === null ? '' : formatLength(mustStartBy)) },
  { name: 'Promises', of: ({ tease }) => [tease.setup && 'Setup', tease.payoff && 'Payoff'].filter(Boolean).join(', ') },
  { name: 'Cut first', time: true, of: ({ cut }) => (cut === null ? '' : String(cut)) },
]

function tableOf({ document, format, pace, language }: RunFile) {
  if (!hasRunOfShow(format)) return null
  const run = runOfShow(document, format, spokenWpm(document, format, pace))
  if (run.rows.length === 0) return null
  // A part that is paid for is named with its job, as on the screen, where its title does not say it.
  const title = ({ section, fixed }: RunRow) => partTitle(section, format, language, fixed)
  const columns = COLUMNS.filter(({ of }) => run.rows.some((row) => of(row, title(row)) !== ''))
  const { end, rest } = runFacts(run, partsWithNoLength(document, format))
  return {
    facts: [end, ...rest.map(({ words }) => words)].join(' · '),
    header: columns.map(({ name }) => name),
    rows: run.rows.map((row) => columns.map(({ of }) => of(row, title(row)))),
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
  const { facts, ...columns } = table
  return tablePage({ documentTitle: from.document.title, pageTitle: 'Run of show', note: facts, language: from.language, wordsIn: 'en', oneSide: true, ...columns })
}
