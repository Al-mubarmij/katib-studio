/**
 * THE FIVE FORMATTING MARKS, drawn once (F5; ADR 0035 §7).
 *
 * Bold, italic and underline stay LETTERFORM icons — a "B" actually bold, an "I"
 * actually italic, a "U" actually underlined (`canvas.css`'s `.pc-format-btn--*`
 * rules) — the same convention Word and Docs use, so nothing is drawn for them.
 * Highlight and colour get a real glyph (`HighlightIcon`, `ColourIcon`) because a
 * plain "H" and "A" carry no such convention on their own (F5's research base).
 *
 * The two glyph kinds are SPLIT BUTTONS: a wide half that applies the swatch you last
 * used (the pack's own default before you have used one) and a narrow ▾ half that opens
 * a swatch GRID. The authority is WORD plus Microsoft's Win32 UX guide, which describes
 * this exact pattern with a colour picker as its worked example and notes it suits a
 * command likely to repeat the last choice. NOT Google Docs — F5's research pass checked
 * and Docs ships two plain dropdown buttons with no arrow half and no last-used
 * reapplication, so citing "Word and Docs both" was wrong.
 *
 * THE DROPDOWN IS A GRID OF CHIPS, NOT A LIST OF NAMES (ADR 0048 addendum, 2026-08-20).
 * The first build drew each swatch as a full-width text row — no colour swatch at all,
 * on the reasoning that a bare chip would be unreadable to somebody who cannot tell
 * colours apart (ADR 0004). The owner's audit found that reasoning defensible on its own
 * terms but the SHAPE unprecedented: no surveyed picker — Word, CKEditor, TinyMCE, Docs —
 * renders a vertical list of colourless names. Every one satisfies ADR 0004's real rule
 * (a value is never a colour standing alone) the SAME way: a small coloured chip named by
 * its `aria-label` and hover `title`, arranged in a grid. `.pc-swatch` keeps both — the
 * chip is `.pc-swatch-chip`, drawn from `canvas.css`'s own per-id colour table (which
 * mirrors `marks.css`'s token choice for the SAME id, so the swatch you pick and the mark
 * it paints are never two numbers that can drift). The wide half's icon carries the same
 * chip as a small preview bar, so it shows WHICH colour a plain press is about to apply —
 * Word's and TinyMCE's own documented behaviour for the button face.
 *
 * Two real adjacent buttons in one visual group is the accessible way to build it —
 * one name and one hit target each — since the W3C APG has no split-button pattern at
 * all; the shape follows Fluent UI's `SplitButton`. A single button that could only ever
 * open a list made the common case, "highlight this the way I highlight things", cost
 * two clicks.
 *
 * Every name, key and greyed sentence comes from `shared/commandFacts.ts`, the same
 * place the Edit menu's rows read them from — this file held a verbatim copy of the mark
 * labels until F5's review found it.
 *
 * This is the ONE place the row is built, used by both the floating selection bar
 * (`SelectionCommentBar`) and the persistent toolbar (`FormattingToolbar`), so the two
 * cannot drift apart by two authors forgetting to keep them in sync.
 *
 * That single-component rule is THIS STUDIO'S OWN, not a borrowed one. F5's research
 * pass looked for "a floating bar is always a strict subset of the fixed one, in the
 * same order" and refuted it: Word's Mini Toolbar reorders its contents and cuts from
 * the middle, and Docs' selection popup is not a formatting subset at all. The two
 * published rules that DO hold are Nielsen Norman Group's — nothing may exist only in
 * the contextual surface, and contextual order should follow frequency of use — and
 * both are satisfied here. Sharing one component is how this codebase keeps the first
 * of them true by construction, which is a maintenance decision, not a convention.
 */
import { Fragment, useEffect, useRef, useState } from 'react'
import {
  swatchesFor,
  TEXT_MARK_KINDS,
  type TextMarkKind,
  type TextMarkSwatch,
} from '@katib/core'
import { swatchToApply, type SwatchMemory } from './swatches'
import { isWithinFloatingMenu } from '@/shared/floatingMenu'
import {
  FORMAT_MARK_LABELS,
  FORMAT_MARK_SHORTCUTS,
  type ControlAvailability,
} from '@/shared/commandFacts'
import { ChevronDownIcon, ColourIcon, HighlightIcon } from '@/shared/icons'
import { formatShortcut, tooltipWith } from '@/shared/shortcutLabel'

