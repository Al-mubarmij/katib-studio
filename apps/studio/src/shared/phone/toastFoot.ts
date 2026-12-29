/**
 * A BAR AT THE FOOT OF A PHONE'S SCREEN, WHICH A NOTICE STANDS OVER AND NEVER COVERS (the phone
 * design's §3.11: 8px above the bar on the keyboard; M3 moves a snackbar up past a docked bar). The
 * bars differ in height and one of them wraps, so each is measured: `ref={toastFoot}` on the bar,
 * and `noticeToast.css` reads the tallest one standing. At the desk a page's own foot stands on the status
 * bar (a count's answers, Hand off's buttons), so that is under the notice too.
 */
const bars = new Set<HTMLElement>()

function measure(): void {
  const status = document.querySelector<HTMLElement>('.ed-statusbar')
  const under = (bar: HTMLElement) => (status && bar.getBoundingClientRect().bottom <= status.getBoundingClientRect().top + 1 ? status.offsetHeight : 0)
  const height = Math.max(0, ...[...bars].map((bar) => bar.offsetHeight + under(bar)))
  // On the notice's own box, there from the first render: on the root it would restyle the whole page.
  const style = document.querySelector<HTMLElement>('.toast-region')?.style
  if (height > 0) style?.setProperty('--toast-foot', `${height}px`)
  else style?.removeProperty('--toast-foot')
}

export function toastFoot(bar: HTMLElement | null): (() => void) | undefined {
  if (!bar) return undefined
  bars.add(bar)
  const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
  watch?.observe(bar)
  measure()
  return () => {
    watch?.disconnect()
    bars.delete(bar)
    measure()
  }
}
