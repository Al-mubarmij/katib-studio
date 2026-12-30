/**
 * TRANSLATIONS ON A PHONE, AND A LANGUAGE'S PAGE (ADR 0247 P3A; the phone design's §7.6).
 * The languages as rows, each with its register and numerals where set, or how many of its
 * sections have to be re-checked; a row's menu removes it; "Add a language" at the end pushes
 * the languages not yet added, with a search field (iPhone's Add New Keyboard…). A language's
 * page: a card of Register and Numerals for Arabic, then the piece section by section, each
 * source paragraph whole and read-only at 15 with the translation's field under it in the
 * language's direction, the desk's marks stamp and kept-as-is phrases beside the source, and
 * the two notes as act rows at the section's foot. Return in a translation is a new line. The
 * desk's grid is untouched (`DeliverablesView.tsx`); every edit goes through the same
 * handlers it uses.
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` (iPhone's Add New
 * Keyboard…; the HIG's grouped list) and `reference/patterns/rows-and-lists-on-a-phone.md`,
 * laid out by the phone design's §7.6 (`reference/phone-design-2026-09-26/phone-design.md`).
 * A quote's attested words beside its paragraph: `reference/patterns/a-translation-under-its-original.md`.
 */
import { useMemo, useState } from 'react'
import {
  doNotTranslateByParagraph,
  doNotTranslateForSection,
  isArabicCode,
  passageLinksForSection,
  quotesToPutIn,
  rangeCommentsForSection,
  screenNotesForSection,
  shotRowsForSection,
  sourceMarksByParagraph,
  translationNoteFor,
  translationStaleness,
  translationsOf,
  translatorNoteFor,
  translatorNotesOf,
  withRowsNamed,
  type Translation,
  isolateAuto,
} from '@katib/core'
import { roomOf, roomSentence } from '@katib/core/room'
import { formatFor, registerLabel } from '@katib/packs'
import { Bidi, autoDir, passageLang, translationDir } from '@katib/ui'
import { splitBody } from '../canvas/sync'
import { translationRows, withTranslationRow } from './translationRows'
import { MoreButton } from '@/pages/phone/MoreButton'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { LanguageRows } from '@/shared/phone/LanguageRows'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { translationCodeIn } from './exportLabels'
import { DESTRUCTIVE_ROWS, InstrumentScreen, menuAct, PlainHeading, REMOVE_ROW, useRemovalNotice } from './phoneInstrument'
import type { PhoneNodeProps } from './PhoneShotList'
import { useWrites } from '@/shared/projectLimit'

const nameOf = (translation: Translation) => translation.language.trim() || 'Untitled language'

export function PhoneTranslations(props: PhoneNodeProps) {
  const edits = useWrites()
  const { document: doc, profile, node, back, onAddTranslation, onRemoveTranslation } = props
  const translations = useMemo(() => translationsOf(doc), [doc])
  const [openId, setOpenId] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const notify = useRemovalNotice()

  const languageCode = (item: Translation): string | undefined => translationCodeIn(profile, item)
  const addedCodes = new Set(translations.map(languageCode).filter((code): code is string => Boolean(code)))
  const addable = profile.languages.filter((option) => !addedCodes.has(option.code))
  const open = translations.find((item) => item.id === openId) ?? null

  const secondLine = (item: Translation): string | undefined => {
    const stale = doc.sections.filter((section) => translationStaleness(section, item)).length
    if (stale > 0) return `${stale} to re-check`
    if (!isArabicCode(languageCode(item)) || (!item.register && !item.numerals)) return undefined
    const register = item.register ? registerLabel(profile, item.register) : 'Unspecified'
    const numerals = profile.numeralSystems.find((option) => option.id === (item.numerals ?? 'latn'))?.label ?? ''
    return `${register} · ${numerals}`
  }
  const remove = (item: Translation) => {
    onRemoveTranslation(item.id)
    if (openId === item.id) setOpenId(null)
    notify(`Removed ${nameOf(item)}.`)
  }
  if (adding) {
    return (
      <InstrumentScreen key="add" title="Add a language" back={{ accessibleName: backTo(node.label), onBack: () => setAdding(false) }} helpTopic="deliverable.translations" pushed>
        <LanguageRows
          languages={addable}
          onChoose={(option) => {
            onAddTranslation(option.code, option.label)
            setAdding(false)
          }}
        />
      </InstrumentScreen>
    )
  }

  if (open) {
    return (
      <LanguagePage
        key="page"
        {...props}
        translation={open}
        code={languageCode(open)}
        onClose={() => setOpenId(null)}
        onRemove={() => remove(open)}
      />
    )
  }

  return (
    <InstrumentScreen key="list" title={node.label} back={back} helpTopic="deliverable.translations">
      <PlainList>
        {translations.map((item) => {
          const name = nameOf(item)
          return (
            <ListRow
              key={item.id}
              title={name}
              detail={secondLine(item)}
              chevron
              onPress={() => setOpenId(item.id)}
              trailing={
                <MoreButton
                  place="row"
                  items={[edits.row(menuAct(REMOVE_ROW, `Remove ${name}`, () => remove(item)))]}
                  destructive={DESTRUCTIVE_ROWS}
                  label={`More actions for ${name}`}
                  hint="More actions"
                  menuLabel={name}
                />
              }
            />
          )
        })}
        {addable.length > 0 ? <ListRow tone="act" title="Add a language" writes onPress={() => setAdding(true)} /> : null}
      </PlainList>
    </InstrumentScreen>
  )
}

