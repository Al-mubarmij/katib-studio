import { type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { cn } from '@katib/ui'

/**
 * The studio's ONE resizable-panel splitter — shared by the Navigator, Properties,
 * Shelf and the materials pane beside the writing (ADR 0044 §8). Its record is
 * `docs/studio/reference/patterns/the-window-splitter.md` (ADR 0244 §3 made the
 * shared resizer that record's splitter for every pane).
 *
 * The WAI-ARIA APG "Window Splitter" pattern, whole:
 *
 *  - `role="separator"` stating `aria-valuenow`, `aria-valuemin` and `aria-valuemax`,
 *    named by `aria-label`, and `aria-controls` pointing at the pane it sizes — the
 *    APG's "The separator element has aria-controls referring to the primary pane."
 *  - A vertical splitter (`edge` `start`/`end`, a line dividing left/right panes)
 *    moves on ArrowLeft/ArrowRight; a horizontal one (`edge` `block-start`) on
 *    ArrowUp/ArrowDown. Home and End take the pane to its own minimum and maximum.
 *  - A double-click puts the default size back: VS Code's sash, "Double click on a
 *    sash to bring them back to the default golden ratio size." (`onDidReset`). The
 *    APG's Enter (collapse) is not here: every pane closes from its own header button
 *    and the View menu, one act and one control (the record's Differences row 5).
 *
 * `edge` names which side of the PANEL the splitter sits on — reused verbatim as the
 * `ed-resizer--start|end|block-start` modifier class — and it is also what decides the
 * arrow key's sign: a splitter on a panel's trailing edge (`end`, the Navigator's own
 * right edge) grows the panel in the same screen direction a mouse would drag it; a
 * splitter on a leading edge (`start`/`block-start` — Properties, the materials pane,
 * the Shelf) grows it in the OPPOSITE direction, exactly mirroring each caller's own
 * pointer-drag math in `EditorPage`.
 *
 * The splitter is always a SIBLING of the pane's scrolling body, never inside it: the
 * pane itself does not scroll, so `inset-block: 0` spans its whole height at every
 * scroll position (the record's Differences row 2; VS Code's sash is a sibling of the
 * panes, never a child of one).
 */
const STEP = 16

interface ResizerProps {
  edge: 'start' | 'end' | 'block-start'
  label: string
  value: number
  min: number
  max: number
  /** The size a double-click puts back — the pane's own default. */
  defaultValue: number
  /** The id of the pane this divider sizes (the APG's primary pane). */
  controls: string
  onChange: (next: number) => void
  onResizeStart: (e: ReactPointerEvent<HTMLDivElement>) => void
}

export function Resizer({ edge, label, value, min, max, defaultValue, controls, onChange, onResizeStart }: ResizerProps) {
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
      aria-controls={controls}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={onResizeStart}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onChange(clamp(defaultValue))}
    />
  )
}
