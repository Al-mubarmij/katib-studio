/**
 * THE ACCESSIBLE-NAME GUARD (F5; C-076) — renders the studio's real control-bearing
 * surfaces and fails the build if any interactive control's computed accessible name is
 * empty.
 *
 * The original C-076 finding ("menu items, tree rows, home-screen buttons and all
 * twelve Shorts export inputs expose NO accessible name") turned out to be STALE
 * against the current code when re-checked for this phase — every one of those four
 * surfaces already carries a real name, most likely from ADR 0044's reuse pass. But
 * nothing GUARDS that: `eslint-plugin-jsx-a11y`'s one rule for this shape,
 * `control-has-associated-label`, is switched off in both this project's `strict`
 * config and the plugin's own upstream `recommended` preset, and reading its source
 * (`mayHaveAccessibleLabel.js`) shows it would still miss the exact defect shape even
 * turned on — its recursive text search never re-checks `aria-hidden` on a
 * DESCENDANT, only on the control itself, so `<button><span
 * aria-hidden="true">Delete</span></button>` would read as "has a label" when a
 * screen reader hears nothing.
 *
 * `shared/accessibleName.ts` implements the four sources this studio's controls actually
 * use (`aria-label`, `aria-labelledby`, a native `<label>`, and visible text content
 * correctly excluding `aria-hidden`/`hidden` subtrees) and this file renders REAL
 * components with representative data and walks the result.
 *
 * EVERY SURFACE HERE CARRIES A NEGATIVE CONTROL BESIDE IT — a deliberately nameless
 * button in the same shape the surface uses, proving the walk over that surface can fail
 * at all. F5's own review is the reason: the toolbar case was rendered with every button
 * NATIVELY disabled and the checker skipped disabled controls, so it walked seven
 * buttons, looked at none of them, and asserted an empty list. A guard that cannot fail
 * is not a guard.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  createProject,
  deliverablesOf,
  setShortPlanField,
  withDeliverables,
  type StudioDocument,
} from '@katib/core'
import { LONG_VIDEO_DELIVERABLES_PROFILE } from '@katib/packs'
import { MenuBar, type MenuBarMenu } from '@/pages/editor/MenuBar'
import { ProjectTree } from '@/pages/editor/ProjectTree'
import { type TreeRow } from '@/pages/editor/projectTreeModel'
import { DeliverablesView } from '@/pages/editor/deliverables/DeliverablesView'
import { FormattingToolbar } from '@/pages/editor/canvas/FormattingToolbar'
import { ProjectRow } from '@/pages/library/ProjectRow'
import { TrashCard } from '@/pages/library/TrashCard'
import {
  BookIcon,
  ClipIcon,
  EyeIcon,
  FocusIcon,
  LinkIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PrompterIcon,
} from '@/shared/icons'
import { findNamelessControls } from '@/shared/accessibleName'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
})
afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  document.body.replaceChildren()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** Render a real component into the host and hand back the walk's verdict. */
function render(node: React.ReactNode) {
  root = createRoot(host!)
  act(() => root?.render(node))
}

/** The negative control every surface below gets: does this walk fail when it should? */
function nameless(shape: string): string[] {
  const probe = document.createElement('div')
  probe.innerHTML = shape
  host!.append(probe)
  const found = findNamelessControls(host!).map((offence) => offence.selector)
  probe.remove()
  return found
}

describe('the accessible-name checker itself (a positive control)', () => {
  it('flags a button whose only text sits on an aria-hidden child', () => {
    host!.innerHTML = '<button><span aria-hidden="true">Delete</span></button>'
    const offences = findNamelessControls(host!)
    expect(offences).toHaveLength(1)
    expect(offences[0]?.selector).toBe('button')
  })

  it('clears the same button once the name moves to aria-label', () => {
    host!.innerHTML = '<button aria-label="Delete"><span aria-hidden="true">Delete</span></button>'
    expect(findNamelessControls(host!)).toEqual([])
  })

  it('clears a button named by aria-labelledby pointing at real text', () => {
    host!.innerHTML = '<span id="t">Rename</span><button aria-labelledby="t"></button>'
    expect(findNamelessControls(host!)).toEqual([])
  })

  it('clears a field named by a native label, wrapped or by `for`', () => {
    host!.innerHTML =
      '<label class="wrap"><span>Cover line</span><input value="the clock" /></label>' +
      '<label for="cap">Caption</label><input id="cap" />'
    expect(findNamelessControls(host!)).toEqual([])
  })

  it('STILL flags a greyed control — a dimmed button a writer can focus needs a name', () => {
    // ADR 0047's own rule: a greyed control here stays focusable and hoverable so it can
    // say WHY it is greyed. Skipping it was what made the toolbar case below assert
    // nothing at all.
    host!.innerHTML =
      '<button aria-disabled="true" title="Select some words first."></button>' +
      '<button disabled></button>'
    expect(findNamelessControls(host!)).toHaveLength(2)
  })

  it('skips a control a screen reader never reaches at all', () => {
    host!.innerHTML =
      '<div aria-hidden="true"><button></button></div>' +
      '<div hidden><button></button></div>' +
      '<div style="display: none"><button></button></div>'
    expect(findNamelessControls(host!)).toEqual([])
  })
})

