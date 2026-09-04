# Touch targets, gestures, and responsive strategy — branching phone behavior without touching desktop

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** branching phone behaviour without touching desktop. **Target sizes** with a hard-numbers table: Apple 44pt default / 28pt floor (its two HIG pages disagree, both recorded), Material 48dp + 8dp spacing, WCAG 24px AA / 44px AAA — the ~44–48 convergence is the basis for a house minimum. **The desktop-safe seam**: gate touch behaviour on `@media (pointer: coarse)` (primary-only, live, structurally cannot fire for a mouse), keep touch handling ADDITIVE never exclusive (the single load-bearing gotcha, confirmed three ways). **Viewport**: `viewport-fit=cover` + `env(safe-area-inset-*)` are a pair; `svh`/`lvh`/`dvh` explained, none cover the keyboard (that's Visual Viewport). **Reserved gestures**: iOS/Android edge-swipe back, Android pull-to-refresh (defend with `overscroll-behavior: contain`), home-indicator = safe-area-inset-bottom; `touch-action` claims a custom gesture. **Breakpoints**: no single phone/tablet line (Material 600dp vs Bootstrap/Tailwind 768px); width answers density, pointer/hover answers input — never substitute one for the other. Incidental keepers: 300ms tap delay dead by default, `-webkit-overflow-scrolling` a no-op, screen-reader double-tap conflicts. Fetching gotcha recorded: Apple HIG and m3.material.io are JS SPAs; use the `r.jina.ai` reader proxy. Checked 2026-08-25.

_Checked 2026-08-25. Discovery pass (open question, not implementation grounding) — no touch/mobile
entry existed in the corpus before today except the sibling stub `mobile-app-shell-and-navigation.md`
(shell/navigation collapsing, a different open question, written concurrently — not duplicated here).
This entry covers: minimum touch target sizes and spacing, pointer/hover CSS branching mechanics,
viewport/safe-area/dynamic-viewport-unit handling, gesture conventions and OS/browser-reserved
gestures, and breakpoint/device-class conventions. Written incrementally as findings land, per the
research-first rule (a prior process died mid-run and lost everything held only in memory). Reuse
this before searching the web again; add to it — with a new date — when something here is
re-verified or extended._

**Why this was bought.** Katib Studio is a local-first web app running in an ordinary browser tab on
a phone — not native, not Electron, not a PWA today. Desktop is an unchanged mouse/hover multi-panel
workspace (Navigator · Canvas/Lenses · Inspector · Shelf · Deliverables, ADR 0013). The phone
experience must feel native and touch-first without regressing desktop by so much as a pixel. The
central engineering question this entry answers: what CSS/JS mechanisms actually let you tell "a
touch phone" apart from "a mouse desktop," safely, and what are the numeric/behavioral standards to
build to once you can.

---

## 1. Touch target size and spacing — the hard numbers

**CONVENTION — Apple HIG: two different numbers depending on which page you read, and they genuinely
disagree in framing.** The **Buttons** page states the hit-region rule plainly: *"a button needs a hit
region of at least 44x44 pt — in visionOS, 60x60 pt — to ensure that people can select it easily."*
The **Accessibility** page gives a full per-platform table that is a DIFFERENT, lower number for the
*minimum*, with 44×44 pt demoted to the *default*:

| Platform | Default control size | Minimum control size |
|---|---|---|
| iOS, iPadOS | 44×44 pt | **28×28 pt** |
| macOS | 28×28 pt | 20×20 pt |
| tvOS | 66×66 pt | 56×56 pt |
| visionOS | 60×60 pt | 28×28 pt |
| watchOS | 44×44 pt | 28×28 pt |

Neither page cross-references the other or reconciles "hit region" (the invisible tappable area, can
exceed the visual control) against "control size" (the visible control itself). Read together, the
honest Apple position is: **44×44 pt is the recommended/default hit-region size for a button** (this
is the number nearly every secondary source quotes as "the" Apple rule); **28×28 pt is a documented
floor** for a control's own visible size, on the assumption that padding/hit-region can still expand
the tappable area beyond the visible control. **Do not repeat "Apple says 44×44" as if it were the only
number in the HIG — it is the default/recommended figure, not the stated floor.**
Source: Apple, Human Interface Guidelines → Buttons (`developer.apple.com/design/human-interface-guidelines/buttons`)
and → Accessibility (`.../accessibility`), fetched 2026-08-25 via a text-rendering proxy (the HIG is a
JS single-page app; direct WebFetch returns only the page title, not body text — noted as a fetching
gotcha for future sessions). Verdict: **confirmed, primary source, with the two-page inconsistency
itself worth carrying forward.**

Apple's Accessibility page also states explicit **padding** guidance, separate from the size table:
*"it works well to add about 12 points of padding around elements that include a bezel. For elements
without a bezel, about 24 points of padding works well around the element's visible edges."* Verdict:
confirmed, primary source.

**CONVENTION — Google/Material: 48×48 dp minimum, 8dp minimum spacing, framed around a physical
9mm target.** Google's own Android accessibility help page states it plainly: *"a width and height of
at least 48dp"* for the touch target, and *"A touch target of 48x48dp results in a physical size of
about 9mm, regardless of screen size,"* with *"The recommended target size for touchscreen objects is
7-10mm."* On spacing: *"touch targets at least 48x48dp, separated by 8dp of space or more, to ensure
balanced information density and usability."* Material also names the visual-vs-touch-target split
explicitly — a 24×24 dp icon can sit inside a padded 48×48 dp touch target; the padding, not the icon
art, satisfies the minimum. Source: Google, Android Accessibility Help,
`support.google.com/accessibility/android/answer/7101858` (Google's own page, fetched directly,
2026-08-25) — corroborated by Material 3's own developer-facing Compose API
(`minimumInteractiveComponentSize`, a real shipped 48dp default in `androidx.compose.material3`).
Verdict: **confirmed, primary/official source.** (`m3.material.io`'s own marketing/spec pages would
not render as text through any fetch path tried — see "Found along the way" — so this entry leans on
Google's own support documentation and the Compose implementation as the primary evidence instead.)

**CONVENTION — WCAG: two levels, two numbers, and a real geometric escape hatch most summaries
omit.** Fetched directly from W3C:
- **2.5.8 Target Size (Minimum), Level AA (WCAG 2.2):** *"The size of the target for pointer inputs is
  at least 24 by 24 CSS pixels"* — with five stated exceptions, the load-bearing one being **Spacing**:
  *"Undersized targets (those less than 24 by 24 CSS pixels) are positioned so that if a 24 CSS pixel
  diameter circle is centered on the bounding box of each, the circles do not intersect another target
  or the circle for another undersized target."* In plain terms: a target smaller than 24×24 CSS px is
  still conforming if its centers are spaced far enough apart that non-overlapping 24px circles fit —
  size and spacing trade off against each other, size is not an unconditional floor. The other four
  exceptions: Inline (in a text sentence), Equivalent (an equally-sized alternative control exists),
  User Agent Control (browser/OS controls the size, not the author), Essential (a specific presentation
  is legally/functionally required).
- **2.5.5 Target Size (Enhanced), Level AAA (WCAG 2.1, carried into 2.2):** *"The size of the target for
  pointer inputs is at least 44 by 44 CSS pixels"* — same shape of exceptions (Equivalent, Inline, User
  Agent Control, Essential), no spacing-tradeoff exception at this stricter level.

So: **CSS pixels, not device/physical units** — this is the one source stated in the exact unit the web
actually ships in. **24px is the AA floor (2.5.8), 44px is the AAA target (2.5.5)** — these are visually
consistent with Google's ~48dp (≈48 CSS px at 1x) and roughly bracket Apple's 28–44pt range once point
and px are treated as roughly equivalent at 1x scaling. Sources: `w3.org/WAI/WCAG22/Understanding/target-size-minimum.html`
and `w3.org/WAI/WCAG21/Understanding/target-size.html`, fetched directly 2026-08-25. Verdict:
**confirmed, primary source, exact quotes.**

**Where they actually disagree, laid out plainly:**

| Source | Stated minimum | Stated default/recommended | Unit | Spacing rule |
|---|---|---|---|---|
| Apple HIG (Buttons page) | — | 44×44 pt (hit region) | pt | ~44pt implied by hit-region framing |
| Apple HIG (Accessibility page, iOS/iPadOS row) | 28×28 pt | 44×44 pt | pt | 12pt (bezeled) / 24pt (unbezeled) padding |
| Material / Android (Google) | 48×48 dp | 48×48 dp (no separate lower floor stated) | dp (≈CSS px at 1x) | 8dp minimum between targets |
| WCAG 2.5.8 (AA, "Minimum") | 24×24 CSS px | — | CSS px | spacing-tradeoff exception (24px circle, non-overlapping) |
| WCAG 2.5.5 (AAA, "Enhanced") | 44×44 CSS px | — | CSS px | none (no tradeoff at AAA) |

**No two sources use the same unit or the same floor/default split**, and only WCAG states a genuine
spacing-for-size tradeoff as a formal rule; Apple and Google state flat minimum-plus-separate-spacing
requirements instead. The one number that recurs across three independent sources (Apple's default,
WCAG's AAA target, and roughly Google's 48dp/48px) is **~44–48 px/pt/dp** — that convergence, not any
single citation, is the strongest basis for picking a house minimum.

**Thumb reach / reachability — mostly UNPUBLISHED as hard numbers.** Apple's own HIG pages fetched
here (Layout, Buttons, Accessibility) contain **no stated thumb-reach zone geometry** — the only
concrete Apple artifact in this space is the shipped **Reachability** feature itself (slides the top
half of the screen down within thumb range in portrait; triggered by a swipe-down on the bottom edge
on Face-ID phones), which is a *product feature*, not a published design-guideline number. Verdict:
**no authoritative numeric answer found**; the informal "thumb zone" heat-map graphics widely
circulated in UX blogs (bottom third = easy, top corners = hard) are not traceable to a primary Apple
or Google source and are NOT included here as fact — flagged as a genuine gap, not filled with an
invented number.

## 2. Pointer/hover CSS branching — the mechanism, and why it can go wrong

**CONVENTION — four media features, two axes (accuracy × hover-capability) × two scopes
(primary-only × any-device).** From MDN, fetched 2026-08-25:
- **`pointer`** — *"tests whether the user has a pointing device (such as a mouse), and if so, how
  accurate the primary pointing device is."* Values: `none` (no pointing device), `coarse` (limited
  accuracy, e.g. a finger), `fine` (accurate, e.g. a mouse). Tests the **primary** input only.
