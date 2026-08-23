import { type ReactNode } from 'react'
import { cn } from '@katib/ui'

/**
 * A FIELD-LEVEL WRITE-BACK CONTRACT (ADR 0079, IDE-042).
 *
 * Precedent: this studio's own `LineageLine` (ADR 0038, N9) — the only checked source
 * for this vocabulary, internal or external
 * (`docs/studio/research/derived-value-disclosure-and-command-effects.md` §2). It
 * already states, for a whole derived DOCUMENT, exactly what this component states for
 * one FIELD: where the data came from, and that editing it here is local and does not
 * travel — "Nothing here changes unless you change it" (`LineageLine.tsx:91`) is this
 * component's `local-only` sentence, reused rather than reworded.
 *
 * Scoped, not universal (per the standing-explanation discipline
 * `research/view-headers-and-standing-explainers.md` already forced a removal pass
 * over): this is for the handful of fields where a writer has real reason to wonder
 * "does editing this change something else?" — a translation, a keep-as-is mark — not
 * a label bolted onto every field in the app.
 */
export type WriteBackContract = 'writes-to-source' | 'local-only' | 'one-time-copy'

const SENTENCE: Record<WriteBackContract, string> = {
  'writes-to-source': 'Writes back to the script — editing this changes your manuscript too.',
  'local-only': 'Nothing here changes unless you change it — local to this field.',
  'one-time-copy': 'A one-time copy of the words as they were — it will not update if the source changes later.',
}

export interface WriteBackHintProps {
  contract: WriteBackContract
  /** Overrides the contract's own default sentence — for a field where the plain
   *  contract word needs naming what specifically stays local (e.g. two fields at
   *  once). Rare: most callers take the default. */
  children?: ReactNode
  className?: string
}

export function WriteBackHint({ contract, children, className }: WriteBackHintProps) {
  return <span className={cn('w-meta', 'writeback-hint', className)}>{children ?? SENTENCE[contract]}</span>
}
