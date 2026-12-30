/**
 * THE DUBBING SCRIPT, ON THE DESK (ADR 0257 VD-14): who says what, about when, in the original and in
 * one language it is translated into. It is only read: who speaks is filled in on the shot list, and
 * the words on the page and in Translations. A cell with nothing to say is empty, and is counted once
 * at the top. What an event is, is core's (`dubbingScript.ts`).
 *
 * Precedent: `reference/patterns/a-dubbing-script.md`: Netflix's dubbing script, a row for each
 * person's words with its time, and ElevenLabs' original and translation side by side. The page is
 * the Captions page's, with its stamp beside the name; the table is the shot list's.
 *
 * Fetched when it is first opened (ADR 0129).
 */
import { useState } from 'react'
import { directionOfText, dubbingNotes, formatFrontTime, toNumerals } from '@katib/core'
import { Bidi, passageLang, sideOf, translationDir, Words } from '@katib/ui'
import { factsLine } from '@/shared/FactsDot'
import { HelpLink } from '@/shared/helpLink'
import type { DeliverablesViewProps } from './DeliverablesView'
import { useDubbing } from './dubbingFiles'

export function DubbingScriptView(props: DeliverablesViewProps & { node: { label: string } }) {
  const { node, onLocateSection } = props
  const { script, sections, translations, words, counts, downloadCsv, downloadWord, downloadDapt } = useDubbing(props)
  const [languageId, setLanguageId] = useState('')
  const shown = script.languages.find(({ id }) => id === languageId) ?? script.languages[0]
  const translation = shown && translations.get(shown.id)
  const into = shown ? [shown] : []
  const noted = script.events.some((event) => dubbingNotes(event, words, into).length > 0)
  const side = (of: 'speaker' | 'original') => sideOf(script.events.map((event) => event[of] ?? ''))
  const sides = [side('speaker'), side('original'), ...into.map(() => translation && translationDir(translation, '').dir), sideOf(script.events.flatMap((event) => dubbingNotes(event, words, into)))]
  const heads = [words.speaker, words.original, ...into.map(({ name }) => name), ...(noted ? [words.notes] : [])]

  return (
    <div className="dl-view">
      <header className="dl-head">
        <h1 className="w-page-title dl-head__title">
          {node.label} <span className="w-stamp dl-head__stamp">Estimated times</span>
        </h1>
        <p className="w-meta dl-head__meta">
          {factsLine(counts(shown).join(' · '))} <HelpLink topic="deliverable.dubbing-script" />
        </p>
      </header>

      {script.languages.length > 1 && (
        <label className="dl-lang">
          <span className="w-label">Language</span>
          <select className="ed-input dl-lang__select" value={shown?.id} onChange={(event) => setLanguageId(event.target.value)}>
            {script.languages.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}

      {script.events.length === 0 ? (
        <p className="w-empty dl-empty">Nothing written yet.</p>
      ) : (
        <>
          <div className="dl-actions">
            <button type="button" className="ed-control dl-btn" onClick={downloadCsv}>
              Download CSV
            </button>
            <button type="button" className="ed-control dl-btn" onClick={() => void downloadWord()}>
              Download Word
            </button>
            {shown && (
              <button type="button" className="ed-control dl-btn" onClick={() => downloadDapt(shown)}>
                Download DAPT
              </button>
            )}
          </div>
          <div className="dl-table-scroll">
            <table className="dl-table">
              <thead>
                <tr>
                  <th scope="col" className="w-meta dl-table__num">{words.ordinal}</th>
                  {[words.start, words.end].map((head) => (
                    <th key={head} scope="col" className="w-label dl-table__time" lang={passageLang(head)}>{head}</th>
                  ))}
                  {heads.map((head, at) => (
                    <Words as="th" key={head} scope="col" className="w-label" dir={sides[at] ?? sideOf([head])}>
                      {head}
                    </Words>
                  ))}
                </tr>
              </thead>
              {sections.map(([section, events]) => (
                <tbody key={section.id}>
                  <tr className="dl-shot-group">
                    <th scope="colgroup" colSpan={3 + heads.length} className="dl-shot-group__head" dir={directionOfText(section.title) ?? undefined}>
                      <Words as="button" type="button" className="dl-locator dl-shot-group__section" onClick={() => onLocateSection(section.id)}>
                        {section.title || 'Untitled section'}
                      </Words>
                    </th>
                  </tr>
                  {events.map((event) => {
                    const line = shown ? event.lines[shown.id]!.words : ''
                    return (
                      <tr key={event.id} data-event={event.ordinal}>
                        <td className="w-meta dl-table__num">{event.ordinal}</td>
                        <td className="w-meta dl-table__num dl-table__time">{formatFrontTime(event.start)}</td>
                        <td className="w-meta dl-table__num dl-table__time">{formatFrontTime(event.end)}</td>
                        <td className="w-value" dir={sides[0]}><Bidi>{event.speaker}</Bidi></td>
                        <th scope="row" className="w-value dl-tr-source" dir={sides[1]}><Bidi>{event.original}</Bidi></th>
                        {translation && (
                          <td className="w-value dl-tr-source" {...translationDir(translation, line)}>
                            {translation.numerals ? toNumerals(line, translation.numerals) : line}
                          </td>
                        )}
                        {noted && (
                          <td className="w-note">
                            {dubbingNotes(event, words, into).map((note) => (
                              <Words as="div" key={note}>{note}</Words>
                            ))}
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              ))}
            </table>
          </div>
        </>
      )}
    </div>
  )
}
