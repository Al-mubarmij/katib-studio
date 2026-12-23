/**
 * What an act on every document of the job does to them: a word renamed (ADR 0225), a keyword
 * renamed, and every keyword read with its places (ADR 0229); and what an Arabic operation does
 * to the open one (ADR 0174).
 *
 * It loads when a writer renames, opens Keywords or runs an operation, not at the start (ADR 0129's method, the seam
 * `projectLanguageAct.ts` uses): `StudioProvider` imports it then.
 */
export { applyArabicOperation, jobKeywordPlaces, renameKeywordInDocuments, renameTermInDocuments } from '@katib/core'
