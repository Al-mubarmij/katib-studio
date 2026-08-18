/**
 * "How this works" — the one seam between a view and the Help page about it (N6,
 * ADR 0034).
 *
 * THE PROBLEM IT SOLVES. The interaction pass counted 60+ hardcoded instructional
 * sentences and named the fault exactly: not that any one of them is wrong, but that a
 * returning writer re-reads paragraphs of citation-backed footnotes every time they
 * open Packaging or Captions, with nothing behind them and no way to put them away
 * (`reference/interaction-qa-2026-08-17.md` finding 5). Moving that prose into Help is
 * only half an answer — the other half is a way BACK to it from the view it explains,
 * or the writer has to go looking for a page they do not know exists.
 *
 * So this is VS Code's deep-linked walkthrough idea, without the walkthrough: one quiet
 * inline link per view, naming the page it opens.
 *
 * WHY A CONTEXT RATHER THAN A PROP. The link is needed on Packaging, Deliverables and
 * its seven children, the Brief, Hand off, the reading surface and the Inspector — and
 * `openHelp` lives on the command context in `app/`, which a page may not import
 * (ADR 0002). Threading one callback through nine components' props would put a
 * parameter about HELP into the signature of every view that has nothing else to do
 * with it. A context declared here in `shared/` is provided by the shell and consumed
 * where it is used, which is the same shape `StudioProvider` already has.
 *
 * OUTSIDE A PROVIDER IT RENDERS NOTHING. A unit test that mounts one panel gets no
 * link and no crash, and no test has to learn that Help exists.
 */
import { createContext, useContext, type ReactNode } from 'react'

type OpenHelp = (topic: string) => void

const HelpLinkContext = createContext<OpenHelp | null>(null)

export function HelpLinkProvider({
  openHelp,
  children,
}: {
  openHelp: OpenHelp
  children: ReactNode
}) {
  return <HelpLinkContext.Provider value={openHelp}>{children}</HelpLinkContext.Provider>
}

export function useHelpLink(): OpenHelp | null {
  return useContext(HelpLinkContext)
}

export interface HelpLinkProps {
  /** The Help page's own id, e.g. `packaging` or `deliverable.captions`. */
  topic: string
  /**
   * What the link says. Defaults to "How this works", which is the plainest phrasing
   * and the one every view uses unless it has a reason not to.
   */
  label?: string
}

export function HelpLink({ topic, label = 'How this works' }: HelpLinkProps) {
  const openHelp = useHelpLink()
  if (!openHelp) return null
  return (
    <button type="button" className="ed-link ed-help-link" onClick={() => openHelp(topic)}>
      {label}
    </button>
  )
}
