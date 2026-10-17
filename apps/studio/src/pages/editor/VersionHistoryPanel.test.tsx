import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PROJECT_ID } from '@katib/core'
import { listFormats } from '@katib/packs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { lastEditLabel } from './LastEditButton'
import { NameCurrentVersionWindow } from './NameCurrentVersionWindow'
import { VersionHistoryPanel } from './VersionHistoryPanel'
import { useShowChanges } from './versionHistoryActs'
import type { VersionView } from './VersionLens'
import { whenLabel } from './versionHistoryModel'

/**
 * VERSION HISTORY, IN A WRITER'S OWN PROJECT (S-7, S-14), in Google Docs' shape
 * (`version-history-in-a-document.md`):
 *
 *  - One list by time, newest first, a name above its version's time, and "Only show named
 *    versions" at the top; opening it shows the newest version on the page (step 1).
 *  - Each version's More holds "Restore this version", "Name this version" (typed in place)
 *    and the writer's note of what changed (ADR 0198: opened on ask, written as typed, cleared
 *    by an empty field, never generated).
 *  - Restore asks once, in place, and states the true way back: it IS one more step on the
 *    session undo stack, so the sentence says so (C-026).
 *  - "Show changes" at the foot is one switch the page reads.
 *  - File ▸ Version history ▸ Name current version is a window whose Save names the draft as
 *    it is now, greyed until a name is typed.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let host: HTMLDivElement
let root: Root | null = null
let latest: StudioValue | null = null
let picks: VersionView[] = []
let restored = 0

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  picks = []
  restored = 0
})

afterEach(() => {
  act(() => root?.unmount())
  host.remove()
  root = null
  latest = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function studio(): StudioValue {
  if (!latest) throw new Error('the studio was not mounted')
  return latest
}

function Probe() {
  latest = useStudio()
  return null
}

function Panel() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <VersionHistoryPanel
      picked={picked}
      onPick={(view) => {
        picks.push(view)
        setPicked(view.entry.key)
      }}
      onRestored={() => {
        restored += 1
      }}
    />
  )
}

let showing: boolean | null = null
function ShowChangesReader() {
  showing = useShowChanges()[0]
  return null
}

/** A document saved twice: two versions, "First words." then "Second words.". */
async function mount(): Promise<string> {
  act(() => {
    root!.render(
      <StudioProvider storage={createMemoryStorage()}>
        <Probe />
        <Panel />
        <ShowChangesReader />
      </StudioProvider>,
    )
  })
  await act(async () => {
    await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
  })
  const sectionId = studio().activeDocument!.sections[0]!.id
  for (const body of ['First words.', 'Second words.']) {
    act(() => studio().editSection(sectionId, { body }))
    await act(async () => {
      await studio().save()
    })
  }
  return sectionId
}

function button(name: string): HTMLButtonElement {
  const found = [...host.querySelectorAll<HTMLButtonElement>('button')].find((candidate) => candidate.textContent === name)
  if (!found) throw new Error(`no “${name}” button`)
  return found
}

/** Each row of the list, as it reads: the name over the time, or the time. */
const rows = () => [...host.querySelectorAll('.vh-pick')].map((pick) => pick.textContent ?? '')

/** The row of the version whose page holds `body`: the list is newest first, as the store's. */
function rowOf(body: string): HTMLLIElement {
  const versions = studio().versions(studio().activeDocument!.id)
  const index = versions.findIndex((version) => version.snapshot.sections[0]!.body === body)
  const item = [...host.querySelectorAll<HTMLLIElement>('.ed-versions-item')][index]
  if (!item) throw new Error(`no row for “${body}”`)
  return item
}

/** Picks the version whose page holds `body`. */
function pick(body: string) {
  act(() => rowOf(body).querySelector<HTMLButtonElement>('.vh-pick')!.click())
}

const menuRow = (label: string) => [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].find((row) => row.textContent?.trim() === label) ?? null

/** Opens the More of the version whose page holds `body`, and presses `label` in it. */
function more(body: string, label: string) {
  const kebab = rowOf(body).querySelector<HTMLButtonElement>('button[aria-label="More"]')!
  act(() => {
    kebab.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    kebab.click()
  })
  const row = menuRow(label)
  if (!row) throw new Error(`no “${label}” in More`)
  act(() => row.click())
}

