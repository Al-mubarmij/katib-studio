/**
 * A QUOTE'S TRANSLATIONS (ADR 0257 VD-6), what every surface that shows one holds of them: the form
 * the desk's Inspector and quote card share, the acts and the words a phone's own form shares with it
 * (`deliverables/phoneQuoteTranslations.tsx`), and the lines on a card and on the hand-off. What a
 * translation is, and when it is attested, is core's (`quoteTranslations.ts`).
 *
 * Precedent: `reference/patterns/a-translation-under-its-original.md`.
 *
 * Fetched with the first exact quote looked at; never at the start (ADR 0129).
 */
import { useContext, useRef, useState, useSyncExternalStore } from 'react'
import { attestQuoteTranslation, projectTypeIdOf, quoteOfCard, quoteOriginal, quotesOffCards, removeQuoteTranslation, setQuoteTranslation, translationsOfQuote, writtenTranslations, type MaterialPassageLink, type QuoteTranslation, type ScreenNote, type StudioDocument } from '@katib/core'
import { deliverablesProfileFor, projectTypeFor, WRITTEN_LANGUAGES } from '@katib/packs'
import { autoDir, Bidi } from '@katib/ui'
import { AccountReactContext } from '@/features/account/react/AccountContext'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import { StudioStorageContext } from '@/shared/persistence/studioStorage'

export const ADD_TRANSLATION = 'Add a translation'
export const ATTESTED = 'Attested'
export const YOUR_NAME = 'Your name'
const DRAFT = 'Draft'

/** The languages this kind of project writes in (ADR 0067). */
function useLanguages() {
  const { activeProject } = useStudio()
  return deliverablesProfileFor(projectTypeFor(activeProject ? projectTypeIdOf(activeProject) : null).deliverablesProfileId)?.languages ?? WRITTEN_LANGUAGES
}
const inLanguage = (code: string) => ({ lang: code, dir: WRITTEN_LANGUAGES.find((language) => language.code === code)?.dir ?? ('auto' as const) })

/* ---- who attests --------------------------------------------------------------------- */

/** The name typed by someone the account cannot name, kept on this device. */
const TYPED_NAME = 'katib.quotes.attestedBy'
const readers = new Set<() => void>()
const subscribe = (reader: () => void) => {
  readers.add(reader)
  return () => readers.delete(reader)
}

/** The name an attestation has: the account's own, or the one typed here where it has none. */
function useSigner(): { name: string; typed: boolean; type: (name: string) => void } {
  const account = useContext(AccountReactContext)
  const store = useContext(StudioStorageContext)?.viewState
  const typed = useSyncExternalStore(subscribe, () => store?.get(TYPED_NAME) ?? '')
  const own = account?.status.kind === 'signed-in' ? account.status.person.name.trim() : ''
  return {
    name: own || typed,
    typed: own === '',
    type: (name) => {
      store?.set(TYPED_NAME, name)
      for (const reader of readers) reader()
    },
  }
}

/* ---- the words ----------------------------------------------------------------------- */

/** Who attested it and when, or that it is a draft. */
export const TranslationLine = ({ attested }: Pick<QuoteTranslation, 'attested'>) =>
  attested ? (
    <>
      Translation: <Bidi>{attested.by}</Bidi>, {new Date(attested.on).toLocaleDateString([], { dateStyle: 'long' })}
    </>
  ) : (
    DRAFT
  )

/** On the card, under the quote: each translation in its own direction, and who attested it. */
export const CardTranslations = ({ link }: { link: MaterialPassageLink }) =>
  writtenTranslations(link).map((translation) => (
    <div key={translation.code}>
      <div className="w-prose dl-frame__quote" {...inLanguage(translation.code)}>
        “{translation.text.trim()}”
      </div>
      {translation.attested ? (
        <div className="w-meta" dir="ltr">
          <TranslationLine {...translation} />
        </div>
      ) : null}
    </div>
  ))

/** On the hand-off: under a quote card (`note`), or for a section's quotes that are on none. */
export function HandoffTranslations({ doc, note, sectionId, cards = [] }: { doc: StudioDocument; note?: ScreenNote; sectionId: string; cards?: readonly ScreenNote[] }) {
  const own = note && quoteOfCard(note, doc.passageLinks)
  return (note ? (own ? [own] : []) : quotesOffCards(doc, sectionId, cards)).flatMap((link) =>
    writtenTranslations(link).map((translation) => (
      <p className="w-meta dl-handoff__cue" key={`${link.id}:${translation.code}`}>
        {note ? null : (
          <>
            “<Bidi>{quoteOriginal(link).trim()}</Bidi>”{' '}
          </>
        )}
        “<bdi {...inLanguage(translation.code)}>{translation.text.trim()}</bdi>” <TranslationLine {...translation} />
      </p>
    )),
  )
}

