/**
 * OTHER LANGUAGE (ADR 0259 point 12), in the Inspector and in a phone's Properties: the page that is this one in
 * the other language, chosen among the project's pages of the same kind or made; and which part of it the part
 * selected is.
 *
 * Precedent: `reference/patterns/a-page-in-the-other-language.md` (Polylang's Languages box), in the Inspector's
 * own rows and those of `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { otherLanguageOf, partTitle, type Section } from '@katib/core'
import { withOtherLanguage, withoutOtherLanguage } from '@katib/core/pageFolders'
import { Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { ChoiceRow } from '@/shared/phone/controls'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { useProjectWrites, useWrites } from '@/shared/projectLimit'
import { sameKind } from '../compare/compareParts'
import type { MenuBarItem } from '../MenuBar'
import { useType, type TypeRowProps } from '../typeParts'
import { ProjectsOwn, Row } from '../typeViews/facts'
import { MenuButton } from '../typeViews/MenuButton'
import { sameParts } from '@katib/core/levelRows'
import { LANGUAGE, nameIn, notThis, PANE, tie, useOther, writeOther, writeThere, type Language } from './other'

const HEADING = 'Other language'
const CHOOSE = 'Choose a page…'
const LANGUAGES = ['ar', 'en'] as const
const titleOf = (title: string | undefined) => title?.trim() || 'Untitled'

/** The pages it may be, and what is done with the one it is. */
function usePage({ document, format }: Pick<TypeRowProps, 'document' | 'format'>) {
  const studio = useStudio()
  const acts = useType()?.acts
  const held = otherLanguageOf(studio.activeProject, document.id)
  const other = held && studio.documents.find(({ id }) => id === held.id)
  return {
    held: held && other ? { ...held, title: titleOf(other.title) } : null,
    free: sameKind(studio).filter(({ id }) => otherLanguageOf(studio.activeProject, id) === null),
    newLabel: `New ${format.label}`,
    make: () => acts && void writeOther(acts, document, format),
    choose: (id: string) => void tie(studio, document, id),
    open: () => held && void studio.openDocument(held.id),
    beside: () => acts?.showPane(PANE),
    isIn: (language: Language) => held && studio.changeProject((project) => withOtherLanguage(project, document.id, held.id, { its: language, others: notThis(language) })),
    remove: () => studio.changeProject((project) => withoutOtherLanguage(project, document.id)),
  }
}

export function PageRow({ document, format, push }: TypeRowProps) {
  const { held, free, newLabel, make, choose, open, beside, isIn, remove } = usePage({ document, format })
  const { row } = useProjectWrites()
  if (push) return <ChoiceRow label={HEADING} answer={held ? held.title : 'None'} onPress={() => push({ title: HEADING, Page: ChoosePage })} />
  const items = (): MenuBarItem[] =>
    held
      ? [
          { kind: 'action', id: 'open', label: 'Open', run: open },
          { kind: 'action', id: 'beside', label: 'Side by side', run: beside },
          { kind: 'separator', id: 'languages' },
          ...LANGUAGES.map((language) => row({ kind: 'action', id: language, label: `This page is in ${LANGUAGE[language]}`, checked: held.in === language, run: () => void isIn(language) } as const)),
          { kind: 'separator', id: 'last' },
          row({ kind: 'action', id: 'remove', label: 'Remove', run: remove } as const),
        ]
      : [
          row({ kind: 'action', id: 'new', label: newLabel, run: () => void make() } as const),
          ...(free.length > 0 ? [{ kind: 'separator', id: 'pages' } as const] : []),
          ...free.map(({ id, title }) => row({ kind: 'action', id, label: titleOf(title), run: () => choose(id) } as const)),
        ]
  return (
    <Row label={HEADING}>
      <MenuButton name={HEADING} items={items} reads={held !== null}>
        <span className="w-visually-hidden">{HEADING} </span>
        {held ? <Words className="tl-name">{held.title}</Words> : CHOOSE}
      </MenuButton>
    </Row>
  )
}

