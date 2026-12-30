import { apart } from '@/shared/words'
import { Suspense, lazy, useMemo, useState } from 'react'
import {
  addPackagingOption,
  appendToDescription,
  chapterFindings,
  chapterLines,
  derivedChapters,
  descriptionFoldIndex,
  documentPlayableRuntimeMinutes,
  documentIsPredominantlyArabic,
  findPackagingArabicHygiene,
  findPackagingBidiHazards,
  formatSeconds,
  capCounts,
  paceBasis,
  primaryOptionId,
  setChapterLabel,
  setPackagingText,
  setPremiereAt,
  setPrimaryPackagingOption,
  setSponsorField,
  sourceLines,
  sponsorField,
  sponsorshipLine,
  spokenWpm,
  storySpineTrace,
  testFull,
  thumbnailWordCount,
  toggleTest,
  updatePackagingOption,
  validHeldBeats,
  type Deliverables,
  type Format,
  type Packaging,
  type PackagingOptionKind,
  type StudioDocument,
} from '@katib/core'
import { Lines, autoDir, fieldDir, quotesApart } from '@katib/ui'
import { type PackagingProfile } from '@katib/packs'
import { CapSource, CharacterCount } from './CharacterCount'
import { HookField } from './HookTakes'
import { PackagingPreview } from './PackagingPreview'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { HelpLink } from '@/shared/helpLink'
import { Tooltip } from '@/shared/Tooltip'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { RuntimeTargetPointer } from '../RuntimeTargetPointer'
import { TabPanel, TabStrip } from '../TabStrip'
import type { PhonePackagingSeam } from './PhonePackaging'

// Under 600, the phone's own screen (ADR 0247 P3C; the phone design's §7.11), fetched only
// there (ADR 0129's budget); the desk never loads it — the same lazy seam `DeliverablesView`
// already uses for `PhoneDeliverables`. A line comment, not a JSDoc block, so it never reads
// as this file's own leading doc comment (precedents.test.ts's leadingCommentOf) ahead of
// the real one below.
const PhonePackaging = lazy(() => import('./PhonePackaging').then((m) => ({ default: m.PhonePackaging })))

/**
 * The PACKAGING node's view (ADR 0024) — the words a video is met by before anyone
 * watches it, reached from the project tree.
 *
 * It is one continuous scrolling page of plain fields with a live preview beside it,
 * not a wizard and not a set of modes: the same non-modal posture as the manuscript
 * (ADR 0003). The manuscript itself is hidden, never unmounted, while this shows, so
 * the caret and the undo history are exactly where they were on the way back.
 *
 * WHAT IT WILL NOT DO, stated once here because it is the whole shape of the design:
 * it writes nothing for the writer, ranks nothing, scores nothing, and never says a
 * title does or does not "match" the script. The only things it produces are DERIVED
 * from writing that already exists — the chapter list from the script's own sections
 * and speaking clock, the sources block from the materials already attached — and
 * both are offered as a button that appends text the writer can then edit, never as
 * something written into their field behind their back.
 *
 * Every limit, rule and surface below is read from the destination PROFILE in the
 * packs (ADR 0002). Nothing about YouTube is hardcoded here; a second destination is
 * a second data record.
 *
 * Precedent: P6 (ADR 0082) adds three sections, each transcribed rather than composed —
 * see `reference/p6-grounding-2026-08-22.md` for the full grounding of all three. The
 * safe-area guide draws Google Ads' own published Shorts safe-zone overlay plus
 * creator-tooling consensus on the rest (`research/packaging-safe-area-and-crop-zones.md`);
 * the Arabic rendering check reuses the manuscript's own bidi-hazard mechanism verbatim
 * (`research/rtl-and-localization.md`'s "Extended 2026-08-22" section); the story spine
 * generalises the shipped `PromiseStrip`/`videoPromise` juxtaposition — the PR trade's
 * own "message map" (`research/story-spine-and-message-maps.md`) — to every downstream
 * surface Packaging can already read.
 */
/**
 * The role a Format gives a paid read. It is a role ID, not a vocabulary: a Format that
 * declares no such slot simply has no sponsor sections, and the block below then says
 * exactly that.
 */
const SPONSOR_ROLE = 'sponsor'

