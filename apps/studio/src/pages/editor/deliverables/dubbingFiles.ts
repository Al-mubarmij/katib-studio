import { useMemo } from 'react'
import { documentIsPredominantlyArabic, dubbingCounts, dubbingCsv, dubbingDapt, dubbingEstimate, dubbingScript, dubbingTable, exportPresetFacts, inItsVariety, inShownNumerals, outgoingOf, translationsOf, type DubbingEvent, type DubbingFileOptions, type DubbingLanguage, type DubbingScript, type Section, type Translation } from '@katib/core'
import { publishLanguageFor } from '@katib/packs'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { downloadBytes, downloadFile } from '@/shared/download'
import type { WordTable } from '@/shared/exportDocx'
import type { DeliverablesViewProps } from './DeliverablesView'
import { exportLabelsFor, translationCodeIn } from './exportLabels'

/** The Word file: the table under what its times are and what is missing, and columns for the number,
 *  the section, the two times and the speaker that leave the rest of the page to the words. */
export const dubbingWordTable = (title: string, script: DubbingScript, options: DubbingFileOptions): WordTable => ({
  title,
  name: options.words.name,
  above: [dubbingEstimate(script, options.words, options.language), ...dubbingCounts(script, options.words, options.language)],
  rows: dubbingTable(script, options, true),
  widths: [600, 1500, 1300, 1300, 1500],
  dir: options.language?.dir ?? 'ltr',
})

/** The dubbing script as both screens read it (ADR 0257 VD-14): its events, the words of its table in
 *  the project's language, as the shot list's are, and its files, which are the hand-off's own. */
export function useDubbing({ document: doc, format, profile, language, scriptVariety, project }: Pick<DeliverablesViewProps, 'document' | 'format' | 'profile' | 'language' | 'scriptVariety' | 'project'>) {
  const { pace } = usePreferences()
  const { showNotice } = useStudio()
  const { numerals } = outgoingOf(project)
  const script = useMemo(() => dubbingScript(inShownNumerals(inItsVariety(doc, scriptVariety), numerals), format, pace, (translation) => translationCodeIn(profile, translation)), [doc, scriptVariety, numerals, format, pace, profile])
  const sections = useMemo(() => {
    const groups = new Map<Section, DubbingEvent[]>()
    for (const event of script.events) groups.set(event.section, [...(groups.get(event.section) ?? []), event])
    return [...groups]
  }, [script])
  const translations: ReadonlyMap<string, Translation> = useMemo(() => new Map(translationsOf(doc).map((translation) => [translation.id, translation])), [doc])
  const words = exportLabelsFor(profile, publishLanguageFor(language)).dubbing!
  // A file is in the project's language or else the writing's, as the hand-off's folder is.
  const own = publishLanguageFor(language ?? (documentIsPredominantlyArabic(doc) ? 'ar' : 'en'))
  const options = { words: exportLabelsFor(profile, own).dubbing!, format, language: own }
  const csv = () => dubbingCsv(doc, script, options)
  return {
    script,
    sections,
    translations,
    words,
    /** The counts over the table are the studio's words, not the table's. */
    counts: (shown?: DubbingLanguage) => dubbingCounts(script, exportLabelsFor(profile).dubbing!, undefined, shown?.id),
    downloadCsv: () => void downloadFile(csv()),
    downloadDapt: (into: DubbingLanguage) => void downloadFile(dubbingDapt(doc, script, into, options)),
    downloadWord: async () => {
      try {
        const { tableDocxBytes } = await import('@/shared/exportDocx')
        const bytes = await tableDocxBytes(dubbingWordTable(doc.title, script, options))
        downloadBytes({ filename: csv().filename.replace(/csv$/, 'docx'), mime: exportPresetFacts('export.docx').mime, bytes })
      } catch {
        showNotice(errorNotice('Sorry, the Word file could not be made.'))
      }
    },
  }
}