- **`any-pointer`** — the same three values, but *"more than one value can match if the available
  devices have different characteristics"* — tests **every** pointing device present, not just the
  primary one.
- **`hover`** — *"tests whether the user's primary input mechanism can hover over elements."* Values:
  `none` (*"cannot hover at all or cannot conveniently hover (e.g., many mobile devices emulate
  hovering when the user performs an inconvenient long tap)"*) or `hover`.
- **`any-hover`** — same values, tests any available input mechanism, not just the primary one.

Verdict: **confirmed, primary source (MDN).** Both feature pairs have been Baseline "widely available"
since December 2018 — safe to use with no polyfill concern today.

**CONVENTION — the standard "is this a real desktop with a mouse" test is
`@media (hover: hover) and (pointer: fine)`.** Multiple independent sources (Smashing Magazine's guide,
CSS-Tricks) converge on this exact compound query as the way to gate desktop-only enhancements (hover
previews, hover-revealed icons, cursor-following affordances) — it excludes touchscreens (`pointer:
coarse`), styluses in some cases, and devices that can't conveniently hover. **This is the safe
direction for THIS studio's need**: gate the phone/touch-only branch on the coarse+no-hover case
(`@media (pointer: coarse)` or `@media (hover: none) and (pointer: coarse)`) rather than trying to
positively detect "phone" — a coarse-pointer, non-hovering primary input is the actual thing that needs
different affordances, regardless of screen width. Source: Smashing Magazine, "A Guide To Hover And
Pointer Media Queries" (2022, fetched 2026-08-25); CSS-Tricks, "Interaction Media Features and Their
Potential (for Incorrect Assumptions)." Verdict: **confirmed pattern, secondary sources, internally
consistent with the MDN primary spec.**