export interface PackagingViewProps {
  document: StudioDocument
  format: Format | null
  /** The destination this project publishes to, from its project type. */
  profile: PackagingProfile
  packaging: Packaging
  onEdit: (updater: (packaging: Packaging) => Packaging, coalesceKey?: string) => void
  /**
   * Reveal the runtime target where it lives (F6, C-051). This page states how long the
   * video runs — the chapter times, the pace they are counted at, the duration badge in
   * the frame — which is exactly why a writer hunting for the GOAL looked here second.
   * Every one of those numbers is derived from words already written; the goal is a
   * thing the writer sets, and it belongs with the script (ADR 0013).
   */
  onShowRuntimeTarget: () => void
  /** What this kind of project calls its main document in a sentence ("script"). */
  documentWord: string
  /**
   * The document's deliverables (P6, ADR 0082) — read-only here, purely to trace the
   * story spine through a marked Short's own fields and any quote card (PUB-017). This
   * page never edits them; Deliverables' own view owns that.
   */
  deliverables: Deliverables
  /**
   * The Brief's own story-spine line, resolved at the call site the same way
   * `videoPromise`'s `idea` already is (`BriefProfile.storySpineFieldId`): core knows
   * no pack's field ids, so which field this is stays in the pack, not here.
   */
  angle: string
  /** Show a section on the page: where the hook's takes are kept (ADR 0257 VD-12). */
  onOpenSection: (sectionId: string) => void
  /** Under 600, the phone's own screen (ADR 0247 P3C); absent on the desk. */
  phone?: PhonePackagingSeam
}

/** The two candidate lists, as the labels and rules that make them differ. */
interface OptionListConfig {
  kind: PackagingOptionKind
  title: string
  /** The one fact about this field the input itself cannot say. Optional: a field the
   *  control already explains carries none (de-slop sweep, 2026-08-31). */
  meta?: string
  addLabel: string
}

/**
 * Under 600 the phone's own screen draws (ADR 0247 P3C), the same seam `DeliverablesView`
 * already uses for its own phone screens: one hook, then the branch, so the desk's own
 * hooks below — `usePreferences`, every `useMemo` — stay in `DeskPackagingView`, called in
 * the same order on every one of ITS renders (`react-hooks/rules-of-hooks`).
 */
export function PackagingView(props: PackagingViewProps) {
  const compact = useCompactShell()
  if (compact && props.phone) {
    return (
      <Suspense fallback={null}>
        <PhonePackaging {...props} phone={props.phone} />
      </Suspense>
    )
  }
  return <DeskPackagingView {...props} />
}

