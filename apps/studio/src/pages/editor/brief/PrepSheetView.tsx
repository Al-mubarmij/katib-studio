/**
 * THE PREP SHEET, ON THE DESK (ADR 0257 VD-20): everything the job already holds on its subject, on
 * one page to read or print before the writing. It is only read. The brief, each material with where
 * it came from and the words marked in it, the names and terms, the keywords, and where the writer's
 * other projects say the ones they tick; a part with nothing in it is not there. Each entry goes to
 * its place, and Back returns here.
 *
 * Precedent: `reference/patterns/a-prep-sheet.md`: Zotero's report of a collection, printed from its
 * own page, with Obsidian's unlinked mentions under a name. The page is a name's page
 * (`terms/TermPage.tsx`) in its parts, its headings and its rows.
 *
 * Fetched when it is first opened (ADR 0129).
 */
import { useId, type ReactNode } from 'react'
import { firstStrongDirection, saidWhere, spellingsOf, type PrepPart } from '@katib/core'
import { autoDir, Bidi, passageLang } from '@katib/ui'
import { placesInDocuments } from '@/shared/commandFacts'
import { factsLine, namesIsolated } from '@/shared/FactsDot'
import { HelpLink } from '@/shared/helpLink'
import { BoundedList } from '../BoundedList'
import { PlaceLine, placeKey } from '../spellingForms'
import { notSaid, useEntryReturnedTo, usePrepSheet, type PrepSheetProps } from './usePrepSheet'

