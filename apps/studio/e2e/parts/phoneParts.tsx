/**
 * THE PHONE'S PARTS ON ONE PAGE, FOR THE REAL-BROWSER CHECKS (ADR 0247 P0; ADR 0246): each
 * part of the phone design's Part 0 and Part 3 drawn in a screen of its own, so
 * `e2e/phone-parts.spec.ts` can measure it at a phone's size in both engines before any
 * screen uses it. `?scene=` picks the screen; `?lang=ar` fills it with Arabic content under the
 * English chrome, as the studio does (ADR 0243 §2). Built only for the checks
 * (`e2e/parts/vite.config.ts`), never into the studio.
 */
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@katib/ui/fonts.css'
import '@katib/ui/base.css'
import '@/app/styles.css'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { CreateButton } from '@/pages/phone/CreateButton'
import { MoreButton } from '@/pages/phone/MoreButton'
import { SegmentedControl } from '@/pages/phone/SegmentedControl'
import { tabPanelId } from '@/pages/editor/TabStrip'
import { TrashIcon } from '@/shared/icons'
import { PeopleIcon } from '@/shared/phone/icons'
import { NoticeToast, type ToastNotice } from '@/shared/NoticeToast'
import { Alert } from '@/shared/phone/Alert'
import { ChoiceRow, OptionList, PhoneField, Stepper, SwitchRow } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { SearchBand } from '@/shared/phone/SearchBand'
import { Sheet } from '@/shared/phone/Sheet'
import { BarIconButton, TopBar } from '@/shared/phone/TopBar'

const params = new URLSearchParams(location.search)
const scene = params.get('scene') ?? 'list'
const arabic = params.get('lang') === 'ar'

/** The content, in the writer's language; the chrome stays English. */
const W = arabic
  ? {
      project: 'قهوة. kahve. koffie. coffee.',
      second: 'حلقة عن الأندلس',
      third: 'ملاحظات عن قرطبة',
      documents: ['النص', 'المقدمة', 'الخاتمة'],
      script: 'النص',
      shot: 'فنجان قهوة على طاولة خشبية في الصباح الباكر، والبخار يتصاعد ببطء',
    }
  : {
      project: 'The word for coffee',
      second: 'The Andalus episode',
      third: 'Notes on Cordoba',
      documents: ['The word for coffee', "Where the word 'coffee' comes from", 'Newsletter'],
      script: 'The word for coffee',
      shot: 'A cup of coffee on a wooden table early in the morning, the steam rising slowly',
    }

const act = (id: string, label: string, extra: Partial<Extract<MenuBarItem, { kind: 'action' }>> = {}): MenuBarItem => ({
  kind: 'action',
  id,
  label,
  run: () => undefined,
  ...extra,
})
const band = (id: string): MenuBarItem => ({ kind: 'separator', id })

/** The Library's More (§1.6). */
const LIBRARY_MORE: MenuBarItem[] = [
  act('sign-in', 'Sign in…'),
  act('preferences', 'Preferences…'),
  band('a'),
  act('tutorial', 'Open the tutorial project'),
  act('palette', 'Command palette'),
  band('b'),
  act('about', 'About Katib Studio'),
  act('help', 'Studio help'),
]

/** The project's More (§1.6), with its Language group. */
const PROJECT_MORE: MenuBarItem[] = [
  act('share', 'Share…'),
  act('rename', 'Rename…'),
  {
    kind: 'submenu',
    id: 'language',
    label: 'Language',
    items: [
      act('automatic', 'Automatic', { checked: false }),
      act('arabic', 'Arabic', { checked: arabic }),
      act('english', 'English', { checked: !arabic }),
    ],
  },
  band('a'),
  act('copy', 'Download a copy (.ktb)…'),
  act('deleted', 'Show deleted documents'),
  band('b'),
  act('help', 'Studio help'),
  band('c'),
  act('trash', 'Move to trash'),
]

