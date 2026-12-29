/**
 * THE NOTEBOOK'S ROWS IN THE MENUS (ADR 0262): File's, the palette's and a phone's More, and those of
 * the button over the page. Every one is an act of `noteActs.ts`.
 *
 * What a page cannot do has no row: an older page with headings is not turned into a post, and a post for
 * Instagram does not open in X. What it cannot do yet is greyed and says why.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { namedByFirstLine, NOTE_FORMAT_ID, projectTypeIdOf } from '@katib/core'
import { NOTE_PARTS, type NotePart } from '@katib/packs'
import { placeOf } from '@katib/packs/posts'
import { partNotLoaded } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import { partRows } from '../calendar/partRows'
import type { MenuBarItem, MenuBarMenu } from '../MenuBar'
import type { TypeActs, TypeParts } from '../typeParts'
import { alsoFor, copy, copyLabel, forX, KINDS, newProjects, NOTHING, openInX, otherAs, outOf, publish, turn, whyNotX } from './noteActs'
import { takeOffDay } from './noteDay'
import { CHOOSE_DAY, NOTE, OPEN_OLD, NO_OTHER, POINTS, TAKE_OFF } from './noteWords'
import { hasOld, oldNote } from './openOld'

type Studio = ReturnType<typeof useStudio>

export const MOVE = 'move'
export const DAY = 'day'
const TURN_INTO = 'Turn into'
const ALSO_FOR = 'Also for'
const MOVE_TO = 'Move to a project…'
export const OPEN_IN_X = 'Open in X'
export const published = (studio: Pick<Studio, 'activeDocument'>) => (studio.activeDocument?.publishedAt === undefined ? 'Mark as published' : 'Mark as not published')

export const isPost = ({ activeFormat }: Pick<Studio, 'activeFormat'>) => !!activeFormat && placeOf(activeFormat.id) !== null
/** A joke goes to the page of jokes there is, or a new one. Where there are more, they are asked about. */
export const PART = 'part:'
function toPart(acts: TypeActs, part: NotePart): void {
  const [one, ...more] = acts.studio().projects.filter((project) => projectTypeIdOf(project) === part.typeId)
  if (more.length > 0) acts.showOver(`${PART}${part.typeId}`)
  else putIn(acts, part, one?.id ?? null)
}
/** Into one of those projects, or a new one. */
export const putIn = (acts: TypeActs, part: NotePart, to: string | null) =>
  void import('./noteToPart').then(({ noteToPart }) => noteToPart(acts, part, to), () => acts.studio().showNotice(partNotLoaded()))
const turns = ({ activeFormat, activeProject }: Studio) => namedByFirstLine(activeFormat, activeProject)
const turned = (studio: Studio) => outOf(studio).posts.length > 0

