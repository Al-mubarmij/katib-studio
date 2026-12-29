/** Katib core: which operations on Arabic text there are. The Edit menu lists them from the start; what each does
 *  is `arabicOperations.ts`, fetched with the first that is run (ADR 0129). */

/**
 * The six. Ids never move (the same rule the command registry states): a rename is a
 * label change in the app layer, never a change here.
 */
export type ArabicOperationId =
  | 'remove-diacritics'
  | 'remove-tatweel'
  | 'unshape-letters'
  | 'arabic-punctuation'
  | 'digits-arabic-indic'
  | 'digits-western'

export const ARABIC_OPERATION_IDS: readonly ArabicOperationId[] = [
  'remove-diacritics',
  'remove-tatweel',
  'unshape-letters',
  'arabic-punctuation',
  'digits-arabic-indic',
  'digits-western',
]
