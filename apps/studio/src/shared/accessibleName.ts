/**
 * A minimal, CORRECT-for-this-codebase accessible-name resolver (F5; C-076).
 *
 * `eslint-plugin-jsx-a11y`'s own rule for this — `control-has-associated-label` — is
 * off in both its `strict` and `recommended` presets, and reading its source shows it
 * would still miss the shape this project actually shipped even if switched on: its
 * recursive text search never re-checks `aria-hidden` on a DESCENDANT, only on the
 * control itself, so `<button><span aria-hidden="true">Delete</span></button>` reads
 * as "has a label" when a screen reader would hear nothing. That gap is why this
 * exists rather than a lint option — the fix has to walk the tree correctly, not
 * turn a broken rule back on.
 *
 * This does not implement the full W3C accname spec — no `aria-describedby` fallback,
 * no `title` fallback, no author-defined `role` overrides. It implements exactly the
 * four sources this studio's own controls actually use, and nothing is claimed for it
 * beyond that:
 *
 *   1. `aria-label`, trimmed and non-empty.
 *   2. `aria-labelledby`, resolved against the SAME document and trimmed.
 *   3. A native `<label>` — `for=` or a label wrapped around the control. Added when the
 *      guard was widened to the Shorts export fields, which name their inputs the way
 *      HTML has always named a field, with a real label around it. Reading only ARIA
 *      would have reported twelve correct fields as nameless.
 *   4. Visible text content — every text node NOT inside an `aria-hidden="true"` or
 *      `hidden` subtree.
 */
export function computeAccessibleName(element: Element): string {
  const ariaLabel = element.getAttribute('aria-label')
  if (ariaLabel && ariaLabel.trim().length > 0) return ariaLabel.trim()

  const labelledBy = element.getAttribute('aria-labelledby')
  if (labelledBy) {
    const owner = element.ownerDocument
    const text = labelledBy
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => owner.getElementById(id)?.textContent?.trim() ?? '')
      .filter((chunk) => chunk.length > 0)
      .join(' ')
    if (text.length > 0) return text
  }

  const labelled = nativeLabelText(element)
  if (labelled.length > 0) return labelled

  return visibleTextContent(element).trim()
}

/** Labellable elements only: a `<label>` names a form control, never a `<button>` row. */
const LABELLABLE = new Set(['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'METER', 'OUTPUT', 'PROGRESS'])

/**
 * The text of the `<label>` that names this control — `for="id"`, or a label the control
 * sits inside. The label's own text minus the control's, because a wrapped label contains
 * the field and `textContent` would otherwise read the writer's typing back as its name.
 */
function nativeLabelText(element: Element): string {
  if (!LABELLABLE.has(element.tagName)) return ''
  // `.labels` is the platform's own answer and covers both `for=` and a wrapping label,
  // with none of the id-escaping a hand-written selector would need.
  const own = (element as HTMLInputElement).labels
  const labels: Element[] = own ? Array.from(own) : []
  const wrapping = element.closest('label')
  if (wrapping && !labels.includes(wrapping)) labels.push(wrapping)
  for (const label of labels) {
    const text = visibleTextContent(label, element).trim()
    if (text.length > 0) return text
  }
  return ''
}

/**
 * Every text node under `element`, skipping any subtree hidden from a screen reader —
 * and any subtree rooted at `except`, which is how a wrapping `<label>` is read without
 * swallowing the field's own value.
 */
function visibleTextContent(element: Element, except?: Element): string {
  if (element === except) return ''
  if (isHiddenFromScreenReader(element)) return ''
  let text = ''
  for (const child of Array.from(element.childNodes)) {
    if (child.nodeType === 3 /* Node.TEXT_NODE */) {
      text += child.textContent ?? ''
    } else if (child.nodeType === 1 /* Node.ELEMENT_NODE */) {
      text += visibleTextContent(child as Element, except)
    }
  }
  return text
}

function isHiddenFromScreenReader(element: Element): boolean {
  if (element.getAttribute('aria-hidden') === 'true') return true
  if (element.hasAttribute('hidden')) return true
  const style = element.getAttribute('style') ?? ''
  if (/display\s*:\s*none/.test(style)) return true
  return false
}

/** Interactive elements a writer can reach with a keyboard, in a menu, tree or toolbar. */
const INTERACTIVE_SELECTOR = [
  'button',
  'a[href]',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  '[role="button"]',
  '[role="menuitem"]',
  '[role="menuitemradio"]',
  '[role="menuitemcheckbox"]',
  '[role="treeitem"]',
  '[role="tab"]',
].join(', ')

export interface NamelessControl {
  selector: string
  outerHTMLStart: string
}

/**
 * Every interactive control under `root` whose computed accessible name is empty —
 * `control-has-associated-label`'s job, done correctly (see the module doc above).
 *
 * A GREYED CONTROL IS NOT EXEMPT, and the version of this that exempted it was checking
 * nothing at all: the toolbar case was rendered with every button disabled, so the walk
 * skipped all seven and the test passed on an empty list (F5's review). ADR 0047 is the
 * reason it cannot be exempt — a greyed control here stays focusable and hoverable
 * precisely so it can say why it is greyed, and the `whyDisabled` sentence lives in
 * `title`, beside the control's name rather than instead of it. A control with no name is
 * "button, dimmed" whether or not it can be pressed.
 *
 * The one real exemption is a subtree a screen reader never reaches: `aria-hidden`,
 * `hidden`, or `display: none` on the control or on anything above it.
 */
export function findNamelessControls(root: ParentNode): NamelessControl[] {
  const offenders: NamelessControl[] = []
  for (const el of Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR))) {
    if (isInHiddenSubtree(el, root)) continue
    const name = computeAccessibleName(el)
    if (name.length === 0) {
      offenders.push({
        selector: describeSelector(el),
        outerHTMLStart: el.outerHTML.slice(0, 160),
      })
    }
  }
  return offenders
}

/** Is this control, or anything above it up to `root`, hidden from a screen reader? */
function isInHiddenSubtree(el: Element, root: ParentNode): boolean {
  let node: Element | null = el
  while (node) {
    if (isHiddenFromScreenReader(node)) return true
    if ((node as ParentNode) === root) return false
    node = node.parentElement
  }
  return false
}

function describeSelector(el: Element): string {
  const tag = el.tagName.toLowerCase()
  const cls = el.getAttribute('class')
  return cls ? `${tag}.${cls.split(/\s+/)[0]}` : tag
}
