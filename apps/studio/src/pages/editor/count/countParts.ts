/** What a count brings to the page, whatever its project is (`Format.ownPage`; ADR 0261). */
import { keepClosed } from '@katib/core/count'
import { ownUndo, rebaseChange } from '@/features/session/ownChange'
import type { TypeParts } from '../typeParts'
import { commands } from './again'
import { CountVersion } from './CountVersion'
import { CountView } from './CountView'

// Nobody's own Undo changes a pile that has been counted again since.
ownUndo.of = (now, from, to) => keepClosed(now, rebaseChange(now, from, to))

export const PARTS: TypeParts = {
  views: { 'type.count': { title: 'Count', View: CountView, Version: CountVersion } },
  commands,
}
