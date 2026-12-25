/**
 * THE GUEST'S SHEET, FOR THE DESK'S PAGE AND THE PHONE'S SCREEN (ADR 0238 P-2b): made from the
 * episode and the show's template each time it shows, and from the same words its files. What is on
 * it is `core/guestSheet.ts`'s to say.
 */
import { useCallback, useState } from 'react'
import { exportPresetFacts, fileNameStem, type StudioDocument } from '@katib/core'
import { guestSheet, guestSheetBlocks, guestSheetHtml, isGuestSheetEmpty, onSheet, setOnSheet, topicsOf } from '@katib/core/guestSheet'
import { formatFor } from '@katib/packs'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { downloadBytes } from '@/shared/download'
import type { PageToSend } from '../publish/SendPageWindow'
import { useType } from '../typeParts'
import { useSaved } from './saved'
import { sideOf } from './side'
import { templateOf } from './startEpisode'

export function useGuestSheet(episode: StudioDocument) {
  const studio = useStudio()
  const acts = useType()?.acts
  const { activeProject: project, projectLanguage, changeDocument, showNotice } = studio
  const row = templateOf(studio)
  const template = useSaved(row)
  const format = formatFor(episode.formatId)
  const dir = sideOf(episode, projectLanguage.language)
  const sheet = guestSheet({ project, episode, format, template, language: { code: projectLanguage.language ?? (dir === 'rtl' ? 'ar' : 'en'), dir } })
  const [sending, setSending] = useState<'never' | 'open' | 'closed'>('never')
  const title = [sheet.show, sheet.episode].filter(Boolean).join(' ')
  const empty = isGuestSheetEmpty(sheet)
  return {
    /** The template has been read, or there is none. */
    ready: template !== undefined,
    /** There is one, and it could not be read. */
    failed: row !== undefined && template === null,
    sheet,
    empty,
    topics: topicsOf(episode, format).map((topic) => ({ id: topic.id, title: topic.title.trim(), on: onSheet(topic) })),
    set: (topicId: string, on: boolean) => void changeDocument(episode.id, (doc) => setOnSheet(doc, topicId, on)),
    goTo: (topicId: string) => acts?.goToSection(episode.id, topicId),
    print: async () => {
      try {
        const { printBlocks } = await import('@/shared/printScript')
        printBlocks(guestSheetBlocks(sheet), title)
      } catch {
        showNotice(errorNotice('Sorry, this browser could not open its print dialog.'))
      }
    },
    downloadWord: async () => {
      try {
        const { blocksDocxBytes } = await import('@/shared/exportDocx')
        downloadBytes({ filename: `${fileNameStem(title)}.docx`, mime: exportPresetFacts('export.docx').mime, bytes: await blocksDocxBytes(title, guestSheetBlocks(sheet)) })
      } catch {
        showNotice(errorNotice('Sorry, the Word file could not be made.'))
      }
    },
    /** The window that sends it: fetched the first time it opens, and the page as it is then. */
    sending: sending === 'never' ? null : { open: sending === 'open', onClose: () => setSending('closed') },
    send: useCallback(() => setSending('open'), []),
    page: (): PageToSend => ({ html: guestSheetHtml(sheet), lang: sheet.language.code, dir: sheet.language.dir }),
  }
}

export type GuestSheetWork = ReturnType<typeof useGuestSheet>
