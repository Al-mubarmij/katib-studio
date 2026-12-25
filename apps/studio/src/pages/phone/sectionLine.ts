/**
 * A HEADING'S SMALL LINE ON A PHONE (ADR 0247; the phone design's §6.3), the phone's own code:
 * fetched with the document's screen only at a phone's size and handed to the canvas through
 * its chrome (`PhoneSectionLine`), so the desk never loads it.
 */
import { lazy } from 'react'
import { keptByFilter } from '@/pages/editor/outlineFilter'
import {
  speaksTheInterface,
  toolButton,
  type PhoneSectionLine,
  type SectionLineMarks,
  type SectionToolsHandlers,
  type SectionToolsInfo,
} from '@/pages/editor/canvas/sectionTools'
import './sectionLine.css'

/** The ⋯ glyph: three dots, the desk's "More actions" drawing. */
const MORE_DOTS = [5, 12, 19]

function moreGlyph(): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'currentColor')
  svg.setAttribute('aria-hidden', 'true')
  for (const cx of MORE_DOTS) {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    dot.setAttribute('cx', String(cx))
    dot.setAttribute('cy', '12')
    dot.setAttribute('r', '1.8')
    svg.append(dot)
  }
  return svg
}

/**
 * The facts a phone heading's small line states, in the design's order: the role's word,
 * the promise tags, then "Short", the sources, the takes, the Held Beats and a capped
 * section's count, each in the desk's own words (its chips and badges, the Inspector's
 * cap sentence). Exported for the tests: it is the whole rule.
 */
export function sectionLineWords(
  info: SectionToolsInfo,
  marks: SectionLineMarks,
): { role: string; tags: string[]; facts: string[] } {
  const tags: string[] = []
  if (marks.setup) tags.push('Setup')
  if (marks.payoff) tags.push('Payoff')
  const facts: string[] = []
  if (info.reel) facts.push('Short')
  const sources = info.sources.length
  if (sources > 0) facts.push(`${sources} ${sources === 1 ? 'source' : 'sources'}`)
  if (info.takes > 0) facts.push(`${info.takes} takes`)
  if (marks.heldBeats === 1) facts.push('Held Beat')
  else if (marks.heldBeats > 1) facts.push(`${marks.heldBeats} Held Beats`)
  if (info.capLine) facts.push(info.capLine)
  if (info.typeLine) facts.unshift(info.typeLine)
  return { role: info.roleWord ?? '', tags, facts }
}

/** The phone line's own widget key: it redraws when a word on it changes, and not before. */
export function sectionLineKey(id: string, info: SectionToolsInfo, marks: SectionLineMarks): string {
  const words = sectionLineWords(info, marks)
  return `line:${id}:${info.label}:${words.role}|${words.tags.join(',')}|${words.facts.join(',')}`
}

/**
 * A HEADING'S SMALL LINE ON A PHONE (the phone design's §6.3; the owner's "the section titles
 * get stacked in the worst way possible").
 *
 * The desk's tool row stands beside the title and, on a 358px column, squeezed the title to
 * one word a line. On a phone the heading is two lines instead: this small line, then the
 * title at the column's full width (the node view's `h2`; `canvas.css` puts this line first).
 * The line says what the section is and carries, as words: the role's word in the accent,
 * the promise tags in their own hue, then the facts in the secondary ink, joined " · ", on
 * one line cut with an ellipsis in its own direction (the whole list is in Properties). No
 * chips, no "+" and no "×": the section's acts are one ⋯ at the line's end, shown on the
 * section the caret is in (Word on touch: "tap to place your cursor in the heading to see the
 * triangle"; Notion's mobile •••). A section with no role, tag or fact has no words, and
 * its ⋯ stands at the end of the title's first line, whose room `canvas.css` keeps.
 *
 * Plain DOM for the reason the desk's row is (the heading's node view places it; nothing can
 * type into it). The words are text, not buttons: a 13px line of links could not give each a
 * 44px target, and the ⋯'s menu opens Properties first. The role's word says its language
 * when it is Arabic, which sets it without the Latin capitals and spacing (ADR 0243 §3).
 *
 * Precedent: `reference/patterns/a-section-heading-on-a-phone.md` (the ⋯ revealed by the
 * caret, its menu), with the small line from the phone design
 * (`reference/phone-design-2026-09-26/phone-design.md` §6.3).
 */
export function buildSectionLine(
  id: string,
  info: SectionToolsInfo,
  marks: SectionLineMarks,
  handlers: SectionToolsHandlers,
): HTMLElement {
  const row = document.createElement('div')
  row.contentEditable = 'false'
  const words = sectionLineWords(info, marks)
  const hasWords = words.role !== '' || words.tags.length > 0 || words.facts.length > 0
  row.className = hasWords ? 'ed-section-tools ed-section-line' : 'ed-section-tools ed-section-line ed-section-line--bare'
  if (hasWords) {
    const line = document.createElement('span')
    line.className = 'ed-section-line__words'
    const parts: HTMLElement[] = []
    if (words.role) {
      const role = document.createElement('span')
      role.className = 'ed-section-line__role'
      role.textContent = words.role
      if (/[؀-ۿ]/.test(words.role)) role.lang = 'ar'
      parts.push(role)
    }
    for (const tag of words.tags) {
      const span = document.createElement('span')
      span.className = 'ed-section-line__tag'
      speaksTheInterface(span)
      span.textContent = tag
      parts.push(span)
    }
    for (const fact of words.facts) {
      const span = document.createElement('span')
      span.className = 'ed-section-line__fact'
      speaksTheInterface(span)
      span.dir = 'auto'
      span.textContent = fact
      parts.push(span)
    }
    parts.forEach((part, index) => {
      if (index > 0) {
        const between = document.createElement('span')
        between.className = 'ed-section-line__between'
        between.textContent = ' · '
        line.append(between)
      }
      line.append(part)
    })
    row.append(line)
  }
  if (handlers.onOpenSectionMenu) {
    // The press hands the button over, so the menu can go back to it when it closes.
    const more: HTMLButtonElement = toolButton('ed-section-more', `More actions for “${info.label}”`, () =>
      handlers.onOpenSectionMenu?.(id, more),
    )
    more.setAttribute('aria-haspopup', 'menu')
    speaksTheInterface(more)
    more.append(moreGlyph())
    row.append(more)
  }
  return row
}

/** The Outline's sheet (§6.10), fetched the first time the writer opens it. */
const OutlineSheet = lazy(() => import('@/pages/editor/OutlineSheet').then((m) => ({ default: m.CanvasOutlineSheet })))

/**
 * The small line, as the canvas's chrome takes it; its words, which the Outline's rows repeat;
 * and the Outline itself with its filter's rule, which dims the page (§6.10).
 */
export const PHONE_SECTION_LINE: PhoneSectionLine = {
  key: sectionLineKey,
  build: buildSectionLine,
  words: sectionLineWords,
  kept: keptByFilter,
  Outline: OutlineSheet,
}
