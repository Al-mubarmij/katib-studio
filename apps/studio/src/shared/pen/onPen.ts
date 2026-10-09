/**
 * WHERE A PEN EXISTS (ADR 0252 point 3).
 *
 * `onPen(run)` calls `run` once, when the window may have a pen: its first pointer is coarse
 * and a fine one stands beside it, or a pointer event of type `pen` arrives. What `run`
 * fetches is therefore never fetched on a desk, whose first pointer is fine: there this
 * listens for nothing and returns.
 *
 * Why these two tests. On an iPad WebKit answers `(any-pointer: fine)` with yes once a
 * stylus or a mouse is connected (`WebPageIOS.mm`,
 * `pointerCharacteristicsOfAllAvailablePointingDevices`), and it answers before the first
 * stroke, which is when the page has to be ready (HIG, "avoid making people tap or select it
 * before they can begin writing"). Where a browser does not say, the pen's own first event
 * does: a pen that touches or hovers sends `pointerover` with `pointerType: "pen"`.
 *
 * Returns what stops listening.
 */
export function onPen(run: () => void): () => void {
  const asks = (query: string) => typeof window.matchMedia === 'function' && window.matchMedia(query).matches
  const stop = () => window.removeEventListener('pointerover', seen, true)
  function seen(event: PointerEvent) {
    if (event.pointerType !== 'pen') return
    stop()
    run()
  }
  if (!asks('(pointer: coarse)')) return stop
  if (asks('(any-pointer: fine)')) run()
  else window.addEventListener('pointerover', seen, true)
  return stop
}
