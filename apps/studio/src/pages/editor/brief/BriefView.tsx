import { briefField, setBriefField, type Brief } from '@katib/core'
import { type BriefProfile } from '@katib/packs'
import { HelpLink } from '@/shared/helpLink'
import { RuntimeTargetPointer } from '../RuntimeTargetPointer'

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
 * The record belongs to the PROJECT (ADR 0037 §1, building out ADR 0029's D1). One idea
 * decides the video, and everything cut from it — a Short, a newsletter version, a
 * draft — is the same video, so it inherits the same idea rather than getting a second
 * one. It was the one record ADR 0029 named as genuinely in the wrong place.
 *
 * The move keeps every promise the document-owned version made. ⌘Z in a field still
 * undoes THAT field, because the project half rides the provider's own edit ledger
 * beside the document half — which is exactly the hazard ADR 0024 chose
 * document-ownership to avoid, answered rather than re-argued. A brief a project has
 * never had is read forward from its documents, so an existing project opens showing
 * the lines the writer already wrote, and nothing on disk is rewritten until they type.
 *
 * Precedent: ADR 0026 — the pack-declared optional-fields brief form this view
 * transcribes: no wizard, no required field, no completeness meter.
 */
interface BriefViewProps {
  profile: BriefProfile
  brief: Brief
  onEdit: (updater: (brief: Brief) => Brief, coalesceKey?: string) => void
  /**
   * Reveal the runtime target where it lives (F6, C-051). The Brief was the FIRST place
   * a writer looked for how long the video should be, and it is the wrong place by
   * design: a brief is the whole job's, and how long one script runs is that script's
   * own (ADR 0013, ADR 0037 §1). So the header says where the fact is instead of the
   * pack growing a fifth field — ADR 0026's fields stay exactly what the pack declares.
   */
  onShowRuntimeTarget: () => void
}

export function BriefView({
  profile,
  brief,
  onEdit,
  onShowRuntimeTarget,
}: BriefViewProps) {
  return (
    <div className="br-view">
      <header className="br-head">
        <h2 className="w-page-title br-head__title">{profile.label}</h2>
        {/* No generated "For the whole job — {project}" sentence and no standing blurb
            paragraph (re-grounded 2026-08-21, research/view-headers-and-standing-explainers.md):
            no surveyed tool prints either — context is already ambient in the project bar
            and the tree, and "every document in this project shares it" is now said on
            the Brief Help page instead of every time this header opens (helpContent.test.ts). */}
        <p className="w-meta br-head__meta">
          <HelpLink topic="brief" />
        </p>
        {/* The one fact writers came here for and never found (C-051). It is the one
            header note left, because it points at a live control rather than explaining
            something (ADR 0034 §5's kept-always-visible class). */}
        <RuntimeTargetPointer className="br-head__blurb" onShow={onShowRuntimeTarget} />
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
