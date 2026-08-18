import {
  briefField,
  setBriefField,
  type Brief,
  type StudioDocument,
} from '@katib/core'
import { type BriefProfile } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { HelpLink } from '@/shared/helpLink'

/**
 * The BRIEF node's view (ADR 0026) — the few plain lines this video is decided by,
 * reached from the project tree.
 *
 * It is a small card of optional fields and nothing else. There is no wizard, no
 * required field, no completeness meter, no "your brief is 3/4 done", and no reading of
 * the script back against it — a brief that says one thing while the script says
 * another is a fact about the writer's thinking, not an error for the studio to report
 * (ADR 0004 forbids the fake measure such a check would need, and ADR 0024 already
 * refused exactly this for titles).
 *
 * The FIELDS come from the pack (ADR 0002): a profile declares which lines this kind of
 * production is briefed with, their order, and the sentence of help naming the trade's
 * own word for each. Nothing about advertising's or journalism's vocabulary is
 * hardcoded here, and a second kind of production is a second data record.
 *
 * The record is document-owned, so every keystroke here is one ordinary document edit:
 * ⌘Z in a field undoes THAT field, the document goes dirty, the crash backup arms, and
 * Save/History/`.ktb` carry it — the same decision ADR 0024 took for packaging, applied
 * again rather than re-taken.
 */
interface BriefViewProps {
  document: StudioDocument
  profile: BriefProfile
  brief: Brief
  onEdit: (updater: (brief: Brief) => Brief, coalesceKey?: string) => void
}

export function BriefView({ document: doc, profile, brief, onEdit }: BriefViewProps) {
  return (
    <div className="br-view">
      <header className="br-head">
        <h2 className="w-page-title br-head__title">{profile.label}</h2>
        <p className="w-meta br-head__meta">
          For <Bidi>{doc.title || 'Untitled'}</Bidi> <HelpLink topic="brief" />
        </p>
        <p className="w-note br-head__blurb">{profile.blurb}</p>
      </header>

      <div className="br-fields">
        {profile.fields.map((field) => {
          const id = `br-${field.id}`
          const value = briefField(brief, field.id)
          const pins = profile.promiseFieldId === field.id
          return (
            <section className="br-field" key={field.id} aria-labelledby={`${id}-label`}>
              <h3 className="w-view-title br-field__title" id={`${id}-label`}>
                <label htmlFor={id}>{field.label}</label>
              </h3>
              <p className="w-note br-field__help" id={`${id}-help`}>
                {field.help}
                {/* Said here, where the writer is typing it, rather than left for them
                    to discover: this is the line that pins above the manuscript. */}
                {pins ? ' It pins to the promise strip while you write.' : ''}
              </p>
              {field.shape === 'line' ? (
                <input
                  id={id}
                  className="ed-input ed-input--well br-input"
                  type="text"
                  dir="auto"
                  value={value}
                  placeholder={field.placeholder}
                  aria-describedby={`${id}-help`}
                  onChange={(event) =>
                    onEdit(
                      (current) => setBriefField(current, field.id, event.target.value),
                      `brief:${field.id}`,
                    )
                  }
                />
              ) : (
                <textarea
                  id={id}
                  className="ed-input ed-input--well br-textarea"
                  dir="auto"
                  rows={3}
                  value={value}
                  placeholder={field.placeholder}
                  aria-describedby={`${id}-help`}
                  onChange={(event) =>
                    onEdit(
                      (current) => setBriefField(current, field.id, event.target.value),
                      `brief:${field.id}`,
                    )
                  }
                />
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
