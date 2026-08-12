import { describe, expect, it } from 'vitest'
import { parseSavedLayout } from './EditorPage'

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
