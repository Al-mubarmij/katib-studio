/**
 * WHAT jsdom DOES NOT HAVE, filled in once for every test.
 *
 * `Text` and `Range` in jsdom carry no `getClientRects` / `getBoundingClientRect` at
 * all, so any code that MEASURES the page throws "not a function" there while working
 * perfectly in a browser. ProseMirror measures in two ordinary places: `scrollIntoView()`
 * on a dispatched transaction, and `coordsAtPos`.
 *
 * Until N1 that almost never fired in a test, for an accidental reason: the editor never
 * had focus in jsdom, and ProseMirror skips the scroll entirely when the DOM selection
 * is not inside the editor. N1 puts the caret in the writing when a document opens
 * (QA 9), so the selection IS inside the editor and every later jump really measures —
 * which turned a real browser behaviour into a test-only crash.
 *
 * So the shim is here rather than in one test file, and it only fills in what jsdom
 * genuinely lacks: `Element`'s own implementations are left exactly as they are (jsdom
 * has them, and they already answer zeros), and nothing here is loaded outside tests.
 *
 * The Web Animations API is the other gap, and it is here for the same reason. The jump
 * pulse is deliberately an ANIMATION rather than a class, because ProseMirror strips
 * `class` from its own section nodes (ADR 0023) — and it starts on a short timer, after
 * the scroll settles, so a test that adds a section is still holding a pending pulse
 * when it finishes. A per-file stub torn down in `afterEach` therefore leaves that timer
 * to throw into the next test.
 *
 * `Element.prototype.scrollIntoView` is a THIRD gap of the same shape: jsdom 26 does not
 * implement it at all, so any code that calls it throws "not a function" here while
 * working in a real browser. Several reveal-and-focus effects already called it before
 * a test noticed (`ScreenNotesView.tsx`'s own new-card reveal), each papering over the
 * gap with its own local `Object.defineProperty` stub — `MenuBar.tsx`'s roving keyboard
 * focus (P10, ADR 0096) is a second caller, so the stub moved here rather than growing a
 * third copy. A no-op is the right shape: nothing here asserts a scroll POSITION (jsdom
 * has no layout engine to make that meaningful, HANDOFF constraint 7) — only that the
 * call does not crash the test that exercises it.
 */
const ZERO_RECT = {
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: 0,
  height: 0,
  toJSON: () => ({}),
} as DOMRect

const NO_RECTS = Object.assign([] as DOMRect[], { item: () => null }) as unknown as DOMRectList

for (const proto of [Text.prototype, Range.prototype] as unknown as Record<string, unknown>[]) {
  if (typeof proto.getClientRects !== 'function') proto.getClientRects = () => NO_RECTS
  if (typeof proto.getBoundingClientRect !== 'function') proto.getBoundingClientRect = () => ZERO_RECT
}

if (typeof Element.prototype.animate !== 'function') {
  Element.prototype.animate = () =>
    ({
      playState: 'finished',
      cancel: () => {},
      finish: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as Animation
}

if (typeof Element.prototype.scrollIntoView !== 'function') {
  Element.prototype.scrollIntoView = () => {}
}