**CONVENTION — the real-world gotchas, each independently documented:**

1. **iPad + trackpad/mouse reports as a fine, hovering pointer — a real, filed browser bug, not a
   theory.** WebKit bug 209292, titled *"CSS hover and 'pointer: fine' media queries do not evaluate
   to true with iOS 13.4 mouse support"* — i.e. Apple's own engine had to be fixed to make iPadOS+mouse
   correctly report `pointer: fine`/`hover: hover` once trackpad support shipped. **This is desktop-safe
   by construction, not a hazard**: an iPad with a mouse attached correctly falls into the same branch
   as a real desktop under this convention, which is exactly what should happen — the risk runs the
   other way (a touch-only user wrongly getting hover-gated UI), not toward polluting the desktop
   branch. Source: `bugs.webkit.org/show_bug.cgi?id=209292`, cited via search 2026-08-25 (WebKit's own
   bug tracker, primary).
2. **Windows/Surface-style 2-in-1s change primary input LIVE, mid-session, when a keyboard cover is
   attached or removed.** Smashing Magazine's guide states plainly that such a device flips *"from
   `pointer: fine` / `hover: hover` when the cover is present, to `pointer: coarse` / `hover: none` in
   tablet mode."* **Consequence for implementation: these media queries must be live (`matchMedia` +
   `change` listener, or plain CSS which is already live), never sampled once at load** — a one-time JS
   check taken at page load will go stale the moment the user docks or undocks the device. Verdict:
   confirmed, secondary source citing the observed platform behavior.
3. **A touch-capable device with an EXTERNAL mouse/keyboard must not be locked into touch-only
   handlers.** CSS-Tricks: *"In the case of a 'touch' device with additional inputs — such as a mobile
   or tablet with an external mouse — this code will essentially prevent the user from being able to
   use anything other than their touchscreen"* when code branches on `touchstart` presence and drops
   mouse/click handling. The prescribed fix is **additive, not exclusive**: *"always, as a matter of
   course, listen to mouse and keyboard events"* and only *additionally* listen for touch — never
   replace one with the other. Mozilla's own 2013 developer-blog piece makes the identical point independently:
   *"touch support does not necessarily mean 'mobile' anymore, and... even if touch is available, it
   may not be the primary or exclusive input method that a user chooses,"* warning specifically against
   "if the device supports touch, only listen to `touchend` and not `click`" as a pattern that *"on a
   multi-input device, immediately shuts out any interaction via mouse, trackpad or keyboard."*
   Verdict: **confirmed from three independent sources (CSS-Tricks, Mozilla Hacks, Smashing Magazine)
   — the single most load-bearing gotcha for this studio's exact constraint** (touch behavior must be
   additive to desktop, never a replacement that could regress a mouse user who happens to be on a
   touch-capable machine).
4. **`any-pointer`/`any-hover` catch the cases `pointer`/`hover` structurally cannot** — a phone with a
   Bluetooth mouse, or a smart-TV with a touchpad remote — *"both of them detect the primary input
   mechanism"* only, so a device with a secondary fine pointer needs the `any-*` pair to be found at
   all. For THIS studio (branching phone-touch layout vs. desktop-mouse layout, not hunting for rare
   secondary devices), **the primary-only `pointer`/`hover` pair is the right choice**, precisely
   because it is what changes when a Surface-style device docks/undocks — using `any-*` would keep the
   phone layout active even after a keyboard/mouse is attached, which is the opposite of what a
   touch-vs-desktop layout switch should do.

