/** What the sheet that came back says of the project's ads, with the columns the writer reads it by, for the
 *  desk's view of it and a phone's. Nothing is the project's before `keep`. */
import { useMemo, useState } from 'react'
import { newsIn, type Ad, type SheetChoice } from '@katib/core/adSheet'
import { putSheet, tableWithAds, type SheetHere } from './adsHere'
import type { Ads } from './useAds'

export function useSheetBack({ tables }: SheetHere, { ads, project, keep }: Ads) {
  const read = useMemo(() => tableWithAds(tables, ads), [tables, ads])
  const [chosen, setChosen] = useState<Partial<SheetChoice>>({})
  const choice: SheetChoice = { status: read?.status ?? null, reason: read?.reason ?? null, figures: new Set(read?.earned), ...chosen }
  const { status, reason, figures } = choice
  const said = read && project ? newsIn(project, read, choice, ads) : null
  const names = (of: readonly Ad[]) => of.map(({ name }) => name)
  return {
    /** Null where no row of the sheet is of an ad here. */
    read,
    status,
    reason,
    figures,
    columns: read?.columns ?? [],
    /** The ones that may be figures: whatever is not the status or its reason. */
    others: (read?.columns ?? []).filter(({ at }) => at !== status && at !== reason),
    choose: (next: Partial<SheetChoice>) => setChosen({ ...chosen, ...next }),
    tick: (at: number, on: boolean) => setChosen({ ...chosen, figures: new Set(on ? [...figures, at] : [...figures].filter((one) => one !== at)) }),
    news: said?.news ?? [],
    rest: said
      ? [
          { label: 'Not in this project', names: said.unknown },
          { label: 'Not in this sheet', names: names(said.missing) },
          { label: 'In more than one row', names: names(said.twice) },
          { label: 'No change', names: names(said.same) },
        ].filter((one) => one.names.length > 0)
      : [],
    keep: () => {
      if (!said) return
      keep(said.news)
      putSheet(null)
    },
    leave: () => putSheet(null),
  }
}
export type SheetBackHere = ReturnType<typeof useSheetBack>
export const NONE_FOUND = 'None of this project’s ads is in this sheet.'