describe('the menu bar (F5, C-076)', () => {
  const MENUS: MenuBarMenu[] = [
    {
      id: 'file',
      label: 'File',
      items: [
        { kind: 'action', id: 'save', label: 'Save', run: () => undefined },
        {
          kind: 'submenu',
          id: 'new',
          label: 'New',
          items: [{ kind: 'action', id: 'doc', label: 'Document', run: () => undefined }],
        },
      ],
    },
    {
      id: 'edit',
      label: 'Edit',
      items: [
        { kind: 'action', id: 'undo', label: 'Undo', run: () => undefined },
        {
          kind: 'action',
          id: 'bold',
          label: 'Bold',
          disabled: true,
          disabledReason: 'Select some words first.',
          run: () => undefined,
        },
      ],
    },
  ]

  it('every menu button and item carries a real accessible name, greyed rows included', () => {
    render(<MenuBar menus={MENUS} />)
    const topTrigger = host!.querySelector<HTMLButtonElement>('.ed-menu-top')!
    act(() => topTrigger.click())
    expect(findNamelessControls(document.body)).toEqual([])
    expect(nameless('<button class="ed-menuitem" role="menuitem"></button>')).toEqual([
      'button.ed-menuitem',
    ])
  })
})

describe('the project tree (F5, C-076)', () => {
  const ROWS: TreeRow[] = [
    { id: 'sections', label: 'Sections', depth: 0, action: { kind: 'branch' }, expandable: true },
    {
      id: 'hook',
      label: 'Hook',
      depth: 1,
      action: { kind: 'open-view', view: 'material' as never },
      reorder: { group: 'sections', id: 'hook' },
    },
    {
      id: 'materials',
      label: 'Materials',
      depth: 0,
      action: { kind: 'branch' },
      expandable: true,
      addAction: 'material',
    },
  ]

  it('every tree row and its Move-up/Move-down/Add buttons carry a real accessible name', () => {
    render(
      <ProjectTree
        rows={ROWS}
        focusedId="hook"
        onFocusedIdChange={() => undefined}
        selectedId={null}
        expanded={new Set(['sections', 'materials'])}
        onToggle={() => undefined}
        onActivate={() => undefined}
        onReorder={() => undefined}
        addMaterialMenu={{
          at: null,
          buttonRef: { current: null },
          onKebabMouseDown: () => undefined,
          onKebabClick: () => undefined,
          close: () => undefined,
        }}
      />,
    )
    expect(findNamelessControls(host!)).toEqual([])
    expect(nameless('<button class="pt-move-btn"></button>')).toEqual(['button.pt-move-btn'])
  })
})

describe('the persistent formatting toolbar (F5, C-053/C-076)', () => {
  const LIVE = { enabled: true, whyDisabled: '' }
  const GREYED = { enabled: false, whyDisabled: 'Select some words first.' }

  function toolbar(availability: { enabled: boolean; whyDisabled: string }) {
    return (
      <FormattingToolbar
        activeMarks={[]}
        onToggleMark={() => undefined}
        onLinkSourcePassage={() => undefined}
        onAddComment={() => undefined}
        marks={availability}
        anchored={availability}
      />
    )
  }

  it('names all eleven controls while live — seven marks, two carets, Link and Comment', () => {
    render(toolbar(LIVE))
    expect(host!.querySelectorAll('button')).toHaveLength(11)
    expect(findNamelessControls(host!)).toEqual([])
  })

  it('names them greyed too, where the name matters most', () => {
    render(toolbar(GREYED))
    // The greyed buttons are `aria-disabled`, not `disabled`, so the walk really sees
    // them — the version of this test that rendered them natively disabled walked past
    // all seven and proved nothing.
    expect([...host!.querySelectorAll('button')].every((b) => !b.disabled)).toBe(true)
    expect(findNamelessControls(host!)).toEqual([])
    expect(nameless('<button class="pc-toolbar-btn" aria-disabled="true"></button>')).toEqual([
      'button.pc-toolbar-btn',
    ])
  })
})

