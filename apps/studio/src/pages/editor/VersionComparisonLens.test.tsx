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
  return { id, docId: 'doc', label: `Save ${id}`, createdAt: `2026-01-0${id === 'a' ? 1 : 2}`, wordCount: 2, snapshot }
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

  it('requires two distinct History selections and exposes them as A then B', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement('div')
    document.body.append(host)
    const a = version('a', 'A', 'one')
    const b = version('b', 'B', 'two')
    let selection: string[] = []
    const onCompare = vi.fn()
    const render = () => root?.render(<VersionsTab versions={[b, a]} comparisonSelection={selection} onComparisonSelectionChange={(next) => { selection = next; render() }} onCompare={onCompare} onRestore={() => undefined} onRename={() => undefined} onLock={() => undefined} />)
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
