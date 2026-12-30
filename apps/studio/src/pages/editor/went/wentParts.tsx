/**
 * A PAGE THAT HAS GONE OUT, WHILE IT IS OPEN (ADR 0259 point 8): a line over its words that says so and when, a
 * card in Properties with the words as they went, and its day where no other row has it. They join the open
 * type's own parts at their one seam (`typeParts.ts`) once such a page is open.
 *
 * Its words can still be typed in, since no Status here stops a hand; Mailchimp refuses it. The line then says
 * that they are not the ones that went, and Compare shows what differs.
 *
 * Precedent: `reference/patterns/an-email-that-was-sent.md`.
 */
import { lazy } from 'react'
import { Decoration } from 'prosemirror-view'
import type { DocumentVersion, StudioDocument } from '@katib/core'
import { goneOut } from '@katib/core/goneOut'
import { dayWordsIn } from '@katib/core/posts'
import { formatFor } from '@katib/packs'
import type { useStudio } from '@/features/session/StudioProvider'
import { speaksTheInterface } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts, TypeRowProps } from '../typeParts'
import { bothOnPage } from '../typeViews/bothOnPage'
import { outWords } from '@/shared/outWords'
import { changedSince, sinceItWas, wentOf } from './wentAs'
import './went.css'

const rows = () => import('./WentFacts')
const WentDay = lazy(() => rows().then((m) => ({ default: m.WentDay })))
const AsItWent = lazy(() => rows().then((m) => ({ default: m.AsItWent })))

const isOut = (page: StudioDocument) => {
  const format = formatFor(page.formatId)
  return format.goesOut !== undefined && goneOut(page, format) !== null
}
const Day = (props: TypeRowProps) =>
  isOut(props.document) && !props.format.sentAs ? <WentDay {...props} /> : null
const Card = (props: TypeRowProps) =>
  isOut(props.document) ? <AsItWent {...props} /> : null

type Studio = ReturnType<typeof useStudio>
/** Opens the version it went as, or that version beside the page as it is now. */
export const showWent = (studio: Studio, page: StudioDocument, went: DocumentVersion, compare: boolean): void =>
  void import('../versionHistoryModel').then(({ savedEntry }) => studio.showComparison({ documentId: page.id, beforeVersionId: went.id, afterVersionId: null, view: { entry: savedEntry(went), base: compare ? 'page' : null } }))

const onPage: NonNullable<TypeParts['page']> = ({ document: page, project, language, acts }): TypeOnPage | null => {
  if (!isOut(page)) return null
  const went = wentOf(acts.studio(), page)
  const changed = went !== null && changedSince(page, went)
  const days = dayWordsIn(language, project)
  const said = outWords(page, days)
  return {
    key: `went:${said}:${changed ? went.id : ''}`,
    draw: (state) => {
      const first = state.doc.firstChild
      if (!first) return []
      const build = () => {
        const line = document.createElement('p')
        line.className = 'w-meta wt-line'
        // On the side the page's writing starts from, as what stands over and under a part is.
        line.dir = days.rtl ? 'rtl' : 'ltr'
        line.contentEditable = 'false'
        speaksTheInterface(line)
        line.append(Object.assign(document.createElement('bdi'), { dir: line.dir, textContent: said }))
        if (changed) {
          line.append(Object.assign(document.createElement('span'), { className: 'wt-changed', textContent: sinceItWas(goneOut(page, formatFor(page.formatId))!.label) }))
          const compare = Object.assign(document.createElement('button'), { type: 'button', className: 'ed-control', textContent: 'Compare' })
          // The press is the button's: the caret stays where it was.
          compare.addEventListener('mousedown', (event) => event.preventDefault())
          compare.addEventListener('click', () => showWent(acts.studio(), page, went, true))
          line.append(compare)
        }
        return line
      }
      return [Decoration.widget(first.nodeSize, build, { key: `went:${said}:${changed}`, side: -10, stopEvent: () => true, ignoreSelection: true })]
    },
  }
}

/** The type's parts, or none, and these with them. */
export const withWent = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  rows: [...(parts?.rows ?? []), { at: 'document', Row: Day }, { at: 'card', Row: Card }],
  page: bothOnPage(parts, onPage),
})
