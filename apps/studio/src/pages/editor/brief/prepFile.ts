/**
 * A project's prep sheet with the words of its files (ADR 0257 VD-20), for the sheet's page and for
 * Hand off, so that the two cannot gather different things.
 */
import { inShownNumerals, outgoingOf, prepSheet, prepSheetHtml, type Brief, type LexiconEntry, type PrepFile, type Project, type StudioDocument, type TermRenameInput } from '@katib/core'
import { MATERIAL_KINDS, prepSheetWordsFor, type BriefProfile } from '@katib/packs'
import { webAddressHref } from '../materials/webAddress'

export interface PrepFrom {
  profile: BriefProfile
  brief: Brief
  /** Every document of the project, in its order, as far as they have been read. */
  documents: readonly TermRenameInput[]
  names: readonly LexiconEntry[]
  project: (Pick<Project, 'title' | 'metadata'> & Partial<Pick<Project, 'sharedMaterials'>>) | null
}

/** What a material is, in a language; nothing where the writer has not said. */
export const kindIn = (kindId: string | undefined, language: string): string | undefined => {
  const kind = MATERIAL_KINDS.find(({ id }) => id === kindId)
  return kind && (kind.labels[language] ?? kind.label)
}

/** The address a source opens: the material's own web address, or a source that is one. */
export const sourceHref = (source: string, address: string | undefined): string | null =>
  source === address?.trim() || source.search(/^https?:/i) === 0 ? webAddressHref(source) : null

/** The sheet in a language, as far as the pack has its words, or null for a profile that has none. */
export function prepFileOf({ profile, brief, documents, names, project }: PrepFrom, language: string | null): Omit<PrepFile, 'said'> | null {
  const words = prepSheetWordsFor(profile.id, language)
  if (!words || !profile.prepSheet) return null
  const title = project?.title ?? ''
  const any: StudioDocument | undefined = documents[0]?.document
  return {
    // The title goes out with its numbers as the project chose, as every file's does (VD-19).
    title: any ? inShownNumerals({ ...any, title }, outgoingOf(project).numerals).title : title,
    sheet: prepSheet({ fields: profile.fields, brief, documents, shared: project?.sharedMaterials, names, words }),
    parts: profile.prepSheet,
    words,
    kindOf: ({ kind }) => kindIn(kind, words.language.code),
    hrefOf: (source, { address }) => sourceHref(source, address),
  }
}

/** The sheet as the hand-off's folder has it, never with what the writer's other projects say. */
export function prepPageOf(from: PrepFrom, language: string): string {
  const file = prepFileOf(from, language)
  return file ? prepSheetHtml(file) : ''
}
