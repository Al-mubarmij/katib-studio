/**
 * ONE NAME OR WORD IN MORE THAN ONE FORM (ADR 0257 VD-4), what the desk's Findings and a phone's
 * both hold of it: the check, where the format declares it, the form kept, the pass over every word,
 * and one place's line, which a name's own page draws too. Which forms there are, and the change
 * from one to another, is core's (`writtenForms.ts`).
 *
 * Fetched when the checks run over a project with names, or with Review writing itself; never at
 * the start (ADR 0129).
 */
import { useEffect, useState } from 'react'
import { documentHasArabic, findNamesInTwoForms, firstStrongDirection, termPlaceLine, wordsInTwoForms, type ArabicStemLexicon, type CheckFinding, type Format, type LexiconEntry, type StudioDocument, type TermPlace, type WordForms, type WrittenForm } from '@katib/core'
import { loadArabicStemLexicon } from '@/shared/arabicStems'

/** The check, for a document whose format declares it (`Format.checkIds`, ADR 0191). */
export function namesInTwoForms(document: StudioDocument, format: Format | undefined, terms: readonly LexiconEntry[], stems?: ArabicStemLexicon): CheckFinding[] {
  return format?.checkIds?.includes('consistency') ? findNamesInTwoForms(document, terms, stems) : []
}

/** The name of the pass over every word. */
export const SPELLING_VARIATIONS = 'Spelling variations'
export const CHOOSE_SPELLING = 'Choose preferred spelling'

/** The form kept: the one chosen while it is there, else the first, which is the name's own word. */
export function useKeptForm(forms: readonly WrittenForm[]): [string, (text: string) => void] {
  const [chosen, setChosen] = useState('')
  return [forms.some((form) => form.text === chosen) ? chosen : (forms[0]?.text ?? ''), setChosen]
}

export const hasForm = (forms: readonly WrittenForm[], text: string): boolean => forms.some((form) => form.text === text)

/**
 * The words on no list that this document writes in more than one form, while `asked`; null until
 * they have been looked for. They are read as the checks are, over the document as it stands when
 * the writer asks or runs the checks again, and not at every letter typed.
 */
export function useSpellingVariations(
  asked: boolean,
  document: StudioDocument,
  terms: readonly LexiconEntry[],
  findings: readonly CheckFinding[] | null,
): WordForms[] | null {
  const [found, setFound] = useState<WordForms[] | null>(null)
  useEffect(() => {
    if (!asked) return
    let live = true
    void (documentHasArabic(document) ? loadArabicStemLexicon().catch(() => undefined) : Promise.resolve(undefined)).then((stems) => {
      if (live) setFound(wordsInTwoForms(document, terms, stems))
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read at the press and at each run, never at each letter
  }, [asked, terms, findings])
  return asked ? found : null
}

/** One place's own key, the same until the words before it change. */
export const placeKey = (place: TermPlace): string =>
  `${place.documentId}/${place.sectionId}/${place.field}/${place.start}`

/**
 * The words of one place, the name in them marked. The row they are in takes their direction
 * from them (`dir="auto"`), so a line cut at its start begins with its paragraph's own mark: an
 * Arabic paragraph cut to open on a Latin name still reads right to left.
 */
export function PlaceLine({ place, whole }: { place: TermPlace; whole: boolean }) {
  const line = termPlaceLine(place, whole)
  return (
    <>
      {line.before.startsWith('…') ? (firstStrongDirection(place.paragraph) === 'rtl' ? '\u200F' : '\u200E') : null}
      {line.before}
      <strong>{line.words}</strong>
      {line.after}
    </>
  )
}
