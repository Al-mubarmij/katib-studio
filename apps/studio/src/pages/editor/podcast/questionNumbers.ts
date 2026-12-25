/**
 * AN INTERVIEW'S QUESTIONS ON THE PAGE (ADR 0238 P-2a): each paragraph of a topic has its number
 * beside it, counted through the episode, and the lines under it are set in and quieter.
 *
 * The number is drawn and never written (`questions.css` puts it beside the paragraph), so it is in
 * no copy, count, search or file, and a question that moves takes its new one. All of them stand on
 * the side the document's lines start from: a question that begins with a word of the other language
 * keeps its number in the column.
 *
 * Precedent: `reference/patterns/a-question-bank.md`, the drawings 06 and 07.
 */
import { Decoration } from 'prosemirror-view'
import { outgoingOf, toNumerals } from '@katib/core'
import { asksQuestions } from '@katib/core/askedQuestions'
import { attrString, writtenLength } from '../canvas/schema'
import type { TypeOnPage, TypeParts } from '../typeParts'
import './questions.css'

export function questionNumbers({ format, direction, project }: Pick<Parameters<NonNullable<TypeParts['page']>>[0], 'format' | 'direction' | 'project'>): TypeOnPage | null {
  if (!asksQuestions(format)) return null
  const asking = new Set(format.structureTemplate.flatMap(({ role, asks }) => (asks ? [role] : [])))
  // The digits the project's numbers go out in, or, by the words around, the ones of its own side.
  const chosen = outgoingOf(project).numerals ?? 'latn'
  const digits = chosen !== 'context' ? chosen : direction === 'rtl' ? 'arab' : 'latn'
  return {
    key: `questions:${direction}:${digits}`,
    draw: ({ doc }) => {
      const drawn: Decoration[] = []
      let number = 0
      doc.forEach((section, at) => {
        if (section.type.name !== 'section' || !asking.has(attrString(section, 'role'))) return
        section.forEach((paragraph, offset) => {
          if (paragraph.type.name !== 'paragraph') return
          const from = at + 1 + offset
          const asked = writtenLength(paragraph) > 0 && /\S/.test(paragraph.textContent)
          if (asked) number += 1
          drawn.push(Decoration.node(from, from + paragraph.nodeSize, { class: 'ep-question', 'data-side': direction, ...(asked && { 'data-number': toNumerals(String(number), digits) }) }))
          let under: 'no' | 'starts' | 'goes on' = 'no'
          paragraph.forEach((piece, inner) => {
            if (piece.type.name === 'hardBreak') under = 'starts'
            else if (under !== 'no') {
              drawn.push(Decoration.inline(from + 1 + inner, from + 1 + inner + piece.nodeSize, { class: under === 'starts' ? 'ep-under ep-under--start' : 'ep-under' }))
              under = 'goes on'
            }
          })
        })
      })
      return drawn
    },
  }
}
