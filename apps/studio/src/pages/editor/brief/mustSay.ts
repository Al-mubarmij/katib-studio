/**
 * THE BRIEF'S MUST SAY, A LINE AT A TIME (ADR 0259 point 6), for the desk's rows, the Inspector's card and a
 * phone's screens. The field stays one text, a line to each, as the checks, the prep sheet and a file read it;
 * the kinds that owe a line go with the line where it is only reworded (`owedFollows`).
 */
import { apart } from '@/shared/words'
import { briefField, projectBriefOf, setBriefField, withProjectBrief, type Brief } from '@katib/core'
import { kindsOwing, owedFollows, owedOf, piecesOwing, setOwing } from '@katib/core/owes'
import { formatFor, type BriefProfile } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { useHeldPages } from '../typeViews/heldPages'

export const linesOf = (text: string): string[] => (text === '' ? [] : text.split('\n'))
/** Without the empty lines at its end, which are only where the next one is written. */
const textOf = (lines: readonly string[]) => lines.join('\n').replace(/\n+$/u, '')

export function useMustSay(profile: BriefProfile, brief: Brief) {
  const { activeProject, changeProject } = useStudio()
  const fieldId = profile.mustSayFieldId!
  const kinds = profile.mustSayKinds!
  const owed = owedOf(activeProject)
  return {
    lines: linesOf(briefField(brief, fieldId)),
    kinds,
    /** The kinds that owe a line, by name: "Pages, Emails". */
    namesOf: (line: string) => apart(kinds.filter(({ id }) => kindsOwing(line.trim(), kinds, owed).includes(id)).map(({ label }) => label)) || 'None',
    owes: (line: string, kind: string) => kindsOwing(line.trim(), kinds, owed).includes(kind),
    tick: (line: string, kind: string, on: boolean) => changeProject((project) => setOwing(project, line.trim(), kind, on, kinds)),
    write: (next: (lines: readonly string[]) => readonly string[]) =>
      changeProject((project) => {
        const now = projectBriefOf(project) ?? brief
        const before = briefField(now, fieldId)
        const after = textOf(next(linesOf(before)))
        return after === before ? project : owedFollows(withProjectBrief(project, setBriefField(now, fieldId, after)), before, after)
      }, `brief:${fieldId}`),
  }
}

const everyPage = () => true
/** Every page that owes a line, and whether it says it. */
export function usePiecesOwing(profile: BriefProfile, line: string) {
  const { activeProject } = useStudio()
  const { pages, ready } = useHeldPages(everyPage)
  return { ready, pieces: line.trim() ? piecesOwing(pages, formatFor, line.trim(), profile.mustSayKinds, owedOf(activeProject)) : [] }
}
