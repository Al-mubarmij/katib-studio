/**
 * The one positioner's arithmetic (`floatingMenu.ts`), one case per surface that goes
 * through it. Each expected number is the one that surface's own positioner gave before
 * the five became one (roadmap D-B5), so a change here is a menu that moved on screen.
 * The rendered geometry is checked in real browsers by `e2e/floating.spec.ts`.
 */
import { describe, expect, it } from 'vitest'
import { ABOVE_CARET, AT_CARET, AT_POINTER, BELOW_END, placeFloating, TOOLTIP, type Placement } from './floatingMenu'

const ROOM = { width: 1000, height: 600 }
const MENU = { width: 200, height: 300 }
const DROP_BELOW: Placement = { side: 'below', align: 'start', gap: 4, fit: true }
const FLYOUT_BESIDE: Placement = { side: 'beside', align: 'start', gap: 4, inset: -4, slide: true }
const BY_LIFTED_ROW: Placement = { side: 'below', align: 'end', gap: 8, inset: 8, flip: true, slide: true }
const box = (left: number, top: number, width = 60, height = 20) => ({ left, top, right: left + width, bottom: top + height })

describe('placeFloating', () => {
  it("a menu bar's drop hangs under its title from the start edge and takes the room below as its height", () => {
    expect(placeFloating(box(100, 10), MENU, ROOM, false, DROP_BELOW)).toEqual({ inlineStart: 100, blockStart: 34, maxBlock: 558 })
    // Right to left, the start edge is the title's right: 1000 - 560.
    expect(placeFloating(box(500, 10), MENU, ROOM, true, DROP_BELOW)).toEqual({ inlineStart: 440, blockStart: 34, maxBlock: 558 })
  })

  it('a drop taller than the room below keeps its top and never rises over its title', () => {
    const at = placeFloating(box(100, 400), MENU, ROOM, false, DROP_BELOW)
    expect(at.blockStart).toBe(424)
    expect(at.maxBlock).toBe(168)
  })

  it('a drop near the end edge comes back inside the window', () => {
    expect(placeFloating(box(900, 10), MENU, ROOM, false, DROP_BELOW).inlineStart).toBe(792)
  })

  it('a flyout opens beside its row, 4px above it, and slides up near the foot of the window', () => {
    expect(placeFloating(box(100, 100, 200), MENU, ROOM, false, FLYOUT_BESIDE)).toEqual({ inlineStart: 304, blockStart: 96 })
    expect(placeFloating(box(100, 500, 200), MENU, ROOM, false, FLYOUT_BESIDE).blockStart).toBe(292)
    // Right to left it opens to the row's left: 1000 - 500 + 4 from the right edge.
    expect(placeFloating(box(500, 100, 200), MENU, ROOM, true, FLYOUT_BESIDE).inlineStart).toBe(504)
  })

  it("a button's menu hangs with its end edge under the button's", () => {
    expect(placeFloating(box(700, 10), MENU, ROOM, false, BELOW_END)).toEqual({ inlineStart: 560, blockStart: 34, maxBlock: 558 })
    expect(placeFloating(box(700, 10), MENU, ROOM, true, BELOW_END).inlineStart).toBe(100)
  })

  it('a tooltip is centred under what it names, and above it where there is no room below', () => {
    const tip = { width: 100, height: 24 }
    expect(placeFloating(box(400, 100), tip, ROOM, false, TOOLTIP)).toEqual({ inlineStart: 380, blockStart: 124 })
    expect(placeFloating(box(400, 570), tip, ROOM, false, TOOLTIP).blockStart).toBe(542)
  })

  it('a menu at the caret opens under it, above it at the foot, and above first for a phone', () => {
    const caret = { left: 300, right: 300, top: 200, bottom: 220 }
    expect(placeFloating(caret, MENU, ROOM, false, AT_CARET)).toEqual({ inlineStart: 300, blockStart: 224, maxBlock: 368 })
    expect(placeFloating({ ...caret, top: 400, bottom: 420 }, MENU, ROOM, false, AT_CARET).blockStart).toBe(96)
    expect(placeFloating({ ...caret, top: 320, bottom: 340 }, MENU, ROOM, false, ABOVE_CARET).blockStart).toBe(16)
    // No room on either side: it stays under the caret and its height takes the bound.
    expect(placeFloating(caret, MENU, { width: 1000, height: 400 }, false, AT_CARET)).toMatchObject({ blockStart: 224, maxBlock: 168 })
  })

  it('a menu at the pointer flips to the other side of it near an edge', () => {
    const point = (x: number, y: number) => ({ left: x, right: x, top: y, bottom: y })
    expect(placeFloating(point(100, 120), MENU, ROOM, false, AT_POINTER)).toEqual({ inlineStart: 100, blockStart: 120 })
    expect(placeFloating(point(950, 500), MENU, ROOM, false, AT_POINTER)).toEqual({ inlineStart: 750, blockStart: 200 })
  })

  it("a lifted row's menu sits 8px in from the row's end, under it or over it", () => {
    const row = box(0, 100, 390, 72)
    const phone = { width: 390, height: 844 }
    expect(placeFloating(row, MENU, phone, false, BY_LIFTED_ROW)).toEqual({ inlineStart: 182, blockStart: 180 })
    expect(placeFloating(box(0, 700, 390, 72), MENU, phone, false, BY_LIFTED_ROW).blockStart).toBe(392)
  })
})
