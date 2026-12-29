/**
 * WORDS WITH A LAST DAY, ON THEIR PAGE (ADR 0259 point 8): the mark under them, a card in Properties with the
 * usual words and the day, and Edit ▸ Change until… for one passage. They join the open type's own parts at
 * their one seam (`typeParts.ts`), in a project of a type that keeps facts and wherever some words have a last
 * day already.
 *
 * Precedent: `reference/patterns/words-with-a-last-day.md`.
 */
import { lazy, Suspense } from 'react'
import { Decoration } from 'prosemirror-view'
import { untilsOf } from '@katib/core/lastDay'
import { dayWordsIn } from '@katib/core/posts'
import { matchRanges } from '../canvas/find'
import type { TypeOnPage, TypeParts, TypeRowProps } from '../typeParts'
import { useType } from '../typeParts'
import { bothOnPage } from '../typeViews/bothOnPage'
import { endsWords, stageIn } from '@/shared/outWords'
import './until.css'

const Card = lazy(() => import('./UntilCard').then((m) => ({ default: m.UntilCard })))
const UntilWindow = lazy(() => import('./UntilWindow').then((m) => ({ default: m.UntilWindow })))

const Held = (props: TypeRowProps) =>
  untilsOf(props.document).length === 0 ? null : (
    <Suspense fallback={null}>
      <Card {...props} />
    </Suspense>
  )

/** `TypeActs.over` while the window is up: for the words selected, or for those that have a day already. */
const OVER = 'until'
export const untilOver = (id: string) => `${OVER}:${id}`
function Over() {
  const acts = useType()?.acts
  const [act, id] = acts?.over?.split(':') ?? []
  return act === OVER ? (
    <Suspense fallback={null}>
      <UntilWindow key={acts!.over} id={id} onClose={() => acts!.showOver(null)} />
    </Suspense>
  ) : null
}

const onPage: NonNullable<TypeParts['page']> = ({ document: doc, project, language }): TypeOnPage | null => {
  const marks = untilsOf(doc).filter(({ path, gone, start, end }) => path.at(-1) === 'body' && !gone && end > start)
  if (marks.length === 0 || stageIn(doc)?.out) return null
  const days = dayWordsIn(language, project)
  return {
    key: `until:${marks.map(({ id, sectionId, start, end, ends }) => `${id}:${sectionId}:${start}:${end}:${ends}`).join('|')}`,
    draw: (state) =>
      marks.flatMap(({ sectionId, start, end, ends }) =>
        matchRanges(state.doc, { sectionId: sectionId!, field: 'body', start, end }).map(({ from, to }) => Decoration.inline(from, to, { class: 'ut-mark', title: `Until ${endsWords(ends, days)}` })),
      ),
  }
}

const SELECT = 'Select the words first.'
const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const why = () => {
    const page = studio().activeDocument
    const out = page && stageIn(page)
    return out?.out ? `This page is marked ${out.label}.` : acts.selection() === null ? SELECT : null
  }
  return [{ id: 'type.keep.until', label: 'Change until…', needs: 'edit', menu: ['Edit'], group: 'links', visible: () => acts.view === null, enabled: () => why() === null, whyDisabled: () => why() ?? '', run: () => acts.showOver(OVER) }]
}

/** The type's parts, or none, and these with them. */
export const withUntil = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  overs: [...(parts?.overs ?? []), Over],
  rows: [...(parts?.rows ?? []), { at: 'card', Row: Held }],
  commands: (acts, studio) => [...(parts?.commands?.(acts, studio) ?? []), ...commands(acts, studio)],
  page: bothOnPage(parts, onPage),
})