export const noteCommands = (at: (studio: Studio) => number): NonNullable<TypeParts['commands']> => (acts, studio) => {
  const on = { needs: 'edit', menu: ['File'], group: 'document', visible: () => acts.view === null && turns(studio()) }
  const written = { enabled: () => turned(studio()), whyDisabled: () => NOTHING }
  const kinds = KINDS.flatMap((platform) => platform.kinds)
  return [
    { ...on, ...written, id: 'type.document.copy', needs: 'read', label: () => copyLabel(outOf(studio()), at(studio())), run: () => void copy(studio()) },
    {
      ...on,
      id: 'type.document.x',
      needs: 'read',
      label: OPEN_IN_X,
      visible: () => on.visible() && forX(studio().activeFormat),
      enabled: () => whyNotX(studio()) === null,
      whyDisabled: () => whyNotX(studio()) ?? '',
      run: () => openInX(studio()),
    },
    { ...on, id: 'type.document.published', label: () => published(studio()), run: () => void publish(acts, studio().activeDocument?.publishedAt === undefined) },
    { ...on, id: 'type.document.day', label: CHOOSE_DAY, visible: () => on.visible() && !studio().activeDocument?.publishedAt, run: () => acts.showOver(DAY) },
    {
      ...on,
      id: 'type.document.no-day',
      label: TAKE_OFF,
      visible: () => on.visible() && !studio().activeDocument?.publishedAt && studio().activeDocument?.day !== undefined,
      run: () => void takeOffDay(studio(), studio().activeDocument!),
    },
    ...[{ id: NOTE_FORMAT_ID, label: NOTE }, ...kinds].map(({ id, label }) => ({
      ...on,
      id: `type.document.into.${id}`,
      label,
      menu: ['File', TURN_INTO],
      checked: () => studio().activeDocument?.formatId === id,
      run: () => void turn(acts, id),
    })),
    // One choice with the others: a phone's row says which kind the note is only where every row can be ticked.
    ...NOTE_PARTS.map((part) => ({ ...on, ...written, id: `type.document.into.${part.formatId}`, label: part.label, menu: ['File', TURN_INTO], checked: () => false, run: () => toPart(acts, part) })),
    ...kinds.map(({ id, label }) => ({
      ...on,
      id: `type.document.also.${id}`,
      label,
      menu: ['File', ALSO_FOR],
      visible: () => on.visible() && isPost(studio()) && studio().activeDocument?.formatId !== id,
      checked: () => otherAs(studio(), id) !== undefined,
      run: () => void alsoFor(acts, id),
    })),
    { ...on, id: 'type.document.move', label: MOVE_TO, visible: () => acts.view === null && studio().activeDocument !== null, run: () => acts.showOver(MOVE) },
    { ...on, ...written, id: 'type.lens.points', needs: 'read', label: POINTS, menu: ['View'], group: 'lenses', run: () => acts.showOver(POINTS) },
    {
      id: 'type.view.old',
      needs: 'read',
      label: OPEN_OLD,
      menu: ['View'],
      group: 'lenses',
      enabled: () => hasOld(studio()),
      whyDisabled: () => NO_OTHER,
      run: () => {
        const id = oldNote(studio())
        if (id !== undefined) void studio().openDocument(id)
      },
    },
    ...partRows(acts, studio),
  ]
}

/** The button over the page, its platforms each with their kinds. */
export function turnMenu(acts: TypeActs, studio: Studio, start: (typeId: string) => void): MenuBarMenu {
  const now = studio.activeDocument?.formatId
  const post = isPost(studio)
  const kind = (id: string, label: string): MenuBarItem => ({ kind: 'action', id, label, ...(post && { checked: id === now }), run: () => void turn(acts, id) })
  const line = (id: string): MenuBarItem => ({ kind: 'separator', id })
  return {
    id: 'turn',
    label: TURN_INTO,
    items: [
      ...(post ? [{ kind: 'action', id: NOTE_FORMAT_ID, label: NOTE, run: () => void turn(acts, NOTE_FORMAT_ID) } as const, line('note')] : []),
      ...KINDS.map(({ label, kinds }): MenuBarItem => ({ kind: 'submenu', id: label, label, items: kinds.map((one) => kind(one.id, one.kind)) })),
      line('platforms'),
      ...(post
        ? [{
            kind: 'submenu',
            id: 'also',
            label: ALSO_FOR,
            items: KINDS.flatMap(({ kinds }) => kinds)
              .filter(({ id }) => id !== now)
              .map(({ id, label }): MenuBarItem => ({ kind: 'action', id, label, checked: otherAs(studio, id) !== undefined, run: () => void alsoFor(acts, id) })),
          } as const, line('also-line')]
        : []),
      ...NOTE_PARTS.map(
        (part): MenuBarItem => ({ kind: 'action', id: part.formatId, label: part.label, ...(!turned(studio) && { disabled: true, disabledReason: NOTHING }), run: () => toPart(acts, part) }),
      ),
      {
        kind: 'submenu',
        id: 'project',
        label: 'Project',
        items: [
          ...newProjects().map(({ id, label }): MenuBarItem => ({ kind: 'action', id, label, run: () => start(id) })),
          line('projects'),
          { kind: 'action', id: MOVE, label: MOVE_TO, run: () => acts.showOver(MOVE) },
        ],
      },
    ],
  }
}
