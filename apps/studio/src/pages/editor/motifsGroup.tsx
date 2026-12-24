/**
 * MOTIFS ON THE DESK (ADR 0257 VD-16): Properties' Motifs group, each motif with every use, its time
 * and how long after the last it comes, and the writer's two rules; and the Timeline's Motifs lane, a
 * tick at each of the same uses. A use goes to its words from either.
 *
 * Precedent: `reference/patterns/a-phrase-planted-on-purpose.md`: Final Cut Pro's timeline index is
 * the list beside the timeline, and the same items stand on it.
 *
 * Fetched with a document's first motif, never at the start (ADR 0129).
 */
import { useEffect, useRef, useState } from 'react'
import { formatFrontTime, formatSeconds, type StoryMotif } from '@katib/core'
import { Bidi } from '@katib/ui'
import { roleLimit } from '@/features/sharing/roleLimits'
import { useStudio } from '@/features/session/StudioProvider'
import { Tooltip } from '@/shared/Tooltip'
import { BoundedList } from './BoundedList'
import type { CanvasBodySelection } from './canvas/useProseCanvas'
import { removeMotif, ruleKey, RULES, ruleSays, useMotifReading, useRuleField, usesInWords, type MotifUse, type MotifUses } from './motifUses'
import { startPulse } from './pulse'

const titleOf = (use: MotifUse): string => use.sectionTitle.trim() || 'Untitled section'
const goTo = (use: MotifUse, onGo?: (words: CanvasBodySelection) => void) => () => onGo?.({ sectionId: use.sectionId, start: use.start, end: use.end, quote: use.words })

function RuleField({ motif, says }: { motif: StoryMotif; says: (typeof RULES)[number] }) {
  const field = useRuleField(motif, says.rule)
  const id = `ed-motif-${says.rule}-${motif.id}`
  return (
    <div className="ed-insp-row">
      <label className="w-label ed-insp-key" htmlFor={id}>
        {says.before}
      </label>
      <span className="w-value ed-insp-val ed-insp-target">
        <input id={id} className="w-value ed-insp-number" type="text" inputMode={says.rule === 'most' ? 'numeric' : undefined} dir="ltr" autoComplete="off" placeholder={says.placeholder} aria-describedby={`${id}-unit`} {...field} />
        <span id={`${id}-unit`} className="w-meta ed-insp-unit">
          {says.after}
        </span>
      </span>
    </div>
  )
}

function Motif({ found: { motif, uses }, alone, opened, onGo, onRemove }: { found: MotifUses; alone: boolean; opened: number; onGo?: (words: CanvasBodySelection) => void; onRemove: () => void }) {
  const { liveRole } = useStudio()
  // Open where it is the only one, and each time it is asked for; the writer closes it as they like.
  const [asked, setAsked] = useState(opened)
  const [expanded, setExpanded] = useState(alone || opened > 0)
  if (opened !== asked) {
    setAsked(opened)
    if (opened > 0) setExpanded(true)
  }
  const may = roleLimit(liveRole, 'edit') === null
  return (
    <details open={expanded} onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary className="w-prose">
        <Bidi>“{motif.phrase}”</Bidi> <span className="w-meta">{usesInWords(uses.length)}</span>
      </summary>
      <BoundedList
        items={uses}
        what="uses"
        as="ol"
        className="ed-promise-list"
        render={(use) => (
          <li key={`${use.sectionId}${use.start}`} className="ed-insp-row">
            <span className="ed-insp-target">
              <button type="button" className="ed-link" dir="ltr" aria-label={`Go to ${formatFrontTime(use.at)}, ${titleOf(use)}`} onClick={goTo(use, onGo)}>
                {formatFrontTime(use.at)}
              </button>
              <Bidi className="w-meta">{titleOf(use)}</Bidi>
            </span>
            {use.gap === undefined ? null : <span className="w-meta ed-insp-key">{formatSeconds(use.gap)} later</span>}
          </li>
        )}
      />
      {may ? (
        <>
          {RULES.map((says) => (
            <RuleField key={ruleKey(motif, says.rule)} motif={motif} says={says} />
          ))}
          <button type="button" className="ed-link" aria-label={`Remove the motif “${motif.phrase}”`} onClick={onRemove}>
            Remove
          </button>
        </>
      ) : (
        RULES.map((says) => {
          const rule = ruleSays(says, motif)
          return rule && <p key={says.rule} className="w-value ed-insp-empty">{rule}</p>
        })
      )}
    </details>
  )
}

