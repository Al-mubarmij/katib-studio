/**
 * The open document's pronunciation guide, ready to be shown over its words and said by a voice
 * (VD-11, ADR 0257): the prompter's Reading aids and Read Aloud read this one, so what is heard is
 * what is shown. The Arabic word list, which tells a letter joined to a term from another word, is
 * fetched only for a guide with Arabic in it; until it comes, or where it does not, such a word is
 * left as written.
 */
import { useEffect, useMemo, useState } from 'react'
import { deliverablesOf, guideOf, guideSpeaks, type ArabicStemLexicon, type Guide } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { loadArabicStemLexicon } from '@/shared/arabicStems'

export function useSpokenGuide(): Guide {
  const { activeDocument, projectTerms } = useStudio()
  const terms = useMemo(() => (activeDocument ? (deliverablesOf(activeDocument).terms ?? []) : []), [activeDocument])
  const arabic = guideSpeaks(terms) === 'arabic'
  const [stems, setStems] = useState<ArabicStemLexicon>()
  useEffect(() => {
    if (arabic) void loadArabicStemLexicon().then(setStems, () => undefined)
  }, [arabic])
  return useMemo(
    () => guideOf(terms, projectTerms.flatMap(({ word, aliases }) => [word, ...(aliases ?? [])]), stems),
    [terms, projectTerms, stems],
  )
}
