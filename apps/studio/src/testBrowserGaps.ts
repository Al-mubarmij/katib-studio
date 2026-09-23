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

/**
 * `ResizeObserver` and `document.fonts` are a FOURTH gap of the same shape, needed by
 * `shared/autoGrow.ts` (the shared "grow a textarea to its real content height, never
 * a fixed box with an inner scrollbar" mechanism — `MaterialReader.tsx`'s reading
 * body, and, from this build, the Inspector's Comments card, owner register row 38).
 * jsdom 26 implements neither. Two test files already carried their own local copy of
 * this exact stub (`MaterialReader.test.tsx`, `MaterialsUsage.test.tsx`) before the
 * Comments card gained the same growth and made a third and fourth site need it — the
 * same "one implementation, not a copy per caller" reasoning as the three gaps above,
 * so it joins them here rather than growing a fifth local copy. A no-op observer and a
 * pre-resolved `fonts.ready` are enough: nothing here asserts a real height (jsdom has
 * no layout engine to make that meaningful, HANDOFF constraint 7) — only that mounting
 * a growing field cannot crash a test that never meant to exercise layout at all.
 */
if (typeof globalThis.ResizeObserver !== 'function') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

if (typeof document.fonts?.ready?.then !== 'function') {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
}

/**
 * A FOURTH gap of the same shape: jsdom's `Blob` — and therefore its `File` — has
 * neither `text()` nor `arrayBuffer()`, both of which every browser this studio
 * supports has had for years. Any code that READS a file the writer picked works in a
 * browser and throws "not a function" here (ADR 0182 found it; the document import had
 * only ever been tested against hand-written stand-ins that supplied their own `text`).
 *
 * Filled in from the bytes jsdom already holds, and only when genuinely missing, so a
 * newer jsdom that implements them keeps its own.
 */
if (typeof Blob !== 'undefined') {
  const blobBytes = async (blob: Blob): Promise<Uint8Array> =>
    await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = () => reject(reader.error ?? new Error('could not read the blob'))
      reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer))
      reader.readAsArrayBuffer(blob)
    })

  if (typeof Blob.prototype.arrayBuffer !== 'function') {
    Object.defineProperty(Blob.prototype, 'arrayBuffer', {
      configurable: true,
      writable: true,
      value: async function arrayBuffer(this: Blob): Promise<ArrayBuffer> {
        const bytes = await blobBytes(this)
        return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
      },
    })
  }
  if (typeof Blob.prototype.text !== 'function') {
    Object.defineProperty(Blob.prototype, 'text', {
      configurable: true,
      writable: true,
      value: async function text(this: Blob): Promise<string> {
        return new TextDecoder().decode(await blobBytes(this))
      },
    })
  }
}

/**
 * A FIFTH gap, the opposite shape from the four above: not something jsdom lacks, but
 * something it would otherwise DO — attempt a real network request. `fetch` is the
 * first thing this app calls over the network at all (S-4,
 * `features/account/accountClient.ts`), and it is reached from an ALWAYS-MOUNTED hook
 * (`useAccountState.ts`, provided by `AppShell` itself) — so every existing test that
 * renders `AppShell` or `LibraryPage` now mounts it too, whether or not the test has
 * anything to do with accounts. Left to a real `fetch`, that is a live DNS lookup (or a
 * hang) in hundreds of unrelated tests. This default answers the way
 * `fetchSwitch`/`fetchSession` already read ANY failure — closed, signed out — the same
 * safe default the corner reaches on a real network failure, so an unrelated test simply
 * renders nothing for the account corner and moves on. A test that DOES exercise the
 * account flow overrides it with its own `vi.stubGlobal('fetch', …)`, as normal —
 * `vi.unstubAllGlobals()` in that test's own `afterEach` restores exactly this default,
 * not `undefined`, because `vi.stubGlobal` remembers whatever was live when first called.
 */
if (typeof globalThis.fetch !== 'function' || !('__katibTestDefault' in globalThis.fetch)) {
  const defaultFetch: typeof fetch & { __katibTestDefault?: true } = () =>
    Promise.reject(new Error('fetch is not available in tests; stub it with vi.stubGlobal for a test that needs it'))
  defaultFetch.__katibTestDefault = true
  globalThis.fetch = defaultFetch
}
