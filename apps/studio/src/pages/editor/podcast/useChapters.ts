/**
 * AN EPISODE'S CHAPTERS AS ITS SURFACES READ THEM (ADR 0238 P-4a): each part with the words and the
 * time it is shown by, the line over them, and what the writer does, for the desk's table
 * (`ChaptersView.tsx`), its facts in the Inspector (`ChapterFacts.tsx`) and the phone's screens
 * (`PhoneChapters.tsx`). Each act is one step to undo.
 *
 * The row selected is held here while the studio is open, since the table and the Inspector both
 * read it.
 *
 * Precedent: `reference/patterns/chapters.md`.
 */
import { sameName } from '@/shared/words'
import { useMemo, useSyncExternalStore } from 'react'
import { formatLength, runtimeTargetOf, targetWpm } from '@katib/core'
import { chapterLines } from '@katib/core/chapterFiles'
import {
  addChapter,
  chaptersOf,
  cutChapters,
  estimatesOf,
  formatTime,
  needsHours,
  readTime,
  refusedAt,
  setChapter,
  setCutLength,
  setCutTimes,
  shiftFrom,
  wholeSeconds,
  type ChapterRow,
  type NotATime,
} from '@katib/core/chapters'
import { isFixed } from '@katib/core/cutOrder'
import { cutLengthOf } from '@katib/core/episodes'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { roleInLists } from '../InspectorTab'
import { useType } from '../typeParts'
import type { TypedAs } from '../typeViews/LengthField'

export const NEEDS_TITLE = 'It is a chapter once it has a title.'
export const TYPE_A_TIME = 'Type a time like 8:30 or 1:05:00.'
export const NOT_COPIED = 'The chapters could not be copied.'
export const startsLate = (at: string): string => `The first chapter starts at ${at}. Players need one at 00:00.`
export const BEFORE_LAST = 'This is before the last chapter.'
const REFUSED: Readonly<Record<NotATime, string>> = { 'before-above': 'This is before the chapter above it.', 'before-start': 'This is before 00:00.' }
export const BEFORE_ABOVE = REFUSED['before-above']

/** How the keyboard and the eye know one that is worked out. */
export const about = (words: string, known: boolean): string => (known ? words : `≈ ${words}`)

export interface Chapter extends ChapterRow {
  id: string
  title: string
  titled: boolean
  /** The job of a break or a sponsor's read, where its title does not say it. */
  job: string | null
  /** "≈ 10:12", or null for one with no time. */
  at: string | null
  /** "≈ 9:00", or null. */
  lasts: string | null
}

let picked: { episode: string; id: string } | null = null
const listeners = new Set<() => void>()
const listen = (tell: () => void) => {
  listeners.add(tell)
  return () => void listeners.delete(tell)
}

