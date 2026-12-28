/**
 * AN OLD NOTE, OPENED (ADR 0262 point 6): one that is not out, at random, as Obsidian's Random note. Not
 * the one on the page, nor one the writer had open a moment ago, and one of today's only when there is
 * no other.
 */
import type { useStudio } from '@/features/session/StudioProvider'
import { homeOf, notesOf } from '@/features/session/notes'
import { midnight } from './noteDays'

type Studio = Pick<ReturnType<typeof useStudio>, 'documents' | 'projects' | 'activeDocument'>

/** The notes this tab had open, the last first. */
let lately: readonly string[] = []
const LATELY = 10
export const hadOpen = (id: string) => void (lately = [id, ...lately.filter((one) => one !== id)].slice(0, LATELY))

const others = ({ documents, projects, activeDocument }: Studio) => (homeOf(projects) ? notesOf(documents, projects).filter(({ id }) => id !== activeDocument?.id) : [])
export const hasOld = (studio: Studio) => others(studio).length > 0

export function oldNote(studio: Studio, random = Math.random): string | undefined {
  const all = others(studio)
  const today = midnight(new Date())
  const before = all.filter(({ updatedAt }) => new Date(updatedAt).getTime() < today)
  const from = before.length > 0 ? before : all
  // Of a few, the one seen longest ago; of many, any that was not seen lately.
  const fresh = from.filter(({ id }) => !lately.includes(id))
  if (fresh.length > 0) return fresh[Math.floor(random() * fresh.length)]!.id
  return from.toSorted((a, b) => lately.indexOf(b.id) - lately.indexOf(a.id))[0]?.id
}