function DeskPackagingView(props: PackagingViewProps) {
  const edits = useWrites()
  const { document: doc, format, profile, packaging, onEdit, onShowRuntimeTarget, documentWord, deliverables, angle } = props
  // The writer's studio-wide pace (N6): the chapter times below are counted at it, so
  // they agree with the status bar and with a marked Short's own estimate.
  const { pace, requestPaceFocus } = usePreferences()
  /* ---- the preview's own state ------------------------------------------------
   * Which surface is drawn, and which CANDIDATE is being shown in it. The candidate
   * pickers are the preview's, not the record's: flipping to option 2 to see it in a
   * search result must not quietly change which title the writer has chosen. That is
   * the vidIQ behaviour — variants are a view state of the preview frame.
   */
  const [surfaceId, setSurfaceId] = useState(profile.surfaces[0]?.id ?? 'search')
  const [previewTitleId, setPreviewTitleId] = useState<string | null>(null)
  const [previewThumbnailId, setPreviewThumbnailId] = useState<string | null>(null)

  const surface = profile.surfaces.find((s) => s.id === surfaceId) ?? profile.surfaces[0]

  // `spokenWpm` (ADR 0042 §3), not the bare Format clock: this document's own runtime
  // target — when it has one — is nearer the work than the writer's studio-wide pace,
  // and the chapter times must count at the same pace the status bar and a marked
  // Short's estimate already do.
  const speakingWpm = spokenWpm(doc, format, pace)
  // The honest clock (ADR 0042 §1): the SAME sentence every other pace-bearing surface
  // states, so the chapter note reads as "the ladder, explained here" rather than yet
  // another sentence about the same number. `basis.wpm` always equals `speakingWpm`.
  const basis = paceBasis(doc, format, pace)

  // The chapter list, derived from the script itself. Held silence is added to the
  // section that holds it, and only when the Format declares that lane (ADR 0017).
  const chapters = useMemo(() => {
    const declaresBeats = format?.timelineLanes.includes('held-beats') === true
    const beats = declaresBeats ? validHeldBeats(doc) : []
    return derivedChapters(
      doc,
      {
        speakingWpm,
        heldSecondsForSection: (sectionId) =>
          beats
            .filter((beat) => beat.sectionId === sectionId)
            .reduce((total, beat) => total + beat.durationSeconds, 0),
      },
      packaging.chapterLabels,
    )
  }, [doc, format, speakingWpm, packaging.chapterLabels])

  const findings = useMemo(
    () => chapterFindings(chapters, profile.chapters),
    [chapters, profile.chapters],
  )

  const runtime = useMemo(
    () => formatSeconds(documentPlayableRuntimeMinutes(doc, speakingWpm, format) * 60),
    [doc, speakingWpm, format],
  )

  const sources = useMemo(() => sourceLines(doc.materials ?? [], documentIsPredominantlyArabic(doc) ? 'ar' : 'en'), [doc])

  // The sections the writer has marked as the sponsor read. Read off the script's own
  // roles — the Format declares which role that is, so nothing about sponsorship is
  // hardcoded here either (ADR 0026).
  const sponsorSections = useMemo(
    () => doc.sections.filter((section) => section.role === SPONSOR_ROLE),
    [doc.sections],
  )

  // The Arabic rendering check (ROOM-007, P6): the manuscript's own bidi-hazard check,
  // reused verbatim, over Packaging's own text — joined by the Arabic character checks
  // (ADR 0163), which run over the same fields for the same reason. No gate on "is this
  // project Arabic": both already gate per field, per paragraph, on whether that text is
  // Arabic-dominant.
  const bidiHazards = useMemo(
    () => [...findPackagingBidiHazards(packaging), ...findPackagingArabicHygiene(packaging)],
    [packaging],
  )

  // The story spine (PUB-017, P6): the Brief's angle, traced through every downstream
  // surface Packaging can already read. A plain list, no comparison logic (ADR 0004).
  const spine = useMemo(
    () => storySpineTrace(doc, packaging, deliverables, angle),
    [doc, packaging, deliverables, angle],
  )

  const titleOption = (id: string | null, kind: PackagingOptionKind): string => {
    const options = kind === 'title' ? packaging.titles : packaging.thumbnailTexts
    const chosen = options.find((option) => option.id === id)
    if (chosen) return chosen.text.trim()
    const primary = options.find((option) => option.id === primaryOptionId(packaging, kind))
    return (primary ?? options[0])?.text.trim() ?? ''
  }

  // Every cap the destination declares on the field, not just the first — the
  // description states its 5,000 twice, in characters and in bytes (ADR 0208).
  const descriptionCounts = capCounts(packaging.description, profile.description)
  const tagsCounts = capCounts(packaging.tags, profile.tags)
  const foldIndex = descriptionFoldIndex(packaging.description, profile.description.foldEstimate)

  const OPTION_LISTS: OptionListConfig[] = [
    {
      kind: 'title',
      title: 'Title',
      // No meta line: a single-line text input under "Title" already says what it is.
      addLabel: 'Add another title',
    },
    {
      kind: 'thumbnailText',
      title: 'Thumbnail text',
      meta:
        'The words that go on the image. The picture is made elsewhere.',
      addLabel: 'Add another thumbnail text',
    },
  ]

  return (
    <div className="pk-view">
      <header className="pk-head">
        <h1 className="w-page-title pk-head__title">Packaging</h1>
        {/* No generated "For {document} · published to {destination}" sentence
            (re-grounded 2026-08-21, research/view-headers-and-standing-explainers.md):
            context is already ambient (the project bar, the tree), and which destination
            this counts against is stated beside every limit and count on the page
            itself, so the header does not need to say it a second time. */}
        <p className="w-meta pk-head__meta">
          <HelpLink topic="packaging" label="Where these numbers come from" />
        </p>
      </header>

      <div className="pk-columns">
        <div className="pk-fields">
          {OPTION_LISTS.map((list) => (
            <OptionsField
              key={list.kind}
              config={list}
              packaging={packaging}
              profile={profile}
              onEdit={onEdit}
            />
          ))}

          <HookField {...props} />

          {/* ---- description ------------------------------------------------ */}
          <section className="pk-field" aria-labelledby="pk-description-label">
            <h2 className="w-view-title pk-field__title" id="pk-description-label">
              Description
            </h2>
            <p className="w-meta pk-field__meta">
              Plain text: nothing you type here is styled.
            </p>
            <textarea
              className="ed-input ed-input--well pk-textarea pk-textarea--tall"
              {...fieldDir(packaging.description)}
              value={packaging.description}
              aria-labelledby="pk-description-label"
              {...edits.type((event) =>
                onEdit(
                  (current) => setPackagingText(current, 'description', event.target.value),
                  'packaging:description',
                ))} aria-describedby={edits.described("pk-description-count")}
            />
            <CharacterCount
              counts={descriptionCounts}
              cap={profile.description}
              destination={profile.label}
              id="pk-description-count"
            />
            {/* The two sources, under the field they govern (ADR 0208). This replaced a
                hand-written footnote that stated the byte count as a curiosity while the
                counter above it counted characters only — true for English, and wrong by
                half for Arabic. */}
            <CapSource caps={[profile.description, ...(profile.description.alsoCapped ?? [])]} />

            {/* Who funded or supplied this, and what they restricted — the FTC's own
                "material connection" question (16 CFR 255.5), filled in BEFORE "Add a
                sponsorship line" below composes them. Left blank, that button appends
                the same fixed fallback sentence it always has (P5, ADR 0080). The exact
                `pk-field` shape this page's own Description/Options fields already use. */}
            {profile.sponsorFields.map((field) => {
              const labelId = `pk-sponsor-${field.id}-label`
              const inputId = `pk-sponsor-${field.id}`
              return (
                <section className="pk-field" aria-labelledby={labelId} key={field.id}>
                  <h2 className="w-view-title pk-field__title" id={labelId}>
                    {field.label}
                  </h2>
                  <p className="w-meta pk-field__meta">{field.help}</p>
                  <input
                    id={inputId}
                    className="ed-input ed-input--well pk-input"
                    type="text"
                    {...fieldDir(sponsorField(packaging, field.id), field.placeholder)}
                    value={sponsorField(packaging, field.id)}
                    placeholder={field.placeholder}
                    aria-labelledby={labelId}
                    {...edits.type((event) =>
                      onEdit(
                        (current) => setSponsorField(current, field.id, event.target.value),
                        `packaging:sponsor:${field.id}`,
                      ))}
                  />
                </section>
              )
            })}

            <div className="pk-actions">
              <button
                type="button"
                className="ed-control pk-btn"
                {...edits.press(() =>
                  onEdit((current) =>
                    setPackagingText(
                      current,
                      'description',
                      appendToDescription(current.description, chapterLines(chapters)),
                    ),
                  ), chapters.length === 0)}
              >
                Add the chapters
              </button>
              <button
                type="button"
                className="ed-control pk-btn"
                {...edits.press(() =>
                  onEdit((current) =>
                    setPackagingText(
                      current,
                      'description',
                      appendToDescription(current.description, `Sources\n${sources}`),
                    ),
                  ), sources === '')}
              >
                Add the sources
              </button>
              <button
                type="button"
                className="ed-control pk-btn"
                {...edits.press(() =>
                  onEdit((current) =>
                    setPackagingText(
                      current,
                      'description',
                      appendToDescription(
                        current.description,
                        sponsorshipLine(profile.disclosureLine, current.sponsor),
                      ),
                    ),
                  ))}
              >
                Add a sponsorship line
              </button>
            </div>

            {/* The FTC line STAYS, and shortened rather than moved. It is not an
                explanation of a feature — it makes the button above it honest: a writer
                who presses "Add a sponsorship line" and reads nothing could reasonably
                conclude the description is the disclosure, which is the exact mistake
                ADR 0024 built this note to prevent (16 CFR 255.0(f)). The reasoning and
                the citation are in Help; the operative sentence is here. */}
            <p className="w-note pk-field__note">
              Each button appends text you can then edit, once. A sponsorship line in the
              description is not enough on its own: the US FTC requires the disclosure in
              the video itself.
            </p>
            {/* The other half of the same fact (ADR 0026): whether the SCRIPT marks a
                sponsor read. A plain statement, never a warning and never a gate — the
                studio says what is and is not in the script and leaves the judgement,
                and the disclosure itself, to the writer. */}
            <p className="w-note pk-field__note">
              {sponsorSections.length > 0
                ? `This script marks ${sponsorSections.length === 1 ? 'a sponsor read' : `${sponsorSections.length} sponsor reads`}: ${apart(sponsorSections.map((section) => section.title || 'Untitled section'))}. The disclosure belongs in those spoken words as well as here.`
                : 'This script marks no sponsor read. If the video is sponsored, give the section that role in the Inspector. The disclosure has to be in the video itself.'}
            </p>

            {/* The fold, rendered rather than described: the part a viewer sees before
                "Show more" is in normal ink and the rest is faint, so the writer reads
                their own opening exactly as far as it goes. */}
            <div className="pk-fold">
              <p className="w-label pk-fold__label">Before “Show more” — an estimate.</p>
              <Folded text={packaging.description} at={foldIndex} />
            </div>
          </section>

          {/* ---- chapters ---------------------------------------------------- */}
          <section className="pk-field" aria-labelledby="pk-chapters-label">
            <h2 className="w-view-title pk-field__title" id="pk-chapters-label">
              Chapters
            </h2>
            <p className="w-meta pk-field__meta">
              One chapter per section, derived from your script. Rename any of them;
              the order follows the script.
            </p>
            {/* The METHOD stays with the number, which is what ADR 0004 requires of a
                proxy. The destination's three rules are reported as findings below, and
                where they are published is in Help. */}
            <p className="w-note pk-field__note">
              Counted from your words, {basis.sentence} Plus any held silence. The
              times are estimates.
              {basis.caution ? (
                <>
                  {' '}
                  <button type="button" className="ed-link" onClick={requestPaceFocus}>
                    Set your own pace
                  </button>
                </>
              ) : null}
            </p>
            {/* Beside the runtime line, because this is the line writers read while
                hunting for the goal (C-051). A pace and a target are two different
                numbers and the note above owns the pace, so this is its own sentence
                rather than a second clause in that one. */}
            <RuntimeTargetPointer
              className="pk-field__note"
              documentWord={documentWord}
              onShow={onShowRuntimeTarget}
            />

            {chapters.length === 0 ? (
              <p className="w-empty pk-empty">
                Your script has no sections yet, so there are no chapters to derive.
              </p>
            ) : (
              <ol className="pk-chapters">
                {chapters.map((chapter) => (
                  <li className="pk-chapter" key={chapter.sectionId}>
                    <span className="w-meta pk-chapter__stamp">{chapter.stamp}</span>
                    <input
                      className="ed-input ed-input--well pk-input pk-chapter__label"
                      {...fieldDir(chapter.label)}
                      value={chapter.label}
                      aria-label={`Chapter at ${chapter.stamp}`}
                      {...edits.type((event) =>
                        onEdit(
                          (current) =>
                            setChapterLabel(current, chapter.sectionId, event.target.value),
                          `packaging:chapter:${chapter.sectionId}`,
                        ))}
                    />
                    <span className="w-meta pk-chapter__length">{chapter.durationSeconds}s</span>
                  </li>
                ))}
              </ol>
            )}

            <ul className="pk-findings">
              {findings.map((finding) => (
                <li
                  className={finding.met ? 'w-note pk-finding is-met' : 'w-note pk-finding'}
                  key={finding.id}
                >
                  {/* The word, not the colour, carries the state (WCAG 1.4.1). */}
                  <span className="pk-finding__mark">{finding.met ? 'Met' : 'Not yet'}</span>
                  <span className="pk-finding__text">{quotesApart(finding.text)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* ---- tags -------------------------------------------------------- */}
          <section className="pk-field" aria-labelledby="pk-tags-label">
            <h2 className="w-view-title pk-field__title" id="pk-tags-label">
              Tags
            </h2>
            <p className="w-meta pk-field__meta">Separated by commas.</p>
            <textarea
              className="ed-input ed-input--well pk-textarea"
              {...fieldDir(packaging.tags)}
              value={packaging.tags}
              aria-labelledby="pk-tags-label"
              {...edits.type((event) =>
                onEdit(
                  (current) => setPackagingText(current, 'tags', event.target.value),
                  'packaging:tags',
                ))} aria-describedby={edits.described("pk-tags-count")}
            />
            <CharacterCount
              counts={tagsCounts}
              cap={profile.tags}
              destination={profile.label}
              id="pk-tags-count"
            />
            <CapSource caps={[profile.tags]} />
          </section>

          {/* ---- pinned comment ---------------------------------------------- */}
          <section className="pk-field" aria-labelledby="pk-pinned-label">
            <h2 className="w-view-title pk-field__title" id="pk-pinned-label">
              Pinned comment
            </h2>
            <p className="w-meta pk-field__meta">
              You post it yourself after publishing.
            </p>
            <textarea
              className="ed-input ed-input--well pk-textarea"
              {...fieldDir(packaging.pinnedComment)}
              value={packaging.pinnedComment}
              aria-labelledby="pk-pinned-label"
              {...edits.type((event) =>
                onEdit(
                  (current) => setPackagingText(current, 'pinnedComment', event.target.value),
                  'packaging:pinnedComment',
                ))}
            />
            {/* No counter here on purpose: YouTube publishes no comment length limit,
                and counting against a number nobody can cite would be inventing one. */}

          </section>

          {/* ---- premiere time (ADR 0144) ------------------------------------ */}
          {profile.premiere ? (
            <section className="pk-field" aria-labelledby="pk-premiere-label">
              <h2 className="w-view-title pk-field__title" id="pk-premiere-label">
                {profile.premiere.label}
              </h2>
              <p className="w-meta pk-field__meta">{profile.premiere.note}</p>
              {/* The browser's own date-time control, because the fact is a date and a
                  time: no invented picker, no parsing of typed prose, and the writer's
                  own locale decides how it reads. It is stored exactly as this control
                  produces it — local wall-clock, no zone (ADR 0144). */}
              <input
                type="datetime-local"
                className="ed-input ed-input--well pk-premiere"
                value={packaging.premiereAt ?? ''}
                aria-labelledby="pk-premiere-label"
                {...edits.type((event) =>
                  onEdit((current) => setPremiereAt(current, event.target.value), 'packaging:premiereAt'))} aria-describedby={edits.described("pk-premiere-source")}
              />
              <p className="w-note pk-field__note" id="pk-premiere-source">
                {profile.premiere.source}
              </p>
            </section>
          ) : null}

          {/* ---- Arabic rendering check (ROOM-007, P6) ----------------------- */}
          <section className="pk-field" aria-labelledby="pk-bidi-label">
            <h2 className="w-view-title pk-field__title" id="pk-bidi-label">
              Arabic rendering check
            </h2>
            <p className="w-meta pk-field__meta">
              The same check for hidden characters and turned numbers the manuscript
              already runs, read over your title, thumbnail text, description and tags.{' '}
              <HelpLink topic="packaging" label="Where this comes from" />
            </p>
            <ul className="pk-findings">
              {bidiHazards.length === 0 ? (
                <li className="w-note pk-finding is-met">
                  <span className="pk-finding__mark">None found</span>
                  <span className="pk-finding__text">
                    No hidden characters and no number that readers see turned
                    round in your packaging text.
                  </span>
                </li>
              ) : (
                bidiHazards.map((hazard, index) => (
                  <li className="w-note pk-finding" key={`${hazard.sectionId}-${index}`}>
                    <span className="pk-finding__mark">Found</span>
                    <span className="pk-finding__text">{quotesApart(hazard.message)}</span>
                  </li>
                ))
              )}
            </ul>
          </section>

          {/* ---- story spine (PUB-017, P6) ------------------------------------ */}
          <section className="pk-field" aria-labelledby="pk-spine-label">
            <h2 className="w-view-title pk-field__title" id="pk-spine-label">
              Story spine
            </h2>
            <p className="w-meta pk-field__meta">
              The angle from your Brief, in every place it should show up. Read them
              against each other.
            </p>
            <dl className="pk-spine">
              {spine.map((row) => (
                <div className="pk-spine__row" key={row.id}>
                  <dt className="w-label pk-spine__label">{row.label}</dt>
                  <dd className="pk-spine__text" {...autoDir(row.text)}>
                    {row.text || <span className="w-empty">Nothing written yet.</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* ---- the preview ---------------------------------------------------- */}
        <aside className="pk-preview" aria-labelledby="pk-preview-label">
          <h2 className="w-view-title pk-field__title" id="pk-preview-label">
            Preview
          </h2>

          <TabStrip
            container="Preview surface"
            tabs={profile.surfaces.map((option) => ({ id: option.id, label: option.label }))}
            active={surfaceId}
            onChange={setSurfaceId}
          />
          {/* Flush: `.pk-preview` already brings its own padding, background and
              sticky positioning — the same "some bodies bring their own padding"
              exception the binder's own tab panel uses. */}
          <TabPanel container="Preview surface" active={surfaceId} flush>
            {surface && <p className="w-note pk-preview__blurb">{surface.blurb}</p>}

            {surface && (
              <PackagingPreview
                surface={surface}
                title={titleOption(previewTitleId, 'title')}
                thumbnailText={titleOption(previewThumbnailId, 'thumbnailText')}
                description={packaging.description}
                duration={runtime}
                emptyTitleHint="No title yet"
              />
            )}

            {/* Flipping a candidate here shows it in the frame WITHOUT changing which one
                is chosen — the choice is made in the field list, deliberately. */}
            <OptionFlipper
              label="Show title"
              options={packaging.titles.map((option, index) => ({
                id: option.id,
                label: `${index + 1}`,
                disabled: option.text.trim() === '',
              }))}
              currentId={previewTitleId ?? primaryOptionId(packaging, 'title') ?? null}
              primaryId={primaryOptionId(packaging, 'title') ?? null}
              onPick={setPreviewTitleId}
            />
            <OptionFlipper
              label="Show thumbnail text"
              options={packaging.thumbnailTexts.map((option, index) => ({
                id: option.id,
                label: `${index + 1}`,
                disabled: option.text.trim() === '',
              }))}
              currentId={previewThumbnailId ?? primaryOptionId(packaging, 'thumbnailText') ?? null}
              primaryId={primaryOptionId(packaging, 'thumbnailText') ?? null}
              onPick={setPreviewThumbnailId}
            />
          </TabPanel>
        </aside>
      </div>
    </div>
  )
}

/* ---- the candidate list ---------------------------------------------------- */

/** The description with the place it folds at. Each LINE runs its own way (`Lines`), so an Arabic
 *  opening stays right to left above `00:00 Hook` chapter lines. On a phone it stops at the fold. */
export function Folded({ text, at, whole = true }: { text: string; at: number; whole?: boolean }) {
  if (!text)
    return (
      <p className="w-prose pk-fold__text">
        <span className="w-empty pk-fold__empty">Nothing written yet.</span>
      </p>
    )
  return (
    <Lines
      className="w-prose pk-fold__text"
      text={whole ? text : text.slice(0, at)}
      part={(from, to) => (
        <>
          {text.slice(from, Math.min(to, at))}
          {at >= from && at < text.length && (whole ? at < to : to === at) ? <span className="w-meta pk-fold__marker">… Show more</span> : null}
          {to > at ? <span className="pk-fold__rest">{text.slice(Math.max(from, at), to)}</span> : null}
        </>
      )}
    />
  )
}

/** Why a candidate cannot join a full test, on the desk and on a phone. */
export const testReason = ({ label, test }: PackagingProfile, kind: PackagingOptionKind): string | undefined =>
  test && `${label} tests up to ${test.max} ${kind === 'title' ? 'titles' : 'thumbnails'}.`

/**
 * One list of candidates: rows added at the bottom, each with its own count, exactly
 * one marked PRIMARY, and NO remove.
 *
 * The primary mark is a real radio group rather than a badge plus a "make primary"
 * action. Both are established (Google Ads pins a headline to a position; GitHub
 * badges one email as primary), and the radio wins here because the whole list is
 * visible at once and choosing between visible alternatives is precisely what a radio
 * group is for — the semantics come free, and a screen reader reads "2 of 4" rather
 * than hunting for a badge.
 *
 * There is no delete, on purpose: the point of a candidate list is that the line you
 * rejected on Tuesday is still there on Friday.
 */
function OptionsField({
  config,
  packaging,
  profile,
  onEdit,
}: {
  config: OptionListConfig
  packaging: Packaging
  profile: PackagingProfile
  onEdit: (updater: (packaging: Packaging) => Packaging, coalesceKey?: string) => void
}) {
  const edits = useWrites()
  const options = config.kind === 'title' ? packaging.titles : packaging.thumbnailTexts
  const primaryId = primaryOptionId(packaging, config.kind)
  const isTitle = config.kind === 'title'
  const groupName = `pk-primary-${config.kind}`
  const test = profile.test
  // Why a candidate outside a full test cannot join it, in the destination's own number.
  const full = test && testFull(packaging, config.kind, test.max) ? testReason(profile, config.kind) : undefined

  return (
    <section className="pk-field" aria-labelledby={`pk-${config.kind}-label`}>
      <h2 className="w-view-title pk-field__title" id={`pk-${config.kind}-label`}>
        {config.title}
      </h2>
      {config.meta ? <p className="w-meta pk-field__meta">{config.meta}</p> : null}
      {/* The labelled ESTIMATE stays — a number that is not a limit has to say so, or
          it reads as one (ADR 0004). Where it came from, and why nobody publishes a
          real figure, is a paragraph and is in Help (N6). */}
      <p className="w-note pk-field__note">
        {isTitle
          ? `About ${profile.title.visibleEstimate ?? 0} characters usually show — an estimate.`
          : `${profile.thumbnailTextWords.low}–${profile.thumbnailTextWords.high} words is the convention.`}
      </p>
      {/* Whose limit the counters below are counting against — once for the list, not
          once per candidate row (ADR 0208). Thumbnail text has no cap to cite: nothing
          publishes a maximum for words drawn on an image, and the convention line above
          already says whose convention the 3–5 is. */}
      {isTitle ? <CapSource caps={[profile.title]} /> : null}

      <div className="pk-options" role="radiogroup" aria-labelledby={`pk-${config.kind}-label`}>
        {options.map((option, index) => {
          const counts = isTitle ? capCounts(option.text, profile.title) : null
          const words = isTitle ? 0 : thumbnailWordCount(option.text)
          const countId = `pk-${config.kind}-count-${option.id}`
          return (
            <div className="pk-option" key={option.id}>
              <label className="w-label pk-option__primary" {...edits.around}>
                <input
                  type="radio"
                  name={groupName}
                  checked={option.id === primaryId}
                  {...edits.tick(() =>
                    onEdit((current) =>
                      setPrimaryPackagingOption(current, config.kind, option.id),
                    ))}
                />
                <span className="pk-option__primary-label">
                  {option.id === primaryId ? 'Chosen' : `Choose ${index + 1}`}
                </span>
              </label>
              {test ? (
                <Tooltip label={option.test ? undefined : full}>
                  <label className="w-label pk-option__primary" {...edits.around}>
                    <input
                      type="checkbox"
                      checked={option.test === true}
                      aria-label={`${test.label}, ${config.title} ${index + 1}`}
                      aria-disabled={(!option.test && full !== undefined) || undefined}
                      {...edits.tick(() => onEdit((current) => toggleTest(current, config.kind, option.id, test.max)))} aria-describedby={edits.described(!option.test && full ? `pk-${config.kind}-full` : undefined)}
                    />
                    <span className="pk-option__primary-label">{test.label}</span>
                  </label>
                </Tooltip>
              ) : null}
              <div className="pk-option__field">
                <input
                  className="ed-input ed-input--well pk-input"
                  {...fieldDir(option.text)}
                  value={option.text}
                  aria-label={`${config.title} ${index + 1}`}
                  {...edits.type((event) =>
                    onEdit(
                      (current) =>
                        updatePackagingOption(
                          current,
                          config.kind,
                          option.id,
                          event.target.value,
                        ),
                      `packaging:${config.kind}:${option.id}`,
                    ))} aria-describedby={edits.described(isTitle ? countId : undefined)}
                />
                {counts ? (
                  <CharacterCount
                    counts={counts}
                    cap={profile.title}
                    destination={profile.label}
                    id={countId}
                  />
                ) : (
                  <span className="w-meta pk-count">
                    {words === 0 ? '' : `${words} ${words === 1 ? 'word' : 'words'}`}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {full ? (
        <span id={`pk-${config.kind}-full`} className="pk-visually-hidden">
          {full}
        </span>
      ) : null}
      <button
        type="button"
        className="ed-control pk-btn"
        {...edits.press(() => onEdit((current) => addPackagingOption(current, config.kind)))}
      >
        {config.addLabel}
      </button>
    </section>
  )
}

/** The preview's own candidate picker — a view control, never a change to the record. */
function OptionFlipper({
  label,
  options,
  currentId,
  primaryId,
  onPick,
}: {
  label: string
  options: { id: string; label: string; disabled: boolean }[]
  currentId: string | null
  primaryId: string | null
  onPick: (id: string | null) => void
}) {
  const showing = options.find((option) => option.id === currentId)
  return (
    <div className="w-note pk-flipper">
      <span className="pk-flipper__label">{label}</span>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={
              option.id === currentId
                ? 'ed-chip ed-chip--outline pk-chip is-current'
                : 'ed-chip ed-chip--outline pk-chip'
            }
          aria-pressed={option.id === currentId}
          disabled={option.disabled}
          onClick={() => onPick(option.id)}
        >
          {option.label}
        </button>
      ))}
      {currentId !== null && currentId !== primaryId && showing && (
        <span className="w-note pk-flipper__note">
          Showing {showing.label} — your chosen one is unchanged.
        </span>
      )}
    </div>
  )
}