function typeInto(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element) as object, 'value')!
  descriptor.set!.call(element, value)
  act(() => {
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

const toggle = (words: string) =>
  [...host.querySelectorAll<HTMLLabelElement>('.vh-filter')].find((label) => label.textContent?.includes(words))!.querySelector('input')!

describe('the list', () => {
  it('is one list by time, newest first, names inline, and only the named when asked', async () => {
    await mount()
    expect(rows()).toHaveLength(2)
    expect(host.querySelector('.vh-group')).toBeNull()
    act(() => studio().lockDraft('Cold open'))
    // The named version is the newest: on top, its name above its time.
    expect(rows()).toHaveLength(3)
    expect(host.querySelector('.ed-versions-item .vh-pick-name')?.textContent).toBe('Cold open')
    // A writer's own project keeps no record of who changed what: no colours, no names.
    expect(host.querySelector('.vh-editors')).toBeNull()

    act(() => toggle('Only show named versions').click())
    expect(rows()).toHaveLength(1)
    act(() => toggle('Only show named versions').click())
    expect(rows()).toHaveLength(3)
    await expectAxeClean(host)
  })

  it('shows the newest version on the page as it opens, and the one picked after', async () => {
    await mount()
    expect(picks.length).toBeGreaterThanOrEqual(1)
    expect(picks[0]!.entry.kind).toBe('saved')
    pick('First words.')
    const first = studio().versions(studio().activeDocument!.id).find((version) => version.snapshot.sections[0]!.body === 'First words.')!
    expect(picks.at(-1)!.entry.key).toBe(`saved:${first.id}`)
    expect(rowOf('First words.').querySelector('.vh-pick[aria-pressed="true"]')).not.toBeNull()
    expect(rowOf('First words.').querySelector('.vh-pick')?.textContent).toBe(whenLabel(picks.at(-1)!.entry.at))
  })

  it('names any version in place, from its More', async () => {
    await mount()
    more('First words.', 'Name this version')
    const field = host.querySelector<HTMLInputElement>('.ed-versions-name-input')!
    typeInto(field, 'First pass')
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    const first = studio().versions(studio().activeDocument!.id).find((version) => version.snapshot.sections[0]!.body === 'First words.')!
    expect(first.label).toBe('First pass')
    expect(rowOf('First words.').querySelector('.vh-pick-name')?.textContent).toBe('First pass')
  })

  it("says nothing is saved yet in a writer's own project with no versions", () => {
    act(() => {
      root!.render(
        <StudioProvider storage={createMemoryStorage()}>
          <Panel />
        </StudioProvider>,
      )
    })
    expect(host.textContent).toContain('No saved versions yet.')
  })

  it('keeps Show changes, at the foot, as one switch the page reads', async () => {
    await mount()
    const input = host.querySelector('.vh-foot')!.querySelector('input')!
    expect(input.checked).toBe(true)
    expect(showing).toBe(true)
    act(() => input.click())
    expect(showing).toBe(false)
    act(() => input.click())
    expect(showing).toBe(true)
  })
})

describe('Last edit', () => {
  it("says the time in the version history's own form", () => {
    for (const at of [Date.UTC(2026, 9, 16, 4, 49), Date.UTC(2026, 0, 2, 23, 5)]) expect(lastEditLabel(at)).toBe(`Last edit ${whenLabel(at)}`)
  })
})

describe('Restore this version: a two-step inline confirm, not a one click', () => {
  it('does nothing on the first click, and states the true way back', async () => {
    const sectionId = await mount()
    more('First words.', 'Restore this version')
    expect(host.textContent).toContain('Restore this version? Your current draft stays one Undo (⌘Z) away.')
    expect(studio().activeDocument!.sections.find((section) => section.id === sectionId)!.body).toBe('Second words.')
    expect(restored).toBe(0)
  })

  it('restores only on the second click, and goes back to the page', async () => {
    const sectionId = await mount()
    more('First words.', 'Restore this version')
    act(() => button('Restore').click())
    expect(studio().activeDocument!.sections.find((section) => section.id === sectionId)!.body).toBe('First words.')
    expect(studio().dirty).toBe(true)
    expect(studio().canUndo).toBe(true)
    expect(restored).toBe(1)
  })

  it('Cancel backs out with nothing done', async () => {
    const sectionId = await mount()
    more('First words.', 'Restore this version')
    act(() => button('Cancel').click())
    expect(studio().activeDocument!.sections.find((section) => section.id === sectionId)!.body).toBe('Second words.')
    expect(host.querySelector('.ed-versions-restore-confirm')).toBeNull()
  })

  it('Escape cancels the confirm step', async () => {
    await mount()
    more('First words.', 'Restore this version')
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(host.querySelector('.ed-versions-restore-confirm')).toBeNull()
    expect(restored).toBe(0)
  })
})

describe('Say what changed: the writer writes the note, the studio never does', () => {
  const note = () => studio().versions(studio().activeDocument!.id).find((version) => version.snapshot.sections[0]!.body === 'First words.')!.note

  it('opens a field on ask, and writes what was typed', async () => {
    await mount()
    expect(host.querySelector('.ed-versions-note-field')).toBeNull()
    more('First words.', 'Say what changed')
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, 'Cut the discount from the open.')
    act(() => button('Save').click())
    expect(note()).toBe('Cut the discount from the open.')
    expect(host.querySelector('.ed-versions-note-field')).toBeNull()
    expect(host.querySelector('.ed-versions-note-text')?.textContent).toBe('Cut the discount from the open.')
  })

  it('writes nothing when the writer cancels, and clears the note when the field is submitted empty', async () => {
    await mount()
    more('First words.', 'Say what changed')
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, 'typed, then thought better of it')
    act(() => button('Cancel').click())
    expect(note() ?? '').toBe('')
    more('First words.', 'Say what changed')
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, 'Took the second proof out.')
    act(() => button('Save').click())
    more('First words.', 'Edit what changed')
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, '')
    act(() => button('Save').click())
    expect(note() ?? '').toBe('')
  })
})