**CONVENTION — JS-side detection: `matchMedia` mirrors the CSS truth; `navigator.maxTouchPoints` and
`'ontouchstart' in window` are both real but insufficient alone.** From search-corroborated developer
guidance (OpenReplay/community consensus, cross-checked against the MDN Pointer Events page fetched
directly): *"`navigator.maxTouchPoints > 0` is the most dependable simple JavaScript check for reported
touch capability,"* but *"a 2-in-1 device will always report `maxTouchPoints > 0`, even when used as a
laptop with a mouse"* — so it answers "can this hardware ever be touched," not "is the user touching it
right now." `'ontouchstart' in window` is explicitly weaker (*"unreliable... browsers expose it
inconsistently, even on devices without a touchscreen"*). The MDN Pointer Events page (fetched directly)
recommends the unified **Pointer Events** model instead — one event type for mouse/pen/touch, with a
per-EVENT `pointerType` property (`"mouse" | "pen" | "touch"`) for cases that must special-case a
specific input **at the moment of interaction**, rather than gating a whole layout on a device
capability guess made once. **Recommended layering for this studio: CSS media queries for layout
branching (desktop-safe, live, no JS needed); `pointerType` per-event only where a specific gesture
handler genuinely needs to know what triggered it; `maxTouchPoints`/`matchMedia('(pointer: coarse)')`
in JS only when a decision must be made before any interaction happens (e.g. choosing which component
tree to mount) — never as the sole gate for anything that would make the desktop mouse experience
worse if wrong.** Verdict: mixed sourcing (primary MDN for Pointer Events API shape; secondary/community
consensus for the maxTouchPoints caveat, but internally consistent with the primary-source hybrid-device
gotchas above), confidence high due to convergence.

