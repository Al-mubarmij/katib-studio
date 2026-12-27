/**
 * MOVING A NUMBERED ROW BY HAND (ADR 0258), on the page by its number and in the strip under the
 * picture by the slide itself. The row follows the pointer and a line stands where it will go; let go,
 * and it is the caller's one act that moves it. Escape leaves everything where it was.
 *
 * A mouse lifts a row once it moves. A finger lifts it at once by a handle, and by holding still for
 * the platforms' own half second where the same finger scrolls (`held`).
 *
 * Precedent: `reference/patterns/a-carousel-slide-by-slide.md`, with the lift of
 * `reference/patterns/reordering-sections-by-drag.md`.
 */
import { LONG_PRESS_MS } from '@/shared/phone/useLongPress'

interface RowDrag {
  /** The rows of its kind, in order, the pressed one among them. */
  rows: () => readonly HTMLElement[]
  /** What a row is made of where it is more than the one element: a table's row, its cells. */
  partsOf?: (row: HTMLElement) => readonly HTMLElement[]
  /** The classes the parts are drawn under while they are in the hand. */
  look?: string
  axis: 'x' | 'y'
  /** A finger lifts it by holding still, since moving scrolls. */
  held?: boolean
  scroller: () => Element | null
  /** The row at `from` goes to the place of the row at `to`. */
  onDrop: (from: number, to: number) => void
}

const SLOP = { mouse: 4, finger: 10 }
/** How near the edge of what scrolls the rows start to go past, and how far each frame. */
const EDGE = 48
const STEP = 10

/** Where the row lifted would stand among the others, which are given by their two edges in reading
 *  order along the axis: past the middle of a row is after it. Exported for its test. */
export function placeOver(at: number, others: readonly (readonly [number, number])[]): number {
  return others.filter(([start, end]) => (start <= end ? at > (start + end) / 2 : at < (start + end) / 2)).length
}

