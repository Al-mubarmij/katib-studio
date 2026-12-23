/**
 * A QUOTE'S TRANSLATIONS ON A PHONE (ADR 0257 VD-6; ADR 0247): the form under a quote card's fields
 * and on a source link's page in Properties, and the languages its last row opens. The words and the
 * acts are the desk's (`quoteTranslationForm.tsx`).
 *
 * Precedent: `reference/patterns/a-translation-under-its-original.md`, in the rows of
 * `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import type { MaterialPassageLink } from '@katib/core'
import { PhoneField, SwitchRow } from '@/shared/phone/controls'
import { LanguageRows } from '@/shared/phone/LanguageRows'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { ADD_TRANSLATION, ATTESTED, TranslationLine, YOUR_NAME, useTranslationForm } from '../quoteTranslationForm'

export { ADD_TRANSLATION } from '../quoteTranslationForm'

export function PhoneQuoteTranslations({ link, onAdd }: { link: MaterialPassageLink; onAdd: () => void }) {
  const { mayEdit, translations, addable, signer } = useTranslationForm(link)
  if (!link.exact) return null
  if (!mayEdit) {
    return translations.length === 0 ? null : (
      <ListGroup>
        {translations.map(({ code, label, text, attested }) => (
          <ListRow key={code} title={label} detail={text} extra={<TranslationLine attested={attested} />} className="phone-properties__quote" />
        ))}
      </ListGroup>
    )
  }
  return (
    <>
      {translations.map(({ code, label, text, attested, mayAttest, dir, lang, write, attest, remove }) => (
        <div key={code} role="group" aria-label={`${label} translation`}>
          <div className="phone-fields">
            <PhoneField label={label} value={text} multiline dir={dir === 'auto' ? undefined : dir} lang={lang} onChange={write} />
          </div>
          <ListGroup>
            <SwitchRow label={ATTESTED} detail={<TranslationLine attested={attested} />} checked={attested !== null} disabled={!mayAttest} onChange={attest} />
            <ListRow title="Remove" label={`Remove ${label} translation`} tone="destructive" onPress={remove} />
          </ListGroup>
        </div>
      ))}
      {signer ? (
        <div className="phone-fields">
          <PhoneField label={YOUR_NAME} value={signer.name} autoComplete="name" enterKeyHint="done" onChange={signer.type} />
        </div>
      ) : null}
      {addable.length > 0 ? (
        <ListGroup>
          <ListRow title={ADD_TRANSLATION} tone="act" onPress={onAdd} />
        </ListGroup>
      ) : null}
    </>
  )
}

/** The screen Add a translation opens. */
export function QuoteLanguages({ link, onDone }: { link: MaterialPassageLink; onDone: () => void }) {
  const { addable, add } = useTranslationForm(link)
  return (
    <LanguageRows
      languages={addable}
      onChoose={({ code }) => {
        add(code)
        onDone()
      }}
    />
  )
}
