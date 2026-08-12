/**
 * One timeline out of two ledgers, checked (ADR 0014 stage 3).
 *
 * The rule these tests pin is the writer-facing one: ⌘Z takes back the LAST thing that
 * happened, whether that was typed in the canvas or done outside it — and redo puts them
 * back in the order they were taken. If this ever drifts, the studio grows a second
 * history the writer can feel but cannot see, which is exactly what stage 3 set out to
 * prevent.
 *
 * The walkthrough at the bottom is the scenario from the ADR, step by step.
 */
import { describe, expect, it } from 'vitest'
import { anyRedo, anyUndo, readCanvasHistory, routeRedo, routeUndo } from './undoRoute'

const canvas = (undoDepth: number, redoDepth = 0) => ({ undoDepth, redoDepth })

describe('routing an undo', () => {
  it('goes nowhere when neither ledger has anything', () => {
    expect(routeUndo(canvas(0), null)).toBe('none')
    expect(routeUndo(null, null)).toBe('none')
  })

  it('goes to the canvas when only the canvas has something', () => {
    expect(routeUndo(canvas(2), null)).toBe('canvas')
  })

  it('goes to the studio when only the studio has something', () => {
    expect(routeUndo(canvas(0), 0)).toBe('provider')
    expect(routeUndo(null, 3)).toBe('provider')
  })

  it('takes back the typing when the writer typed after the last studio move', () => {
    // The swap happened when the canvas was 1 deep; the canvas is 2 deep now.
    expect(routeUndo(canvas(2), 1)).toBe('canvas')
  })

  it('takes back the studio move when nothing has been typed since', () => {
    expect(routeUndo(canvas(1), 1)).toBe('provider')
  })

  it('prefers the studio when the canvas has been undone past that step', () => {
    // Only reachable after a canvas remount (its history starts again at zero).
    expect(routeUndo(canvas(0), 2)).toBe('provider')
  })
})

describe('routing a redo', () => {
  it('goes nowhere when nothing was taken back', () => {
    expect(routeRedo(canvas(0, 0), null)).toBe('none')
    expect(routeRedo(null, null)).toBe('none')
  })

  it('puts back the canvas step when it is the older of the two', () => {
    // The studio step sits at depth 1, so the typing that took the canvas from 0 to 1
    // has to go back first.
    expect(routeRedo(canvas(0, 2), 1)).toBe('canvas')
  })

  it('puts back the studio step once the canvas is level with it again', () => {
    expect(routeRedo(canvas(1, 1), 1)).toBe('provider')
  })

  it('falls to whichever ledger actually has something', () => {
    expect(routeRedo(canvas(0, 0), 2)).toBe('provider')
    expect(routeRedo(canvas(3, 1), null)).toBe('canvas')
  })
})

describe('what the Edit menu greys out on', () => {
  it('says yes when either ledger can move', () => {
    expect(anyUndo(canvas(1), false)).toBe(true)
    expect(anyUndo(canvas(0), true)).toBe(true)
    expect(anyRedo(canvas(0, 1), false)).toBe(true)
    expect(anyRedo(canvas(0, 0), true)).toBe(true)
  })

  it('says no only when both are empty', () => {
    expect(anyUndo(canvas(0), false)).toBe(false)
    expect(anyRedo(canvas(0, 0), false)).toBe(false)
    expect(anyUndo(null, false)).toBe(false)
    expect(anyRedo(null, false)).toBe(false)
  })
})

describe('reading the live handle', () => {
  it('asks the canvas, and answers null when there is none', () => {
    expect(readCanvasHistory(null)).toBeNull()
    expect(
      readCanvasHistory({
        undoDepth: () => 4,
        redoDepth: () => 2,
        startBranch: () => undefined,
        undo: () => undefined,
        redo: () => undefined,
      }),
    ).toEqual({ undoDepth: 4, redoDepth: 2 })
  })
})

describe('a real run: type · swap a take · type', () => {
  /**
   * A tiny model of the two ledgers, so the ORDER can be walked rather than asserted one
   * comparison at a time. The canvas is a count of steps; the studio is a list of steps,
   * each remembering the canvas depth it happened at.
   */
  function timeline() {
    let depth = 0
    let forward = 0
    const past: { label: string; at: number }[] = []
    const future: { label: string; at: number }[] = []
    return {
      type(): void {
        depth += 1
        forward = 0
        future.length = 0
      },
      studio(label: string): void {
        past.push({ label, at: depth })
        forward = 0
        future.length = 0
      },
      undo(): string {
        const top = past[past.length - 1]
        const route = routeUndo({ undoDepth: depth, redoDepth: forward }, top?.at ?? null)
        if (route === 'canvas') {
          depth -= 1
          forward += 1
          return 'typing'
        }
        if (route === 'provider' && top) {
          past.pop()
          future.push(top)
          return top.label
        }
        return 'nothing'
      },
      redo(): string {
        const next = future[future.length - 1]
        const route = routeRedo({ undoDepth: depth, redoDepth: forward }, next?.at ?? null)
        if (route === 'canvas') {
          depth += 1
          forward -= 1
          return 'typing'
        }
        if (route === 'provider' && next) {
          future.pop()
          past.push(next)
          return next.label
        }
        return 'nothing'
      },
    }
  }

  it('walks back through everything in the order it happened', () => {
    const t = timeline()
    t.type() // a run of typing
    t.studio('take swap')
    t.type() // more typing
    expect([t.undo(), t.undo(), t.undo(), t.undo()]).toEqual([
      'typing',
      'take swap',
      'typing',
      'nothing',
    ])
  })

  it('puts them back in the same order, oldest first', () => {
    const t = timeline()
    t.type()
    t.studio('take swap')
    t.type()
    t.undo()
    t.undo()
    t.undo()
    expect([t.redo(), t.redo(), t.redo(), t.redo()]).toEqual([
      'typing',
      'take swap',
      'typing',
      'nothing',
    ])
  })

  it('interleaves several of each', () => {
    const t = timeline()
    t.studio('add section')
    t.type()
    t.studio('restore version')
    t.studio('mark for reel')
    t.type()
    expect([t.undo(), t.undo(), t.undo(), t.undo(), t.undo()]).toEqual([
      'typing',
      'mark for reel',
      'restore version',
      'typing',
      'add section',
    ])
  })
})
