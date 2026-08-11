import { type RefObject } from 'react'
import { type Section } from '@katib/core'
import { Bidi } from '@katib/ui'
import { SectionBlock } from './SectionBlock'

/**
 * The manuscript — the whole piece as ONE continuous, centered reading column
 * (ADR 0003): a quiet header (format, title, honest length readout) followed by
 * every section's heading + body, in order, editable inline. The scroll container
 * is exposed via `scrollRef` so the binder can scroll a section into view and the
 * scroll-spy can track which section is on screen.
 */
interface ManuscriptProps {
  scrollRef: RefObject<HTMLDivElement | null>
  title: string
  formatLabel: string
  readout: string
  sections: Section[]
  onEditTitle: (id: string, title: string) => void
  onEditBody: (id: string, body: string) => void
  registerSection: (id: string, el: HTMLElement | null) => void
}

export function Manuscript({
  scrollRef,
  title,
  formatLabel,
  readout,
  sections,
  onEditTitle,
  onEditBody,
  registerSection,
}: ManuscriptProps) {
  return (
    <main className="ed-manuscript">
      <div className="ed-ms-scroll" ref={scrollRef}>
        <div className="ed-column">
          <header className="ed-ms-head">
            <div className="ed-ms-kicker">
              <span className="ed-ms-tag">{formatLabel}</span>
              <span>One continuous page</span>
            </div>
            <h1 className="ed-ms-title">
              <Bidi>{title || 'Untitled'}</Bidi>
            </h1>
            <p className="ed-ms-meta">{readout}</p>
          </header>

          {sections.map((section) => (
            <SectionBlock
              key={section.id}
              section={section}
              onEditTitle={onEditTitle}
              onEditBody={onEditBody}
              register={registerSection}
            />
          ))}
        </div>
      </div>
    </main>
  )
}
