/**
 * The per-section hover tools for the document canvas (ADR 0014).
 *
 * On the old canvas each section was its own React component, so its little tool row —
 * add a section after this one, remove this one, the "Short" mark, the "3 takes" count —
 * could just be JSX inside it. The new canvas has no per-section components: the whole
 * page is ONE document drawn by the editor. So the row is built here, as plain DOM, and
 * handed to the editor as a WIDGET: something the editor draws in place but never treats
 * as part of the writing. Nothing can type into it, and it cannot be deleted by a
 * Backspace at the wrong moment.
 *
 * It uses the established section-tool classes (`ed-section-tools`, `ed-takes-chip`,
 * `ed-reel-chip`) so the controls retain their hover reveal and keyboard reach; the
 * marks themselves are drawn by the shared chip (`ed-chip`, editor.css).
 */

/** What the row needs to know about one section. All of it comes from the provider. */
export interface SectionToolsInfo {
  /** The section's title, or "Untitled section" — used for the spoken labels. */
  label: string
  /** Is this section marked for a reel? */
  reel: boolean
  /** How many versions of this section are kept (0 when there is nothing to flip between). */
  takes: number
  /** Titles of the materials this section rests on, in document order. */
  sources: readonly string[]
  /** Is a lane soloed with this section outside it? */
  offLane: boolean
  /**
   * HOW THIS PART IS DELIVERED, as the writer-facing label ("To camera 2") — `FR-U264`,
   * ADR 0036 §2. Empty when unset, or when this production declares no delivery
   * vocabulary at all.
   *
   * It is drawn as its own STANDING widget rather than as a chip in this hover row (see
   * `buildDeliveryMarker` below and its use in `chrome.ts`), because a delivery cue that
   * only appears when you reach for it is not a cue. It rides on this record because
   * this is already the per-section box the chrome carries.
   */
  delivery?: string
}

/** What the row does. Every one of these is the provider action the old row called. */
export interface SectionToolsHandlers {
  onAddAfter: (id: string) => void
  onRemove: (id: string) => void
  /** Put the writer in this section, so the Inspector is looking at it. */
  onPick: (id: string) => void
  /**
   * Take the writer to this section's ROLE, from the marker that prints it in the
   * canvas (N1). It is not a second control: it reveals and focuses the Inspector's
   * existing Role select, because a role has one home (ADR 0013). Optional, so a canvas
   * mounted without the Inspector simply has an inert marker rather than a broken one.
   */
  onEditRole?: (id: string) => void
  /**
   * Take the writer to this section's DELIVERY mark — its row in the shot list, which is
   * the one home that field has (ADR 0013; ADR 0036 §2). Optional, so a canvas mounted
   * in a project with no deliverables simply draws no marker.
   */
  onOpenDelivery?: (id: string) => void
}

/**
 * A short signature of what the row is SHOWING. The editor reuses a widget whose key is
 * unchanged, so this is what makes the row redraw when a take is recorded or a reel mark
 * comes off — and stay perfectly still while the writer types.
 */
export function sectionToolsKey(id: string, info: SectionToolsInfo): string {
  return `tools:${id}:${info.label}:${info.reel ? 1 : 0}:${info.takes}:${JSON.stringify(info.sources)}`
}

/** The delivery marker's own widget key — it redraws when the mark changes and not before. */
export function deliveryMarkerKey(id: string, delivery: string): string {
  return `delivery:${id}:${delivery}`
}

/**
 * THE QUIET MARGIN MARKER (`FR-U264`, ADR 0036 §2).
 *
 * R3's finding is that every trade convention keeps a delivery cue STRUCTURALLY apart
 * from the spoken prose — a separate column, a separate field, a separate typographic
 * register — so that it never reaches the prompter, the captions or the word count. This
 * is that separateness drawn: a small upright label standing beside the heading, in the
 * heading's own gutter, never painted over one character of the script.
 *
 * It is a real `<button>` and takes the writer to the shot row that owns it, on the same
 * reasoning N1 gave the role marker: the word that says what a beat IS is exactly what a
 * writer reaches for to change it, and a marker that does nothing is a marker that lies
 * about being a control. `tabindex="-1"` keeps it off the Tab path THROUGH the
 * manuscript, like every other piece of furniture beside the writing.
 */
