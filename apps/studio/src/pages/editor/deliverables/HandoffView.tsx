import { Fragment, useMemo } from 'react'
import {
  deliverablesOf,
  derivedCaptions,
  inShownNumerals,
  isSpokenSurface,
  marksOf,
  materialAttribution,
  outgoingOf,
  screenNotesOfKind,
  screenNoteSource,
  shortRows,
  shotListRows,
  sliceTextMarks,
  writtenTranslations,
  type ShotListRow,
  type StudioDocument,
  isolateAuto,
} from '@katib/core'
import {
  captionRulesOf,
  deliveryMarkLabel,
  footageTypeLabel,
  screenNoteSpecFor,
  NO_CAPTION_NORMS,
  NO_SHOT_COLUMNS,
} from '@katib/packs'
import { Bidi, Lines, autoDir, passageLang } from '@katib/ui'
import { MarkedText } from '@/shared/MarkedText'
import { useExactQuotes } from '../useExactQuotes'
import { type DeliverablesViewProps } from './DeliverablesView'

/**
 * The EDITOR HANDOFF view (ADR 0025) — the script and everything derived from it, on
 * one page, to hand over.
 *
 * STRICTLY READ-ONLY, and that is a contract rather than a style: there is not a single
 * input, button or command in this file, and it calls no editing function, so it cannot
 * mutate the draft even by mistake. It renders what the other views hold; nothing here
 * writes anything. THIS IS WHY THE HEADER CARRIES NO "How this works" LINK EITHER
 * (re-grounded 2026-08-21, research/view-headers-and-standing-explainers.md): `HelpLink`
 * is a `<button>`, and this page's own test asserts zero of those exist anywhere in it.
 * Its Help page ("Editor handoff", helpContent.ts) is reachable through Help's own
 * search/menu instead — the trade's own pattern for a page with no per-panel link at all
 * (VS Code's Output/Problems/Terminal panels, Docs, Sheets, Slides, per that entry).
 *
 * It also invents nothing. A section with no shot row shows no shot row. The captions
 * are labelled untimed here as loudly as they are in their own view, because this is
 * the page most likely to be read by somebody who did not write the script.
 *
 * Precedent: research/view-headers-and-standing-explainers.md — the no-per-panel-link
 * convention this page's own header already follows (cited above), alongside the
 * shot-list and on-screen-text entries covering the views this page gathers.
 */

interface HandoffViewProps extends DeliverablesViewProps {
  node: { id: string; label: string; blurb: string }
  /**
   * On a phone the screen's own bar names the page and the stamp goes (ADR 0247 P3A; the
   * phone design's §7.10): the parts alone, under a bar drawn by the caller.
   */
  bare?: boolean
}

/** The script's sections with everything that hangs off each one, gathered once. */
function useHandoff(doc: StudioDocument, props: HandoffViewProps) {
  const { deliverables } = props
  return useMemo(() => {
    // A section can carry several shot rows now (ADR 0025 addendum), so gather a LIST per
    // section rather than one row; each row carries its own delivery (ADR 0058).
    const shotsBySection = new Map<string, ShotListRow[]>()
    for (const row of shotListRows(doc, deliverables)) {
      const list = shotsBySection.get(row.sectionId) ?? []
      list.push(row)
      shotsBySection.set(row.sectionId, list)
    }
    const lowerThirds = screenNotesOfKind(deliverables, 'lower-third')
    const quoteCards = screenNotesOfKind(deliverables, 'quote-card')
    return doc.sections.map((section) => ({
      section,
      shots: shotsBySection.get(section.id) ?? [],
      lowerThirds: lowerThirds.filter((note) => note.anchor.sectionId === section.id),
      quoteCards: quoteCards.filter((note) => note.anchor.sectionId === section.id),
    }))
  }, [doc, deliverables])
}

