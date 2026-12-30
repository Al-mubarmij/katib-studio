/**
 * THE LANGUAGES TO CHOOSE FROM, ON A PHONE: a search field over the rows (iPhone's Add New
 * Keyboard…; `reference/patterns/the-instruments-on-a-phone.md`). A tap on a row chooses it.
 */
import { useState } from 'react'
import { holdsTyped } from '../words'
import { ListRow, PlainList } from './rows'
import { SearchBand } from './SearchBand'

export function LanguageRows<Language extends { code: string; label: string }>({ languages, onChoose }: { languages: readonly Language[]; onChoose: (language: Language) => void }) {
  const [query, setQuery] = useState('')
  return (
    <>
      <SearchBand label="Search languages" placeholder="Search" value={query} onChange={setQuery} />
      <PlainList>
        {languages
          .filter(({ label }) => holdsTyped(query, label))
          .map((language) => (
            <ListRow key={language.code} title={language.label} onPress={() => onChoose(language)} />
          ))}
      </PlainList>
    </>
  )
}