describe('the status bar\'s lens cluster (F5, C-055; Navigator/Properties joined it via the ADR 0033 §3 addendum)', () => {
  /**
   * The eight icon-only toggles as `EditorPage` builds them — label in `aria-label`, name
   * in `title`, glyph `aria-hidden` inside. A faithful fixture rather than the whole page,
   * because the page needs a live project, a repository and a provider to render at all,
   * and what this asserts is exactly the markup below.
   */
  const LENSES = [
    { label: 'Navigator', Icon: PanelLeftIcon },
    { label: 'Focus', Icon: FocusIcon },
    { label: 'Skim', Icon: EyeIcon },
    { label: 'Shorts', Icon: ClipIcon },
    { label: 'Coverage', Icon: LinkIcon },
    { label: 'Teleprompter', Icon: PrompterIcon },
    { label: 'Materials', Icon: BookIcon },
    { label: 'Properties', Icon: PanelRightIcon },
  ]

  it('names every wordless glyph, pressed, greyed or plain', () => {
    render(
      <span className="ed-statusbar-toggles">
        {LENSES.map(({ label, Icon }) => (
          <button
            key={label}
            type="button"
            className="ed-statusbar-toggle ed-statusbar-toggle--icon"
            aria-pressed={false}
            aria-label={label}
            title={label}
            aria-disabled
          >
            <Icon />
          </button>
        ))}
      </span>,
    )
    expect(host!.querySelectorAll('button')).toHaveLength(8)
    expect(findNamelessControls(host!)).toEqual([])
    expect(nameless('<button class="ed-statusbar-toggle--icon"><svg></svg></button>')).toEqual([
      'button.ed-statusbar-toggle--icon',
    ])
  })
})

describe('the Shorts export fields (F5, C-076\'s own example)', () => {
  const NOW = '2026-08-16T00:00:00.000Z'

  function markedShort(): StudioDocument {
    const document: StudioDocument = {
      id: 'doc-1',
      title: 'Why Chernobyl Exploded',
      formatId: 'format.long-video',
      status: 'draft',
      sections: [
        { id: 's1', role: 'hook', title: 'Hook', body: 'The reactor was already unstable.', reel: true },
        { id: 's2', title: 'Context', body: 'The test had been delayed.' },
      ],
      createdAt: NOW,
      updatedAt: NOW,
    }
    let value = deliverablesOf(document)
    value = setShortPlanField(value, 's1', 'title', 'The 2 a.m. test')
    value = setShortPlanField(value, 's1', 'hook', 'It was already too late.')
    value = setShortPlanField(value, 's1', 'coverLine', 'The clock on the wall.')
    value = setShortPlanField(value, 's1', 'caption', 'The 30 seconds that mattered.')
    return withDeliverables(document, value)
  }

  it('names every field on the Shorts view — the four words each marked short carries', () => {
    const document = markedShort()
    render(
      <DeliverablesView
        document={document}
        documentWord="script"
        format={null}
        profile={LONG_VIDEO_DELIVERABLES_PROFILE}
        nodes={LONG_VIDEO_DELIVERABLES_PROFILE.nodes}
        deliverables={deliverablesOf(document)}
        ownWords={[]}
        packaging={null}
        packagingProfile={null}
        activeId="deliverable.shorts"
        onEdit={() => undefined}
        onEditScreenNote={() => undefined}
        onSetScreenNoteHold={() => undefined}
        onPullSourceQuote={() => undefined}
        onRemoveScreenNote={() => undefined}
        onEditShotRow={() => undefined}
        onRemoveShotRow={() => undefined}
        onLocateSection={() => undefined}
        onLinkSourcePassage={() => undefined}
        onOpenMaterial={() => undefined}
        onAddTranslation={() => 't-new'}
        onRemoveTranslation={() => undefined}
        onSetTranslationLanguage={() => undefined}
        onSetTranslationRegister={() => undefined}
        onSetTranslationNumerals={() => undefined}
        onSetTranslationSection={() => undefined}
        onMarkTranslationReviewed={() => undefined}
        onSetTranslationNote={() => undefined}
        onSetTranslatorNote={() => undefined}
        onRemoveDoNotTranslate={() => undefined}
        onOpenAnchoredRecords={() => undefined}
        onOpen={() => undefined}
      />,
    )
    expect(host!.querySelectorAll('.dl-short input').length).toBeGreaterThan(0)
    expect(findNamelessControls(host!)).toEqual([])
    expect(nameless('<label class="dl-labelled"><input class="dl-input" /></label>')).toEqual([
      'input.dl-input',
    ])
  })
})

describe('the front door\'s rows (F5, C-076)', () => {
  it('names the icon-only actions on a project row and a trash row', () => {
    render(
      <ul>
        <ProjectRow
          row={{
            project: createProject({ id: 'p1', title: 'Empty Series', now: NOW_ISO }),
            typeLabel: 'YouTube video',
            documentCount: 0,
            lastWorkedAt: NOW_ISO,
          }}
          deleteBlockedReason={null}
          onDuplicate={() => undefined}
          onOpen={() => undefined}
          onRename={() => undefined}
          onDelete={() => undefined}
          onExport={() => undefined}
        />
        <TrashCard
          entry={{
            kind: 'document',
            id: 'doc',
            title: 'Rome’s roads',
            deletedAt: NOW_ISO,
          }}
          onRestore={() => undefined}
          onDeleteForever={() => undefined}
        />
      </ul>,
    )
    expect(host!.querySelectorAll('.icon-btn').length).toBeGreaterThan(0)
    expect(findNamelessControls(host!)).toEqual([])
    expect(nameless('<button class="icon-btn"><svg aria-hidden="true"></svg></button>')).toEqual([
      'button.icon-btn',
    ])
  })
})

const NOW_ISO = '2026-08-17T00:00:00.000Z'