export function HandoffView(typed: HandoffViewProps) {
  // Numbers as the file has them (ADR 0257 VD-19).
  const { numerals } = outgoingOf(typed.project)
  const props = useMemo(() => {
    const document = inShownNumerals(typed.document, numerals)
    return document === typed.document ? typed : { ...typed, document, deliverables: deliverablesOf(document) }
  }, [typed, numerals])
  const { document: doc, format, profile, deliverables, node, ownWords, bare = false } = props
  const rows = useHandoff(doc, props)
  // Declared only by a profile that hands captions or a shot list over (ADR 0213); this
  // page prints a row only where the writing carries one, so a kind with neither prints
  // neither.
  const norms = profile.captions ?? NO_CAPTION_NORMS
  const shotColumns = profile.shotColumns ?? NO_SHOT_COLUMNS
  // This page previews `editor-handoff.html`, and that file drops its Captions block for
  // a Format whose words are never said out loud (ADR 0156). The block goes here for the
  // same reason and by the same read of pack data: a preview that disagreed with the file
  // it previews would be worse than none — this file's own standing contract, above.
  const spoken = isSpokenSurface(format)
  const cues = useMemo(
    () =>
      spoken
        ? derivedCaptions(doc, captionRulesOf(norms))
        : [],
    [doc, spoken, norms],
  )
  const shorts = useMemo(() => shortRows(doc, deliverables), [doc, deliverables])
  const terms = deliverables.terms ?? []
  const quotes = useExactQuotes(doc.passageLinks?.some((link) => writtenTranslations(link).length > 0) === true)
  const lowerThirdCue = screenNoteSpecFor(profile, 'lower-third')?.scriptCue ?? 'LOWER THIRD'
  const quoteCue = screenNoteSpecFor(profile, 'quote-card')?.scriptCue ?? 'FULLSCREEN'

  // The one attribution rule, shared with Screen notes, the Preview lens and the
  // exporter rather than restated here (`materialAttribution`, ADR 0170).
  const materialSource = useMemo(() => {
    const byId = new Map((doc.materials ?? []).map((material) => [material.id, material]))
    return (materialId: string): string => {
      const material = byId.get(materialId)
      return material ? materialAttribution(material) : ''
    }
  }, [doc.materials])

  return (
    <div className="dl-view dl-handoff">
      {bare ? null : (
        <header className="dl-head">
          <h1 className="w-page-title dl-head__title">
            {node.label} <span className="w-stamp dl-head__stamp">Read only</span>
          </h1>
        </header>
      )}

      <section className="dl-handoff__part">
        <h2 className="w-view-title dl-handoff__title">The script, with what goes over it</h2>
        {rows.length === 0 ? (
          <p className="w-empty dl-empty">The script has no sections yet.</p>
        ) : (
          rows.map(({ section, shots, lowerThirds, quoteCards }) => (
            <article className="dl-handoff__section" key={section.id}>
              <h3 className="w-row-title dl-handoff__section-title" {...autoDir(section.title || 'Untitled section')}>
                {section.title || 'Untitled section'}
              </h3>
              {section.body.trim() ? (
                /* The writer's own formatting, drawn exactly as the exported
                   `editor-handoff.html` draws it (ADR 0035 §6) — a preview that
                   disagreed with the file it previews would be worse than none. */
                <Lines className="dl-handoff__body" text={section.body} part={(from, to) => <MarkedText text={section.body.slice(from, to)} marks={sliceTextMarks(marksOf(section), from, to)} />} />
              ) : (
                <p className="w-empty dl-empty">Nothing written in this section yet.</p>
              )}

              {/* One facts block per marked passage — a section can carry several, and
                  each states its OWN delivery (`FR-U264`, ADR 0058), right after the
                  passage as the CSV orders it. */}
              {shots.map((shot) =>
                shot.row.visual || shot.row.footageType || shot.row.source || shot.row.notes || shot.row.delivery || (shot.row.speaker && shotColumns.speaker) ? (
                  <dl className="w-meta dl-handoff__meta" key={shot.id}>
                    <div>
                      <dt>{shotColumns.passage}</dt>
                      {/* The cell runs the passage's way; the note after it is the page's own words. */}
                      <dd dir={autoDir(shot.passage).dir}>
                        <span lang={passageLang(shot.passage)}>{shot.passage.trim() ? `“${shot.passage}”` : '(empty passage)'}</span>
                        {/* The same words as the packet's own `detachedCheckLine`
                            (`publishChrome.ts`), kept in step by hand. */}
                        {shot.detached ? <Bidi> (detached; check the line)</Bidi> : null}
                      </dd>
                    </div>
                    {shot.row.speaker && shotColumns.speaker && (
                      <div>
                        <dt>{shotColumns.speaker}</dt>
                        <dd {...autoDir(shot.row.speaker)}>{shot.row.speaker}</dd>
                      </div>
                    )}
                    {(profile.deliveryMarks ?? []).length > 0 && shot.row.delivery && (
                      <div>
                        <dt>{shotColumns.delivery}</dt>
                        <dd>{deliveryMarkLabel(profile, shot.row.delivery)}</dd>
                      </div>
                    )}
                    {shot.row.visual && (
                      <div>
                        <dt>{shotColumns.visual}</dt>
                        <dd {...autoDir(shot.row.visual)}>{shot.row.visual}</dd>
                      </div>
                    )}
                    {shot.row.footageType && (
                      <div>
                        <dt>{shotColumns.footageType}</dt>
                        <dd>{footageTypeLabel(profile, shot.row.footageType)}</dd>
                      </div>
                    )}
                    {shot.row.source && (
                      <div>
                        <dt>{shotColumns.source}</dt>
                        <dd {...autoDir(shot.row.source)}>{shot.row.source}</dd>
                      </div>
                    )}
                    {shot.row.notes && (
                      <div>
                        <dt>{shotColumns.notes}</dt>
                        <dd {...autoDir(shot.row.notes)}>{shot.row.notes}</dd>
                      </div>
                    )}
                  </dl>
                ) : null,
              )}

              {/* The screenplay form: the cue in capitals, then the words in quotes.
                  That is how a super is written in a script, and it is what an editor
                  reading this page already recognises. */}
              {lowerThirds.map((note) => (
                <p className="w-meta dl-handoff__cue" key={note.id}>
                  {/* The cue is the page's own word; each of the writer's runs carries its
                      own direction and language, as the exported page's `<bdi>` runs do. */}
                  {lowerThirdCue}: “<Bidi>{note.primary}</Bidi>
                  {note.secondary ? (
                    <>
                      {' — '}
                      <Bidi>{note.secondary}</Bidi>
                    </>
                  ) : null}
                  ”
                </p>
              ))}
              {quoteCards.map((note) => {
                const source = screenNoteSource(note, doc.passageLinks ?? [], materialSource)
                // The card's own words are `quoteText` — an outside voice the writer
                // authors — never `anchor.quote`, which only marks WHERE in the script
                // the card sits (documentDeliverables.ts's own ScreenNote comment).
                // `quoteCardsText()` (deliverableExports.ts) prints exactly this field
                // for the exported quote-card list; this page previews that file, so it
                // has to show the same words (2026-09-25 surface audit, "bugs found in
                // passing": this page was printing the anchored script words instead).
                return (
                  <Fragment key={note.id}>
                    <p className="w-meta dl-handoff__cue">
                      {quoteCue}: “<Bidi>{note.quoteText ?? ''}</Bidi>”
                      {note.primary.trim() ? (
                        <>
                          {' — '}
                          <Bidi>{note.primary.trim()}</Bidi>
                        </>
                      ) : null}
                      {source.text ? (
                        <>
                          {' ('}
                          <Bidi>{source.text}</Bidi>
                          {')'}
                        </>
                      ) : null}
                    </p>
                    {quotes ? <quotes.HandoffTranslations doc={doc} sectionId={section.id} note={note} /> : null}
                  </Fragment>
                )
              })}
              {quotes ? <quotes.HandoffTranslations doc={doc} sectionId={section.id} cards={quoteCards} /> : null}
            </article>
          ))
        )}
      </section>

      {/* The project's own names and terms (ADR 0186), and FIRST of the lists under the
          script rather than last. The trade's own version of this page — a copyeditor's
          style sheet, a show's glossary handed to a translator — exists so the next
          person spells the work's names the way the work does, and a list met after the
          pronunciation guide has already been needed and missed
          (research/writers-own-words-dictionaries-and-glossaries.md §2, §4). */}
      {ownWords.length > 0 && (
        <section className="dl-handoff__part">
          <h2 className="w-view-title dl-handoff__title">Names and terms</h2>
          <ul className="w-value dl-handoff__list">
            {ownWords.map((entry) => (
              <li key={entry.id} {...autoDir(`${entry.word} ${entry.note ?? ''}`)}>
                <strong>{entry.word}</strong>
                {entry.note ? ` — ${entry.note}` : ''}
                {entry.aliases ? (
                  <div dir="ltr">
                    Also written: {entry.aliases.map(isolateAuto).join(' · ')}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {terms.length > 0 && (
        <section className="dl-handoff__part">
          <h2 className="w-view-title dl-handoff__title">How to say it</h2>
          <ul className="w-value dl-handoff__list">
            {terms.map((term) => (
              <li key={term.id} {...autoDir(`${term.term} ${term.respelling} ${term.ipa ?? ''}`)}>
                <strong>{term.term}</strong> — {term.respelling}
                {term.ipa ? ` · ${term.ipa}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}

      {shorts.length > 0 && (
        <section className="dl-handoff__part">
          <h2 className="w-view-title dl-handoff__title">Shorts to cut</h2>
          <ul className="w-value dl-handoff__list">
            {shorts.map((short) => (
              <li key={short.sectionId} {...autoDir(`${short.sectionTitle} ${short.plan.hook} ${short.plan.caption}`)}>
                <strong>{short.sectionTitle}</strong>
                {short.plan.hook ? ` · hook: ${short.plan.hook}` : ''}
                {short.plan.caption ? ` · caption: ${short.plan.caption}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}

      {spoken && (
      <section className="dl-handoff__part">
        <h2 className="w-view-title dl-handoff__title">
          Captions <span className="w-stamp dl-head__stamp">Untimed draft</span>
        </h2>
        {cues.length === 0 ? (
          <p className="w-empty dl-empty">There is no prose to caption yet.</p>
        ) : (
          <ol className="dl-cues">
            {cues.map((cue) => (
              <li className="dl-cue" key={cue.index}>
                <span className="w-meta dl-cue__num">{cue.index}</span>
                <p className="w-prose dl-cue__lines">
                  {cue.lines.map((line, index) => (
                    <span className="dl-cue__line" {...autoDir(line)} key={index}>
                      {line}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
      )}
    </div>
  )
}