interface LanguagePageProps extends PhoneNodeProps {
  translation: Translation
  code: string | undefined
  onClose: () => void
  onRemove: () => void
}

function LanguagePage(props: LanguagePageProps) {
  const edits = useWrites()
  const {
    document: doc,
    deliverables,
    profile,
    node,
    translation,
    code,
    onClose,
    onRemove,
    onSetTranslationRegister,
    onSetTranslationNumerals,
    onSetTranslationSection,
    onMarkTranslationReviewed,
    onSetTranslationNote,
    onSetTranslatorNote,
    onRemoveDoNotTranslate,
    onOpenAnchoredRecords,
  } = props
  const name = nameOf(translation)
  const arabic = isArabicCode(code)
  const [choice, setChoice] = useState<'register' | 'numerals' | null>(null)
  const translatorNotes = useMemo(() => translatorNotesOf(doc), [doc])
  const [revealedNotes, setRevealedNotes] = useState<ReadonlySet<string>>(new Set())
  const [revealedLanguageNotes, setRevealedLanguageNotes] = useState<ReadonlySet<string>>(new Set())
  // The field is written in the language's direction even while empty: the pack's own
  // direction for the picked language, and its code for spell check.
  const direction = profile.languages.find((option) => option.code === code)?.dir
  const { lang } = translationDir(translation, '')

  if (choice === 'register') {
    return (
      <InstrumentScreen key="register" title="Register" back={{ accessibleName: backTo(name), onBack: () => setChoice(null) }} helpTopic="deliverable.translations" pushed>
        <OptionList
          legend="Register"
          options={[{ id: '', label: 'Unspecified' }, ...profile.arabicRegisters.map((option) => ({ id: option.id, label: option.label }))]}
          value={translation.register ?? ''}
          onChoose={(id) => {
            onSetTranslationRegister(translation.id, id)
            setChoice(null)
          }}
        />
      </InstrumentScreen>
    )
  }
  if (choice === 'numerals') {
    return (
      <InstrumentScreen key="numerals" title="Numerals" back={{ accessibleName: backTo(name), onBack: () => setChoice(null) }} helpTopic="deliverable.translations" pushed>
        <OptionList
          legend="Numerals"
          options={profile.numeralSystems.map((option) => ({ id: option.id, label: option.label, help: option.sample }))}
          value={translation.numerals ?? 'latn'}
          onChoose={(id) => {
            onSetTranslationNumerals(translation.id, id)
            setChoice(null)
          }}
        />
      </InstrumentScreen>
    )
  }

  const registerAnswer = translation.register ? registerLabel(profile, translation.register) : 'Unspecified'
  const numeralsAnswer = profile.numeralSystems.find((option) => option.id === (translation.numerals ?? 'latn'))?.label ?? ''

  return (
    <InstrumentScreen
      key="page"
      title={name}
      back={{ accessibleName: backTo(node.label), onBack: onClose }}
      helpTopic="deliverable.translations"
      pushed
      rows={[edits.row(menuAct(REMOVE_ROW, `Remove ${name}`, onRemove))]}
      destructive={DESTRUCTIVE_ROWS}
    >
      {arabic ? (
        <ListGroup>
          <ChoiceRow label="Register" answer={registerAnswer} onPress={() => setChoice('register')} />
          <ChoiceRow label="Numerals" answer={numeralsAnswer} onPress={() => setChoice('numerals')} />
        </ListGroup>
      ) : null}
      {withRowsNamed(doc, formatFor(doc.formatId)).sections.map((section) => {
        const label = section.title || 'Untitled section'
        const stale = translationStaleness(section, translation)
        const marksByParagraph = sourceMarksByParagraph(
          section,
          rangeCommentsForSection(doc, section.id),
          passageLinksForSection(doc, section.id),
          screenNotesForSection(deliverables, section.id),
          shotRowsForSection(deliverables, section.id),
        )
        const dntByParagraph = doNotTranslateByParagraph(section, doNotTranslateForSection(deliverables, section.id))
        const quotes = quotesToPutIn(doc, section, translation)
        const note = translatorNoteFor(translatorNotes, section.id)
        const noteOpen = revealedNotes.has(section.id) || note.trim() !== ''
        const languageNote = translationNoteFor(translation, section.id)
        const languageNoteOpen = revealedLanguageNotes.has(section.id) || languageNote.trim() !== ''
        const sourceChunks = section.body.trim() ? splitBody(section.body) : []
        const written = translation.sections[section.id] ?? ''
        const room = roomOf(section)
        const storedChunks = translationRows(written)
        const rowCount = Math.max(sourceChunks.length, storedChunks.length, 1)
        const setParagraph = (i: number, text: string) => onSetTranslationSection(translation.id, section.id, withTranslationRow(storedChunks, i, text), section.body)
        return (
          <section className="phone-tr-section" key={section.id} data-tr-section={section.id}>
            <PlainHeading>{label}</PlainHeading>
            {stale ? (
              <div className="phone-tr__stale">
                <span>Source changed. Re-check it.</span>
                <button type="button" className="phone-tr__review" {...edits.press(() => onMarkTranslationReviewed(translation.id, section.id, section.body))}>
                  Mark reviewed
                </button>
              </div>
            ) : null}
            {Array.from({ length: rowCount }, (_, i) => {
              const source = sourceChunks[i]
              const target = storedChunks[i]
              const marks = marksByParagraph[i] ?? []
              const kept = dntByParagraph[i] ?? []
              return (
                <div className="phone-tr__pair" key={i}>
                  {source ? (
                    <p className="phone-tr__source" dir={autoDir(source.text).dir}>
                      <span lang={passageLang(source.text)}>{source.text}</span>
                      {marks.length > 0 ? (
                        <button
                          type="button"
                          className="phone-tr__marks"
                          onClick={(event) => onOpenAnchoredRecords(marks, { x: event.clientX, y: event.clientY })}
                        >
                          {marks.length} {marks.length === 1 ? 'mark' : 'marks'}
                        </button>
                      ) : null}
                    </p>
                  ) : sourceChunks.length === 0 ? (
                    <p className="w-empty phone-tr__source">Nothing written in this section yet.</p>
                  ) : null}
                  {source && kept.length > 0 ? (
                    <p className="phone-tr__kept">
                      {kept.map((phrase) => (
                        <span className="phone-tr__chip" key={phrase.id}>
                          <Bidi>{phrase.text}</Bidi>
                          <button
                            type="button"
                            className="phone-tr__chip-remove"
                            aria-label={`Stop keeping “${phrase.text}” as-is`}
                            {...edits.press(() => onRemoveDoNotTranslate(phrase.id))}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </p>
                  ) : null}
                  {quotes
                    .filter(({ paragraph }) => paragraph === i)
                    .map(({ words }) => (
                      <p className="phone-tr__kept" key={words}>
                        <span>
                          attested: <Bidi>{words}</Bidi>
                        </span>
                      </p>
                    ))}
                  <PhoneField
                    label={sourceChunks.length === 0 ? `${label}, in this language` : `${label}, paragraph ${i + 1}, in this language`}
                    labelHidden
                    multiline
                    dir={direction}
                    lang={lang}
                    value={target?.text ?? ''}
                    onChange={(text) => setParagraph(i, text)}
                  />
                </div>
              )
            })}
            {room !== null && written.trim() ? <p className="w-meta phone-tr__room">{roomSentence(written, room, isolateAuto)}</p> : null}
            {noteOpen ? (
              <div className="phone-fields">
                <PhoneField
                  label="Note for the translator"
                  multiline
                  value={note}
                  onChange={(text) => onSetTranslatorNote(section.id, text)}
                />
              </div>
            ) : null}
            {languageNoteOpen ? (
              <div className="phone-fields">
                <PhoneField
                  label={`Note on the ${name}`}
                  multiline
                  value={languageNote}
                  onChange={(text) => onSetTranslationNote(translation.id, section.id, text)}
                />
              </div>
            ) : null}
            {!noteOpen || !languageNoteOpen ? (
              <ListGroup>
                {!noteOpen ? (
                  <ListRow tone="act" title="Add a note" writes onPress={() => setRevealedNotes((current) => new Set(current).add(section.id))} />
                ) : null}
                {!languageNoteOpen ? (
                  <ListRow
                    tone="act"
                    title={`Add a note on the ${name}`}
                    writes
                    onPress={() => setRevealedLanguageNotes((current) => new Set(current).add(section.id))}
                  />
                ) : null}
              </ListGroup>
            ) : null}
          </section>
        )
      })}
    </InstrumentScreen>
  )
}
