import { describe, expect, it } from 'vitest'
import {
  BESIDE_MAX,
  BESIDE_MIN,
  NO_DOCK_GIVES_WAY,
  besideMaxOnStage,
  besideWidthOnStage,
  docksGivingWay,
  readingFloorPx,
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