const ChoosePage = (props: TypeRowProps & { pop: () => void }) => (
  <ProjectsOwn>
    <Pages {...props} />
  </ProjectsOwn>
)
function Pages({ document, format, pop }: TypeRowProps & { pop: () => void }) {
  const { held, free, newLabel, make, choose, open, beside, isIn, remove } = usePage({ document, format })
  if (!held)
    return (
      <PlainList label={HEADING}>
        <ListRow title={newLabel} tone="act" writes onPress={() => void make()} />
        {free.map(({ id, title }) => (
          <ListRow
            key={id}
            title={titleOf(title)}
            writes
            onPress={() => {
              choose(id)
              pop()
            }}
          />
        ))}
      </PlainList>
    )
  return (
    <>
      <ListGroup heading={LANGUAGE[held.its]}>
        <ListRow title={held.title} chevron onPress={() => void open()} />
        <ListRow title="Side by side" tone="act" onPress={beside} />
      </ListGroup>
      <ListGroup heading="This page is in">
        {LANGUAGES.map((language) => (
          <ListRow key={language} title={LANGUAGE[language]} checked={held.in === language} writes onPress={() => void isIn(language)} />
        ))}
      </ListGroup>
      <ListGroup>
        <ListRow title="Remove" tone="destructive" writes onPress={remove} />
      </ListGroup>
    </>
  )
}

const withoutThose = (part: Section, others: readonly { id: string }[]) => Object.fromEntries(Object.entries(part).filter(([key]) => !others.some(({ id }) => key === `also:${id}`))) as unknown as Section

/** The part of the other page that the part selected is, by the same reading that puts the two level. */
function usePart(section: Section, format: TypeRowProps['format']) {
  const { changeDocument } = useStudio()
  const acts = useType()?.acts
  const two = useOther()
  if (!two?.other || !acts) return null
  const { live, other, its } = two
  const same = sameParts(live.sections, other.sections)
  const is = same.get(section.id)
  const parts = other.sections.map((one) => ({ id: one.id, name: partTitle(one, other.sections, format) || nameIn(one, format, its) || 'Untitled' }))
  return {
    label: `In ${LANGUAGE[its]}`,
    name: parts.find(({ id }) => id === is)?.name ?? 'None',
    parts,
    is,
    show: is === undefined ? null : () => acts.goToSection(other.id, is),
    // After the last part before this one that is on both.
    write: () => {
      const before = live.sections.slice(0, live.sections.findIndex(({ id }) => id === section.id)).findLast(({ id }) => same.has(id))
      void writeThere(acts, { to: other.id, of: section, after: (before && same.get(before.id)) ?? null, title: nameIn(section, format, its) })
    },
    // Another part of this page that was that one is not any more.
    say: (to: string) =>
      void changeDocument(live.id, (doc) => ({
        ...doc,
        sections: doc.sections.map((one) => (one.id === section.id ? { ...withoutThose(one, other.sections), [`also:${to}`]: true } : withoutThose(one, [{ id: to }]))),
      })),
  }
}

export function PartRow({ format, section, push }: TypeRowProps & { section: Section }) {
  const part = usePart(section, format)
  const { row } = useWrites()
  if (!part) return null
  if (push) return <ChoiceRow label={part.label} answer={part.name} onPress={() => push({ title: part.label, Page: ChoosePart })} />
  const items = (): MenuBarItem[] => [
    part.show ? { kind: 'action', id: 'show', label: 'Show', run: part.show } : row({ kind: 'action', id: 'write', label: 'Write it', run: part.write } as const),
    { kind: 'separator', id: 'parts' },
    ...part.parts.map(({ id, name }) => row({ kind: 'action', id, label: name, checked: id === part.is, run: () => part.say(id) } as const)),
  ]
  return (
    <Row label={part.label}>
      <MenuButton name={part.label} items={items} reads>
        <span className="w-visually-hidden">{part.label} </span>
        <Words className="tl-name">{part.name}</Words>
      </MenuButton>
    </Row>
  )
}

const ChoosePart = ({ section, ...props }: TypeRowProps & { pop: () => void }) => (section ? <Parts {...props} section={section} /> : null)
function Parts({ format, section, pop }: { format: TypeRowProps['format']; section: Section; pop: () => void }) {
  const part = usePart(section, format)
  if (!part) return null
  return (
    <>
      <ListGroup>
        <ListRow title={part.show ? 'Show' : 'Write it'} tone="act" writes={!part.show} onPress={part.show ?? part.write} />
      </ListGroup>
      <PlainList label={part.label}>
        {part.parts.map(({ id, name }) => (
          <ListRow
            key={id}
            title={name}
            checked={id === part.is}
            writes
            onPress={() => {
              part.say(id)
              pop()
            }}
          />
        ))}
      </PlainList>
    </>
  )
}
