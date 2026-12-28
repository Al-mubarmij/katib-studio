/**
 * File ▸ Approvals, as Google Docs has it, in a project more than one person is in: the page, the
 * section the writer is in, and a request for a change, on the words selected where there are some.
 * A phone's page and heading menus and the tree's own take their rows by id (`typeParts.ts`).
 */
import { unitAt, writtenSections } from '@katib/core'
import { alreadyApproved, type AnswerOn } from '@katib/core/answers'
import { infoNotice } from '@/features/session/notice'
import type { TypeParts } from '../typeParts'
import { answerLimit, giveAnswer } from './answering'
import { movedSaid } from './stageOfAnswer'

interface Context {
  editor: { selectedSection: { id: string } | null } | null
}

const EMPTY = 'Nothing is written here yet.'

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const sectionOf = (c: Context) => c.editor?.selectedSection?.id
  /** The section, or the row of a table it is in: a shot is approved whole, as it moves and goes. */
  const partsOf = (id = '') => {
    const { activeDocument, activeFormat } = studio()
    return unitAt(activeDocument?.sections ?? [], activeFormat, id)?.unit.map((part) => part.id) ?? []
  }
  const written = (id?: string) => {
    const { activeDocument } = studio()
    return !!activeDocument && writtenSections(activeDocument).some((section) => id === undefined || partsOf(id).includes(section.id))
  }
  const why = (on: AnswerOn, id?: string): string | null => {
    const { activeDocument, liveMe } = studio()
    const limit = answerLimit(studio())
    if (limit) return limit
    if (!activeDocument || !written(id)) return EMPTY
    return liveMe && alreadyApproved(activeDocument, on, liveMe.id) ? 'You approved this as it is.' : null
  }
  const row = (id: string, label: string, on: (c: Context) => AnswerOn, of: (c: Context) => string | undefined, done: string) => ({
    id,
    needs: 'comment',
    label,
    menu: ['File', 'Approvals'],
    group: 'share',
    visible: () => studio().liveRole !== null,
    enabled: (c: Context) => why(on(c), of(c)) === null,
    whyDisabled: (c: Context) => why(on(c), of(c)) ?? '',
    run: (c: Context) => {
      const moved = giveAnswer(studio(), { said: 'approved', on: on(c) })
      studio().showNotice(infoNotice(moved ? movedSaid([moved]).join(' ') : done))
    },
  })
  const ask = (id: string, label: string, over: (c: Context) => string, of: (c: Context) => string | undefined) => ({
    id,
    needs: 'comment',
    label,
    menu: ['File', 'Approvals'],
    group: 'share',
    visible: () => studio().liveRole !== null,
    enabled: (c: Context) => answerLimit(studio()) === null && written(of(c)),
    whyDisabled: () => answerLimit(studio()) ?? EMPTY,
    run: (c: Context) => acts.showOver(over(c)),
  })
  const inSection = (c: Context) => sectionOf(c) ?? ''
  return [
    row('type.document.approve', 'Approve page', () => ({ page: true }), () => undefined, 'Page approved.'),
    row('type.section.approve', 'Approve section', (c) => ({ sectionIds: partsOf(sectionOf(c)) }), inSection, 'Section approved.'),
    ask('type.document.change', 'Request a change…', () => 'change', () => undefined),
    ask('type.section.change', 'Request a change to the section…', (c) => `change:${inSection(c)}`, inSection),
  ]
}
