import { DEFAULT_ICON_SIZE, STROKE, type IconProps } from '@/shared/icons'

/** The run of show: parts in their order, and the end they have to meet. */
export function RunOfShowIcon({ className, size = DEFAULT_ICON_SIZE }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth="1.8" className={className} width={size} height={size} {...STROKE}>
      <path d="M4 6.5h9M18 4v5M4 12h16M4 17.5h7" strokeLinecap="round" />
    </svg>
  )
}
