/**
 * COPY RULES FROM ANOTHER PROJECT (ADR 0257 VD-17): the button at the foot of the constraints rack, and
 * the window it opens. The writer picks a project and sees its rules of both kinds, ticked; Copy brings
 * the ticked ones in as this project's own, in one step to undo, and the other project is not touched.
 *
 * With no other project that has rules there is no button. A phone draws the window as its own sheet
 * (`PhoneCopyRules.tsx`), fetched there.
 *
 * Precedent: `docs/studio/reference/patterns/words-to-check.md` (Google Slides' Import slides, with
 * Word's Organizer opening on a file already shown).
 */
import { apart } from '@/shared/words'
import { lazy, Suspense, useState, type FormEvent } from 'react'
import { constraintKind } from '@katib/core/craftCatalogue'
import { type WordingRule } from '@katib/core'
import { Bidi, Words } from '@katib/ui'
import { useProjectWrites } from '@/shared/projectLimit'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { RULE_KINDS, useRulesToCopy, type RulesToCopyJob, type RuleToCopy } from './rulesToCopy'

const PhoneCopyRules = lazy(() => import('@/pages/phone/PhoneCopyRules').then((m) => ({ default: m.PhoneCopyRules })))

export default function CopyRules() {
  const edits = useProjectWrites()
  const phone = useCompactShell()
  const job = useRulesToCopy()
  const [open, setOpen] = useState(false)
  if (job.offered.length === 0) return null
  const close = () => setOpen(false)
  return (
    <>
      <button type="button" className="ed-control" aria-haspopup="dialog" {...edits.press(() => setOpen(true))}>
        Copy rules from another project…
      </button>
      {open ? phone ? (
        <Suspense fallback={null}>
          <PhoneCopyRules job={job} onClose={close} />
        </Suspense>
      ) : (
        <CopyRulesWindow job={job} onClose={close} />
      ) : null}
    </>
  )
}

function CopyRulesWindow({ job, onClose }: { job: RulesToCopyJob; onClose: () => void }) {
  const take = (event: FormEvent) => {
    event.preventDefault()
    if (job.none) return
    job.copy()
    onClose()
  }
  return (
    <StudioWindow open title="Copy rules from another project" onClose={onClose} variant="copy-rules" headerEnd={null}>
      <form className="acct-form" onSubmit={take}>
        <label className="acct-group">
          <span className="w-label">Project</span>
          <select className="ed-control" value={job.project?.id} onChange={(event) => job.choose(event.target.value)}>
            {job.offered.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label className="pw-choice-label">
          <input type="checkbox" checked={job.all} disabled={job.nothingNew} onChange={job.toggleAll} />
          <span className="w-value">All rules</span>
        </label>
        {RULE_KINDS.map((kind) => {
          const rules = job.rules.filter((one) => one.kind === kind)
          return rules.length === 0 ? null : (
            <fieldset key={kind} className="pw-choices">
              <legend className="w-label pw-legend">{constraintKind(kind)?.name}</legend>
              {rules.map((one) => (
                <label key={one.key} className="pw-choice-label">
                  <input type="checkbox" checked={job.isTaken(one.key)} disabled={one.same} onChange={() => job.toggle(one.key)} />
                  <RuleLines one={one} />
                </label>
              ))}
            </fieldset>
          )
        })}
        <div className="sw-acts">
          <button type="button" className="ed-control" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="ed-control ed-control--primary" disabled={job.none}>
            Copy
          </button>
        </div>
      </form>
    </StudioWindow>
  )
}

/** A rule as the window shows it: its words, what it says, and what taking it does here. */
function RuleLines({ one: { rule, here, same } }: { one: RuleToCopy }) {
  return (
    <span className="pw-choice-text">
      <Words className="w-value" text={rule.avoid.join(' ')}>
        {apart(rule.avoid)}
      </Words>
      <RuleSays rule={rule} />
      {same ? <span className="w-meta">Already here</span> : null}
      {here ? (
        <>
          <span className="w-meta">{here.instead || here.reason ? 'Replaces the rule here:' : 'Replaces the rule here.'}</span>
          <RuleSays rule={here} />
        </>
      ) : null}
    </span>
  )
}

function RuleSays({ rule: { instead, reason } }: { rule: WordingRule }) {
  return (
    <>
      {instead ? (
        <span className="w-note">
          You say “<Bidi>{instead}</Bidi>”.
        </span>
      ) : null}
      {reason ? (
        <Words className="w-note">{reason}</Words>
      ) : null}
    </>
  )
}