/** The document's More (§6.9): long, so a menu sheet, with View options inside it. */
const DOCUMENT_MORE: MenuBarItem[] = [
  act('prompter', 'Teleprompter', { checked: false }),
  act('preview', 'Preview', { checked: false }),
  band('a'),
  act('find', 'Find and replace'),
  act('review', 'Review writing'),
  band('b'),
  act('properties', 'Properties'),
  {
    kind: 'submenu',
    id: 'view-options',
    label: 'View options',
    items: [
      act('focus', 'Focus lens', { checked: false }),
      {
        kind: 'submenu',
        id: 'text-size',
        label: 'Text size',
        items: [
          act('standard', 'Standard', { checked: true }),
          act('large', 'Large', { checked: false }),
          act('largest', 'Largest', { checked: false }),
        ],
      },
      act('hide-comments', 'Hide comments', { checked: false }),
    ],
  },
  band('c'),
  act('rename', 'Rename…'),
  act('versions', 'Version history'),
  act('handoff-use', 'Use this one in the hand-off', { disabled: true, disabledReason: 'This one is already in the hand-off.' }),
  band('d'),
  act('palette', 'Command palette'),
  act('help', 'Studio help'),
  band('e'),
  act('delete', `Delete "${W.script}"`),
]

/** A row's menu (§4.1). */
const ROW_MENU: MenuBarItem[] = [
  act('rename', 'Rename…'),
  act('duplicate', 'Duplicate'),
  act('copy', 'Download a copy (.ktb)…'),
  band('a'),
  act('trash', 'Move to trash'),
]

/** The create button's menu (§4.1): "New". */
const NEW_MENU: MenuBarItem[] = [
  act('new', 'New project…'),
  band('a'),
  act('ktb', 'Add a Project Copy (.ktb)…'),
  act('older', 'Import older writing (.txt, .md, .docx)…'),
]

function ProjectRows() {
  const projects = [W.project, W.second, W.third]
  return (
    <PlainList label="Projects">
      {projects.map((title, index) => (
        <ListRow
          key={title}
          title={title}
          detail={`YouTube video · ${3 - index} ${index === 2 ? 'document' : 'documents'} · just now`}
          onPress={() => undefined}
          label={`Open ${title}`}
          trailing={
            <>
              {index === 1 ? (
                <span className="phone-item__glyph" aria-hidden="true">
                  <PeopleIcon size={18} />
                </span>
              ) : null}
              <MoreButton
                items={ROW_MENU}
                place="row"
                label={`More actions for ${title}`}
                hint="More actions"
                menuLabel={title}
                destructive={['trash']}
              />
            </>
          }
        />
      ))}
      <ListRow title="Trash" count="1 item" chevron glyph={<TrashIcon size={20} />} onPress={() => undefined} label="Trash, 1 item" />
    </PlainList>
  )
}

/** A list screen: the Library, as mock 01 draws it. */
function ListScreen({ notice, alert = false }: { notice?: ToastNotice; alert?: boolean }) {
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState<ToastNotice | null>(notice ?? null)
  const [asking, setAsking] = useState(alert)
  return (
    <main className="phone-list-screen parts-screen">
      <TopBar title="Library" actions={<MoreButton items={LIBRARY_MORE} />} />
      <SearchBand label="Search all your writing" placeholder="Search all your writing…" value={query} onChange={setQuery} />
      <ProjectRows />
      <CreateButton label="New project" items={NEW_MENU} menuTitle="New" />
      <NoticeToast notice={shown} onDismiss={() => setShown(null)} />
      <Alert
        open={asking}
        title="Permanently delete project"
        message={`You're about to delete the project "${W.project}" forever. You won't be able to restore it.`}
        buttons={[
          { label: 'Cancel', onPress: () => setAsking(false), cancel: true },
          { label: 'Permanently delete', onPress: () => setAsking(false), destructive: true },
        ]}
      />
    </main>
  )
}

