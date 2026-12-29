/** COMPARE WITH ANOTHER PAGE (ADR 0259 point 11): the row in View, and the pane it opens on the next page of
 *  the same kind in the project's order, or the one before the last. The menu of the pane's title has the
 *  others. */
import { Suspense, lazy } from 'react'
import { pageOrder, projectIdOf, type DocumentSummary } from '@katib/core'
import type { useStudio } from '@/features/session/StudioProvider'
import type { TypeParts } from '../typeParts'

type Studio = Pick<ReturnType<typeof useStudio>, 'activeDocument' | 'activeProject' | 'documents'>
type Pane = NonNullable<TypeParts['pane']>

const COMPARED = 'compare:'
const ComparePane = lazy(() => import('./ComparePane').then((m) => ({ default: m.ComparePane })))

/** The other pages of the open one's kind, from the one after it round to the one before it. */
export function sameKind({ activeDocument: doc, activeProject, documents }: Studio): DocumentSummary[] {
  if (!doc) return []
  const order = pageOrder(activeProject)
  const place = (id: string) => order.indexOf(id) >>> 0
  const kind = documents.filter((one) => one.formatId === doc.formatId && projectIdOf(one) === projectIdOf(doc)).sort((a, b) => place(a.id) - place(b.id))
  const at = kind.findIndex(({ id }) => id === doc.id)
  return at < 0 ? kind : [...kind.slice(at + 1), ...kind.slice(0, at)]
}

export const withCompare = (pane: Pane): Pane => ({
  ...pane,
  rows: (acts, format, studio) => [
    ...pane.rows(acts, format, studio),
    ...(acts.pane?.startsWith(COMPARED)
      ? sameKind(studio).map(({ id, title }) => ({ kind: 'action', id: `type.pane.${COMPARED}${id}`, label: title.trim() || 'Untitled', checked: acts.pane === `${COMPARED}${id}`, run: () => acts.showPane(`${COMPARED}${id}`) }) as const)
      : []),
  ],
  has: (id, format, studio) => (id.startsWith(COMPARED) ? sameKind(studio).some((one) => id === `${COMPARED}${one.id}`) : pane.has(id, format, studio)),
  Pane: (props) =>
    props.shown.startsWith(COMPARED) ? (
      <Suspense fallback={null}>
        <ComparePane {...props} of={props.shown.slice(COMPARED.length)} />
      </Suspense>
    ) : (
      <pane.Pane {...props} />
    ),
})

export const compareRow: NonNullable<TypeParts['commands']> = (acts, studio) => [
  {
    id: 'type.document.compare',
    needs: 'read',
    label: 'Compare with another page',
    menu: ['View'],
    group: 'lenses',
    visible: () => acts.view === null && studio().activeDocument !== null,
    enabled: () => sameKind(studio()).length > 0,
    whyDisabled: () => 'This project has no other page of this kind.',
    run: () => {
      const [next] = sameKind(studio())
      if (next) acts.showPane(`${COMPARED}${next.id}`)
    },
  },
]
