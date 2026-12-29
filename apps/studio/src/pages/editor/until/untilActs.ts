/**
 * WHAT IS DONE WITH WORDS THAT HAVE A LAST DAY (ADR 0259 point 8), from Catch up and from their page: the usual
 * ones put back, what stands there kept, or another day set. Each is one act over the pages, with one Undo.
 */
import type { StudioDocument } from '@katib/core'
import type { Until } from '@katib/core/lastDay'
import { keepingAsItIs, puttingBack, untilAnother, type PageChange } from '@katib/core/projectPlaces'
import { infoNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'

type Studio = Pick<ReturnType<typeof useStudio>, 'actOnPages' | 'showNotice'>
/** The places of one page. */
export interface OnPage {
  page: StudioDocument
  untils: readonly Until[]
}

const some = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`

async function act(studio: Studio, changes: readonly PageChange[], said: (places: number, pages: number) => string): Promise<void> {
  const acted = await studio.actOnPages([...changes])
  const done = acted.done.filter(({ usual }) => usual?.length)
  const places = new Set(done.flatMap(({ usual = [] }) => usual.map(({ id, of }) => of ?? id))).size
  const missed = [...acted.missed.values()].reduce((sum, count) => sum + count, 0)
  const text = [
    ...(places > 0 ? [said(places, done.length)] : []),
    ...(missed > 0 ? [`${some(missed, 'place')} changed since and ${missed === 1 ? 'was' : 'were'} left.`] : []),
    ...(acted.failed.length > 0 ? [`${some(acted.failed.length, 'page')} could not be saved.`] : []),
  ].join(' ')
  if (text) studio.showNotice({ ...infoNotice(text), ...(places > 0 && { action: { label: 'Undo', run: () => void acted.travel(true) } }) })
}

export const putBack = (studio: Studio, on: readonly OnPage[]) =>
  act(studio, on.map(({ page, untils }) => puttingBack(page, untils)), (places, pages) => `${some(places, 'place')} put back${pages > 1 ? ` in ${some(pages, 'page')}` : ''}.`)
export const keep = (studio: Studio, on: readonly OnPage[]) => act(studio, on.map(({ page, untils }) => keepingAsItIs(page, untils)), () => 'Kept as it is.')
export const setUntil = (studio: Studio, on: readonly OnPage[], ends: string, said: string) =>
  act(studio, on.map(({ page, untils }) => untilAnother(page, untils, ends)), (places) => `${some(places, 'place')} until ${said}.`)