/* ---- the form ------------------------------------------------------------------------ */

/** A quote's translations and what can be done with them here, the desk's form and a phone's. */
export function useTranslationForm(link: MaterialPassageLink) {
  const { applyDocumentOperation, liveRole } = useStudio()
  const languages = useLanguages()
  const signer = useSigner()
  const mayEdit = roleLimit(liveRole, 'edit') === null
  const all = translationsOfQuote(link)
  return {
    mayEdit,
    translations: (mayEdit ? all : all.filter(({ text }) => text.trim())).map((translation) => {
      const { code, text, attested } = translation
      return {
        ...translation,
        label: languages.find((language) => language.code === code)?.label ?? code,
        ...inLanguage(code),
        mayAttest: attested !== null || (text.trim() !== '' && signer.name.trim() !== ''),
        write: (words: string) => applyDocumentOperation((doc) => setQuoteTranslation(doc, link.id, code, words), { coalesceKey: `quote:${link.id}:${code}` }),
        attest: (on: boolean) => applyDocumentOperation((doc) => attestQuoteTranslation(doc, link.id, code, translation, on ? signer.name : null, new Date().toISOString())),
        remove: () => applyDocumentOperation((doc) => removeQuoteTranslation(doc, link.id, code)),
      }
    }),
    addable: languages.filter(({ code }) => !all.some((one) => one.code === code)),
    add: (code: string) => applyDocumentOperation((doc) => setQuoteTranslation(doc, link.id, code, '')),
    /** Where the account has no name to give: the one typed here. */
    signer: mayEdit && signer.typed && all.length > 0 ? signer : null,
  }
}

/** A language just added is ready to be written in. */
const focus = (field: HTMLElement | null) => field?.focus()

/** On the desk: the Inspector's source link, and a quote card's fields. `subject` names the quote
 *  where several are on screen. */
export function QuoteTranslations({ link, subject }: { link: MaterialPassageLink; subject?: string }) {
  const { mayEdit, translations, addable, add, signer } = useTranslationForm(link)
  const [added, setAdded] = useState<string | null>(null)
  const adding = useRef<HTMLSelectElement>(null)
  const of = subject ? `: ${subject}` : ''
  if (!link.exact) return null
  return (
    <div className="dl-quote-edit">
      {translations.map(({ code, label, text, attested, mayAttest, dir, lang, write, attest, remove }) => (
        <div key={code} role="group" aria-label={`${label} translation${of}`} className="dl-labelled">
          <span className="w-label">{label}</span>
          {mayEdit ? (
            <textarea
              className="ed-input ed-input--well"
              rows={2}
              dir={dir}
              lang={lang}
              aria-label={`${label} translation${of}`}
              ref={added === code ? focus : undefined}
              value={text}
              onChange={(event) => write(event.target.value)}
            />
          ) : (
            <div className="w-prose" dir={dir} lang={lang}>
              {text}
            </div>
          )}
          <div className="ed-forms__choice">
            {mayEdit ? (
              <label className="w-label">
                <input type="checkbox" checked={attested !== null} disabled={!mayAttest} aria-label={`${ATTESTED}: ${label} translation${of}`} onChange={(event) => attest(event.target.checked)} />
                {ATTESTED}
              </label>
            ) : null}
            <span className="w-meta">
              <TranslationLine attested={attested} />
            </span>
          </div>
          {mayEdit ? (
            <div className="ed-comment-actions">
              <button
                type="button"
                aria-label={`Remove ${label} translation${of}`}
                onClick={() => {
                  remove()
                  adding.current?.focus()
                }}
              >
                Remove
              </button>
            </div>
          ) : null}
        </div>
      ))}
      {signer ? (
        <label className="dl-labelled">
          <span className="w-label">{YOUR_NAME}</span>
          <input className="ed-input ed-input--well" {...autoDir(signer.name)} autoComplete="name" value={signer.name} onChange={(event) => signer.type(event.target.value)} />
        </label>
      ) : null}
      {mayEdit && addable.length > 0 ? (
        <select
          ref={adding}
          className="ed-input"
          aria-label={`${ADD_TRANSLATION}${of}`}
          value=""
          onChange={(event) => {
            setAdded(event.target.value)
            add(event.target.value)
          }}
        >
          <option value="">{ADD_TRANSLATION}…</option>
          {addable.map(({ code, label }) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      ) : null}
    </div>
  )
}
