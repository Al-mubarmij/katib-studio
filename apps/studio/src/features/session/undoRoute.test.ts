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
import { readCanvasHistory, routeRedo, routeUndo, undoPosition } from './undoRoute'

const canvas = (undoDepth: number, redoDepth = 0, forgotten = 0) => ({ undoDepth, redoDepth, forgotten })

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

  it('takes back the studio move when the canvas has nothing left to take back above it', () => {
    expect(routeUndo(canvas(0), 2)).toBe('provider')
  })

  it('counts the steps the canvas has let go of, so typing past the cap still comes first', () => {
    // Taken at 90; the canvas has since typed to 121 and cut itself back to 100.
    expect(undoPosition(canvas(100, 0, 21))).toBe(121)
    expect(routeUndo(canvas(100, 0, 21), 90)).toBe('canvas')
    expect(routeUndo(canvas(69, 31, 21), 90)).toBe('provider')
    // Taken at 15, and the typing after it can no longer be taken back by itself: neither can it.
    expect(routeUndo(canvas(0, 100, 21), 15)).toBe('none')
    // Taken at 110: a bare depth of 100 would have called the typing after it older.
    expect(routeUndo(canvas(100, 0, 21), 110)).toBe('canvas')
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

describe('reading the live handle', () => {
  it('asks the canvas, and answers null when there is none', () => {
    expect(readCanvasHistory(null)).toBeNull()
    expect(
      readCanvasHistory({
        undoDepth: () => 4,
        redoDepth: () => 2,
        forgotten: () => 0,
        land: () => false,
        goTo: () => false,
        keep: () => null,
        startBranch: () => undefined,
        undo: () => undefined,
        redo: () => undefined,
      }),
    ).toEqual({ undoDepth: 4, redoDepth: 2, forgotten: 0 })
  })
})

describe('a real run: type · swap a take · type', () => {
  /**
   * A tiny model of the two ledgers, so the ORDER can be walked rather than asserted one
   * comparison at a time. The canvas is a count of steps; the studio is a list of steps,
   * each remembering where the canvas stood before it and after it.
   */
  function timeline() {
    let depth = 0
    let forward = 0
    const past: { label: string; before: number; after: number }[] = []
    const future: { label: string; before: number; after: number }[] = []
    const goTo = (position: number) => {
      forward += depth - position
      depth = position
    }
    return {
      type(): void {
        depth += 1
        forward = 0
        future.length = 0
      },
      /** An act; `words` when it changes the writing, and so is a step of the canvas's too. */
      studio(label: string, words = false): void {
        past.push({ label, before: depth, after: depth + (words ? 1 : 0) })
        if (words) depth += 1
        forward = 0
        future.length = 0
      },
      undo(): string {
        const top = past[past.length - 1]
        const route = routeUndo(canvas(depth, forward), top?.after ?? null)
        if (route === 'canvas') {
          goTo(depth - 1)
          return 'typing'
        }
        if (route === 'provider' && top) {
          past.pop()
          future.push(top)
          goTo(top.before)
          return top.label
        }
        return 'nothing'
      },
      redo(): string {
        const next = future[future.length - 1]
        const route = routeRedo(canvas(depth, forward), next?.before ?? null)
        if (route === 'canvas') {
          goTo(depth + 1)
          return 'typing'
        }
        if (route === 'provider' && next) {
          future.pop()
          past.push(next)
          goTo(next.after)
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

  it('keeps the order whichever acts change the words, there and back', () => {
    // Every mix of six steps: typing, an act on the words, an act on nothing the page shows.
    for (let mix = 0; mix < 3 ** 6; mix += 1) {
      const t = timeline()
      const taken: string[] = []
      for (let step = 0, left = mix; step < 6; step += 1, left = Math.floor(left / 3)) {
        if (left % 3 === 0) t.type()
        else t.studio(`act ${step}`, left % 3 === 1)
        taken.push(left % 3 === 0 ? 'typing' : `act ${step}`)
      }
      expect(taken.map(() => t.undo())).toEqual([...taken].reverse())
      expect(t.undo()).toBe('nothing')
      expect(taken.map(() => t.redo())).toEqual(taken)
      expect(t.redo()).toBe('nothing')
    }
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