/** A screen of groups: a project's own screen, as mock 08 draws it. */
function GroupsScreen() {
  return (
    <main className="phone-list-screen parts-screen">
      <TopBar
        title={W.project}
        subtitle={params.get('state') ?? undefined}
        back={{ accessibleName: 'Back to Library', onBack: () => undefined }}
        actions={<MoreButton items={PROJECT_MORE} destructive={['trash']} />}
        primary={{ label: 'Hand off', onPress: () => undefined }}
      />
      <ListGroup heading="Documents">
        {W.documents.map((title, index) => (
          <ListRow key={title} title={title} current={index === 0} chevron onPress={() => undefined} />
        ))}
      </ListGroup>
      <ListGroup heading={W.script} typedHeading={arabic}>
        <ListRow title="Packaging" chevron onPress={() => undefined} />
        <ListRow title="Deliverables" count="8" chevron onPress={() => undefined} />
        <ListRow title="Shorts to cut" count="1" chevron onPress={() => undefined} />
      </ListGroup>
      <ListGroup footer="Projects on your account remain in Trash for 30 days, then they're deleted forever.">
        <ListRow title="Brief" chevron onPress={() => undefined} />
        <ListRow title="Materials" count="1" chevron onPress={() => undefined} />
        <ListRow title="Hand off" disabled reason="This kind of project has no hand-off yet." onPress={() => undefined} />
      </ListGroup>
      <CreateButton label="Add" items={[act('short', 'Add a Short'), act('material', 'Add a material')]} menuTitle="Add" />
    </main>
  )
}

/** A record with fields: a shot, as mock 38 draws it, with its docked toolbar. */
function FormScreen() {
  const [what, setWhat] = useState(W.shot)
  const [note, setNote] = useState('')
  const [named, setNamed] = useState(false)
  const [seconds, setSeconds] = useState(5)
  const [pushed, setPushed] = useState(false)
  const [role, setRole] = useState('hook')
  const roles = [
    { id: 'hook', label: 'Hook', help: 'The first seconds: why keep watching.' },
    { id: 'setup', label: 'Setup' },
    { id: 'payoff', label: 'Payoff', help: 'Where the promise of the hook is kept, in full, for the viewer who stayed to the end.' },
  ]
  if (pushed) {
    return (
      <main className="phone-list-screen parts-screen">
        <TopBar title="Role" back={{ accessibleName: 'Back to Shot 1', onBack: () => setPushed(false) }} />
        <OptionList
          legend="Role"
          options={roles}
          value={role}
          onChoose={(id, how) => {
            setRole(id)
            if (how === 'tap') setPushed(false)
          }}
        />
      </main>
    )
  }
  return (
    <main className="phone-list-screen parts-screen">
      <TopBar title="Shot 1" back={{ accessibleName: 'Back to Shot list', onBack: () => undefined }} actions={<MoreButton items={[act('help', 'Studio help')]} />} />
      <div className="parts-stack">
        <PhoneField label="What we see" value={what} onChange={setWhat} multiline help="What the camera shows." enterKeyHint="next" />
        <PhoneField label="Note" value={note} onChange={setNote} enterKeyHint="done" count={<span>{`${40 - note.length} characters left of 40.`}</span>} />
      </div>
      <ListGroup>
        <ChoiceRow label="Role" answer={roles.find((option) => option.id === role)?.label ?? ''} onPress={() => setPushed(true)} />
        <ChoiceRow label="What this copy must do" answer="Acquire new customers" onPress={() => setPushed(true)} />
        <SwitchRow label="Only show named versions" checked={named} onChange={setNamed} />
        <ListRow
          title="Hold on screen"
          trailing={
            <Stepper
              value={`${seconds} seconds`}
              onDecrement={() => setSeconds((was) => was - 1)}
              onIncrement={() => setSeconds((was) => was + 1)}
              decrementLabel="Shorter"
              incrementLabel="Longer"
              canDecrement={seconds > 1}
            />
          }
        />
      </ListGroup>
      <DockedToolbar label="Shots" start={{ label: 'Previous shot', onPress: () => undefined, disabled: true }} end={{ label: 'Next shot', onPress: () => undefined }} />
    </main>
  )
}