export interface MotifsGroupProps {
  onGo?: (words: CanvasBodySelection) => void
  /** Open and light this motif: Show uses, and marking a phrase that is one already. */
  reveal?: { id: string; token: number } | null
  onRevealed?: () => void
}

export function MotifsGroup({ onGo, reveal = null, onRevealed }: MotifsGroupProps) {
  const { applyDocumentOperation } = useStudio()
  const reading = useMotifReading()
  const card = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [opened, setOpened] = useState<{ id: string; token: number } | null>(null)
  const at = reveal && reading ? reading.motifs.findIndex(({ motif }) => motif.id === reveal.id) : -1
  if (at >= 0 && opened?.token !== reveal!.token) setOpened(reveal)
  useEffect(() => {
    if (at < 0 || !opened || opened.token !== reveal?.token) return
    const row = card.current?.querySelector<HTMLElement>(`[data-motif-id="${CSS.escape(opened.id)}"]`)
    if (!row) return
    row.scrollIntoView({ block: 'nearest' })
    startPulse(row)
    onRevealed?.()
  }, [at, opened, reveal, onRevealed])
  if (!reading) return null
  return (
    <section ref={card} className="ed-insp-card" aria-label="Motifs">
      <h3 ref={heading} tabIndex={-1} className="w-card-title ed-insp-card-title">
        Motifs
      </h3>
      <BoundedList
        items={reading.motifs}
        what="motifs"
        className="ed-promise-list"
        showAtLeast={at + 1}
        render={(found) => (
          <li key={found.motif.id} className="ed-promise-item" data-motif-id={found.motif.id}>
            <Motif
              found={found}
              alone={reading.motifs.length === 1}
              opened={opened?.id === found.motif.id ? opened.token : 0}
              onGo={onGo}
              onRemove={() => {
                applyDocumentOperation((doc) => removeMotif(doc, found.motif.id))
                heading.current?.focus()
              }}
            />
          </li>
        )}
      />
    </section>
  )
}

/** The lane: a line for each motif over the whole of the runtime, and a tick where each use is said. */
export function MotifsLane({ onGo }: { onGo?: (words: CanvasBodySelection) => void }) {
  const reading = useMotifReading()
  if (!reading) return null
  return reading.motifs.map(({ motif, uses }) => (
    <div key={motif.id} role="group" aria-label={`“${motif.phrase}”, ${usesInWords(uses.length)}`}>
      <Bidi className="w-meta">“{motif.phrase}”</Bidi>
      <div className="ed-exposure-bar">
        {uses.map((use) => (
          <Tooltip key={`${use.sectionId}${use.start}`} label={`${formatFrontTime(use.at)}, ${titleOf(use)}`}>
            <button
              type="button"
              className="ed-exposure-segment"
              // Left to right in both languages, as the bar is; the first instant and the last both
              // stand whole inside it. A line of 4 at full strength, in a target of 24.
              style={{ opacity: 1, width: 24, padding: '0 10px', backgroundClip: 'content-box', left: `calc((100% - 24px) * ${Math.min(1, use.at / Math.max(1, reading.totalSeconds)).toFixed(4)})` }}
              aria-label={`Go to ${formatFrontTime(use.at)}, ${titleOf(use)}`}
              onClick={goTo(use, onGo)}
            />
          </Tooltip>
        ))}
      </div>
    </div>
  ))
}
