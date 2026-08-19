import { type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { cn } from '@katib/ui'

/**
 * The studio's ONE resizable-panel splitter — shared by the Navigator, Properties,
 * Shelf and Materials-beside-the-script docks. Before this, four near-identical
 * `role="separator"` divs each carried only a pointer-drag handler: draggable by
 * mouse, but with no `tabIndex` a keyboard user could never reach one, and with no
 * `aria-valuenow` a screen reader had no size to report even if they had.
 *
 * The WAI-ARIA "Window Splitter" pattern: a vertical splitter (`edge` `start`/`end`, a
 * line dividing left/right panes) resizes on ArrowLeft/ArrowRight; a horizontal
 * splitter (`edge` `block-start`, a line dividing top/bottom panes) resizes on
 * ArrowUp/ArrowDown. Home/End jump to the panel's own minimum and maximum.
 *
 * `edge` names which side of the PANEL the splitter sits on — reused verbatim as the
 * existing `ed-resizer--start|end|block-start` modifier class — and it is also what
 * decides the arrow key's sign: a splitter on a panel's trailing edge (`end`, the
 * Navigator's own right edge) grows the panel in the same screen direction a mouse
 * would drag it; a splitter on a leading edge (`start`/`block-start` — Properties,
 * the Materials pane, the Shelf) grows it in the OPPOSITE direction, exactly mirroring
 * each caller's own pointer-drag math in `EditorPage`.
 */
const STEP = 16

interface ResizerProps {
  edge: 'start' | 'end' | 'block-start'
  label: string
  value: number
  min: number
  max: number
  onChange: (next: number) => void
  onResizeStart: (e: ReactPointerEvent<HTMLDivElement>) => void
}

export function Resizer({ edge, label, value, min, max, onChange, onResizeStart }: ResizerProps) {
  const orientation = edge === 'block-start' ? 'horizontal' : 'vertical'
  const grow = edge === 'end' ? 1 : -1
  const clamp = (n: number) => Math.min(max, Math.max(min, n))

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const forwardKey = orientation === 'horizontal' ? 'ArrowDown' : 'ArrowRight'
    const backwardKey = orientation === 'horizontal' ? 'ArrowUp' : 'ArrowLeft'
    if (event.key === forwardKey) onChange(clamp(value + grow * STEP))
    else if (event.key === backwardKey) onChange(clamp(value - grow * STEP))
    else if (event.key === 'Home') onChange(min)
    else if (event.key === 'End') onChange(max)
    else return
    event.preventDefault()
  }

  return (
    // This IS the WAI-ARIA Window Splitter that ADR 0044's finding 8 shipped as the one
    // implementation the four docks share. `separator` sits in the rule's
    // non-interactive table, but a splitter is operable by definition — which is what
    // the tabIndex and arrow keys below exist for.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      className={cn('ed-resizer', `ed-resizer--${edge}`)}
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={onResizeStart}
      onKeyDown={onKeyDown}
    />
  )
}
