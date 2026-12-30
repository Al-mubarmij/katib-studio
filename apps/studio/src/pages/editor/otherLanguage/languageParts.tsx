/**
 * A PAGE IN THE OTHER LANGUAGE, for every type of project (ADR 0259 point 12): the row in Properties that ties
 * the two, and the two side by side, both to write in. They join the open type's own parts at its one seam
 * (`typeParts.ts`), once the page is on the screen (`EditorPage`).
 *
 * Precedent: `docs/studio/reference/patterns/a-page-in-the-other-language.md` (Polylang, and Scrivener's split).
 */
import { lazy, Suspense } from 'react'
import { otherLanguageOf, projectTypeIdOf } from '@katib/core'
import { documentsNodeOf, projectTypeFor } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import type { TypeParts, TypeRowProps } from '../typeParts'
import { isTable, PANE } from './other'

const LanguagePane = lazy(() => import('./TwoPages'))
const rows = () => import('./PairRows')
const PageRow = lazy(() => rows().then((m) => ({ default: m.PageRow })))
const PartRow = lazy(() => rows().then((m) => ({ default: m.PartRow })))

/** A page somebody writes in, a post among them (ADR 0259 point 12): not a row of the project's own, nor what is
 *  named by its day, a gig. Each post of the two has a day of its own. */
function Page(props: TypeRowProps) {
  const { activeProject } = useStudio()
  const row = activeProject && documentsNodeOf(projectTypeFor(projectTypeIdOf(activeProject)), props.format.id)
  return activeProject && !props.format.ownPage && !props.format.drawnBy && !row?.page && !row?.byDay ? (
    <Suspense fallback={null}>
      <PageRow {...props} />
    </Suspense>
  ) : null
}
function Part(props: TypeRowProps) {
  const { activeProject } = useStudio()
  return props.section && otherLanguageOf(activeProject, props.document.id) ? (
    <Suspense fallback={null}>
      <PartRow {...props} section={props.section} />
    </Suspense>
  ) : null
}

const hasOther = ({ activeProject, activeDocument }: Pick<ReturnType<typeof useStudio>, 'activeProject' | 'activeDocument'>) =>
  otherLanguageOf(activeProject, activeDocument?.id ?? '') !== null

/** What these rows read of a command's context (`app/commands.ts`). */
interface Context {
  editor?: { liveDocumentDeclared?: boolean; manuscriptOnScreen?: boolean; sideBySideLens?: boolean; toggleSideBySideLens: () => void }
}

/** The job's alternatives (ADR 0232) keep a row of their own on a page that Side by side shows in two languages,
 *  and on every page that is none of them. */
const commands: NonNullable<TypeParts['commands']> = (_acts, studio) => [
  {
    id: 'type.lens.alternatives',
    label: 'Alternatives side by side',
    menu: ['View'],
    group: 'lenses',
    visible: ({ editor }: Context) => editor?.liveDocumentDeclared === true && (hasOther(studio()) || studio().liveDocument.formatId !== studio().activeDocument?.formatId),
    enabled: () => true,
    checked: ({ editor }: Context) => editor?.manuscriptOnScreen !== false && editor?.sideBySideLens === true,
    run: ({ editor }: Context) => editor?.toggleSideBySideLens(),
  },
]

export function withLanguages(parts: TypeParts | null): TypeParts {
  const pane = parts?.pane
  return {
    ...parts,
    commands: (acts, studio) => [...(parts?.commands?.(acts, studio) ?? []), ...commands(acts, studio)],
    rows: [...(parts?.rows ?? []), { at: 'section-end', Row: Part }, { at: 'document', Row: Page }],
    pane: {
      ...pane,
      rows: (acts, format, studio) => pane?.rows(acts, format, studio) ?? [],
      has: (id, format, studio) => (id === PANE ? hasOther(studio) : pane?.has(id, format, studio) === true),
      inPage: (id, format) => id === PANE && !isTable(format),
      Pane: (props) =>
        props.shown === PANE || !pane ? (
          <Suspense fallback={null}>
            <LanguagePane {...props} />
          </Suspense>
        ) : (
          <pane.Pane {...props} />
        ),
    },
  }
}
