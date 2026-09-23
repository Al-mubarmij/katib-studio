import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PROJECT_ID } from '@katib/core'
import { listFormats } from '@katib/packs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createMemoryStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { VersionHistoryPanel } from './VersionHistoryPanel'
import type { HistoryEntry } from './versionHistoryModel'

/**
 * VERSION HISTORY, IN A WRITER'S OWN PROJECT (S-7). The panel replaced the Versions tab; what
 * that tab's own tests proved holds here, one version picked at a time as in Google Docs:
 *
 *  - Restore asks once, in place, and states the true way back — it IS one more step on the
 *    session undo stack (`commitSnapshot`/`restoreDocumentWithCuts` in the provider), so the
 *    confirm says so rather than inventing an undo that does not exist (C-026).
 *  - "Name this draft" is a real form whose button submits it (F4); a blank name still names.
 *  - The change note is the writer's own (ADR 0198): opened on ask, written as typed, cleared
 *    by an empty field, never generated.
 *
 * And what is new: named versions first, the others under Today, "Only show named versions",
 * and "Name this version" for any version, the studio's saved versions without colours.
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let host: HTMLDivElement
let root: Root | null = null
let latest: StudioValue | null = null
let picks: HistoryEntry[] = []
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

function Panel() {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <VersionHistoryPanel
      picked={picked}
      onPick={(entry) => {
        picks.push(entry)
        setPicked(entry.key)
      }}
      onRestored={() => {
        restored += 1
      }}
    />
  )
}

/** A document saved twice: two versions, "First words." then "Second words.". */
async function mount(): Promise<string> {
  function Probe() {
    latest = useStudio()
    return null
  }
  act(() => {
    root!.render(
      <StudioProvider storage={createMemoryStorage()}>
        <Probe />
        <Panel />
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

function groups(): { title: string; rows: string[] }[] {
  return [...host.querySelectorAll('.vh-group')].map((group) => ({
    title: group.querySelector('h3')!.textContent,
    rows: [...group.querySelectorAll('.vh-pick')].map((pick) => pick.textContent),
  }))
}

/** Picks the version whose page holds `body`. */
function pick(body: string) {
  const versions = studio().versions(studio().activeDocument!.id)
  const index = versions.findIndex((version) => version.snapshot.sections[0]!.body === body)
  const rows = [...host.querySelectorAll<HTMLButtonElement>('.vh-pick')]
  // The list is newest first, as the store's.
  act(() => rows[index]!.click())
}

function typeInto(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element) as object, 'value')!
  descriptor.set!.call(element, value)
  act(() => {
    element.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('the list', () => {
  it('shows the saved versions under Today, the named first, and only the named when asked', async () => {
    await mount()
    expect(groups().map((group) => group.title)).toEqual(['Today'])
    expect(groups()[0]!.rows).toHaveLength(2)
    act(() => studio().lockDraft('Cold open'))
    expect(groups().map((group) => group.title)).toEqual(['Named versions', 'Today'])
    expect(groups()[0]!.rows[0]).toContain('Cold open')
    // A writer's own project keeps no record of who changed what: no colours, no names.
    expect(host.querySelector('.vh-editors')).toBeNull()

    const filter = host.querySelector<HTMLInputElement>('.vh-filter input')!
    act(() => filter.click())
    expect(groups().map((group) => group.title)).toEqual(['Named versions'])
    act(() => filter.click())
    expect(groups()).toHaveLength(2)
    await expectAxeClean(host)
  })

  it('shows the page of the version picked, and offers what can be done with it', async () => {
    await mount()
    expect(host.querySelector('.ed-versions-restore')).toBeNull()
    pick('First words.')
    expect(picks.at(-1)?.kind).toBe('saved')
    expect(host.querySelector('.vh-pick[aria-pressed="true"]')).not.toBeNull()
    expect(button('Restore this version')).toBeTruthy()
    expect(button('Name this version')).toBeTruthy()
    expect(button('Say what changed')).toBeTruthy()
  })

  it('names any version, which then stands with the named ones', async () => {
    await mount()
    pick('First words.')
    act(() => button('Name this version').click())
    const field = host.querySelector<HTMLInputElement>('.ed-versions-name-input')!
    typeInto(field, 'First pass')
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    const first = studio().versions(studio().activeDocument!.id).find((version) => version.snapshot.sections[0]!.body === 'First words.')!
    expect(first.label).toBe('First pass')
    expect(groups()[0]!.title).toBe('Named versions')
  })
})

describe('Restore this version: a two-step inline confirm, not a one click', () => {
  it('does nothing on the first click, and states the true way back', async () => {
    const sectionId = await mount()
    pick('First words.')
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    expect(host.textContent).toContain('Your current draft stays one Undo (⌘Z) away.')
    expect(studio().activeDocument!.sections.find((section) => section.id === sectionId)!.body).toBe('Second words.')
    expect(restored).toBe(0)
  })

  it('restores only on the second click, as it always did, and goes back to the page', async () => {
    const sectionId = await mount()
    pick('First words.')
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    act(() => button('Restore').click())
    expect(studio().activeDocument!.sections.find((section) => section.id === sectionId)!.body).toBe('First words.')
    expect(studio().dirty).toBe(true)
    expect(studio().canUndo).toBe(true)
    expect(restored).toBe(1)
  })

  it('Cancel backs out with nothing done', async () => {
    const sectionId = await mount()
    pick('First words.')
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    act(() => button('Cancel').click())
    expect(studio().activeDocument!.sections.find((section) => section.id === sectionId)!.body).toBe('Second words.')
    expect(host.querySelector('.ed-versions-restore')).not.toBeNull()
  })

  it('Escape cancels the confirm step', async () => {
    await mount()
    pick('First words.')
    act(() => host.querySelector<HTMLButtonElement>('.ed-versions-restore')!.click())
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(host.querySelector('.ed-versions-restore-confirm')).toBeNull()
    expect(restored).toBe(0)
  })
})

/**
 * "Name this draft" IS A FORM (F4). jsdom does not implement implicit submission, so a
 * synthetic Enter proves nothing here (the Enter key is verified in a real browser, e2e);
 * what jsdom can see is everything that makes it work: the field is inside a form with a
 * submit handler, and the button really is `type="submit"`.
 */
describe('Name this draft submits, rather than watching for a key (F4)', () => {
  const field = (): HTMLInputElement => host.querySelector<HTMLInputElement>('.ed-versions-lock-input')!

  it('is a real form whose button submits it', async () => {
    await mount()
    const form = field().form
    expect(form?.className).toContain('ed-versions-lockbar')
    const submit = host.querySelector<HTMLButtonElement>('.ed-versions-lock-btn')!
    expect(submit.type).toBe('submit')
    expect(submit.form).toBe(form)
  })

  it('names the draft as typed, and falls back to the default name when blank', async () => {
    await mount()
    typeInto(field(), 'The one with the cold open')
    act(() => field().form!.requestSubmit())
    const names = () => studio().versions(studio().activeDocument!.id).map((version) => version.label)
    expect(names()).toContain('The one with the cold open')
    expect(field().value).toBe('')
    act(() => field().form!.requestSubmit())
    expect(names()).toContain('Untitled draft')
    expect(studio().notice?.text).toContain('It is at the top of Version history.')
  })
})

describe('Say what changed: the writer writes the note, the studio never does', () => {
  const note = () => studio().versions(studio().activeDocument!.id).find((version) => version.snapshot.sections[0]!.body === 'First words.')!.note

  it('opens a field on ask, and writes what was typed', async () => {
    await mount()
    pick('First words.')
    expect(host.querySelector('.ed-versions-note-field')).toBeNull()
    act(() => button('Say what changed').click())
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, 'Cut the discount from the open.')
    act(() => button('Save').click())
    expect(note()).toBe('Cut the discount from the open.')
    expect(host.querySelector('.ed-versions-note-field')).toBeNull()
    // The note shows on its version, with the offer to edit that one.
    expect(host.querySelector('.ed-versions-note-text')?.textContent).toBe('Cut the discount from the open.')
    expect(button('Edit what changed')).toBeTruthy()
  })

  it('writes nothing when the writer cancels, and clears the note when the field is submitted empty', async () => {
    await mount()
    pick('First words.')
    act(() => button('Say what changed').click())
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, 'typed, then thought better of it')
    act(() => button('Cancel').click())
    expect(note() ?? '').toBe('')
    act(() => button('Say what changed').click())
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, 'Took the second proof out.')
    act(() => button('Save').click())
    act(() => button('Edit what changed').click())
    typeInto(host.querySelector<HTMLTextAreaElement>('.ed-versions-note-field')!, '')
    act(() => button('Save').click())
    expect(note() ?? '').toBe('')
  })
})

describe('File ▸ Name this draft… asks for the field', () => {
  it('puts the caret in it once the panel is there', () => {
    const revealed = vi.fn()
    act(() => {
      root!.render(
        <StudioProvider storage={createMemoryStorage()}>
          <VersionHistoryPanel picked={null} onPick={() => undefined} onRestored={() => undefined} revealLockDraft={{ token: 1 }} onLockDraftRevealed={revealed} />
        </StudioProvider>,
      )
    })
    expect(document.activeElement).toBe(host.querySelector('.ed-versions-lock-input'))
    expect(revealed).toHaveBeenCalledOnce()
  })
})
