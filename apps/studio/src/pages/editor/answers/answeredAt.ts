import { DAY_AND_TIME, DAY_AND_YEAR, when } from '@/shared/when'

/** "4 Mar, 10:00", with its year once that is not this one. */
export const answeredAt = (iso: string): string =>
  when(iso, new Date(iso).getFullYear() === new Date().getFullYear() ? DAY_AND_TIME : { ...DAY_AND_YEAR, hour: 'numeric', minute: '2-digit' })
