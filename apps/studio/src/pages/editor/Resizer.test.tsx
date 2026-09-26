import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Resizer } from './Resizer'

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
})

function mount(props: Partial<Parameters<typeof Resizer>[0]> = {}) {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  const onChange = vi.fn()
  act(() => {
    root?.render(
      <Resizer
        edge="end"
        label="Resize navigator"
        value={200}
        min={100}
        max={400}
        defaultValue={232}
        controls="ed-navigator"
        onChange={onChange}
        onResizeStart={() => undefined}
        {...props}
      />,
    )
  })
  const el = container.querySelector<HTMLDivElement>('[role="separator"]')!
  return { el, onChange }
}

const press = (el: HTMLElement, key: string) => {
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  })
}

describe('Resizer — accessibility audit finding: four splitters, no tabIndex, no aria-valuenow', () => {
  it('is a real tab stop and states its current size, in both directions', () => {
    const { el } = mount({ value: 250, min: 100, max: 400 })
    expect(el.tabIndex).toBe(0)
    expect(el.getAttribute('aria-valuenow')).toBe('250')
    expect(el.getAttribute('aria-valuemin')).toBe('100')
    expect(el.getAttribute('aria-valuemax')).toBe('400')
  })

  it('a vertical splitter (edge "end") resizes on ArrowRight/ArrowLeft, growing on Right', () => {
    const { el, onChange } = mount({ edge: 'end', value: 200, min: 100, max: 400 })
    expect(el.getAttribute('aria-orientation')).toBe('vertical')
    press(el, 'ArrowRight')
    expect(onChange).toHaveBeenLastCalledWith(216)
    press(el, 'ArrowLeft')
    expect(onChange).toHaveBeenLastCalledWith(184)
  })

  /**
   * `edge: 'start'` sits on the panel's LEADING edge (Properties, the Materials pane) —
   * the same panel dragged in the same screen direction SHRINKS rather than grows, so
   * the arrow-key sign has to flip too, or a keyboard user's Right arrow would shrink
   * the panel a mouse-dragging user's rightward drag just grew.
   */
  it('a vertical splitter on a leading edge ("start") grows on ArrowLeft instead', () => {
    const { el, onChange } = mount({ edge: 'start', value: 300, min: 260, max: 460 })
    press(el, 'ArrowLeft')
    expect(onChange).toHaveBeenLastCalledWith(316)
    press(el, 'ArrowRight')
    expect(onChange).toHaveBeenLastCalledWith(284)
  })

  it('a horizontal splitter (edge "block-start", the shelf) resizes on ArrowUp/ArrowDown', () => {
    const { el, onChange } = mount({ edge: 'block-start', value: 200, min: 120, max: 420 })
    expect(el.getAttribute('aria-orientation')).toBe('horizontal')
    press(el, 'ArrowUp')
    expect(onChange).toHaveBeenLastCalledWith(216)
    press(el, 'ArrowDown')
    expect(onChange).toHaveBeenLastCalledWith(184)
    // The orthogonal keys do nothing to a horizontal splitter.
    press(el, 'ArrowRight')
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('Home and End jump straight to the panel’s own minimum and maximum', () => {
    const { el, onChange } = mount({ value: 250, min: 100, max: 400 })
    press(el, 'Home')
    expect(onChange).toHaveBeenLastCalledWith(100)
    press(el, 'End')
    expect(onChange).toHaveBeenLastCalledWith(400)
  })

  it('clamps at both ends rather than calling onChange past them', () => {
    const { el, onChange } = mount({ edge: 'end', value: 396, min: 100, max: 400 })
    press(el, 'ArrowRight')
    expect(onChange).toHaveBeenLastCalledWith(400)
  })

  /**
   * The APG window splitter's last required attribute: "The separator element has
   * aria-controls referring to the primary pane." (ADR 0244 §3, `the-window-splitter.md`
   * Differences row 1). Missing on all four splitters before.
   */
  it('names the pane it sizes with aria-controls', () => {
    const { el } = mount({ controls: 'mr-pane' })
    expect(el.getAttribute('aria-controls')).toBe('mr-pane')
  })

  /**
   * VS Code's sash: "Double click on a sash to bring them back to the default golden
   * ratio size." (`the-window-splitter.md` row 6, Differences row 6). The default is held
   * inside the pane's own bounds, so a default above a narrowed maximum lands on the
   * maximum rather than past it.
   */
  it('a double-click puts the default size back, inside the bounds', () => {
    const { el, onChange } = mount({ value: 350, min: 100, max: 400, defaultValue: 232 })
    act(() => {
      el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    expect(onChange).toHaveBeenLastCalledWith(232)

    act(() => root?.unmount())
    root = null
    container?.remove()
    const narrowed = mount({ value: 300, min: 288, max: 342, defaultValue: 416 })
    act(() => {
      narrowed.el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    })
    expect(narrowed.onChange).toHaveBeenLastCalledWith(342)
  })

  it('still carries the class the pointer-drag CSS and cursor rely on', () => {
    const { el } = mount({ edge: 'block-start' })
    expect(el.className).toContain('ed-resizer')
    expect(el.className).toContain('ed-resizer--block-start')
  })
})
