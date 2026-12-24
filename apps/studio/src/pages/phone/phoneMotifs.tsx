/**
 * MOTIFS ON A PHONE (ADR 0257 VD-16; ADR 0247): in Properties, a row for each motif with how many
 * uses it has, and that row's page: every use with its time and how long after the last it comes,
 * the writer's two rules, and Remove. There is no lane on a phone, as there is no Timeline. The
 * desk's part is `pages/editor/motifsGroup.tsx`, and what the two share `motifUses.ts` beside it.
 *
 * Precedent: `reference/patterns/a-phrase-planted-on-purpose.md`, in the rows of
 * `reference/patterns/controls-on-a-phone.md`.
 */
import { formatFrontTime, formatSeconds, type StoryMotif } from '@katib/core'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import type { CanvasBodySelection } from '@/pages/editor/canvas/useProseCanvas'
import { removeMotif, ruleKey, RULES, useMotifReading, useRuleField, usesInWords } from '@/pages/editor/motifUses'
import { useWrites } from '@/shared/projectLimit'
import { Facts, ListGroup, ListRow } from '@/shared/phone/rows'

export function MotifRows({ onOpen }: { onOpen: (motifId: string) => void }) {
  const reading = useMotifReading()
  return reading ? (
    <ListGroup heading="Motifs">
      {reading.motifs.map(({ motif, uses }) => (
        <ListRow key={motif.id} title={`“${motif.phrase}”`} detail={usesInWords(uses.length)} chevron onPress={() => onOpen(motif.id)} />
      ))}
    </ListGroup>
  ) : null
}

/** A rule in its row, as the runtime target's: the whole row is the field's label. */
function RuleRow({ motif, says }: { motif: StoryMotif; says: (typeof RULES)[number] }) {
  const edits = useWrites()
  const field = useRuleField(motif, says.rule)
  const id = `phone-motif-${says.rule}`
  return (
    <li className={cn('phone-item phone-item--1', edits.limit && 'is-disabled')}>
      <label className="phone-item__main phone-properties__number" htmlFor={id} {...edits.around}>
        <span className="phone-item__line1">{says.before}</span>
        <input id={id} className="phone-properties__number-field" type="text" inputMode={says.rule === 'most' ? 'numeric' : undefined} enterKeyHint="done" autoComplete="off" dir="ltr" placeholder={says.placeholder} {...field} {...edits.type(field.onChange)} />
        <span className="phone-properties__unit">{says.after}</span>
      </label>
    </li>
  )
}

/** One motif's page. */
export function MotifPage({ motifId, onClose, onGo, pop }: { motifId: string; onClose: () => void; onGo: (words: CanvasBodySelection) => void; pop: () => void }) {
  const { applyDocumentOperation } = useStudio()
  const found = useMotifReading()?.motifs.find(({ motif }) => motif.id === motifId)
  if (!found) return null
  const { motif, uses } = found

  return (
    <>
      <ListGroup heading={usesInWords(uses.length)}>
        {uses.map((use) => (
          <ListRow
            key={`${use.sectionId}${use.start}`}
            title={formatFrontTime(use.at)}
            detail={<Facts facts={[use.sectionTitle.trim() || 'Untitled section', ...(use.gap === undefined ? [] : [`${formatSeconds(use.gap)} later`])]} />}
            onPress={() => {
              onClose()
              onGo({ sectionId: use.sectionId, start: use.start, end: use.end, quote: use.words })
            }}
          />
        ))}
      </ListGroup>
      <ListGroup>
        {RULES.map((says) => (
          <RuleRow key={ruleKey(motif, says.rule)} motif={motif} says={says} />
        ))}
      </ListGroup>
      <ListGroup>
        <ListRow
          title="Remove"
          tone="destructive"
          writes
          onPress={() => {
            applyDocumentOperation((doc) => removeMotif(doc, motifId))
            pop()
          }}
        />
      </ListGroup>
    </>
  )
}
