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
import { addToPile, closedPiles, examplesIn, listsOf, PILE_LIMIT, pilesOf } from '@katib/core/count'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { bytesAsWords } from '@/shared/bytesAsWords'
import { countWords } from './countWords'

/** The kinds of file a list comes in. */
export const LIST_FILES = '.txt,.csv,.tsv,.xml,.rss,.atom,.md,text/plain,text/csv,text/tab-separated-values,application/rss+xml,application/xml,text/xml'
/** The largest file a list is read from: far more than a pile holds, and quick on a small phone. */
const FILE_MB = 2

/** The pile a list goes to, and the one that pile counts again. */
export interface Into {
  id: string
  follows?: string
}

export function useCount() {
  const { activeDocument, activeProject, projectLanguage, changeDocument, showNotice } = useStudio()
  const doc = activeDocument!
  const words = useMemo(() => countWords(doc.title, projectLanguage.language, activeProject), [doc.title, projectLanguage.language, activeProject])
  const { piles: held } = doc
  const { lists, piles, closed } = useMemo(() => {
    const each = pilesOf({ piles: held })
    const read = listsOf(each)
    return { lists: read, piles: read.flat(), closed: closedPiles(each) }
  }, [held])
  /** Which time this was of a list that has been counted more than once: "January". */
  const whens = useMemo(
    () =>
      new Map(
        lists.flatMap((list) => {
          const days = list.flatMap(({ day }) => day ?? [])
          const when = words.timeOf(days)
          return days.length < 2 ? [] : list.map(({ id, day }): [string, string] => [id, day ? when(day) : ''])
        }),
      ),
    [lists, words],
  )

  /** A list to the end of the pile with this id, or the first of it; `follows` is the pile it counts
   *  again, whose name it takes. What was not a list says so. */
  const bring = ({ id, follows }: Into, raw: string | null, file?: string) => {
    const list = raw === null ? { lines: [] } : readBroughtList(raw)
    if (!list.lines.some(({ aside }) => !aside)) return showNotice(infoNotice('No list in that.'))
    const wanted = list.lines.filter(({ aside }) => !aside).length
    let [added, total] = [0, 0]
    void changeDocument(doc.id, (was) => {
      const again = follows === undefined ? undefined : pilesOf(was).find((one) => one.id === follows)
      const now = addToPile(was, again ? { id, name: again.name, follows } : { id, name: ('name' in list && list.name) || file }, list.lines, () => crypto.randomUUID())
      const kept = (of: typeof was) => examplesIn(of, id).filter(({ aside }) => !aside).length
      total = kept(now)
      added = total - kept(was)
      return now
    })
    const over = words.number(wanted - added)
    if (added < wanted) showNotice(infoNotice(total < PILE_LIMIT ? `This count is full, so ${over} were not added.` : `A pile holds up to ${words.number(PILE_LIMIT)} examples, so ${over} were not added.`))
  }

  const bringFile = async (into: Into, file: File | null | undefined) => {
    if (!file) return
    if (file.size > FILE_MB * 1024 * 1024) return showNotice(infoNotice(`This file is over the ${FILE_MB} MB limit.`))
    const bytes = await file.arrayBuffer().catch(() => null)
    bring(into, bytes && bytesAsWords(new Uint8Array(bytes)), file.name.replace(/\.[^.]*$/, ''))
  }

  return { doc, words, lists, piles, closed, whens, changeDocument, bring, bringFile }
}

export type OpenCount = ReturnType<typeof useCount>