/** A window: New project, as mock 06 draws it. */
function WindowScreen() {
  const [kind, setKind] = useState<string | null>(params.get('chosen'))
  const kinds = [
    { id: 'video', label: 'YouTube video', detail: 'A video script, its packaging, and what the edit needs.' },
    { id: 'campaign', label: 'Campaign', detail: 'One message, and every asset cut from it, handed over as one deck.' },
  ]
  return (
    <main className="parts-screen">
      <ListScreen />
      <Sheet
        open
        onClose={() => undefined}
        title="New project"
        kind="window"
        close={null}
        cancel={() => undefined}
        act={{ label: 'Create', onAct: () => undefined, disabled: kind === null }}
      >
        <ListGroup>
          {kinds.map((option) => (
            <ListRow
              key={option.id}
              title={option.label}
              detail={option.detail}
              detailWraps
              checked={kind === option.id}
              onPress={() => setKind(option.id)}
            />
          ))}
        </ListGroup>
        <ListGroup>
          <ChoiceRow label="Language" answer={arabic ? 'Arabic' : 'Automatic'} onPress={() => undefined} />
        </ListGroup>
      </Sheet>
    </main>
  )
}

/** A panel over the page: Properties, with its segmented control (§3.2, §3.5). */
function PanelScreen() {
  const [segment, setSegment] = useState<'inspector' | 'craft'>('inspector')
  const [open, setOpen] = useState(true)
  return (
    <main className="parts-screen">
      <TopBar
        surface="card"
        title={W.script}
        back={{ accessibleName: `Back to ${W.project}`, onBack: () => undefined }}
        actions={
          <>
            <BarIconButton label="Properties" icon={<TrashIcon size={24} />} onPress={() => setOpen(true)} expanded={open} />
            <MoreButton items={DOCUMENT_MORE} menuLabel={W.script} destructive={['delete']} />
          </>
        }
      />
      <article className="parts-page" dir="auto">
        <p>{W.shot}</p>
        <p>{W.shot}</p>
        <p>{W.shot}</p>
      </article>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Properties"
        heights={['medium', 'large']}
        close={{ label: 'Hide properties' }}
        barContent={
          <SegmentedControl
            container="Properties"
            segments={[
              { id: 'inspector', label: 'Inspector' },
              { id: 'craft', label: 'Craft' },
            ]}
            active={segment}
            onChange={setSegment}
          />
        }
      >
        <div role="tabpanel" id={tabPanelId('Properties', segment)} aria-label={segment === 'inspector' ? 'Inspector' : 'Craft'}>
          <ListGroup heading={W.script} typedHeading={arabic}>
            <ListRow title="Role" value="Hook" chevron onPress={() => undefined} />
            <ListRow title="Awareness" value="Not decided yet" chevron onPress={() => undefined} />
          </ListGroup>
        </div>
      </Sheet>
    </main>
  )
}

function Scene() {
  switch (scene) {
    case 'groups':
      return <GroupsScreen />
    case 'form':
      return <FormScreen />
    case 'window':
      return <WindowScreen />
    case 'panel':
      return <PanelScreen />
    case 'alert':
      return <ListScreen alert />
    case 'notice':
      return <ListScreen notice={{ kind: 'info', text: `Moved "${W.project}" to Trash`, action: { label: 'Undo', run: () => undefined } }} />
    case 'notice-error':
      return <ListScreen notice={{ kind: 'error', text: 'Sorry, that project could not be renamed.', action: { label: 'Try again', run: () => undefined } }} />
    default:
      return <ListScreen />
  }
}

const root = document.getElementById('root')
if (root)
  createRoot(root).render(
    <StrictMode>
      <Scene />
    </StrictMode>,
  )
