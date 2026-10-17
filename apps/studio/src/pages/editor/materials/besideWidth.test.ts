import { describe, expect, it } from 'vitest'
import {
  BESIDE_MAX,
  BESIDE_MIN,
  NO_DOCK_GIVES_WAY,
  besideMaxOnStage,
  besideWidthOnStage,
  docksGivingWay,
  readingFloorPx,
  inspectorDocksOnTablet,
  tabletPanelsGivingWay,
} from './besideWidth'

/**
 * The pane's room on the stage (ADR 0244 §3), measured the way the journey measured the
 * owner's desk: 1440px less both docks at their defaults (232 + 322) is an 886px stage,
 * and the writing's floor is 34rem = 544px.
 */
describe('the room the stage gives the pane beside the writing', () => {
  it('is what the stage leaves above the writing\'s floor, at the owner\'s desk', () => {
    expect(besideMaxOnStage(886, 16)).toBe(886 - 544)
  })

  it('never passes the pane\'s own ceiling on a wide stage', () => {
    expect(besideMaxOnStage(2400, 16)).toBe(BESIDE_MAX)
  })

  it('never drops under the pane\'s floor (the writing yields below its own instead)', () => {
    expect(besideMaxOnStage(700, 16)).toBe(BESIDE_MIN)
  })

  it('follows the root size, since the writing\'s floor is in rem', () => {
    expect(besideMaxOnStage(1000, 20)).toBe(1000 - 680)
  })

  it('leaves the ceiling as it is on a stage not yet measured', () => {
    expect(besideMaxOnStage(0, 16)).toBe(BESIDE_MAX)
  })

  it('draws the writer\'s width when it fits, and the room when it does not', () => {
    expect(besideWidthOnStage(320, 886, 16)).toBe(320)
    expect(besideWidthOnStage(416, 886, 16)).toBe(342)
    expect(besideWidthOnStage(416, 1400, 16)).toBe(416)
  })
})

/**
 * The docks that give way (ADR 0244 §3, the rework), at the three desks ADR 0246 checks
 * with both docks at their defaults (the Navigator 232px, Properties 322px), at the
 * standard reading size (18px) and a 16px root.
 */
describe('the side docks give way so the source is read beside the writing', () => {
  const navigator = { width: 232, kept: false }
  const properties = { width: 322, kept: false }
  const floor = readingFloorPx(18)

  it('reads 45 characters of the reading face at the reading size, and its padding', () => {
    expect(floor).toBe(385)
    expect(readingFloorPx(20)).toBe(424)
    expect(readingFloorPx(22)).toBe(463)
  })

  it('at 1315 with both docks open, the Navigator gives way and Properties stays', () => {
    // 1315 − 232 − 322 = 761 < 544 + 385; without the Navigator, 993 holds both.
    expect(docksGivingWay(1315, navigator, properties, floor, 16)).toEqual({ navigator: true, properties: false })
  })

  it('at 1440 and at 1280, the Navigator gives way and Properties stays', () => {
    expect(docksGivingWay(1440, navigator, properties, floor, 16)).toEqual({ navigator: true, properties: false })
    expect(docksGivingWay(1280, navigator, properties, floor, 16)).toEqual({ navigator: true, properties: false })
  })

  it('on a wide desk nothing gives way', () => {
    expect(docksGivingWay(1920, navigator, properties, floor, 16)).toEqual(NO_DOCK_GIVES_WAY)
  })

  it('when the room is still short without the Navigator, Properties gives way after it', () => {
    // 1100 − 322 = 778 < 544 + 385.
    expect(docksGivingWay(1100, navigator, properties, floor, 16)).toEqual({ navigator: true, properties: true })
  })

  it('a dock the writer brought back is kept, and never hides the other in its place', () => {
    expect(docksGivingWay(1315, { width: 232, kept: true }, properties, floor, 16)).toEqual(NO_DOCK_GIVES_WAY)
    // Properties brought back where the Navigator had already gone: the Navigator stays gone.
    expect(docksGivingWay(1100, navigator, { width: 322, kept: true }, floor, 16)).toEqual({
      navigator: true,
      properties: false,
    })
  })

  it('a dock the writer hid is not counted, and a pane the writer narrowed needs less room', () => {
    expect(docksGivingWay(1315, null, properties, floor, 16)).toEqual(NO_DOCK_GIVES_WAY)
    expect(docksGivingWay(1440, navigator, properties, 300, 16)).toEqual(NO_DOCK_GIVES_WAY)
  })

  it('follows the root size, and a body not yet measured gives way to nothing', () => {
    // At a 20px root the writing's floor is 680: 1440 − 322 = 1118 still holds 680 + 385.
    expect(docksGivingWay(1440, navigator, properties, floor, 20)).toEqual({ navigator: true, properties: false })
    expect(docksGivingWay(0, navigator, properties, floor, 16)).toEqual(NO_DOCK_GIVES_WAY)
  })
})

