/**
 * COPY RULES FROM ANOTHER PROJECT, ON A PHONE (ADR 0257 VD-17; ADR 0247): the window `CopyRules.tsx`
 * opens, as a sheet with Cancel and Copy in its bar. Project is a row whose answers are a page pushed
 * inside, and each rule is a row to tick. What it reads and does is the desk's (`rulesToCopy.ts`).
 *
 * Precedent: `docs/studio/reference/patterns/words-to-check.md`, in the rows of
 * `docs/studio/reference/patterns/controls-on-a-phone.md`.
 */
import { Fragment, useState } from 'react'
import { constraintKind } from '@katib/core/craftCatalogue'
import { isolateAuto, type WordingRule } from '@katib/core'
import { RULE_KINDS, type RulesToCopyJob, type RuleToCopy } from '@/pages/editor/rulesToCopy'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import { namesIsolated } from '@/shared/FactsDot'

/** The bar has no room for the desk's title between Cancel and Copy. */
const TITLE = 'Copy rules'

const says = ({ instead, reason }: WordingRule): string => [...(instead ? [`You say “${instead}”.`] : []), ...(reason ? [reason] : [])].join(' ')

export function PhoneCopyRules({ job, onClose }: { job: RulesToCopyJob; onClose: () => void }) {
  const [choosing, setChoosing] = useState(false)
  const take = () => {
    job.copy()
    onClose()
  }
  return (
    <Sheet
      open
      kind="window"
      title={choosing ? 'Project' : TITLE}
      onClose={onClose}
      close={null}
      cancel={choosing ? undefined : onClose}
      act={choosing ? undefined : { label: 'Copy', onAct: take, disabled: job.none }}
      back={choosing ? { accessibleName: backTo(TITLE), onBack: () => setChoosing(false) } : undefined}
    >
      {choosing ? (
        <OptionList
          legend="Project"
          options={job.offered.map(({ id, title }) => ({ id, label: title }))}
          value={job.project?.id ?? null}
          onChoose={(id, how) => {
            job.choose(id)
            if (how === 'tap') setChoosing(false)
          }}
        />
      ) : (
        <>
          <ListGroup>
            <ChoiceRow label="Project" answer={job.project?.title ?? ''} onPress={() => setChoosing(true)} />
            <ListRow title="All rules" checked={job.all} checkAt="leading" disabled={job.nothingNew} onPress={job.toggleAll} />
          </ListGroup>
          {RULE_KINDS.map((kind) => {
            const rules = job.rules.filter((one) => one.kind === kind)
            return rules.length === 0 ? null : (
              <ListGroup key={kind} heading={constraintKind(kind)?.name}>
                {rules.map((one) => (
                  <RuleRow key={one.key} one={one} taken={job.isTaken(one.key)} onPress={() => job.toggle(one.key)} />
                ))}
              </ListGroup>
            )
          })}
        </>
      )}
    </Sheet>
  )
}

function RuleRow({ one: { rule, here, same }, taken, onPress }: { one: RuleToCopy; taken: boolean; onPress: () => void }) {
  const own = says(rule)
  const old = here && says(here)
  const effect = same ? 'Already here' : here ? (old ? `Replaces the rule here: ${old}` : 'Replaces the rule here.') : undefined
  const lines = [own, effect].filter((words): words is string => Boolean(words))
  // The whole of it is on the screen: it is what the writer would lose.
  const detail = lines.map((words, at) => (
    <Fragment key={at}>
      {at > 0 ? <br /> : null}
      {namesIsolated(words)}
    </Fragment>
  ))
  return <ListRow className="phone-terms__place" title={rule.avoid.map(isolateAuto).join(', ')} titleWraps {...(lines.length > 0 && { detail, detailText: lines[0], detailWraps: true })} checked={taken} checkAt="leading" disabled={same} onPress={onPress} />
}