/**
 * The one-letter faces the trade uses. Bold B, italic I, underline U — Bear's own row —
 * and a struck S for strikethrough (Final Draft, Bear). Each face wears the thing it does;
 * the strike itself is drawn in `canvas.css` (`.pc-format-btn--strikethrough`).
 */
const MARK_FACE: Partial<Record<TextMarkKind, string>> = {
  bold: 'B',
  italic: 'I',
  underline: 'U',
  strikethrough: 'S',
}

const MARK_GLYPH: Partial<Record<TextMarkKind, typeof HighlightIcon>> = {
  highlight: HighlightIcon,
  color: ColourIcon,
}

/**
 * The ▾ half's own name. Written out per kind rather than derived, because "Text colour"
 * plus a suffix reads as "text colour colour", and a control's name is not a place to be
 * clever.
 */
const SWATCH_MENU_LABEL: Partial<Record<TextMarkKind, string>> = {
  highlight: 'Choose a highlight colour',
  color: 'Choose a text colour',
}

/** The name of a swatch id, for the wide half's tooltip. */
function swatchLabel(kind: TextMarkKind, id: string | undefined): string | undefined {
  return swatchesFor(kind).find((swatch) => swatch.id === id)?.label
}

export interface FormatMarkControlsProps {
  /** Which marks cover the WHOLE selection, so a button can read as pressed. */
  activeMarks: readonly { kind: TextMarkKind; value?: string }[]
  onToggleMark: (kind: TextMarkKind, value?: string) => void
  /**
   * Greyed or live, with the sentence a greyed button carries — the pair ADR 0047 makes
   * inseparable. Absent means live, which is what the floating bar passes: it only exists
   * over a real selection, and a mark is not anchored to one section (see `toggleMark`).
   */
  availability?: ControlAvailability
  /**
   * Identity of the selection these buttons act on. A new selection is a new question;
   * a swatch list left open over the last one would be answering the wrong words.
   */
  selectionToken?: string
  /**
   * The swatch each valued kind applies on a plain press. It is owned ABOVE this
   * component, in `ProseCanvas`, and that is the point: this row is mounted twice (the
   * persistent toolbar and the floating selection bar), and while the memory lived in
   * here each copy kept its own — picking Purple in one left the other offering Green.
   * The Edit menu and the palette read the same memory through `swatchToApply`.
   */
  lastSwatch?: SwatchMemory
  /** Tell the owner which swatch was just chosen, so every surface repeats it next time. */
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
}

const NO_SWATCH_MEMORY: SwatchMemory = {}

