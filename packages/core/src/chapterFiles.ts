/**
 * THE CHAPTERS AS FILES (ADR 0238 P-4a; `reference/podcast-episode-page-2026-12-26.md` part d):
 * the list Transistor, Podigee and YouTube read, the Podcasting 2.0 chapters Buzzsprout reads
 * (podcast-namespace, `chapters/jsonChapters.md`, 1.2.0), and Podlove's Simple Chapters.
 *
 * Each is of the finished file's own times, so each is empty while any of them is an estimate.
 * A list has whole seconds, rounded down; the other two keep the part of a second a time came
 * with. None carries a direction: a title's own letters give it.
 */
import { cutChapters, formatTime, wholeSeconds } from './chapters'
import type { StudioDocument } from './document'
import { escapeHtml } from './export'
import type { Format } from './types'

type Listed = readonly { time: number; title: string }[]

/** A time and a title to a line. */
export const chapterLines = (chapters: Listed, hours: boolean): string => chapters.map(({ time, title }) => `${formatTime(time, hours)} ${title}`).join('\n')

const from = (doc: StudioDocument, format: Format | null, file: (chapters: Listed) => string): string => {
  const chapters = cutChapters(doc, format)
  return chapters ? file(chapters) : ''
}

export const chaptersText = (doc: StudioDocument, format: Format | null): string => from(doc, format, (chapters) => `${chapterLines(chapters, true)}\n`)

export const chaptersJson = (doc: StudioDocument, format: Format | null, show: string): string =>
  from(doc, format, (chapters) => {
    const [title, podcastName] = [doc.title.trim(), show.trim()]
    return `${JSON.stringify({ version: '1.2.0', ...(title && { title }), ...(podcastName && { podcastName }), chapters: chapters.map(({ time, title: named }) => ({ startTime: time, title: named })) }, null, 2)}\n`
  })

/** What XML has no way to hold, whatever is done to it. */
// eslint-disable-next-line no-control-regex
const NOT_XML = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g

const playTime = (seconds: number): string => {
  const part = Math.round((seconds - wholeSeconds(seconds)) * 1000)
  return `${formatTime(seconds, true)}${part > 0 ? `.${String(part).padStart(3, '0')}` : ''}`
}

export const chaptersPodlove = (doc: StudioDocument, format: Format | null): string =>
  from(doc, format, (chapters) =>
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<psc:chapters version="1.1" xmlns:psc="http://podlove.org/simple-chapters">',
      ...chapters.map(({ time, title }) => `  <psc:chapter start="${playTime(time)}" title="${escapeHtml(title.replace(NOT_XML, ''))}"/>`),
      '</psc:chapters>',
      '',
    ].join('\n'),
  )
