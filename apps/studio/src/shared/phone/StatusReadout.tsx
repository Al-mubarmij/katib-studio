/**
 * THE STATUS READOUT ON A PHONE (ADR 0247 point 7): the one figure the desk's status bar
 * leads with for the project's type, near the foot of the page, off the text column; a tap
 * opens a short sheet of the rest of the desk's status, in the desk's order, closed by "Close"
 * (the desk windows' word; the main session's ruling, 2026-09-26).
 *
 * Which figure leads is the desk status bar's order per type (ADR 0002), handed in by the
 * editor page; this part renders it and decides nothing. The sheet's facts are the desk's own
 * elements, handed in the same way.
 *
 * Precedent: `reference/patterns/a-status-readout.md` (Pages for iPhone, "The word count
 * appears near the bottom of the screen"; "To see other statistics, tap the word counter"),
 * its sheet `reference/patterns/a-sheet-and-its-heights.md`.
 */
import { useState, type ReactNode } from 'react'
import { Sheet } from './Sheet'
import './statusReadout.css'

export interface StatusReadoutProps {
  /** The one figure: the desk status bar's first readout for this type. */
  figure: string
  /** The sheet's name. */
  sheetTitle: string
  /** The rest of the status, in the desk's order. */
  children: ReactNode
}

export function StatusReadout({ figure, sheetTitle, children }: StatusReadoutProps) {
  const [open, setOpen] = useState(false)
  const [button, setButton] = useState<HTMLButtonElement | null>(null)
  return (
    <>
      <button
        ref={setButton}
        type="button"
        className="phone-status"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {figure}
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={sheetTitle}
        heading
        modal
        close={{ label: 'Close', form: 'word' }}
        opener={button}
        className="phone-status-sheet"
      >
        {children}
      </Sheet>
    </>
  )
}