export function PrepSheetView(props: PrepSheetProps) {
  const { seam } = props
  const { sheet, words, parts, kindOf, hrefOf, empty, choices, ticked, placesOf, toggle, entry, print, downloadWord } = usePrepSheet(props)
  const returnedTo = useEntryReturnedTo(entry)
  const id = useId()
  /** An entry and the facts under it stand on one side: the entry's words', else the sheet's. */
  const side = (text: string) => ({ dir: firstStrongDirection(text) ?? words.language.dir, lang: passageLang(text) })
  const at = (key: string) => ({ ref: returnedTo(key), 'aria-current': entry === key || undefined })

  const part: Record<PrepPart, () => ReactNode> = {
    brief: () =>
      sheet.brief.map(({ id: field, label, text }) => (
        <div key={field}>
          <Heading>{label}</Heading>
          {text.split(/\n+/).map((line, index) => (
            <p key={index} className="w-value" {...autoDir(line)}>
              {line}
            </p>
          ))}
        </div>
      )),
    materials: () =>
      sheet.materials.map(({ material, documentId, sources, passages }) => {
        const kind = kindOf(material)
        const title = material.title.trim() || words.untitledMaterial
        const key = `material:${material.id}`
        return (
          <div key={material.id} dir={side(title).dir}>
            <h3 className="w-row-title tm-places__document" lang={side(title).lang}>
              <button type="button" className="dl-locator" {...at(key)} onClick={() => seam.onOpenMaterial(documentId, material.id, key)}>
                {title}
              </button>
            </h3>
            {kind ? (
              <p className="w-meta">
                <Bidi>{kind}</Bidi>
              </p>
            ) : null}
            {sources.map((source, index) => {
              const href = hrefOf(source, material)
              return (
                <p key={index} className="w-meta">
                  {href ? (
                    <a className="dl-locator" href={href} target="_blank" rel="noreferrer">
                      <Bidi>{source}</Bidi>
                    </a>
                  ) : (
                    <Bidi>{source}</Bidi>
                  )}
                </p>
              )
            })}
            <ul className="ed-findings-list">
              {passages.map(({ id: passage, quote, keywords }) => (
                <li key={passage}>
                  <button
                    type="button"
                    className="ed-findings-row w-value tm-place"
                    {...side(quote)}
                    {...at(`passage:${passage}`)}
                    onClick={() => seam.onOpenMaterial(documentId, material.id, `passage:${passage}`)}
                  >
                    “{quote.trim()}”
                    <br />
                    <span className="w-meta">{factsLine(keywords.join(' · '))}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )
      }),
    names: () => (
      <ul className="ed-findings-list">
        {sheet.names.map((name) => {
          const [word, ...others] = spellingsOf(name)
          const key = `name:${name.id}`
          return (
            <li key={name.id}>
              <button type="button" className="ed-findings-row w-value tm-place" {...side(word!)} {...at(key)} onClick={() => seam.onOpenName(name.id, key)}>
                <strong>{word}</strong>
                {others.length > 0 ? <> ({others.map((other, index) => <span key={other}>{index > 0 ? words.comma : null}<Bidi>{other}</Bidi></span>)})</> : null}
                {name.note?.trim() ? (
                  <>
                    <br />
                    <span className="w-meta">
                      <Bidi>{name.note.trim()}</Bidi>
                    </span>
                  </>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>
    ),
    keywords: () => (
      <ul className="ed-findings-list">
        {sheet.keywords.map((keyword) => (
          <li key={keyword}>
            <button type="button" className="ed-findings-row w-value tm-place" {...autoDir(keyword)} {...at(`keyword:${keyword}`)} onClick={() => seam.onOpenKeywords(`keyword:${keyword}`)}>
              {keyword}
            </button>
          </li>
        ))}
      </ul>
    ),
    said: () => (
      <>
        <div className="tm-actions tm-places__head" role="group" aria-label="Names and keywords">
          {choices.map(({ key, word }) => (
            <label key={key} className="w-value br-choice__label">
              <input type="checkbox" checked={ticked.some((one) => one.key === key)} onChange={() => toggle(key)} />
              <Bidi>{word}</Bidi>
            </label>
          ))}
        </div>
        {ticked.map(({ key, word }) => {
          const places = placesOf(key)
          return (
            <div key={key} role="group" dir={side(word).dir} aria-labelledby={`${id}-${key}`}>
              <Heading id={`${id}-${key}`}>{word}</Heading>
              <p className="w-meta">
                <bdi>
                  {places === undefined ? 'Searching…' : places.length === 0 ? namesIsolated(notSaid(word)) : placesInDocuments(places.length, new Set(places.map(({ documentId }) => documentId)).size)}
                </bdi>
              </p>
              <BoundedList
                items={places ?? []}
                what="places"
                className="ed-findings-list"
                showAtLeast={(places ?? []).findIndex((place) => `${key}/${placeKey(place)}` === entry) + 1}
                render={(place) => {
                  const own = `${key}/${placeKey(place)}`
                  return (
                    <li key={own}>
                      <button type="button" className="ed-findings-row w-value tm-place" {...side(place.paragraph)} {...at(own)} onClick={() => seam.onOpenPlace(place, own)}>
                        <PlaceLine place={place} whole={false} />
                        <br />
                        <span className="w-meta">{factsLine(saidWhere(place, words).join(' · '))}</span>
                      </button>
                    </li>
                  )
                }}
              />
            </div>
          )
        })}
      </>
    ),
  }
  return (
    <div className="tm-view">
      <header className="tm-head">
        <h1 className="w-page-title tm-head__title">Prep sheet</h1>
        <p className="w-meta tm-head__meta">
          <HelpLink topic="brief" />
        </p>
      </header>
      {empty ? (
        <p className="w-empty tm-empty">Nothing written yet.</p>
      ) : (
        <>
          <div className="tm-actions">
            <button type="button" className="ed-control tm-btn" onClick={() => void print()}>
              Print
            </button>
            <button type="button" className="ed-control tm-btn" onClick={() => void downloadWord()}>
              Download Word
            </button>
          </div>
          {parts.map((name) => (
            <section key={name} className="tm-places" dir={words.language.dir} aria-labelledby={`${id}-${name}`}>
              <h2 id={`${id}-${name}`} className="w-view-title" lang={passageLang(words.parts[name])} {...autoDir(words.parts[name])}>
                {words.parts[name]}
              </h2>
              {part[name]()}
            </section>
          ))}
        </>
      )}
    </div>
  )
}

/** A heading over an entry, from its own side. */
function Heading({ id, children }: { id?: string; children: string }) {
  return (
    <h3 id={id} className="w-row-title tm-places__document" {...autoDir(children)}>
      {children}
    </h3>
  )
}