/** From a press on a row's handle, or on the row itself. */
export function startRowDrag(press: PointerEvent, row: HTMLElement, { rows, partsOf = (one) => [one], look = '', axis, held = false, scroller, onDrop }: RowDrag): void {
  if (press.button !== 0 || !press.isPrimary) return
  const finger = press.pointerType !== 'mouse'
  const from = rows().indexOf(row)
  const point = (event: PointerEvent) => (axis === 'x' ? event.clientX : event.clientY)
  let at = point(press)
  let to = from
  let copy: HTMLElement | null = null
  let line: HTMLElement | null = null
  let frame = 0
  /** The box around everything a row is made of. */
  const boxOf = (one: HTMLElement) => {
    const boxes = partsOf(one).map((part) => part.getBoundingClientRect()).filter(({ width }) => width > 0)
    const [left, top] = [Math.min(...boxes.map((part) => part.left)), Math.min(...boxes.map((part) => part.top))]
    const [right, bottom] = [Math.max(...boxes.map((part) => part.right)), Math.max(...boxes.map((part) => part.bottom))]
    return { left, right, top, bottom, width: right - left, height: bottom - top }
  }
  const box = boxOf(row)
  const inside = axis === 'x' ? press.clientX - box.left : press.clientY - box.top

  const draw = () => {
    if (!copy || !line) return
    copy.style.setProperty(axis === 'x' ? 'left' : 'top', `${at - inside}px`)
    const others = rows().filter((other) => other !== row)
    const fromRight = axis === 'x' && getComputedStyle(row.parentElement!).direction === 'rtl'
    const edges = others.map((other) => {
      const { left, right, top, bottom } = boxOf(other)
      return axis === 'y' ? ([top, bottom] as const) : fromRight ? ([right, left] as const) : ([left, right] as const)
    })
    to = placeOver(at, edges)
    const last = edges.length - 1
    // Between two rows, half way across the space there.
    const there = to === 0 ? edges[0]![0] : to > last ? edges[last]![1] : (edges[to - 1]![1] + edges[to]![0]) / 2
    const beside = boxOf(others[Math.min(to, last)]!)
    Object.assign(line.style, axis === 'x' ? { left: `${there - 1}px`, top: `${beside.top}px`, width: '2px', height: `${beside.height}px` } : { top: `${there - 1}px`, left: `${beside.left}px`, height: '2px', width: `${beside.width}px` })
  }
  const lift = () => {
    if (from < 0 || rows().length < 2) return end()
    const parts = partsOf(row)
    const cloned = parts.map((part) => {
      const made = part.cloneNode(true) as HTMLElement
      made.removeAttribute('data-section-id')
      made.removeAttribute('id')
      const { left, top, width, height } = part.getBoundingClientRect()
      if (parts.length > 1) Object.assign(made.style, { boxSizing: 'border-box', padding: getComputedStyle(part).padding, position: 'absolute', left: `${left - box.left}px`, top: `${top - box.top}px`, width: `${width}px`, height: `${height}px` })
      return made
    })
    copy = cloned.length > 1 ? document.createElement('div') : cloned[0]!
    if (cloned.length > 1) copy.append(...cloned)
    copy.className += ` ${look} row-lifted`
    copy.inert = true
    Object.assign(copy.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })
    copy.dir = getComputedStyle(row).direction
    line = document.createElement('div')
    line.className = 'row-landing'
    // In the page's own root, where its sizes and colours are set.
    ;(row.closest('.ed-root') ?? document.body).append(copy, line)
    draw()
    frame = requestAnimationFrame(follow)
  }
  /** What scrolls follows a row held near its edge. */
  const follow = () => {
    const port = scroller()
    if (port) {
      const page = port === document.scrollingElement
      const { left, right, top, bottom } = page ? { left: 0, right: innerWidth, top: 0, bottom: innerHeight } : port.getBoundingClientRect()
      const [start, stop] = axis === 'x' ? [left, right] : [top, bottom]
      const by = at < start + EDGE ? -STEP : at > stop - EDGE ? STEP : 0
      if (by !== 0) port.scrollBy(axis === 'x' ? { left: by, behavior: 'instant' } : { top: by, behavior: 'instant' })
    }
    draw()
    frame = requestAnimationFrame(follow)
  }
  const timer = finger && held ? setTimeout(lift, LONG_PRESS_MS) : null

  const move = (event: PointerEvent) => {
    if (event.pointerId !== press.pointerId) return
    const far = Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) > (finger ? SLOP.finger : SLOP.mouse)
    if (!copy) {
      if (!far) return
      // A finger that moves before the row is up is scrolling.
      if (timer) return end()
      at = point(event)
      lift()
      return
    }
    at = point(event)
    draw()
  }
  const up = (event: PointerEvent) => {
    if (event.pointerId !== press.pointerId) return
    const lifted = copy !== null
    const landed = to
    end()
    if (!lifted) return
    // The press was a move, and not a press on what it began on.
    window.addEventListener('click', swallow, { capture: true, once: true })
    setTimeout(() => window.removeEventListener('click', swallow, true))
    if (landed !== from) onDrop(from, landed)
  }
  const swallow = (event: Event) => {
    event.preventDefault()
    event.stopPropagation()
  }
  const key = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !copy) return
    swallow(event)
    end()
  }
  // A finger with a row in it moves the row, and nothing scrolls and no menu opens under it.
  const touch = (event: TouchEvent) => {
    if (copy && event.cancelable) event.preventDefault()
  }
  const menu = (event: Event) => {
    if (finger) event.preventDefault()
  }
  function end() {
    if (timer) clearTimeout(timer)
    cancelAnimationFrame(frame)
    copy?.remove()
    line?.remove()
    copy = line = null
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
    window.removeEventListener('pointercancel', end)
    window.removeEventListener('keydown', key, true)
    window.removeEventListener('contextmenu', menu, true)
    row.removeEventListener('touchmove', touch)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', end)
  window.addEventListener('keydown', key, true)
  window.addEventListener('contextmenu', menu, true)
  row.addEventListener('touchmove', touch, { passive: false })
}
