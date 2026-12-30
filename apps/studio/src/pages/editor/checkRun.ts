/**
 * ONE RUN OF THE CHECKS over a document: what may be looked for, what to look for with it, and what each fetched part
 * adds (ADR 0191). The page asks for it on a press and this comes with the first one (ADR 0129).
 */
import {
  briefField,
  documentHasArabic,
  lexiconWords,
  partitionDismissedFindings,
  sourceNeedsOf,
  type ArabicStemLexicon,
  type CheckFinding,
  type Project,
  type StudioDocument,
} from '@katib/core'
import type { runChecks as RunChecks } from '@katib/core/checks'
import type { asEachPassageAsks } from '@katib/core/passageChecks'
import { formatFor, type BriefProfile } from '@katib/packs'
import type { useStudio } from '@/features/session/StudioProvider'
import { loadArabicStemLexicon } from '@/shared/arabicStems'
import type { withMotifs } from './motifUses'
import { loadSourceNeeds } from './useSourceNeeds'


/** Every judgement this writer has already made, applied to what the checks just read (ADR 0177). It cannot be done
 *  later, over the live document: the findings' offsets are of the text at run time, so once the writer types again a
 *  span means something else. */
export const judged = (doc: StudioDocument, findings: readonly CheckFinding[]) => partitionDismissedFindings(doc, findings).kept

export async function checkRun(
  doc: StudioDocument,
  {
    terms,
    project,
    studio,
    brief,
    profile,
    jobConstraints,
    scriptVariety,
    pace,
  }: {
    terms: Parameters<typeof lexiconWords>[0]
    project: Project | null
    studio: ReturnType<typeof useStudio>
    brief: Parameters<typeof briefField>[0]
    profile: BriefProfile | null
    jobConstraints: NonNullable<Parameters<typeof RunChecks>[1]>['jobConstraints']
    scriptVariety: Parameters<typeof asEachPassageAsks>[2]
    pace: Parameters<typeof withMotifs>[2]
  },
) {
  const nothing = () => undefined
  const [engine, owing] = await Promise.all([
    import('@katib/core/checks').catch(() => null),
    // What this piece owes of the Brief's lines, and of the facts it says (ADR 0259 point 6).
    profile?.mustSayKinds || project?.facts ? import('./brief/owing').catch(() => null) : null,
  ])
  if (!engine) return null
  const { briefTerms, runChecks } = engine
  // The Format declares which checks run over a document written in it; the brief profile declares
  // which of its own fields hold the job's must-say and must-not-say lines. Both are pack data, so
  // no field id and no check id is written out here: a type that declares neither gets neither.
  const format = formatFor(doc.formatId)
  const asked = profile?.mustSayFieldId ? briefTerms(briefField(brief, profile.mustSayFieldId)) : []
  const inputs = {
    format,
    mustSay: owing ? owing.mustSayOn(doc, format, asked, profile, project) : asked,
    mustNotSay: profile?.mustNotSayFieldId ? briefTerms(briefField(brief, profile.mustNotSayFieldId)) : [],
    // The words this project has told the studio are its own (ADR 0186): a fact about the project,
    // so it joins the same object rather than getting a route of its own.
    ownWords: lexiconWords(terms),
    // The job's own constraints (ADR 0227), a fact about the project too. The Format still decides
    // whether they are read at all, because they are the `constraint` check and every Format declares it.
    jobConstraints,
  }
  // Names in two forms (ADR 0257 VD-4) are read over the project's own list, by a module fetched here;
  // everything lands at once, so a finding never leaves the list and returns. The quotes that changed
  // (VD-5) come the same way, where the document has one. What each passage is asked (VD-18) too, where
  // the writer has set anything on one, or said which Arabic the script is in. The words that need a
  // source (VD-15) too, where the writer marked some: they are the writer's own marks and no check of
  // the words, so a passage that is not to be checked keeps them.
  //
  // No Arabic in the manuscript, no reason to fetch 48 kB of Arabic stems (ADR 0173); if that fetch
  // fails the other checks still run, because a missing word list is a reason to say less, never a
  // reason to say nothing. A motif's uses (VD-16) are told against the writer's own rules, and Echo
  // leaves them, once everything else has been said.
  const needs = format?.checkIds?.includes('source-need') && doc.sections.some((section) => sourceNeedsOf(section).length > 0)
  const [stems, forms, quotes, passages, marked, motifs] = await Promise.all([
    documentHasArabic(doc) ? loadArabicStemLexicon().catch(nothing) : undefined,
    terms.length > 0 ? import('./spellingForms').catch(nothing) : undefined,
    doc.passageLinks?.some((link) => link.exact) ? import('./exactQuotes').catch(nothing) : undefined,
    scriptVariety || doc.sections.some((section) => section.paragraphDirections) ? import('@katib/core/passageChecks').catch(nothing) : undefined,
    needs ? loadSourceNeeds().catch(nothing) : undefined,
    format?.checkIds?.includes('motif') && doc.motifs ? import('./motifUses').catch(nothing) : undefined,
  ])
  const read = (page: StudioDocument, arabicStems: ArabicStemLexicon | undefined) => runChecks(page, { ...inputs, arabicStems })
  const own = [...read(doc, stems), ...(owing?.owedOn(doc, format, studio, project) ?? []), ...(forms?.namesInTwoForms(doc, format, terms, stems) ?? [])]
  const all = quotes?.checkQuotes(doc, format, own) ?? own
  const heard = passages?.asEachPassageAsks(doc, all, scriptVariety, (page) => read(page, stems)) ?? all
  const said = [...heard, ...(marked?.findSourceNeeds(doc) ?? [])]
  return { findings: judged(doc, motifs?.withMotifs(doc, format, pace, stems, said) ?? said), owing }
}