export function useChapters() {
  const { activeDocument: episode, activeFormat: format, projectLanguage, changeDocument, showNotice } = useStudio()
  const { pace } = usePreferences()
  const acts = useType()?.acts
  const selected = useSyncExternalStore(listen, () => picked)
  const language = projectLanguage.language
  const read = useMemo(() => {
    if (!episode || !format) return null
    const chapters = chaptersOf(episode, format, targetWpm(runtimeTargetOf(episode), format, pace))
    const hours = needsHours(chapters)
    const rows = chapters.rows.map((row): Chapter => {
      const { id, role } = row.section
      const title = row.section.title.trim()
      const slot = format.structureTemplate.find((each) => each.role === role)
      const said = slot && [slot.label, ...Object.values(slot.labels ?? {})].some((word) => sameName(word, title))
      return {
        ...row,
        id,
        title: title || 'Untitled section',
        titled: title !== '',
        job: role && isFixed(row.section, format) && !said ? roleInLists(role, format, language) : null,
        at: row.time === null ? null : about(formatTime(row.time, hours), row.known),
        lasts: row.runs === null ? null : about(formatLength(row.runs), !row.runsAbout),
      }
    })
    const ticked = rows.filter(({ chapter }) => chapter)
    return { chapters, hours, rows, ticked, first: ticked[0] }
  }, [episode, format, pace, language])
  if (!episode || !format || !read) return null

  const { chapters, hours, rows, ticked, first } = read
  const wpm = targetWpm(runtimeTargetOf(episode), format, pace)
  const change = (edit: Parameters<typeof changeDocument>[1]) => void changeDocument(episode.id, edit)
  const lastKnown = Math.max(0, ...ticked.flatMap(({ known, time }) => (known ? [time!] : [])))
  const pick = (id: string) => {
    picked = { episode: episode.id, id }
    for (const tell of listeners) tell()
  }
  return {
    ...read,
    episode,
    selected: rows.find(({ id }) => selected?.episode === episode.id && id === selected.id) ?? rows[0],
    pick,
    length: chapters.length === null ? null : about(formatTime(chapters.length, hours), chapters.lengthKnown),
    /** The finished length typed. */
    typedLength: cutLengthOf(episode),
    short: chapters.short,
    /** "0:35", where the first chapter's own time is known and is not the start. */
    startsAt: first?.known && wholeSeconds(first.time!) > 0 ? formatLength(wholeSeconds(first.time!)) : null,
    ready: chapters.ready,
    /** Some time shown is still an estimate. */
    estimated: ticked.some(({ known, time }) => !known && time !== null),
    set: (id: string, on: boolean) => change((doc) => setChapter(doc, id, on, format)),
    setTime: (id: string, seconds: number | null) => change((doc) => setCutTimes(doc, new Map([[id, seconds]]), format)),
    /** The estimates as they are shown, one row's or all of them. */
    keep: (id?: string) => change((doc) => setCutTimes(doc, estimatesOf(chapters, id))),
    setLength: (seconds: number | null) => change((doc) => setCutLength(doc, seconds || null)),
    /** Times read from a list, the chapters it has that no part was written for, and the length typed with them. */
    setAll: (times: ReadonlyMap<string, number>, made: readonly { id: string; title: string; time: number }[], seconds: number | null) =>
      change((doc) => made.reduce((next, chapter) => addChapter(next, format, wpm, chapter), setCutLength(setCutTimes(doc, times, format), seconds || null))),
    /** A chapter inside a part, and it is the one selected. */
    add: (title: string, time: number) => {
      const id = crypto.randomUUID()
      change((doc) => addChapter(doc, format, wpm, { id, title, time }))
      pick(id)
    },
    /** One chapter and all after it, or why they cannot move so far. */
    shift: (id: string, by: number): string | null => {
      const row = rows.find((each) => each.id === id)!
      const why = refusedAt(chapters, id, row.time! + by)
      if (why) return REFUSED[why]
      change((doc) => shiftFrom(doc, id, by))
      return null
    },
    open: (id: string) => acts?.goToSection(episode.id, id),
    /** The list on the clipboard; false where the browser would not. */
    copy: async (): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(chapterLines(cutChapters(episode, format) ?? [], hours))
        showNotice(infoNotice('Chapters copied.'))
        return true
      } catch {
        return false
      }
    },
    /** A row's time, typed. */
    timeAs: (id: string): TypedAs => ({
      show: (seconds) => formatTime(seconds, hours),
      read: readTime,
      why: TYPE_A_TIME,
      refuse: (seconds) => {
        const why = refusedAt(chapters, id, seconds)
        return why && REFUSED[why]
      },
    }),
    /** The finished length, typed. */
    lengthAs: { show: (seconds: number) => formatTime(seconds, hours), read: readTime, why: TYPE_A_TIME, refuse: (seconds: number) => (seconds < lastKnown ? BEFORE_LAST : null) } satisfies TypedAs,
  }
}
export type Chapters = NonNullable<ReturnType<typeof useChapters>>

/** "7 chapters". */
export const countOf = (many: number): string => `${many} ${many === 1 ? 'chapter' : 'chapters'}`