**The safest concrete branching mechanism for this studio, synthesized from the above (not a single
source's verbatim recommendation — this is the design conclusion the sources jointly support):**
gate phone-only layout/behavior in CSS behind `@media (pointer: coarse)` (optionally narrowed with
`and (hover: none)` if a coarse-but-hovering edge case must be excluded), which is (a) live and
re-evaluates automatically on dock/undock — no stale JS state, (b) **structurally cannot fire for a
mouse-and-keyboard desktop user**, satisfying "desktop stays provably unaffected" as a property of the
selector itself rather than of careful testing, and (c) correctly includes an iPad or Surface actually
being held/touched right now while correctly excluding the same hardware the moment a trackpad/mouse
takes over as primary input. Width-based breakpoints (`max-width`) answer a different question — see
§5 — and should not be the gate for touch-specific behavior, only for layout density.

## 3. Viewport, chrome, and the browser-tab-on-a-phone problem

**CONVENTION — `env(safe-area-inset-*)` reserves a rectangle content can trust; it is `0` unless the
device shape and the viewport meta tag both ask for it.** MDN, fetched 2026-08-25, defines the four
variables precisely: *"The safe distance from the top, right, bottom, or left inset edge of the
viewport, defining where it is safe to place content into without risking it being cut off by the
shape of a non-rectangular display... The values are `0` if the viewport is a rectangle and no
features — such as toolbars or dynamic keyboards — are occupying viewport space; otherwise, it is a
`px` value greater than `0`."* MDN's own worked example is the exact shape this studio will need for a
bottom toolbar/Shelf on a phone: `padding: 1em 1em calc(1em + env(safe-area-inset-bottom));`. Verdict:
confirmed, primary source (MDN), matches WebKit's original spec.

**CONVENTION — the insets only activate with `viewport-fit=cover` in the `<meta name="viewport">` tag;
`auto` (the default) never lets content reach the notch/curved-corner area at all.** From WebKit's own
original announcement (`webkit.org/blog/7929/designing-websites-for-iphone-x`, the document that
introduced this mechanism for iPhone X) and MDN's `<meta name="viewport">` reference, cross-checked
2026-08-25: `viewport-fit` takes three values — **`auto`** (default; the page is inset away from the
notch/rounded corners automatically, so `env()` insets read as effectively unused/zero because content
never reaches the edge); **`contain`** (the viewport is scaled to the largest rectangle that fits
entirely within the display, i.e. shrink to avoid the notch, similar practical effect to `auto`); and
**`cover`** (the viewport is scaled to fill the whole physical display edge-to-edge, deliberately
placing content *under* the notch/corners/home-indicator area — at which point `env(safe-area-inset-*)`
becomes load-bearing, because it is the only way to keep interactive/critical content out of the parts
now covered by hardware or system chrome). **Practical rule: `viewport-fit=cover` and
`env(safe-area-inset-*)` are a pair — shipping one without the other either leaves unreachable
letterboxed edges (cover without insets: content can be drawn UNDER the home indicator/notch with no
protection) or gains nothing (insets without cover: they'll just read `0`).** Verdict: confirmed,
primary sources (WebKit's original spec announcement + MDN reference), though WebKit's page does not
give the same formal one-line definition for each keyword that MDN's viewport meta reference does — the
three-value account above merges both, both agree functionally.

**CONVENTION — `vh` is unreliable on mobile because the address bar resizes the viewport; `svh`/`lvh`/
`dvh` are the three CSSWG answers, each meaning something different, and picking wrong has a real
failure mode.** From web.dev (`web.dev/blog/viewport-units`, fetched 2026-08-25, tracks CSSWG spec
language directly):
- **`vh`** — the original unit, 1% of viewport height; on mobile, *"elements sized to be `100vh` tall
  will bleed out of the viewport"* the moment the browser's address/tab bar expands, because `vh` does
  not track the bar's state.
- **`svh` (small viewport height)** — *"the viewport sized assuming any UA interfaces that are
  dynamically expanded and retracted to be expanded"* — i.e. the smallest the visible area ever gets
  (bars fully shown). Safest floor: content sized to `100svh` is guaranteed to fit even when the address
  bar is at its most intrusive.
- **`lvh` (large viewport height)** — *"the viewport sized assuming any UA interfaces... to be
  retracted"* — the largest the visible area ever gets (bars hidden/scrolled away). Maximizes use of
  space but can be taller than what's actually visible at any given moment if the bar is showing.
- **`dvh` (dynamic viewport height)** — tracks the bar live: *"When the dynamic toolbars are expanded,
  the dynamic viewport is equal to the size of the small viewport. When the dynamic toolbars are
  retracted, the dynamic viewport is equal to the size of the large viewport."* This is the unit that
  visually "chases" the real available space as the user scrolls and the bar shows/hides.

**Two caveats the source states explicitly and that a naive read would miss:**
1. *"The values for the dynamic viewport do not update at 60fps. In all browsers updating is throttled
   as the UA UI expands or retracts"* — `dvh` is not a smooth per-frame animation partner; expect a
   coarser, possibly janky resize as the bar transitions, not a buttery-smooth one.
2. *"The on-screen keyboard (also known as the virtual keyboard) is not considered part of the UA
   UI"* — **none of `svh`/`lvh`/`dvh` shrink for the on-screen keyboard.** A `100dvh` panel will sit
   *underneath* an open keyboard, not resize to avoid it. Keyboard-avoidance is a **different
   mechanism** — the Visual Viewport API (below), not a dynamic viewport unit. This is a real trap for
   a writing app whose whole point is typing on a phone: any bottom-anchored input UI sized with `dvh`
   alone will be covered by the keyboard, not pushed above it.
3. On browsers with no dynamic UI (the article names *"Chrome on desktop"*) all three of `svh`/`lvh`/
   `dvh` collapse to the same value as plain `vh` — safe to use everywhere, they just do nothing extra
   where there's nothing to track.

**Recommended usage split, following from the above (synthesis, not a single source's verbatim
recommendation):** use **`dvh`** for anything that should track the live, currently-visible viewport
(a full-bleed phone screen, a bottom sheet's max-height) and accept the throttled-resize tradeoff;
reach for **`svh`** specifically when a layout must NEVER be allowed to overflow/require scrolling even
in the worst case (address bar fully expanded) — e.g. a modal that must show its dismiss control without
scrolling; **`lvh`** is the least commonly needed of the three (maximizing space at the cost of
possibly clipping when the bar is showing). None of the three substitute for keyboard-avoidance.
Verdict: confirmed primary/spec-tracking source (web.dev), with the "as of 2026" freshness caveat that
the source article is dated November 2022 but describes a now fully Baseline, shipped feature (no
newer contradicting guidance found).

**CONVENTION — the Visual Viewport API is the correct, purpose-built mechanism for on-screen-keyboard
and pinch-zoom awareness, and it is a genuinely different concept from the CSS "viewport."** MDN,
fetched 2026-08-25: *"Layout viewport... covers all the elements on a page. Visual viewport... is what
is actually visible on the screen."* Critically: *"When the user pinch-zooms into the page, the visual
viewport shrinks but the layout viewport is unchanged. User-interface features like the on-screen
keyboard (OSK) can shrink the visual viewport without affecting the layout viewport."* The API's own
stated use case matches this studio's writing surface directly: *"what if you need a set of image
controls to remain on screen regardless of the pinch-zoom level of the device?"* — accessed via
`window.visualViewport`, with resize/scroll events to react to keyboard show/hide or pinch-zoom in real
time. Only the top-level window's `VisualViewport` is meaningful (*"it's generally only the
`VisualViewport` object of the top-level window that's useful"*). Verdict: confirmed, primary source
(MDN), and this is the piece that closes the gap `dvh` explicitly leaves open (see caveat 2 above) — a
toolbar that must stay above the keyboard needs `visualViewport.height`/`resize` events, not a CSS unit
alone.

**Best-practice synthesis for "correct handling" as of 2026 (this studio's actual open question):**
(1) declare `viewport-fit=cover` in the meta viewport tag if the design intends to draw under
notches/home-indicator/curved corners, paired unconditionally with `env(safe-area-inset-*)` padding on
any edge-anchored chrome; (2) never use bare `100vh` for a full-height phone layout; use `100dvh` for
anything that should track the live visible area, `100svh` for anything that must never require
scrolling even worst-case; (3) treat on-screen-keyboard avoidance as a JS-driven Visual-Viewport-API
concern, layered on top of the CSS unit choice, not solved by it. All three pieces are independently
Baseline-shippable today with no fallback/polyfill concern per the sources checked.

## 4. Gestures — the conventional vocabulary, and what must never be hijacked

**CONVENTION — the conventional gesture vocabulary is small and converges across Apple and Google.**
Apple HIG's Gestures page (fetched via text-rendering proxy 2026-08-25) lists: **Tap** — *"Activate a
control; select an item"*; **Swipe** — *"Reveal actions and controls; dismiss views; scroll"*; **Drag**
— *"Move a UI element"*; **Touch and Hold** — *"Reveal additional controls or functionality"*; **Double
Tap** — zoom in/out; **Pinch/Zoom/Rotate** — content manipulation; plus iOS/iPadOS-specific
multi-finger gestures (three-finger swipe for undo/redo, four-finger swipe to switch apps — both
system-level, not app gestures). Material Design's Gestures page (M2, fetched via proxy — M3's
equivalent page did not render as text through any path tried) sorts the same vocabulary into three
named categories: **navigational gestures** (*"aid movement through products"* — tap, swipe-between-tabs,
back/forward), **action gestures** (*"perform actions or provide shortcuts"* — swipe-to-dismiss/complete,
long-press for a contextual menu, pull-to-refresh), and **transform gestures** (*"modify element size,
position, and rotation"* — pinch, drag-to-reorder). Verdict: confirmed, primary sources (Apple, Google),
independently converging on the same small vocabulary described in near-identical language despite being
two unrelated organizations' guidelines — that convergence is itself the evidence this is a real,
stable convention rather than a house style.

**CONVENTION — the conventional-and-safe set for THIS studio's writing-surface UI:** tap (select/edit),
long-press (contextual actions — the closest touch equivalent of a desktop right-click, both platforms
name it this way), swipe-to-dismiss/complete on a row (Apple: *"swipe... dismiss views"*; Material:
action gesture; the universal "swipe a list row to delete/archive" pattern both platforms document),
swipe between tabs/panels (Material's navigational-gesture category; the horizontal swipe used to move
between the studio's Lenses on phone is squarely this pattern), and pinch/zoom only where content
manipulation is genuinely being offered (not applicable to text editing chrome). **Pull-to-refresh is a
named, conventional gesture but is a poor fit here** — it is documented (Wikipedia's own
"Pull-to-refresh" entry, Chrome's own overscroll-behavior article) as a *data-refresh* affordance for
feed-like content; a local-first writing document has no remote refresh action to trigger, so adopting
the gesture without a matching action would teach a false affordance — flagged as a fit judgment, not
a sourced prohibition.

**CONVENTION — gestures reserved by the OS or the browser, which a web page in an ordinary tab CANNOT
safely claim, confirmed source-by-source:**

1. **iOS/iPadOS Safari: edge-swipe for browser back/forward navigation.** Documented via WebKit's own
   shipped behavior (Safari 13.4+, cited via search of the developer community's own bug-tracking and
   blog record, 2026-08-25) — a swipe inward from the left/right screen edge triggers **browser**
   back/forward, not app-level behavior, and it is only partially interceptable: a `touchstart` listener
   near the edge with `preventDefault()` is reported to work in Safari specifically but is explicitly
   *"inconsistent"* in Chrome for iOS, and does not work at all for a home-screen-installed (PWA) icon
   per multiple independent bug threads (Ionic's own tracker, Apple's own developer forums). **Verdict:
   treat the outer ~20px edge on iOS Safari as belonging to the browser, not the app — do not place a
   custom swipe-triggered control's gesture-start zone there.**
2. **Android Chrome: edge-swipe for system back navigation (gesture nav, Android 10+).** Android's own
   developer documentation states directly: *"The new system gesture for back is an inward swipe from
   either the left or the right edge of the screen. This might interfere with app navigation elements
   in those areas."* The native fix — `View.setSystemGestureExclusionRects()` — is a **native Android
   View API, not available to web content**; a web page cannot call it. **The web-native equivalent
   that IS available is CSS `overscroll-behavior`**, confirmed via Chrome's own developer blog
   (`developer.chrome.com/blog/overscroll-behavior`, fetched 2026-08-25): *"`overscroll-behavior:
   contain` on the `html` element... prevents overscroll navigation actions"* entirely, and
   `overscroll-behavior-x: none`/`contain` specifically targets the horizontal swipe-navigation case
   this studio would need to protect a custom horizontal swipe (e.g. between Lenses) from being eaten
   by the browser's own back/forward gesture. Verdict: confirmed, primary source, and this is the one
   concrete implementation lever the research surfaced for the studio's actual horizontal-swipe-between-
   panels design.
3. **Android/Chrome: pull-to-refresh at the top of the page is a default browser behavior, not
   something a page opts into.** Chrome's own blog: *"Android has a default overscroll action of
   refreshing the page"* — meaning an unprotected vertical overscroll at the top of ANY page triggers
   Chrome's own refresh, whether or not the page wants it. The documented fix is
   `overscroll-behavior-y: contain` on `body`, explicitly given as *"Just prevent scroll chaining on the
   entire viewport-defining element"* — a single line of CSS, confirmed necessary for this studio if any
   vertical gesture (e.g. pull-to-reveal, or simply normal scroll at the very top of a long canvas) should
   not risk triggering a full page reload.
4. **The iOS home-indicator area and any OS-level system-overlay gesture zone.** Apple's Gestures page
   states the general principle rather than a pixel number: *"Avoid conflicting with gestures that
   access system UI"* — for iOS this is the swipe-up-from-bottom-edge to reach the home screen/app
   switcher, which overlaps exactly the space `env(safe-area-inset-bottom)` (§3) already reserves.
   **This ties the two sections together concretely: the safe-area-inset-bottom rectangle is not just a
   visual "don't get clipped" zone, it is also, functionally, the zone the home-indicator swipe owns —
   a second, independent reason (beyond visual safety) to keep no custom gesture-start target there.**

**CONVENTION — `touch-action` is the CSS-level tool for telling the browser which native gestures an
element should keep handling vs. hand off to JS, and it is central to both the swipe-between-Lenses
design and the classic tap-delay problem.** MDN, fetched 2026-08-25: *"By default, panning (scrolling)
and pinching gestures are handled exclusively by the browser. An application using Pointer events will
receive a `pointercancel` event when the browser starts handling a touch gesture."* i.e. **without
`touch-action`, the browser can silently steal a gesture mid-stream from a JS handler** — this is the
mechanism reason a custom swipe implementation needs it, not just a performance nicety. Values,
verbatim: `auto` (*"Enable browser handling of all panning and zooming gestures"*), `none` (*"Disable
browser handling of all panning and zooming gestures"* — total opt-out, for something like a
draw/annotate surface), `pan-x`/`pan-y` (single-axis panning, combinable with the other axis or
`pinch-zoom`), `pan-left/right/up/down` (directional single-finger scroll starts), `pinch-zoom`
(multi-finger zoom only), and **`manipulation`** (*"Enable panning and pinch zoom gestures, but disable
additional non-standard gestures such as double-tap to zoom. Disabling double-tap to zoom removes the
need for browsers to delay the generation of click events"*). MDN's stated common use case matches this
studio's likely need directly: *"disable all gestures on an element... that provides its own dragging
and zooming behavior — such as a map or game surface"* — a custom horizontal swipe-between-Lenses
control is exactly this shape (`touch-action: pan-y` to keep vertical scroll native while claiming
horizontal for the swipe handler). Verdict: confirmed, primary source (MDN).

## 5. Breakpoints and device classes — width-based systems compared, and what they're actually for

**CONVENTION — every major system defines breakpoints as MINIMUM widths (mobile-first, cascading
upward), and the actual numbers cluster tightly but are not identical:**

| System | Breakpoint values (min-width) | Stated philosophy |
|---|---|---|
| **Material Design 3** (window size classes) | Compact <600dp · Medium 600–839dp · Expanded 840–1199dp · Large 1200–1599dp · Extra-large 1600dp+ | Five classes, width-first with a paired height axis; *"Compact width covers... 99.96% of phones in portrait"* — device-population-driven, not round numbers |
| **Bootstrap 5.3** | xs <576px · sm ≥576px · md ≥768px · lg ≥992px · xl ≥1200px · xxl ≥1400px | *"Mobile first, responsive design is the goal... apply the bare minimum of styles... at the smallest breakpoint, and then layer on styles... for larger devices"* |
| **Tailwind CSS** (default) | sm ≥640px · md ≥768px · lg ≥1024px · xl ≥1280px · 2xl ≥1536px | *"Mobile-first breakpoint system... unprefixed utilities... take effect on all screen sizes, while prefixed utilities... only take effect at the specified breakpoint and above"* |

Sources: Material 3's own site (`m3.material.io/foundations/layout/applying-layout/window-size-classes`,
fetched via text-rendering proxy 2026-08-25 — direct WebFetch 404'd, another instance of the
JS-rendered-site fetching gotcha); Bootstrap's and Tailwind's own docs (`getbootstrap.com`,
`tailwindcss.com`, fetched directly). Verdict: **confirmed, primary sources for all three.**

**Where they actually agree and disagree:** the **768px/840dp "tablet" line recurs** — Bootstrap's `md`
(768px) and Tailwind's `md` (768px) land on the exact iPad-portrait width; Material's Medium starts at
600dp, noticeably earlier. **No two systems share an identical breakpoint set** — nobody should assume
"md" means the same width across Bootstrap and Tailwind by name alone (768px, in this case, is a
coincidence of both landing there, not a shared standard). **There is no single authoritative
"phone ends here, tablet begins here" number** — Material's own compact/medium line (600dp) is
demonstrably narrower than Bootstrap/Tailwind's md line (768px); a "phone" in Material's own numbers
can be as wide as 599dp, which is wider than Bootstrap's `sm` (576px) entirely. **The honest answer to
"is there an authoritative convention for phone vs. tablet vs. desktop": no single number is
authoritative — every system publishes its own, and they cluster around 600–768px for the phone/tablet
line without agreeing exactly.**

**CONVENTION — width and pointer/hover answer different questions, and mixing them up is the likely
failure mode this studio should guard against.** This is the synthesis point connecting back to §2:
none of the three breakpoint systems above are pointer-aware — a `768px`-wide iPad in landscape with a
connected keyboard and trackpad matches the exact same `md`/`lg` width bucket as a `768px`-wide
Android tablet held in two hands with no pointer at all. **Width answers "how much horizontal space is
there for content and columns" — a real, useful, independent question — while `pointer`/`hover`
answers "what kind of input is this person using right now."** A touch-specific affordance (bigger
tap targets, no hover-reveal, swipe gestures) gated on a width breakpoint alone will incorrectly fire
for a keyboard+mouse desktop user who happens to have a narrow/split window, and will incorrectly stay
silent for a large-screen touch tablet. **The two systems are complementary, not substitutes: use width
breakpoints to decide layout density/column count (this studio's Navigator/Canvas/Inspector/Shelf/
Deliverables panel arrangement); use `pointer`/`hover` (§2) to decide interaction affordances (target
size, hover-reveal vs. persistent icons, gesture handlers).** This conclusion is not verbatim from any
one source — it is the synthesis this studio's two open questions (§2 and §5) jointly demand — but each
half is independently sourced above.

## 6. Found along the way — incidental keepers

**The 300ms tap delay is HISTORICAL, not a live concern, but the reason it existed explains a real
design constraint that still exists.** Chrome's own developer blog, fetched 2026-08-25: *"For many
years, mobile browsers applied a 300–350ms delay between `touchend` and `click` while they waited to
see if this was going to be a double-tap or not, since double-tap was a gesture to zoom into text."*
Removed *"as of Chrome 32 (back in 2014)... for mobile-optimized sites, without removing
pinch-zooming,"* with Firefox/Edge shortly after and *"a similar fix landed in iOS 9.3"* (March 2016) —
so on any browser this studio needs to support today, the delay is already gone by default once a
proper `<meta name="viewport" content="width=device-width">` tag is present (which marks the page as
"mobile-optimized" and lets the browser drop double-tap-to-zoom). **The one place the underlying
tension still surfaces:** `touch-action: manipulation` (§4) is still the correct explicit CSS answer
for any element that needs to guarantee no delay/double-tap-zoom regardless of browser default
behavior, and remains the standards-track mechanism (vs. the now-obsolete FastClick-style JS
polyfills, which MDN and the Chrome blog both treat as legacy). Verdict: confirmed, primary source
(Chrome for Developers).

**Momentum/inertial scrolling on iOS is now a browser default, not something CSS needs to request.**
Search-corroborated (multiple independent technical write-ups, 2026-08-25): *"In iOS 13, WebKit added
one-finger accelerated scrolling to all frames and `overflow:scroll` elements, eliminating the need to
set `-webkit-overflow-scrolling: touch`... The property still parses... but it has no visible effect."*
**Practical implication: this legacy property should not be carried into new code** — it is a no-op on
every iOS version this studio would plausibly target, and the actual remaining scroll-behavior knob is
`overscroll-behavior` (§4) for bounce/chaining control, not `-webkit-overflow-scrolling` for enabling
momentum. Verdict: mixed sourcing (community technical write-ups, internally consistent, not traced to
a single named primary changelog entry — flagged as secondary-source confidence, high convergence).

**Screen-reader touch gesture sets are DIFFERENT from ordinary touch gestures, and a custom
`touchstart`/`touchend` handler can conflict with them if built carelessly.** Search-corroborated,
2026-08-25: VoiceOver (iOS) navigates by swiping right/left between focusable elements and activates
the focused one with a **double-tap** — a plain single tap does not activate a control when VoiceOver
is running, it only moves focus/reads it aloud. TalkBack (Android) works the same way — double-tap to
activate the focused item, with an opt-in "single-tap selection" mode as a non-default alternative.
**Consequence for this studio:** any custom gesture handling that listens to raw `touchstart`/`touchend`
and calls `preventDefault()` unconditionally can suppress the screen reader's own gesture recognition
underneath it — the standards-track defense named consistently across the sources fetched today (MDN's
Pointer Events guidance, Mozilla's 2013 developer-blog piece, §2) is to use real semantic
interactive elements (`<button>`, native `<a>`) wherever possible, since the browser's own accessibility
tree and gesture handling stay correct automatically, and to treat custom touch gesture layers as an
addition on top of — never a replacement for — standard activatable elements. Verdict: secondary-source
confidence (community accessibility documentation, not a single fetched primary WCAG/Apple/Google page
on this specific interaction), consistent with, and reinforcing, the "additive not exclusive" gotcha
already confirmed three ways in §2.

**A genuine fetching/tooling gotcha for future research sessions, worth carrying forward on its own:**
Apple's Human Interface Guidelines (`developer.apple.com/design/human-interface-guidelines/*`) and
Google's Material Design 3 site (`m3.material.io/*`) are both **JavaScript single-page apps** — a
direct `WebFetch` against them returns only the `<title>` tag, no body content, even though the pages
clearly have substantial text (confirmed by contrast: `m2.material.io`, the OLDER Material Design site,
and `w3.org`/`developer.android.com`/`developer.chrome.com` all fetched cleanly as plain server-rendered
HTML). **The workaround used throughout this pass:** routing the same URL through a text-rendering
proxy (`https://r.jina.ai/<url>`) reliably extracted the real body text from both JS-rendered sites.
Any future research pass hitting `developer.apple.com/design/human-interface-guidelines/` or
`m3.material.io` directly and getting a bare title back should reach for this proxy pattern rather than
concluding the content doesn't exist or falling back to secondary sources alone.