export function buildDeliveryMarker(
  id: string,
  delivery: string,
  onOpen?: (id: string) => void,
): HTMLElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'ed-delivery-marker'
  button.tabIndex = -1
  button.textContent = delivery
  const label = `${delivery} — open the shot list row for this section`
  button.title = label
  button.setAttribute('aria-label', label)
  button.addEventListener('mousedown', (event) => {
    // Never let the press throw the caret out of a sentence.
    event.preventDefault()
    onOpen?.(id)
  })
  return button
}

const PLUS_PATH = 'M12 6v12M6 12h12'
const REMOVE_PATH = 'M7 7l10 10M17 7L7 17'

function icon(path: string): SVGSVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.8')
  svg.setAttribute('aria-hidden', 'true')
  const d = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  d.setAttribute('d', path)
  d.setAttribute('stroke-linecap', 'round')
  svg.append(d)
  return svg
}

/**
 * One button. Mousedown is swallowed so clicking a tool never yanks the caret out of
 * the sentence the writer was in — the same reason a word processor's toolbar doesn't
 * move your cursor. Tab still reaches every button, so the row stays keyboard-operable.
 */
function toolButton(className: string, label: string, run: () => void): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = className
  button.setAttribute('aria-label', label)
  button.addEventListener('mousedown', (e) => e.preventDefault())
  button.addEventListener('click', (e) => {
    e.preventDefault()
    run()
  })
  return button
}

/**
 * Build the row for one section. Returns the element the editor will place at the very
 * start of that section (the section box is positioned, so the row pins itself to its
 * top corner exactly as the old one did).
 */
export function buildSectionTools(
  id: string,
  info: SectionToolsInfo,
  handlers: SectionToolsHandlers,
): HTMLElement {
  const row = document.createElement('div')
  row.className = 'ed-section-tools'
  // The row is furniture, not writing: the editor must not let a caret into it.
  row.contentEditable = 'false'

  if (info.reel) {
    const chip = toolButton(
      'ed-chip ed-chip--outline ed-chip--mark ed-reel-chip',
      `${info.label} is marked as a Short — show it in the Inspector`,
      () => handlers.onPick(id),
    )
    chip.textContent = 'Short'
    row.append(chip)
  }

  if (info.sources.length > 0) {
    const count = info.sources.length
    const chip = toolButton(
      'ed-chip ed-chip--outline ed-chip--mark ed-source-chip',
      `${info.label} is linked to ${count} ${count === 1 ? 'source' : 'sources'}: ${info.sources.join(', ')}`,
      () => handlers.onPick(id),
    )
    chip.textContent = `${count} ${count === 1 ? 'source' : 'sources'}`
    row.append(chip)
  }

  if (info.takes > 0) {
    const chip = toolButton(
      'ed-chip ed-chip--outline ed-chip--mark ed-takes-chip',
      `${info.takes} takes in ${info.label} — show them in the Inspector`,
      () => handlers.onPick(id),
    )
    chip.textContent = `${info.takes} takes`
    row.append(chip)
  }

  const add = toolButton('ed-section-tool', `Add section after ${info.label}`, () =>
    handlers.onAddAfter(id),
  )
  add.append(icon(PLUS_PATH))
  row.append(add)

  const remove = toolButton(
    'ed-section-tool ed-section-tool--remove',
    `Remove ${info.label}`,
    () => handlers.onRemove(id),
  )
  remove.append(icon(REMOVE_PATH))
  row.append(remove)

  return row
}
