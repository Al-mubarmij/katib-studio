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
 * This is the ONE place the row is built. It used to be shared by two surfaces — the
 * persistent toolbar and the floating selection bar, removed entirely with ADR 0055 —
 * factored out so the two could not drift apart. It stays its own component now that
 * `FormattingToolbar` is its only caller: a formatting row is a coherent unit on its
 * own, and nothing is gained by inlining it back into the toolbar that renders it.
 */
import { Fragment, useEffect, useRef, useState } from 'react'
import {
  swatchesFor,
  TEXT_MARK_KINDS,
  type TextMarkKind,
  type TextMarkSwatch,
} from '@katib/core'
import { NO_COLOUR, swatchToApply, type SwatchMemory } from './swatches'
import { isWithinFloatingMenu } from '@/shared/floatingMenu'
import {
  EMPHASIS_SURFACE_WHY,
  FORMAT_MARK_LABELS,
  FORMAT_MARK_SHORTCUTS,
  type ControlAvailability,
} from '@/shared/commandFacts'
import { ChevronDownIcon, ColourIcon, HighlightIcon } from '@/shared/icons'
import { formatShortcut, tooltipWith } from '@/shared/shortcutLabel'
import { Tooltip } from '@/shared/Tooltip'

/**
 * The one-letter faces the trade uses. Bold B, italic I, underline U — Bear's own row —
 * a struck S for strikethrough (Final Draft, Bear), and an E for Emphasis (ADR 0091).
 * Each face wears the thing it does; the strike/overline itself is drawn in `canvas.css`
 * (`.pc-format-btn--strikethrough`, `.pc-format-btn--emphasis`).
 */
const MARK_FACE: Partial<Record<TextMarkKind, string>> = {
  bold: 'B',
  italic: 'I',
  underline: 'U',
  strikethrough: 'S',
  emphasis: 'E',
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

/** The row that takes a colour off, in both menus (`stepping-out-of-a-mark.md`, Differences). */
const NO_COLOUR_LABEL = 'No colour'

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
   * inseparable. Absent means live: a mark is not anchored to one section (see
   * `toggleMark`), so this row has nothing that needs greying on its own — the persistent
   * toolbar passes it anyway, because ITS anchored buttons (Link, Comment) share the same
   * `role="toolbar"` and reach for the registry's stricter condition.
   */
  availability?: ControlAvailability
  /**
   * Identity of the selection these buttons act on. A new selection is a new question;
   * a swatch list left open over the last one would be answering the wrong words.
   */
  selectionToken?: string
  /**
   * The swatch each valued kind applies on a plain press. It is owned ABOVE this
   * component, in `ProseCanvas`, rather than here — the Edit menu and the palette need to
   * read and repeat the same choice through `swatchToApply`, which only works if one
   * memory outlives any single mount of this row (it used to be mounted twice, the
   * persistent toolbar and the floating selection bar, removed with ADR 0055; owning the
   * memory locally back then meant picking Purple in one left the other offering Green).
   */
  lastSwatch?: SwatchMemory
  /** Tell the owner which swatch was just chosen, so every surface repeats it next time. */
  onSwatchPicked?: (kind: TextMarkKind, id: string) => void
  /**
   * Whether Emphasis may be applied at all (ADR 0091) — a SECOND, stricter gate on top
   * of `availability`, the other six marks never carry: emphasis is a spoken-delivery
   * aid, so it needs a Format with a spoken read. Defaults true so every existing caller
   * (and every test) keeps its prior behaviour unchanged; `ProseCanvas` is the one real
   * caller that ever passes `false`, on a Newsletter/Thread/Article document.
   */
  emphasisAllowed?: boolean
  /**
   * Whether the Emphasis button is THERE at all (ADR 0002; the surface audit of
   * 2026-09-25) — the whole JOB's answer, where `emphasisAllowed` above is the open
   * document's. A kind of project with no spoken read anywhere in it has no use for a
   * spoken-delivery mark, so the "E" is not drawn there rather than greyed with a reason
   * that names a format the writer never chose. Defaults true so every existing caller
   * (and every test) keeps its row; `ProseCanvas` passes what the page read from the
   * pack (`formatsOfProjectType`).
   */
  emphasisOffered?: boolean
  /**
   * Draw only these kinds, in `TEXT_MARK_KINDS`' own order — the bar above the keyboard keeps
   * Bold and Italic beside "Aa" (the phone design's §6.4); the Format sheet the Aa opens draws
   * the rest (`pages/phone/keyboardSheets.tsx`). Absent, every offered kind draws, as before.
   */
  only?: readonly TextMarkKind[]
  /**
   * A press on a dimmed mark: the bar above a phone's keyboard says its reason as the notice
   * (`shared/dimmedReason.ts`), where no tooltip shows. Absent, a press does nothing, as at
   * the desk, whose tooltip says it.
   */
  onDimmedPress?: (reason: string | undefined) => void
}

const NO_SWATCH_MEMORY: SwatchMemory = {}

