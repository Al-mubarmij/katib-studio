import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type DocumentVersion, type StudioDocument } from '@katib/core'
import { VersionComparisonLens } from './VersionComparisonLens'
import { VersionsTab } from './VersionsTab'

let root: Root | null = null
let host: HTMLElement | null = null
afterEach(() => { act(() => root?.unmount()); root = null; host?.remove(); host = null })

function version(id: string, title: string, body: string): DocumentVersion {
  const snapshot: StudioDocument = { id: 'doc', title: 'Piece', formatId: 'test', status: 'draft', sections: [{ id: 'section', title, body }], createdAt: '2026-01-01', updatedAt: '2026-01-01' }
  return { id, docId: 'doc', label: `Save ${id}`, createdAt: `2026-01-0${id === 'a' ? 1 : 2}`, wordCount: 2, note: '', snapshot }
}

/** An unnamed auto-save — `label` defaults to the raw `createdAt` string (`isMilestone`
 *  reads exactly this to tell the two apart). */
function autoSave(id: string, title: string, body: string): DocumentVersion {
  const createdAt = `2026-01-0${id === 'a' ? 1 : 2}T00:00:00.000Z`
  const snapshot: StudioDocument = { id: 'doc', title: 'Piece', formatId: 'test', status: 'draft', sections: [{ id: 'section', title, body }], createdAt: '2026-01-01', updatedAt: '2026-01-01' }
  return { id, docId: 'doc', label: createdAt, createdAt, wordCount: 2, note: '', snapshot }
}

describe('read-only History comparison', () => {
  it('renders A/B facts and original mixed-direction additions/deletions without editing controls', () => {
    const markup = renderToStaticMarkup(<VersionComparisonLens before={version('a', 'مشهد ١٢', 'قبل 42')} after={version('b', 'مشهد 12', 'بعد ٤٢')} onReturn={() => undefined} />)
    const view = document.createElement('div')
    view.innerHTML = markup
    expect(view.textContent).toContain('Read-only comparison')
    expect(view.textContent).toContain('Save a')
    expect(view.textContent).toContain('Save b')
    expect(view.textContent).toContain('١٢')
    expect(view.textContent).toContain('12')
    expect(view.textContent).toContain('42')
    expect(view.textContent).toContain('٤٢')
    expect(view.querySelectorAll('input, textarea, [contenteditable="true"]')).toHaveLength(0)
  })

  it('keeps each semantic insertion and deletion as a complete grapheme', () => {
    const markup = renderToStaticMarkup(<VersionComparisonLens before={version('a', 'Title', 'Start 👩🏽‍💻 end')} after={version('b', 'Title', 'Start 👨🏻‍🚀 end')} onReturn={() => undefined} />)
    const view = document.createElement('div')
    view.innerHTML = markup
    expect([...view.querySelectorAll('del')].map((node) => node.textContent)).toEqual(['👩🏽‍💻'])
    expect([...view.querySelectorAll('ins')].map((node) => node.textContent)).toEqual(['👨🏻‍🚀'])
  })

  it('shows a milestone’s own name, but never a plain auto-save’s raw timestamp twice (P10, ADR 0096)', () => {
    const markup = renderToStaticMarkup(
      <VersionComparisonLens
        before={version('a', 'Title', 'one')}
        after={autoSave('b', 'Title', 'two')}
        onReturn={() => undefined}
      />,
    )
    const view = document.createElement('div')
    view.innerHTML = markup
    const facts = [...view.querySelectorAll('.ed-version-compare-fact')]
    expect(facts).toHaveLength(2)
    // A: a named milestone — its own name shows.
    expect(facts[0]!.querySelector('span[dir="auto"]')?.textContent).toBe('Save a')
    // B: a plain auto-save — `label` is the raw ISO `createdAt`, and printing it
    // unconditionally used to show that machine string on one line and the SAME
    // moment humanised (`toLocaleString()`) one line below it. No raw label at all now.
    expect(facts[1]!.querySelector('span[dir="auto"]')).toBeNull()
    expect(facts[1]!.querySelector('time')).not.toBeNull()
  })

  it('requires two distinct History selections and exposes them as A then B', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement('div')
    document.body.append(host)
    const a = version('a', 'A', 'one')
    const b = version('b', 'B', 'two')
    let selection: string[] = []
    const onCompare = vi.fn()
    const render = () => root?.render(<VersionsTab versions={[b, a]} comparisonSelection={selection} onComparisonSelectionChange={(next) => { selection = next; render() }} onCompare={onCompare} onRestore={() => undefined} onRename={() => undefined} onDescribe={() => undefined} onLock={() => undefined} />)
    root = createRoot(host)
    act(render)
    const compare = () => host?.querySelector<HTMLButtonElement>('.ed-versions-compare-btn')
    expect(compare()?.disabled).toBe(true)
    const choices = () => [...(host?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]') ?? [])]
    act(() => choices()[0]?.click())
    expect(host.textContent).toContain('A: Save b')
    expect(compare()?.disabled).toBe(true)
    act(() => choices()[1]?.click())
    expect(host.textContent).toContain('B: Save a')
    expect(compare()?.disabled).toBe(false)
    act(() => compare()?.click())
    expect(onCompare).toHaveBeenCalledOnce()
  })
})
