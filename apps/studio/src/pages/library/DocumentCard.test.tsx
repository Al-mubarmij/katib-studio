import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { type DocumentSummary } from '@katib/core'
import { DocumentCard } from './DocumentCard'

/**
 * One Library row's markup carries the type system's role classes (2026-08-17): the
 * title is `.w-subject` (what the row is ABOUT), the meta line is `.w-meta` (a fact
 * about the row), and the format tag is `.w-stamp.w-stamp--accent` (the kind column —
 * the accent variant because the format is exactly the thing a writer scanning the
 * Library is looking for). Nothing here asserts a computed size or color: jsdom applies
 * no stylesheet, so that would pass whatever the CSS says. What a unit CAN and must pin
 * is that the component still puts the class on the element at all.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function renderCard(doc: DocumentSummary): HTMLElement {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <ul>
        <DocumentCard
          doc={doc}
          formatLabel="Video script"
          onOpen={() => undefined}
          onRename={() => undefined}
          onDuplicate={() => undefined}
          onDelete={() => undefined}
        />
      </ul>,
    ),
  )
  return host
}

describe('a Library row’s type roles', () => {
  it('marks the title as the row’s subject', () => {
    const node = renderCard({
      id: 'doc',
      title: 'Rome’s roads',
      formatId: 'format.long-video',
      status: 'draft',
      updatedAt: '2026-08-17T00:00:00.000Z',
      wordCount: 900,
    })
    const title = node.querySelector('.doc-title')
    expect(title?.classList.contains('w-subject')).toBe(true)
    expect(title?.textContent).toBe('Rome’s roads')
  })

  it('marks the meta line as a fact about the row, and the format tag as its stamp', () => {
    const node = renderCard({
      id: 'doc',
      title: 'Rome’s roads',
      formatId: 'format.long-video',
      status: 'draft',
      updatedAt: '2026-08-17T00:00:00.000Z',
      wordCount: 900,
    })
    expect(node.querySelector('.doc-meta-btn')?.classList.contains('w-meta')).toBe(true)
    const tag = node.querySelector('.tag')
    expect(tag?.classList.contains('w-stamp')).toBe(true)
    expect(tag?.classList.contains('w-stamp--accent')).toBe(true)
    expect(tag?.textContent).toBe('Video script')
  })

  it('switches the title to the same subject role while being renamed in place', () => {
    const node = renderCard({
      id: 'doc',
      title: 'Rome’s roads',
      formatId: 'format.long-video',
      status: 'draft',
      updatedAt: '2026-08-17T00:00:00.000Z',
      wordCount: 900,
    })
    act(() => {
      node.querySelector<HTMLButtonElement>('[aria-label="Rename Rome’s roads"]')?.click()
    })
    const input = node.querySelector<HTMLInputElement>('.doc-title-input')
    expect(input?.classList.contains('w-subject')).toBe(true)
  })
})