export function FormatMarkControls({
  activeMarks,
  onToggleMark,
  availability,
  selectionToken,
  lastSwatch = NO_SWATCH_MEMORY,
  onSwatchPicked,
  emphasisAllowed = true,
  emphasisOffered = true,
  only,
  onDimmedPress,
}: FormatMarkControlsProps) {
  const [openSwatch, setOpenSwatch] = useState<TextMarkKind | null>(null)
  // The kinds this row draws: every mark, less the one the JOB has no use for, and less
  // whatever `only` leaves out. Read once here so the grouping below (which kind opens the
  // swatch group) counts real neighbours.
  const kinds = TEXT_MARK_KINDS.filter(
    (kind) => (kind !== 'emphasis' || emphasisOffered) && (!only || only.includes(kind)),
  )
  const rowRef = useRef<HTMLDivElement>(null)
  const caretRefs = useRef(new Map<TextMarkKind, HTMLButtonElement | null>())

  // The base condition every mark shares (a place in the writing). Emphasis stacks a
  // second, stricter condition on top of it below, in the per-kind loop — the same
  // precedence `edit.addHeldBeat` uses: the generic "somewhere to act" reason wins over
  // the format-specific one when both are true.
  const baseGreyed = availability !== undefined && !availability.enabled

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
      {kinds.map((kind, index) => {
        const swatches = swatchesFor(kind)
        // The research base's own grouping: the plain toggles, a divider, then the two
        // that carry a swatch — B I U S │ Highlight▾ Colour▾. Read off which kinds have
        // swatches rather than named here, so a new valued kind cannot land on the wrong
        // side of the line.
        const previous = index > 0 ? kinds[index - 1] : undefined
        const opensSwatchGroup =
          swatches.length > 0 && previous !== undefined && swatchesFor(previous).length === 0
        const active = activeMarks.find((mark) => mark.kind === kind)
        const Glyph = MARK_GLYPH[kind]
        const label = FORMAT_MARK_LABELS[kind]
        const shortcut = FORMAT_MARK_SHORTCUTS[kind]
        // What the wide half acts with — resolved by the SHARED rule, not by a line
        // written here, so this button, the Edit menu and the palette all reach for the
        // same colour (`swatches.ts`).
        const applies = swatchToApply(kind, activeMarks, lastSwatch)
        // The tooltip's second half: the key for a kind that has one, the swatch about to
        // be applied for a kind that does not — Word's own tooltip for the same two.
        const detail =
          swatches.length > 0 ? swatchLabel(kind, applies) : shortcut && formatShortcut(shortcut)
        // Emphasis's second gate (ADR 0091): checked only for that one kind, and only
        // once the base condition is already satisfied — the same precedence
        // `edit.addHeldBeat` uses (a place to act first, the format-specific reason
        // second), so a writer with no caret in the writing at all still sees the
        // ordinary sentence rather than the surface one.
        const emphasisBlocked = kind === 'emphasis' && !baseGreyed && !emphasisAllowed
        const greyed = baseGreyed || emphasisBlocked
        const whyText = baseGreyed ? availability?.whyDisabled : EMPHASIS_SURFACE_WHY
        const face = (
          <Tooltip label={greyed ? whyText : tooltipWith(label, detail)}>
            <button
              type="button"
              className={`pc-format-btn pc-format-btn--${kind}`}
              aria-label={label}
              aria-pressed={active !== undefined}
              aria-keyshortcuts={shortcut ? formatShortcut(shortcut) : undefined}
              // `aria-disabled`, never the attribute: a natively disabled button takes no
              // pointer events, so the greyed reason in the tooltip could never be read
              // (ADR 0047 §2).
              aria-disabled={greyed || undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (greyed) onDimmedPress?.(whyText)
                else onToggleMark(kind, applies)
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
          </Tooltip>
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
                  <Tooltip label={greyed ? whyText : SWATCH_MENU_LABEL[kind]}>
                    <button
                      type="button"
                      className="pc-format-caret"
                      aria-label={SWATCH_MENU_LABEL[kind]}
                      aria-haspopup="menu"
                      aria-expanded={openSwatch === kind}
                      aria-disabled={greyed || undefined}
                      ref={(el) => {
                        caretRefs.current.set(kind, el)
                      }}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        if (greyed) onDimmedPress?.(whyText)
                        else setOpenSwatch((current) => (current === kind ? null : kind))
                      }}
                    >
                      <ChevronDownIcon size={10} />
                    </button>
                  </Tooltip>
                </span>
              )}
              {openSwatch === kind && (
                <span className="pc-swatches" role="menu" aria-label={label}>
                  {swatches.map((swatch: TextMarkSwatch) => (
                    /*
                     * A CHIP, not a bare colour — the name travels WITH it as the
                     * accessible name and the tooltip, never as a separate text row
                     * (ADR 0004; ADR 0048 addendum). This is the shape every surveyed
                     * picker uses (Word, CKEditor, TinyMCE): a grid of small named
                     * swatches, not a vertical list of colourless words.
                     */
                    <Tooltip key={swatch.id} label={swatch.label}>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={active?.value === swatch.id}
                        aria-label={swatch.label}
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
                    </Tooltip>
                  ))}
                  {/*
                   * NO COLOUR (ADR 0245 §4; `stepping-out-of-a-mark.md` element 4): Word's
                   * "No Color", spelled as "Text colour" is. A worded row under the chips, as
                   * Word's highlight menu places it: it takes this colour off the selection,
                   * or off the next letters at a caret, and is not a swatch, so the memory
                   * of the last one picked stays as it was.
                   */}
                  <button
                    type="button"
                    role="menuitem"
                    className="pc-swatch-none"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onToggleMark(kind, NO_COLOUR)
                      setOpenSwatch(null)
                    }}
                  >
                    {NO_COLOUR_LABEL}
                  </button>
                </span>
              )}
            </span>
          </Fragment>
        )
      })}
    </div>
  )
}
