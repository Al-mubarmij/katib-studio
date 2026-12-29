/** WHAT THE OPEN PAGE OWES (ADR 0259 point 6), for the checks: the Must say lines asked of a piece of its kind
 *  and language, and the conditions of the facts it says. Fetched with the checks' first run where the Brief
 *  names the kinds, or the project has facts (ADR 0129). */
import type { Format, Project, StudioDocument } from '@katib/core'
import { factsOnPage } from '@katib/core/factPlaces'
import { factsOf } from '@katib/core/projectFacts'
import { conditionsMissing, linesOwedBy, owedOf } from '@katib/core/owes'
import type { BriefProfile } from '@katib/packs'
import { beforeItWent } from '@/shared/outWords'

export const mustSayOn = (doc: StudioDocument, format: Format | null, lines: readonly string[], profile: BriefProfile | null, project: Project | null) => linesOwedBy(doc, format, lines, profile?.mustSayKinds, owedOf(project))
export const conditionsOn = (doc: StudioDocument, format: Format | null, project: Project | null) =>
  format?.checkIds?.includes('must-say') ? conditionsMissing(doc, factsOnPage(doc, factsOf(project), beforeItWent(doc, project))) : []
