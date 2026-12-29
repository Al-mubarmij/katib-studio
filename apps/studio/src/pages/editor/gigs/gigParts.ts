/** What a gig brings to the page (ADR 0262 SU-3), in the project of its jokes. */
import { useEffect } from 'react'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useCompactShell } from '@/shared/useCompactShell'
import { useType, type TypeParts } from '../typeParts'
import { GIG_VIEW } from './gigActs'
import { GigFacts } from './GigFacts'
import { gigPlaceOf } from './gigPlace'
import { GigVersion } from './GigVersion'
import { GigView } from './GigView'

/** On a phone that lost the page in the middle of it, the gig is up again by itself. */
function Over() {
  const acts = useType()?.acts
  const { viewState } = useStudioStorage()
  const phone = useCompactShell()
  const id = useStudio().activeDocument?.id
  useEffect(() => {
    if (phone && id !== undefined && gigPlaceOf(viewState, id)) acts?.goToView(id, GIG_VIEW)
    // Once, as the gig opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  return null
}

export const PARTS: TypeParts = {
  views: { [GIG_VIEW]: { title: 'Gig', View: GigView, Facts: GigFacts, Version: GigVersion } },
  Over,
}