describe("a tablet's panels (ADR 0247 point 8; the tablet design, Part 3.2)", () => {
  const FLOOR = readingFloorPx(18)
  const NAV = 232
  const PROPS = 322

  it('the Inspector docks while the page keeps its 45-character line beside it: from 707 at the defaults', () => {
    expect(FLOOR).toBe(385)
    expect(inspectorDocksOnTablet(706, PROPS, FLOOR)).toBe(false)
    expect(inspectorDocksOnTablet(707, PROPS, FLOOR)).toBe(true)
    // Half of a 13-inch screen is a sheet; an upright mini and an upright 11-inch dock.
    expect(inspectorDocksOnTablet(678, PROPS, FLOOR)).toBe(false)
    expect(inspectorDocksOnTablet(744, PROPS, FLOOR)).toBe(true)
    expect(inspectorDocksOnTablet(834, PROPS, FLOOR)).toBe(true)
    // A body not yet measured docks nothing.
    expect(inspectorDocksOnTablet(0, PROPS, FLOOR)).toBe(false)
  })

  const nav = (shown = true, width = NAV) => ({ width, shown })
  const props = (shown = true, width = PROPS) => ({ width, shown })

  it('both side panels stand from 939 at the defaults', () => {
    expect(tabletPanelsGivingWay(939, nav(), props(), FLOOR, 'navigator')).toEqual({ navigator: false, properties: false })
    expect(tabletPanelsGivingWay(1194, nav(), props(), FLOOR, 'properties')).toEqual({ navigator: false, properties: false })
  })

  it('under that the panel opened last stays and the other gives way', () => {
    expect(tabletPanelsGivingWay(938, nav(), props(), FLOOR, 'navigator')).toEqual({ navigator: false, properties: true })
    expect(tabletPanelsGivingWay(834, nav(), props(), FLOOR, 'properties')).toEqual({ navigator: true, properties: false })
  })

  it('hiding the sidebar never opens an Inspector the writer did not ask for', () => {
    expect(tabletPanelsGivingWay(834, nav(false), props(), FLOOR, 'navigator')).toEqual({ navigator: false, properties: true })
    // Opened by hand it stands, with the sidebar hidden or not.
    expect(tabletPanelsGivingWay(834, nav(false), props(), FLOOR, 'properties')).toEqual({ navigator: false, properties: false })
    // The Inspector closed: the sidebar is back.
    expect(tabletPanelsGivingWay(834, nav(), props(false), FLOOR, 'properties')).toEqual({ navigator: false, properties: false })
  })

  it('where the writer opened the Inspector and the page cannot keep both, the sidebar floats over the page', () => {
    // The page passes the sidebar as shown: `navigator: true` is the sidebar over the page.
    for (const width of [707, 744, 820, 834, 938]) {
      expect(tabletPanelsGivingWay(width, nav(), props(), FLOOR, 'properties')).toEqual({ navigator: true, properties: false })
    }
    // An Inspector the studio opened by itself waits, and the sidebar docks.
    expect(tabletPanelsGivingWay(820, nav(), props(), FLOOR, 'navigator')).toEqual({ navigator: false, properties: true })
    // From 939 both dock, and the Inspector closed leaves the sidebar docked.
    expect(tabletPanelsGivingWay(939, nav(), props(), FLOOR, 'properties')).toEqual({ navigator: false, properties: false })
    expect(tabletPanelsGivingWay(820, nav(), props(false), FLOOR, 'properties')).toEqual({ navigator: false, properties: false })
    // A sidebar the writer narrowed to 200 docks beside the Inspector sooner: 200 + 322 + 385.
    expect(tabletPanelsGivingWay(907, nav(true, 200), props(), FLOOR, 'properties')).toEqual({ navigator: false, properties: false })
    expect(tabletPanelsGivingWay(906, nav(true, 200), props(), FLOOR, 'properties')).toEqual({ navigator: true, properties: false })
  })

  it("the widths move with the writer's own", () => {
    // Narrower panels fit sooner: 200 + 240 + 385 = 825.
    expect(tabletPanelsGivingWay(834, nav(true, 200), props(true, 240), FLOOR, 'navigator')).toEqual({ navigator: false, properties: false })
  })

  it('beside a material the Navigator gives way first, then the Inspector, as on the desk', () => {
    expect(tabletPanelsGivingWay(1194, nav(), props(), FLOOR, 'navigator', 385)).toEqual({ navigator: true, properties: false })
    expect(tabletPanelsGivingWay(981, nav(), props(), FLOOR, 'navigator', 385)).toEqual({ navigator: true, properties: true })
    expect(tabletPanelsGivingWay(1366, nav(), props(), FLOOR, 'navigator', 385)).toEqual({ navigator: false, properties: false })
  })
})
