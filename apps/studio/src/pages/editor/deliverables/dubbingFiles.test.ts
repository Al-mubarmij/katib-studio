/**
 * The dubbing script's Word file (ADR 0257 VD-14): what its table is given. How a table becomes a file
 * is `shared/exportDocx.test.ts`; the CSV and the DAPT file are core's (`dubbingScript.test.ts`).
 */
import { describe, expect, it } from 'vitest'
import { dubbingScript, type StudioDocument } from '@katib/core'
import { LONG_VIDEO_DELIVERABLES_PROFILE, publishLanguageFor } from '@katib/packs'
import { dubbingWordTable } from './dubbingFiles'
import { exportLabelsFor } from './exportLabels'

const NOW = '2026-12-24T00:00:00.000Z'
const doc = {
  id: 'doc-1', title: 'Beirut', formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [{ id: 's1', title: 'Opening', body: 'Open strong.\n\nThen keep going.' }],
  translations: [{ id: 'ar', language: 'Arabic', code: 'ar', sections: { s1: 'ابدأ بقوة.\n\n' } }],
} as StudioDocument

const tableIn = (code: string) => {
  const language = publishLanguageFor(code)
  return dubbingWordTable(doc.title, dubbingScript(doc, null), { words: exportLabelsFor(LONG_VIDEO_DELIVERABLES_PROFILE, language).dubbing!, language })
}

describe('the dubbing script’s Word table', () => {
  it('has a row for each event, a cell left empty for what is missing, and says over it that its times are estimates', () => {
    const { title, name, above, rows, dir } = tableIn('en')
    expect([title, name, dir]).toEqual(['Beirut', 'Dubbing script', 'ltr'])
    expect(rows.map((row) => row.map((cell) => cell.replace(/\d\d:\d\d/, 'time')))).toEqual([
      ['#', 'Section', 'Start (estimate)', 'End (estimate)', 'Speaker', 'Original', 'Arabic'],
      ['1', 'Opening', '~time', '~time', '', 'Open strong.', 'ابدأ بقوة.'],
      ['2', 'Opening', '~time', '~time', '', 'Then keep going.', ''],
    ])
    expect(above[0]).toContain('Every time is an estimate')
    expect(above).toContain('Without Arabic: 1')
  })

  it('is in Arabic, from the right, for a project in Arabic', () => {
    const { name, above, rows, dir } = tableIn('ar')
    expect([name, dir]).toEqual(['نص الدبلجة', 'rtl'])
    expect(rows[0]!.slice(2, 6)).toEqual(['البداية (تقدير)', 'النهاية (تقدير)', 'المتحدث', 'النص الأصلي'])
    expect(above[0]).toContain('كل وقت هنا تقدير')
  })
})
