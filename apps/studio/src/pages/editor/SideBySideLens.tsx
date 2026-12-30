import { Fragment, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { isolateAuto, otherLanguageOf, pageOrder, projectIdOf, type StudioDocument } from '@katib/core'
import { formatFor } from '@katib/packs'
import { autoDir, fieldDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { splitBody } from './canvas/sync'
import './sideBySide.css'
import { useWrites } from '@/shared/projectLimit'

/**
 * The SIDE BY SIDE lens — the alternatives written from one brief, read against each
 * other, section role beside section role, with the choice and the one line of why
 * (ADR 0232).
 *
 * It is the reading half of ADR 0231, which built the record: a job holds every
 * alternative its writer wrote, one of them goes in the hand-off, and the rest can be
 * set aside. That ADR left the choice as a File-menu row acting on whatever document
 * happened to be open, which is the one place the act cannot be judged — you choose
 * between things by looking at them together.
 *
 * WHY A LENS AND NOT A VIEW. It is a way of READING what is already written, over the
 * same continuous page (ADR 0003), so it joins the exclusive family: turning it on puts
 * whichever other lens was up away, and it comes down the moment the writer goes back to
 * writing. The centre's budget is ten (ADR 0013); this is the seventh.
 *
 * WHAT IT REFUSES TO BE, decided before a line was drawn: no diff (two alternatives are
 * not two versions of one text — they are different writing, and a word-level diff of
 * them is noise); no score, no ranking, no count of any kind (ADR 0004); no colour
 * carrying meaning; no drag. The writer reads, presses one radio, and writes one line.
 *
 * Precedent: the studio's own translations grid
 * (`pages/editor/deliverables/DeliverablesView.tsx`, the segment-pair form every CAT and
 * subtitle tool shares, cited in its own head against
 * `research/transcripts-captions-and-translation.md`) — column heads, a banner row per
 * section spanning every column, and one read-only cell per column under it, here
 * generalised from two columns to N and aligned by section ROLE rather than by segment.
 * The practice is F5 of
 * `research/copywriting-discovery-client-side-edges-and-unbuilt.md`: a working
 * copywriter "never sends one", labels each direction with a one-line reason for
 * existing ("straightforward, can feed into the SEO keyword" against "playful, with use
 * of an expression"), and a creative director culls to the best. That finding records
 * the practice and NO TOOL — the reason this transcribes a form the studio already
 * ships rather than a form the trade already has.
 */

/**
 * The group the radios belong to, and its name on screen. One string, because the
 * `radiogroup`'s label and the legend a reader hears are the same words.
 */
const HANDOFF_LEGEND = 'In the hand-off'

/** The banner over sections the Format's own template does not name. */
const OTHER_SECTIONS = 'Other sections'

/** One column: a document of the live Format the writer is choosing between. */
interface Column {
  id: string
  title: string
}

/** One part's row: a slot of the Format's own template, or the sections it does not name. */
export interface SideBySideRow {
  key: string
  label: string
  /** The role the row gathers; null for "Other sections". */
  role: string | null
}

/**
 * THE ALTERNATIVES, READ TOGETHER — which documents stand side by side, their words, the
 * parts they are read by, and the choice with its line of why. The desk's grid (below) and
 * a phone's screens (`pages/phone/fullScreens.tsx`, the phone design's §6.19) both read
 * this one model.
 */
export function useSideBySide() {
  const {
    activeDocument,
    activeProject,
    documents,
    liveDocument,
    readDocument,
    // Renamed on the way in: the provider's act is `useDocumentInHandoff`, and an
    // identifier beginning with `use` called inside a callback is what the rules-of-hooks
    // lint refuses. The act's own name stays what ADR 0231 gave it.
    useDocumentInHandoff: putInHandoff,
    setDocumentReason,
  } = useStudio()

  /**
   * THE COLUMNS — every document of the live Format this job holds that is not set
   * aside, the live one first, then the rest in the PROJECT's own order (the order the
   * writer can see and rearrange, which is what `resolveLiveDocument` reads too, so the
   * lens and the hand-off can never disagree about which document is which).
   *
   * The live one leads because it is the one the job is read against: the writer sees
   * what they have chosen, then what they chose against.
   */
  const allColumns = useMemo<Column[]>(() => {
    if (!activeProject || liveDocument.formatId === null) return []
    const aside = new Set(liveDocument.setAsideIds)
    const order = pageOrder(activeProject)
    // The chosen one in the other language is not one to choose against it (ADR 0259 point 12).
    const same = liveDocument.id && otherLanguageOf(activeProject, liveDocument.id)?.id
    const ofFormat = documents
      .filter(
        (doc) =>
          projectIdOf(doc) === activeProject.id &&
          doc.formatId === liveDocument.formatId &&
          !aside.has(doc.id) &&
          doc.id !== same,
      )
      .sort((left, right) => {
        const l = order.indexOf(left.id)
        const r = order.indexOf(right.id)
        if (l === -1 && r === -1) return 0
        if (l === -1) return 1
        if (r === -1) return -1
        return l - r
      })
      .map((doc) => ({ id: doc.id, title: doc.title }))
    const live = ofFormat.find((column) => column.id === liveDocument.id)
    return live ? [live, ...ofFormat.filter((column) => column.id !== live.id)] : ofFormat
  }, [documents, activeProject, liveDocument])

  const openId = activeDocument?.id ?? null
  /** The columns whose words are NOT already in memory — everything but the open one. */
  const others = useMemo(
    () => allColumns.filter((column) => column.id !== openId),
    [allColumns, openId],
  )

  /**
   * THE OTHER ALTERNATIVES' WORDS, read on demand (ADR 0188's own reason, one level
   * down): the library keeps summaries, and a document's sections are only in memory
   * once something asks for them. `PillarCarriersGroup`'s effect is copied here because
   * it answers the identical question one card over — the `alive` flag so a lens closed
   * mid-read never sets state on an unmounted tree, and a document that fails to load
   * dropped rather than drawn as an empty column.
   *
   * `others` is a memo over the library summaries, so this re-reads when the job's
   * MEMBERSHIP changes — a document added, removed or set aside — and not while the
   * writer types: the open document's own column comes from `activeDocument`, which is
   * live, so its words move under the caret with no fetch at all.
   */
  const [loaded, setLoaded] = useState<readonly StudioDocument[] | null>(null)
  useEffect(() => {
    if (others.length === 0) {
      setLoaded([])
      return
    }
    let alive = true
    void Promise.all(
      others.map((column) => readDocument(column.id).then((found) => found ?? null, () => null)),
    ).then((list) => {
      if (alive) setLoaded(list.filter((found): found is StudioDocument => found !== null))
    })
    return () => {
      alive = false
    }
  }, [others, readDocument])

  /** Each column's words, by id: the open one live, the rest as they were read. */
  const bodies = useMemo(() => {
    const map = new Map<string, StudioDocument>()
    for (const doc of loaded ?? []) map.set(doc.id, doc)
    if (activeDocument) map.set(activeDocument.id, activeDocument)
    return map
  }, [loaded, activeDocument])

  /**
   * A column is drawn once its words are in hand. While the first read is still out
   * (`loaded` is null) every column stands, so the grid does not jump a column wider as
   * each document lands; after it, a document that never arrived is simply not a column.
   */
  const columns = useMemo(
    () => (loaded === null ? allColumns : allColumns.filter((column) => bodies.has(column.id))),
    [allColumns, loaded, bodies],
  )

  /** The ones the writer set aside, named — the line under the grid says which. */
  const asideTitles = useMemo(() => {
    if (!activeProject) return []
    const aside = new Set(liveDocument.setAsideIds)
    return documents
      .filter((doc) => projectIdOf(doc) === activeProject.id && aside.has(doc.id))
      .map((doc) => doc.title.trim() || 'Untitled')
  }, [documents, activeProject, liveDocument.setAsideIds])

  const format = liveDocument.formatId === null ? null : formatFor(liveDocument.formatId)
  const templateRoles = useMemo(
    () => new Set((format?.structureTemplate ?? []).map((slot) => slot.role)),
    [format],
  )
  /** A column's sections in one part, in its own order. */
  const sectionsIn = (columnId: string, row: SideBySideRow) =>
    (bodies.get(columnId)?.sections ?? []).filter((section) =>
      row.role === null
        ? section.role === undefined || !templateRoles.has(section.role)
        : section.role === row.role,
    )
  // "Other sections" earns its banner only when a writer has actually written one: a
  // section the template does not name, in any column that is on screen.
  const anyOther = columns.some((column) =>
    (bodies.get(column.id)?.sections ?? []).some(
      (section) => section.role === undefined || !templateRoles.has(section.role),
    ),
  )
  const rows: SideBySideRow[] = [
    ...(format?.structureTemplate ?? []).map((slot) => ({ key: slot.role, label: slot.label, role: slot.role })),
    ...(anyOther ? [{ key: '__other', label: OTHER_SECTIONS, role: null }] : []),
  ]
  return {
    ready: liveDocument.formatId !== null && columns.length > 0,
    liveId: liveDocument.id,
    reasons: liveDocument.reasons,
    columns,
    rows,
    sectionsIn,
    asideTitles,
    putInHandoff,
    setDocumentReason,
  }
}

export function SideBySideLens() {
  const edits = useWrites()
  const { ready, liveId, reasons, columns, rows, sectionsIn, asideTitles, putInHandoff, setDocumentReason } =
    useSideBySide()
  if (!ready) return null

  return (
    <div className="ed-sbs">
      <div
        className="ed-sbs-grid"
        style={{ '--sbs-columns': columns.length } as CSSProperties}
      >
        {/* THE CHOICE, IN THE COLUMN HEADS. A real `<input type="radio">` per column in
            one native group, so the browser's own arrow keys move between the
            alternatives and a reader hears "3 of 3" with no code here to get wrong
            (`patterns.test.ts`, "a single-choice control"; `ChipRadioGroup`'s own head
            says why native). The document's title IS the radio's label rather than a
            word repeated beside it, and the group carries the question. Pressing one
            goes through the provider's act from ADR 0231, so ⌘Z takes the choice back on
            the project ledger. */}
        <div className="ed-sbs-heads" role="radiogroup" aria-label={HANDOFF_LEGEND}>
          {columns.map((column) => (
            <label className="ed-sbs-head" key={column.id} {...edits.around}>
              <input
                type="radio"
                className="ed-sbs-head__radio"
                name="side-by-side-handoff"
                value={column.id}
                checked={column.id === liveId}
                {...edits.tick(() => putInHandoff(column.id))}
              />
              <span className="w-label ed-sbs-head__title" {...autoDir(column.title.trim() || 'Untitled')}>
                {column.title.trim() || 'Untitled'}
              </span>
            </label>
          ))}
        </div>

        {/* THE ONE LINE OF WHY (F5) — what this alternative is for, in the writer's own
            words, stored on the project beside the choice it explains. Its own row
            rather than a field inside the group above, because a text box inside a
            `radiogroup` would be read as one of the choices. */}
        <div className="ed-sbs-whys">
          {columns.map((column) => {
            const title = column.title.trim() || 'Untitled'
            return (
              <label className="ed-sbs-why" key={column.id}>
                <span className="w-label ed-sbs-why__label">Why this one</span>
                <input
                  type="text"
                  className="ed-input ed-input--well ed-sbs-why__field"
                  {...fieldDir(reasonFor(reasons, column.id))}
                  aria-label={`Why this one, ${title}`}
                  value={reasonFor(reasons, column.id)}
                  {...edits.type((event) => setDocumentReason(column.id, event.target.value))}
                />
              </label>
            )
          })}
        </div>

        {/* ONE BANNER PER SLOT OF THE FORMAT'S OWN TEMPLATE, spanning every column, then
            one cell per column under it — the translations grid's section-group shape,
            and the reason the reading works: the writer compares Proposition against
            Proposition, not paragraph 3 against paragraph 3. Two alternatives written
            from one brief share their ROLES, never their paragraph count. */}
        {rows.map((row) => (
          <Fragment key={row.key}>
            <h2 className="w-label ed-sbs-role" {...autoDir(row.label)}>{row.label}</h2>
            {columns.map((column) => {
              const sections = sectionsIn(column.id, row)
              return (
                <div className="ed-sbs-cell" key={column.id}>
                  {/* A column with nothing in this role gets an empty cell and no coined
                      sentence — the translations grid's own posture for a row one side
                      does not reach. */}
                  {sections.map((section) => (
                    <div className="ed-sbs-section" key={section.id}>
                      <h3 className="w-label ed-sbs-section__title" {...autoDir(section.title.trim() || 'Untitled section')}>
                        {section.title.trim() || 'Untitled section'}
                      </h3>
                      {splitBody(section.body)
                        .filter((chunk) => chunk.text.trim() !== '')
                        .map((chunk, index) => (
                          <p className="w-prose ed-sbs-para" key={index} {...autoDir(chunk.text)}>
                            {chunk.text}
                          </p>
                        ))}
                    </div>
                  ))}
                </div>
              )
            })}
          </Fragment>
        ))}
      </div>

      {/* The ones out of the reading, named. No control here: bringing one back is the
          File menu's row and the tree's right-click (ADR 0231), which is where it
          already lives. */}
      {asideTitles.length > 0 && (
        <p className="w-meta ed-sbs-aside">
          Set aside: {asideTitles.map(isolateAuto).join(', ')}.
        </p>
      )}

      {/* One column is a real state, not a broken one: the writer has written the first
          of the alternatives and not yet the second. The lens still opens and says what
          would be beside it, and how to put it there — only when the job really holds
          one: with another set aside, "only one here" would sit beside the line naming
          it, which the 2026-09-12 walk read as two sentences disagreeing. */}
      {columns.length === 1 && asideTitles.length === 0 && (
        <p className="w-empty ed-sbs-empty">
          Only one here so far. Write another from the same brief with File &gt; Add
          document, and the two stand side by side.
        </p>
      )}
    </div>
  )
}

/** The line the writer wrote about this document, or '' — read straight off the record. */
export function reasonFor(reasons: Readonly<Record<string, string>> | undefined, id: string): string {
  return reasons?.[id] ?? ''
}
