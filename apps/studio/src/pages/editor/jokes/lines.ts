/**
 * WHAT THE WRITER DOES WITH A LINE'S TAKES (ADR 0262 SU-1), from the page, the menus and the card alike.
 */
import type { Section } from '@katib/core'
import { canKeepTake, deleteTake, keepTake, linesIn, putLineBack, stepTake, tellTake, type LineWithTakes } from '@katib/core/lineTakes'
import { infoNotice } from '@/features/session/notice'
import type { TypeActs } from '../typeParts'

export const HEADING = 'Takes of a line'

/** A section's lines, read once for each state of it: a page of a hundred jokes is asked for all of them
 *  at every key, and one of them has changed. */
const read = new WeakMap<Section, LineWithTakes[]>()
export function linesOfPart(section: Section): LineWithTakes[] {
  const held = read.get(section)
  if (held) return held
  const lines = linesIn(section)
  read.set(section, lines)
  return lines
}

/** Where the caret goes once the page has the words of another take (`linesPage.ts`). */
export const caretTo: { at: { sectionId: string; position: number } | null } = { at: null }

type Change = (id: string, change: Parameters<ReturnType<TypeActs['studio']>['changeDocument']>[1]) => void
const changeIn = (acts: TypeActs): Change => (id, change) => void acts.studio().changeDocument(id, change)

/** The words selected, or the whole of the line with takes that the caret is in. */
function wordsAt(acts: TypeActs) {
  const chosen = acts.selection()
  const at = chosen ? null : acts.caret()
  const section = at && acts.studio().activeDocument?.sections.find(({ id }) => id === at.sectionId)
  if (!section || at.position === null) return chosen
  const position = at.position
  const around = linesOfPart(section).filter(({ onPage, start, end }) => onPage && start <= position && end >= position)
  return around.sort((a, b) => a.end - a.start - (b.end - b.start))[0] ?? null
}

/** Why the words selected cannot have another take, or null where they can. */
export function whyNoTake(acts: TypeActs): string | null {
  const page = acts.studio().activeDocument
  const words = wordsAt(acts)
  if (!page || !words) return 'Select the words first.'
  return canKeepTake(page, words.sectionId, words.start, words.end) ? null : 'The selection is in two lines that have takes.'
}

/** The words selected keep what they are as one take, and are the next: typing goes over them. */
export function addTake(acts: TypeActs, words = wordsAt(acts)): void {
  const page = acts.studio().activeDocument
  if (!page || !words) return
  const stamp = { mintId: () => crypto.randomUUID(), at: new Date().toISOString() }
  const kept = keepTake(page, words.sectionId, words.start, words.end, stamp)
  if (!kept) return
  changeIn(acts)(page.id, (doc) => keepTake(doc, words.sectionId, words.start, words.end, stamp)?.doc ?? doc)
  acts.goToSection(page.id, words.sectionId, kept)
}

const landing = (acts: TypeActs, line: LineWithTakes, words: string) => {
  const at = acts.caret()
  caretTo.at = at?.sectionId === line.sectionId ? { sectionId: line.sectionId, position: line.start + words.length } : null
}

export function step(acts: TypeActs, line: LineWithTakes, by: 1 | -1): void {
  const at = line.takes.findIndex(({ told }) => told)
  landing(acts, line, line.takes[(at + by + line.takes.length) % line.takes.length]!.words)
  changeIn(acts)(acts.studio().activeDocument!.id, (doc) => stepTake(doc, line, by))
}

export function tell(acts: TypeActs, line: LineWithTakes, takeId: string): void {
  landing(acts, line, line.takes.find(({ id }) => id === takeId)!.words)
  changeIn(acts)(acts.studio().activeDocument!.id, (doc) => tellTake(doc, line.sectionId, line.id, takeId))
}

export function putBack(acts: TypeActs, line: LineWithTakes): void {
  changeIn(acts)(acts.studio().activeDocument!.id, (doc) => putLineBack(doc, line.sectionId, line.id))
}

export function removeTake(acts: TypeActs, line: LineWithTakes, takeId: string): void {
  const studio = acts.studio()
  changeIn(acts)(studio.activeDocument!.id, (doc) => deleteTake(doc, line, takeId))
  studio.showNotice({ ...infoNotice('Take deleted'), action: { label: 'Undo', run: () => acts.studio().undo() } })
}
