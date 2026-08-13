import { describe, expect, it } from 'vitest'
import { isCurrentPassageTarget, parseSavedLayout } from './EditorPage'
import { createDocument } from '@katib/core'
import { listFormats } from '@katib/packs'

describe('saved workspace compatibility', () => {
  it('accepts the old binder and preview fields while restoring only the live layout', () => {
    const restored = parseSavedLayout({
      showBinder: false,
      showProperties: true,
      showShelf: true,
      leftWidth: 250,
      rightWidth: 340,
      shelfHeight: 220,
      navigatorTab: 'materials',
      propertiesTab: 'history',
      shelfTab: 'rhythm',
      previewCanvas: false,
    })

    expect(restored).toEqual({
      showNavigator: false,
      showProperties: true,
      showShelf: true,
      leftWidth: 250,
      rightWidth: 340,
      shelfHeight: 220,
      navigatorTab: 'materials',
      propertiesTab: 'history',
      shelfTab: 'rhythm',
    })
    expect(restored).not.toHaveProperty('previewCanvas')
  })
})

describe('pending passage target validity', () => {
  it('invalidates a target when its owner disappears or its exact manuscript words change', () => {
    const document = createDocument(listFormats()[0]!, { id: 'doc' })
    document.sections[0]!.body = 'before rainfall after'
    const target = { sectionId: document.sections[0]!.id, start: 7, end: 15, quote: 'rainfall' }
    expect(isCurrentPassageTarget(document, target)).toBe(true)

    const edited = structuredClone(document)
    edited.sections[0]!.body = 'before snowfall after'
    expect(isCurrentPassageTarget(edited, target)).toBe(false)

    const removed = { ...document, sections: document.sections.slice(1) }
    expect(isCurrentPassageTarget(removed, target)).toBe(false)
  })
})
