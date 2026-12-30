/**
 * The episode of `runOfShowSeed.ts` with the lengths of drawing 02, and a long Arabic one, for the
 * checks of the chapters (P-4a, ADR 0238). Not a `.spec` file.
 */
import { expect, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import type { ShowLanguage } from './podcastSeed'
import { RUN, runDocuments, runEpisode } from './runOfShowSeed'

/** Drawing 02's intro and outro, whose words alone would set their own lengths. */
export const drawn = (language: ShowLanguage): Partial<StudioDocument> => ({
  sections: runEpisode(language).sections.map((section, at) => (at === 0 ? { ...section, plannedSeconds: 45 } : at === 8 ? { ...section, plannedSeconds: 40 } : section)),
})
export const chapterDocuments = (language: ShowLanguage): StudioDocument[] => runDocuments(language, drawn(language))

/** The editor's markers, eight for seven chapters, named as an editor names them. */
export const MARKERS = [[0, 'cold open'], [72, 'the oven'], [605, 'bread prices'], [1188, 'Marker 04'], [1351, 'night shift'], [1910, 'the branch'], [2397, 'listener q'], [2731, 'outro']] as const
export const AUDACITY = MARKERS.map(([at, name]) => `${at.toFixed(6)}\t${at.toFixed(6)}\t${name}`).join('\n')
export const FROM_THE_CUT = ['00:00', '01:12', '10:05', '', '', '22:31', '31:50', '39:57', '45:31']

/** The titles that are chapters, in order. */
export const chaptersOf = (language: ShowLanguage) => RUN[language].parts.filter((_, at) => at !== 3 && at !== 4)

/** Two hours and more, in twelve parts. */
export const LONG = ['المقدمة', 'أول ليلة في البحر', 'المركب الذي ورثه عن أبيه', 'رائحة العاصفة قبل أن تصل', 'السوق الذي تغيّر', 'ما لا يُعلَّم', 'شتاء 1983', 'حين عاد المركب وحده', 'الشبكة التي لا تُباع', 'أسئلة المستمعين', 'رسالة إلى حفيده', 'الخاتمة']
export const longDocuments = (): StudioDocument[] =>
  runDocuments('ar', {
    promises: [],
    sections: LONG.map((title, at) => ({ id: `long-${at}`, title, body: '', role: at === 0 ? 'intro' : at === 11 ? 'outro' : 'topic', plannedSeconds: at === 0 || at === 11 ? 90 : 720 })),
  })

/** What Copy puts on the clipboard, kept where a check can read it in every engine. */
export async function watchCopy(page: Page): Promise<() => Promise<string>> {
  await page.evaluate(() =>
    Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: (words: string) => Promise.resolve(void ((window as unknown as { copied: string }).copied = words)) }),
  )
  return () => page.evaluate(() => (window as unknown as { copied?: string }).copied ?? '')
}

/** Words put in a field as a paste is, by the field's own event and then its words. */
export async function paste(page: Page, name: string, words: string): Promise<void> {
  const field = page.getByRole('textbox', { name, exact: true })
  await expect(field).toBeVisible()
  await field.evaluate((element: HTMLTextAreaElement, text) => {
    element.focus()
    element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true }))
    document.execCommand('insertText', false, text)
  }, words)
}
