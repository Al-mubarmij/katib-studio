/**
 * THE OPEN COUNT, READ AND CHANGED (ADR 0261): its question, its piles, the words of its page, and
 * how a list comes into one.
 *
 * What comes in is other people's words. A paste is read as plain text, so a page copied with its
 * formatting brings none of its code; a file is read as text whatever it is called; and an address is
 * kept only where it is `http` or `https` (`@katib/core/count`).
 */
import { useMemo } from 'react'
import { readBroughtList } from '@katib/core/broughtList'
import { addToPile, countedOf, PILE_LIMIT, pilesOf, type Pile } from '@katib/core/count'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { countWords } from './countWords'

/** The kinds of file a list comes in. */
export const LIST_FILES = '.txt,.csv,.tsv,.xml,.rss,.atom,.md,text/plain,text/csv,text/tab-separated-values,application/rss+xml,application/xml,text/xml'
/** The largest file a list is read from: far more than a pile holds, and quick on a small phone. */
const FILE_MB = 2

/**
 * A file's words. Excel saves an Arabic table in the computer's own code page as often as in UTF-8, so
 * what is not UTF-8 is read as that. A picture or a program's own file has no words, and is null.
 */
export function wordsIn(bytes: Uint8Array): string | null {
  const wide = bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le' : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be' : null
  let text: string
  try {
    text = new TextDecoder(wide ?? 'utf-8', { fatal: true }).decode(bytes)
  } catch {
    text = new TextDecoder('windows-1256').decode(bytes)
  }
  // eslint-disable-next-line no-control-regex -- these are the marks of a file that is not text
  return /[\u0000-\u0008\u000E-\u001A]/.test(text) ? null : text
}

export function useCount() {
  const { activeDocument, activeProject, projectLanguage, changeDocument, showNotice } = useStudio()
  const doc = activeDocument!
  const words = useMemo(() => countWords(doc.title, projectLanguage.language, activeProject), [doc.title, projectLanguage.language, activeProject])
  const { piles: held } = doc
  const piles: readonly Pile[] = useMemo(() => pilesOf({ piles: held }), [held])

  /** A list to the end of the pile with this id, or the first of it. What was not a list says so. */
  const bring = (id: string, raw: string | null, name?: string) => {
    const list = raw === null ? { lines: [] } : readBroughtList(raw)
    if (!list.lines.some(({ aside }) => !aside)) return showNotice(infoNotice('No list in that.'))
    const wanted = list.lines.filter(({ aside }) => !aside).length
    let added = 0
    void changeDocument(doc.id, (was) => {
      const now = addToPile(was, { id, name: ('name' in list && list.name) || name }, list.lines, () => crypto.randomUUID())
      const kept = (of: typeof was) => countedOf(of).filter((one) => one.pile === id && !one.aside).length
      added = kept(now) - kept(was)
      return now
    })
    if (added < wanted) showNotice(infoNotice(`A pile holds up to ${words.number(PILE_LIMIT)} examples, so ${words.number(wanted - added)} were not added.`))
  }

  const bringFile = async (id: string, file: File | null | undefined) => {
    if (!file) return
    if (file.size > FILE_MB * 1024 * 1024) return showNotice(infoNotice(`This file is over the ${FILE_MB} MB limit.`))
    const bytes = await file.arrayBuffer().catch(() => null)
    bring(id, bytes && wordsIn(new Uint8Array(bytes)), file.name.replace(/\.[^.]*$/, ''))
  }

  return { doc, words, piles, changeDocument, bring, bringFile }
}

export type OpenCount = ReturnType<typeof useCount>