describe('File ▸ Version history ▸ Name current version', () => {
  async function openWindow() {
    const onClose = vi.fn()
    act(() => {
      root!.render(
        <StudioProvider storage={createMemoryStorage()}>
          <Probe />
          <NameCurrentVersionWindow open onClose={onClose} />
        </StudioProvider>,
      )
    })
    await act(async () => {
      await studio().createDocument(listFormats()[0]!.id, DEFAULT_PROJECT_ID)
    })
    const field = document.querySelector<HTMLInputElement>('input[aria-label="Name current version"]')!
    const named = (name: string) => [...document.querySelectorAll<HTMLButtonElement>('button')].find((candidate) => candidate.textContent === name)!
    return { field, save: named('Save'), cancel: named('Cancel'), onClose }
  }

  it('is a window with the field, then Cancel and Save, Save greyed until a name is typed', async () => {
    const { field, save, cancel, onClose } = await openWindow()
    expect(document.body.textContent).toContain('Name current version')
    expect(save.getAttribute('aria-disabled')).toBe('true')
    act(() => field.form!.requestSubmit())
    expect(studio().versions(studio().activeDocument!.id)).toHaveLength(0)
    typeInto(field, '   ')
    expect(save.getAttribute('aria-disabled')).toBe('true')
    typeInto(field, 'Draft two')
    expect(save.getAttribute('aria-disabled')).toBeNull()
    act(() => cancel.click())
    expect(onClose).toHaveBeenCalledOnce()
    expect(studio().versions(studio().activeDocument!.id)).toHaveLength(0)
  })

  it('names the draft as it is now, and closes', async () => {
    const { field, onClose } = await openWindow()
    typeInto(field, 'The one with the cold open')
    await act(async () => {
      field.form!.requestSubmit()
      await Promise.resolve()
    })
    expect(studio().versions(studio().activeDocument!.id).map((version) => version.label)).toContain('The one with the cold open')
    expect(onClose).toHaveBeenCalledOnce()
  })
})
