import { useContext } from 'react'
import { cn } from '@katib/ui'
import { ProjectLimit, writesUnder } from '@/shared/projectLimit'

/**
 * The studio's ONE chip-styled single-choice control — shared by the Inspector's
 * Status switch, the Materials pane's "Show sources" filter, and the craft ruler's act
 * count. Before this, each of the three hand-rolled its own `role="radio"` buttons:
 * no arrow-key navigation (native radio inputs give it for free, in every browser,
 * with no code here to get wrong), and a screen reader had to be told what a
 * `role="radio"` button even was rather than reading the control it already knows.
 *
 * A REAL `<input type="radio">` per option, visually hidden and wrapped in a `<label>`
 * that carries the chip's own look — so the segmented-control VISUAL is unchanged, only
 * the element underneath it is the one the platform already understands. See Packaging's
 * candidate list and Preferences' `ChoiceGroup` for the studio's other native-radio
 * shape (a vertical list with its own text per row); this is the same mechanics for the
 * compact chip-row shape those two do not fit.
 */
export interface ChipRadioOption<T extends string> {
  id: T
  label: string
}

interface ChipRadioGroupProps<T extends string> {
  /** The group's own name — also the screen-reader label and the native `name`. */
  legend: string
  /** Unique per group on the page, so two chip groups never merge into one native set. */
  name: string
  options: readonly ChipRadioOption<T>[]
  /** One of them, or none yet. */
  value: T | null
  onChange: (id: T) => void
  /** The chosen one pressed again, where none is an answer too. */
  onClear?: () => void
  /** The choice changes the project, so a role that may not make it sees it greyed. */
  writes?: boolean
  /** The row's own class — defaults to the Inspector Status / Materials filter shape. */
  className?: string
  /** Each chip's own class — defaults to the same shape. */
  optionClassName?: string
}

export function ChipRadioGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  onClear,
  writes = false,
  className = 'ed-status',
  optionClassName = 'ed-status-btn',
}: ChipRadioGroupProps<T>) {
  const limit = useContext(ProjectLimit)
  const edits = writesUnder(writes ? limit : null)
  return (
    <div className={className} role="radiogroup" aria-label={legend}>
      {options.map((option) => {
        const checked = option.id === value
        return (
          <label key={option.id} className={cn(optionClassName, checked && 'is-active')} {...edits.around}>
            <input
              type="radio"
              className="w-visually-hidden"
              name={name}
              value={option.id}
              checked={checked}
              {...edits.tick(() => onChange(option.id))}
              {...(checked && onClear && edits.limit === null ? { onClick: onClear } : {})}
            />
            {option.label}
          </label>
        )
      })}
    </div>
  )
}