export function FormatMarkControls({
  activeMarks,
  onToggleMark,
  availability,
  selectionToken,
  lastSwatch = NO_SWATCH_MEMORY,
  onSwatchPicked,
}: FormatMarkControlsProps) {
  const [openSwatch, setOpenSwatch] = useState<TextMarkKind | null>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const caretRefs = useRef(new Map<TextMarkKind, HTMLButtonElement | null>())

  const greyed = availability !== undefined && !availability.enabled

  useEffect(() => {
    setOpenSwatch(null)
  }, [selectionToken])

  // Escape and a click outside put the list away — the dismissal every menu in the studio
  // already keeps (`ManuscriptMasthead`'s Keywords picker is the same three lines).
  // `isWithinFloatingMenu` is the shared test for "still inside the menu"; this list is a
  // plain child rather than a portal, which its `containerEl.contains` half covers.
  useEffect(() => {
    if (openSwatch === null) return
    const onDown = (event: MouseEvent) => {
      if (!isWithinFloatingMenu(rowRef.current, event.target as Node, 'pc-swatches')) {
        setOpenSwatch(null)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      // Escape hands the keyboard back to the half that opened the list, never to
      // nowhere — WAI-ARIA's own rule for closing a menu (APG, Menu Button).
      caretRefs.current.get(openSwatch)?.focus()
      setOpenSwatch(null)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openSwatch])

  return (
    <div className="pc-format-row" role="group" aria-label="Text style" ref={rowRef}>
      {TEXT_MARK_KINDS.map((kind, index) => {
        const swatches = swatchesFor(kind)
        // The research base's own grouping: the plain toggles, a divider, then the two
        // that carry a swatch — B I U S │ Highlight▾ Colour▾. Read off which kinds have
        // swatches rather than named here, so a new valued kind cannot land on the wrong
        // side of the line.
        const previous = index > 0 ? TEXT_MARK_KINDS[index - 1] : undefined
        const opensSwatchGroup =
          swatches.length > 0 && previous !== undefined && swatchesFor(previous).length === 0
        const active = activeMarks.find((mark) => mark.kind === kind)
        const Glyph = MARK_GLYPH[kind]
        const label = FORMAT_MARK_LABELS[kind]
        const shortcut = FORMAT_MARK_SHORTCUTS[kind]
        // What the wide half acts with — resolved by the SHARED rule, not by a line
        // written here, so this button, the floating bar, the Edit menu and the palette
        // all reach for the same colour (`swatches.ts`).
        const applies = swatchToApply(kind, activeMarks, lastSwatch)
        // The tooltip's second half: the key for a kind that has one, the swatch about to
        // be applied for a kind that does not — Word's own tooltip for the same two.
        const detail =
          swatches.length > 0 ? swatchLabel(kind, applies) : shortcut && formatShortcut(shortcut)
        const face = (
          <button
            type="button"
            className={`pc-format-btn pc-format-btn--${kind}`}
            aria-label={label}
            title={greyed ? availability.whyDisabled : tooltipWith(label, detail)}
            aria-pressed={active !== undefined}
            aria-keyshortcuts={shortcut ? formatShortcut(shortcut) : undefined}
            // `aria-disabled`, never the attribute: a natively disabled button takes no
            // pointer events, so the reason in `title` could never be read (ADR 0047 §2).
            aria-disabled={greyed || undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (greyed) return
              onToggleMark(kind, applies)
            }}
          >
            {Glyph ? <Glyph /> : MARK_FACE[kind]}
            {/* The wide half's own colour preview (ADR 0048 addendum): which swatch a
                plain press is about to apply, the same fact `applies` already resolves
                for `onClick`. Reuses the grid's own chip — `.pc-swatch-chip` inside the
                SAME `w-mark-{kind}-{id}` ancestor class that paints the applied mark, so
                the preview and the mark can never name two different colours. */}
            {swatches.length > 0 && applies !== undefined && (
              <span
                className={`pc-format-swatch-preview w-mark-${kind}-${applies}`}
                aria-hidden="true"
              >
                <span className="pc-swatch-chip" />
              </span>
            )}
          </button>
        )
        return (
          <Fragment key={kind}>
            {opensSwatchGroup && <span className="pc-toolbar-sep" aria-hidden="true" />}
            <span className="pc-format-slot">
              {swatches.length === 0 ? (
                face
              ) : (
                <span className="pc-format-split">
                  {face}
                  <button
                    type="button"
                    className="pc-format-caret"
                    aria-label={SWATCH_MENU_LABEL[kind]}
                    title={greyed ? availability.whyDisabled : SWATCH_MENU_LABEL[kind]}
                    aria-haspopup="menu"
                    aria-expanded={openSwatch === kind}
                    aria-disabled={greyed || undefined}
                    ref={(el) => {
                      caretRefs.current.set(kind, el)
                    }}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      if (greyed) return
                      setOpenSwatch((current) => (current === kind ? null : kind))
                    }}
                  >
                    <ChevronDownIcon size={10} />
                  </button>
                </span>
              )}
              {openSwatch === kind && (
                <span className="pc-swatches" role="menu" aria-label={label}>
                  {swatches.map((swatch: TextMarkSwatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active?.value === swatch.id}
                      /*
                       * A CHIP, not a bare colour — the name travels WITH it as the
                       * accessible name and hover title, never as a separate text row
                       * (ADR 0004; ADR 0048 addendum). This is the shape every surveyed
                       * picker uses (Word, CKEditor, TinyMCE): a grid of small named
                       * swatches, not a vertical list of colourless words.
                       */
                      aria-label={swatch.label}
                      title={swatch.label}
                      className={`pc-swatch w-mark-${kind}-${swatch.id}`}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        onToggleMark(kind, swatch.id)
                        // The memory belongs to the owner, so the OTHER bar, the Edit
                        // menu and the palette all repeat this choice too.
                        onSwatchPicked?.(kind, swatch.id)
                        setOpenSwatch(null)
                      }}
                    >
                      <span className="pc-swatch-chip" aria-hidden="true" />
                    </button>
                  ))}
                </span>
              )}
            </span>
          </Fragment>
        )
      })}
    </div>
  )
}
