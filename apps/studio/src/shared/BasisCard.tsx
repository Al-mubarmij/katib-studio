import { type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { type DerivedValueBasis } from '@katib/core'
import './basisCard.css'

/**
 * THE BASIS CARD (ADR 0079, IDE-039/040/054).
 *
 * Precedent: the spreadsheet formula bar (Excel/Google Sheets) — selecting a cell
 * reveals the live formula, its inputs and the displayed result at once, three
 * separate, simultaneously-inspectable things, never a number the reader is asked to
 * trust blind
 * (`docs/studio/research/derived-value-disclosure-and-command-effects.md` §1).
 *
 * A native `<details>`/`<summary>` disclosure, not a hand-rolled popover: the trigger
 * IS the value already on screen, keyboard- and screen-reader-operable for free
 * (Space/Enter toggles, focus stays where a person put it), and dismissed the plain
 * way any disclosure is — no click-outside listener, no portal, nothing here for
 * `app/patterns.test.ts` to have a second opinion about.
 *
 * It exists for the sites that HID the basis behind a hover-only `title=` tooltip —
 * invisible on touch, undiscoverable, gone the instant the pointer leaves. Every site
 * that already prints the basis sentence as standing, visible prose (the Inspector's
 * runtime-target note, Packaging's chapter note, the Deliverables captions/Shorts
 * notes) is left exactly as it is: the disclosure is already there, so there is
 * nothing to promote — a card would only add a click in front of information that
 * was never hidden.
 */
export interface BasisCardProps {
  basis: DerivedValueBasis
  /** The trigger's own content — the number or readout this basis explains. */
  children: ReactNode
  /** The value's own name, read before the disclosure hint ("Runtime target", "Shorts total"). */
  label: string
  className?: string
  /** Which way the panel opens — 'up' for a trigger that sits near the bottom of the
   *  screen (the status bar), so the card never asks to render off-screen below it. */
  openDirection?: 'up' | 'down'
}

export function BasisCard({ basis, children, label, className, openDirection = 'down' }: BasisCardProps) {
  return (
    <details className={cn('basis-card', openDirection === 'up' && 'basis-card--open-up', className)}>
      <summary className="basis-card__trigger" aria-label={`${label} — how this is counted`}>
        {children}
      </summary>
      <div className="basis-card__panel">
        <p className="w-note basis-card__formula">{basis.formula}</p>
        {basis.excludes ? (
          <p className="w-note basis-card__excludes">
            <span className="basis-card__excludes-label">Doesn’t count:</span> {basis.excludes}
          </p>
        ) : null}
      </div>
    </details>
  )
}
