/**
 * A keyboard shortcut, written the way the platform writes it — the ONE formatter,
 * below every surface that shows a key (F5).
 *
 * It used to live in `app/commands.ts`, which the menu bar, the palette and the context
 * menus can all reach. The persistent formatting toolbar cannot: FSD layering (ADR 0002)
 * forbids a `pages/` file importing from `app/`, and a toolbar whose tooltips must read
 * "Bold — ⌘B" needs the same formatter the Edit menu uses or the two spellings drift.
 * So it sits here, below both, and `commands.ts` re-exports it for its existing callers.
 */

export interface ShortcutSpec {
  /** The platform's command key: ⌘ on a Mac, Ctrl everywhere else. */
  mod: boolean
  /**
   * The Control key held BESIDE ⌘ on a Mac (⌃), written `Ctrl`: Scrivener's ⌃⌘↑ for
   * moving a unit (ADR 0242 §5). Everywhere else Ctrl is already the command key, so the
   * word there means `mod`, and a chord that needs both is written with a second form
   * for those platforms (see `parseShortcut`).
   */
  ctrl: boolean
  shift: boolean
  alt: boolean
  key: string
}

/** Mac-style keyboard? Decides both how a shortcut READS and which key runs it. */
export function onMac(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
}

/**
 * A shortcut is one form, or two separated by `|`: the Mac's first, every other
 * platform's second — for a chord a Mac spells with a key the others do not have
 * (`'Ctrl+Mod+ArrowUp | Alt+ArrowUp'`). The platform's own form is the only one read.
 */
export function parseShortcut(shortcut: string): ShortcutSpec {
  const forms = shortcut.split('|')
  const form = (forms.length > 1 && !onMac() ? forms[1] : forms[0]) ?? ''
  const spec: ShortcutSpec = { mod: false, ctrl: false, shift: false, alt: false, key: '' }
  for (const raw of form.split('+')) {
    const part = raw.trim()
    const lower = part.toLowerCase()
    if (lower === 'mod') spec.mod = true
    else if (lower === 'ctrl') {
      if (onMac()) spec.ctrl = true
      else spec.mod = true
    } else if (lower === 'shift') spec.shift = true
    else if (lower === 'alt' || lower === 'option') spec.alt = true
    else spec.key = part
  }
  return spec
}

/**
 * The ONE place a shortcut is turned into something a writer reads: the familiar
 * glyphs on a Mac (in Apple's own order ⌃⌥⇧⌘), spelled-out names everywhere else.
 */
/** The keys a shortcut names by a word, printed the way a menu prints them. */
const KEY_GLYPHS: Readonly<Record<string, string>> = { ArrowUp: '↑', ArrowDown: '↓' }

export function formatShortcut(shortcut: string): string {
  const { mod, ctrl, shift, alt, key } = parseShortcut(shortcut)
  const label = KEY_GLYPHS[key] ?? (key.length === 1 ? key.toUpperCase() : key)
  if (onMac()) {
    return `${ctrl ? '⌃' : ''}${alt ? '⌥' : ''}${shift ? '⇧' : ''}${mod ? '⌘' : ''}${label}`
  }
  const parts: string[] = []
  if (mod) parts.push('Ctrl')
  if (alt) parts.push('Alt')
  if (shift) parts.push('Shift')
  parts.push(label)
  return parts.join('+')
}

/**
 * An icon-only control's tooltip: its NAME, then the fact that would otherwise be
 * invisible — its shortcut, or the swatch it is about to apply. HIG asks for a tooltip
 * on any icon-only control, and every editor surveyed for F5 puts the name and the key
 * in it. The `aria-label` stays the bare name, so a screen reader is not read a key it
 * has already been told about through `aria-keyshortcuts`.
 */
export function tooltipWith(name: string, detail: string | undefined): string {
  return detail === undefined ? name : `${name} — ${detail}`
}
