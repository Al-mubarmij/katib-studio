/** How a joke went, one press each (ADR 0262 SU-3): the chosen one pressed again takes it back. */
import type { Outcome } from '@katib/core/nights'
import { ChipRadioGroup } from '../ChipRadioGroup'
import type { GigRow } from './useGig'
import { MARKS } from './useNights'

export const Marks = ({ row, onMark }: { row: GigRow; onMark: (outcome: Outcome) => void }) => (
  <ChipRadioGroup legend={`How “${row.name}” went`} name={`went-${row.id}`} options={MARKS} value={row.outcome} onChange={onMark} onClear={() => row.outcome && onMark(row.outcome)} writes className="gg-marks" optionClassName="gg-mark" />
)
