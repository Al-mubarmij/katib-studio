import { useMemo, useState } from 'react'
import {
  addPackagingOption,
  appendToDescription,
  chapterFindings,
  chapterLines,
  clockTempos,
  derivedChapters,
  descriptionFoldIndex,
  documentPlayableRuntimeMinutes,
  formatSeconds,
  packagingCount,
  primaryOptionId,
  setChapterLabel,
  setPackagingText,
  setPrimaryPackagingOption,
  sourceLines,
  thumbnailWordCount,
  updatePackagingOption,
  validHeldBeats,
  type Format,
  type Packaging,
  type PackagingOptionKind,
  type StudioDocument,
} from '@katib/core'
import { type PackagingProfile } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { CharacterCount } from './CharacterCount'
import { PackagingPreview } from './PackagingPreview'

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
 */
/**
 * The role a Format gives a paid read. It is a role ID, not a vocabulary: a Format that
 * declares no such slot simply has no sponsor sections, and the block below then says
 * exactly that.
 */
const SPONSOR_ROLE = 'sponsor'

interface PackagingViewProps {
  document: StudioDocument
  format: Format | null
  /** The destination this project publishes to, from its project type. */
  profile: PackagingProfile
  packaging: Packaging
  onEdit: (updater: (packaging: Packaging) => Packaging, coalesceKey?: string) => void
}

/** The two candidate lists, as the labels and rules that make them differ. */
interface OptionListConfig {
  kind: PackagingOptionKind
  title: string
  /** Who writes it, what shape it is — the plain "what is this field" line. */
  meta: string
  addLabel: string
}

export function PackagingView({
  document: doc,
  format,
  profile,
  packaging,
  onEdit,
}: PackagingViewProps) {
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

  const speakingWpm = clockTempos(format).speakingWpm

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

  const sources = useMemo(() => sourceLines(doc.materials ?? []), [doc.materials])

  // The sections the writer has marked as the sponsor read. Read off the script's own
  // roles — the Format declares which role that is, so nothing about sponsorship is
  // hardcoded here either (ADR 0026).
  const sponsorSections = useMemo(
    () => doc.sections.filter((section) => section.role === SPONSOR_ROLE),
    [doc.sections],
  )

  const titleOption = (id: string | null, kind: PackagingOptionKind): string => {
    const options = kind === 'title' ? packaging.titles : packaging.thumbnailTexts
    const chosen = options.find((option) => option.id === id)
    if (chosen) return chosen.text.trim()
    const primary = options.find((option) => option.id === primaryOptionId(packaging, kind))
    return (primary ?? options[0])?.text.trim() ?? ''
  }

  const descriptionCount = packagingCount(packaging.description, profile.description.max)
  const tagsCount = packagingCount(packaging.tags, profile.tags.max)
  const foldIndex = descriptionFoldIndex(packaging.description, profile.description.foldEstimate)

  const OPTION_LISTS: OptionListConfig[] = [
    {
      kind: 'title',
      title: 'Title',
      meta: `You write it. One line of plain text. ${profile.title.limitSource}`,
      addLabel: 'Add another title',
    },
    {
      kind: 'thumbnailText',
      title: 'Thumbnail text',
      meta:
        'You write it. The few words that go ON the image — the studio holds the words, not the picture.',
      addLabel: 'Add another thumbnail text',
    },
  ]

  return (
    <div className="pk-view">
      <header className="pk-head">
        <h2 className="w-page-title pk-head__title">Packaging</h2>
        <p className="w-meta pk-head__meta">
          For <Bidi>{doc.title || 'Untitled'}</Bidi> · published to {profile.label}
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

          {/* ---- description ------------------------------------------------ */}
          <section className="pk-field" aria-labelledby="pk-description-label">
            <h3 className="w-view-title pk-field__title" id="pk-description-label">
              Description
            </h3>
            <p className="w-meta pk-field__meta">
              You write it. One block of plain text — it is not formatted, so nothing
              you type is styled. {profile.description.limitSource}
            </p>
            <textarea
              className="ed-input ed-input--well pk-textarea pk-textarea--tall"
              dir="auto"
              value={packaging.description}
              aria-labelledby="pk-description-label"
              aria-describedby="pk-description-count"
              onChange={(event) =>
                onEdit(
                  (current) => setPackagingText(current, 'description', event.target.value),
                  'packaging:description',
                )
              }
            />
            <CharacterCount count={descriptionCount} id="pk-description-count" />
            {descriptionCount.bytes !== descriptionCount.used && (
              <p className="w-note pk-field__note">
                {descriptionCount.used.toLocaleString('en-US')} characters,{' '}
                {descriptionCount.bytes.toLocaleString('en-US')} bytes. YouTube states this
                limit as characters in its help pages and as bytes in its API; Arabic and
                emoji reach the byte figure sooner, so both are shown.
              </p>
            )}

            <div className="pk-actions">
              <button
                type="button"
                className="ed-control pk-btn"
                disabled={chapters.length === 0}
                onClick={() =>
                  onEdit((current) =>
                    setPackagingText(
                      current,
                      'description',
                      appendToDescription(current.description, chapterLines(chapters)),
                    ),
                  )
                }
              >
                Add the chapters
              </button>
              <button
                type="button"
                className="ed-control pk-btn"
                disabled={sources === ''}
                onClick={() =>
                  onEdit((current) =>
                    setPackagingText(
                      current,
                      'description',
                      appendToDescription(current.description, `Sources\n${sources}`),
                    ),
                  )
                }
              >
                Add the sources
              </button>
              <button
                type="button"
                className="ed-control pk-btn"
                onClick={() =>
                  onEdit((current) =>
                    setPackagingText(
                      current,
                      'description',
                      appendToDescription(current.description, profile.disclosureLine),
                    ),
                  )
                }
              >
                Add a sponsorship line
              </button>
            </div>
            <p className="w-note pk-field__note">
              Each button appends text you can then edit. {profile.disclosureNote}
            </p>
            {/* The other half of the same fact (ADR 0026): whether the SCRIPT marks a
                sponsor read. A plain statement, never a warning and never a gate — the
                studio says what is and is not in the script and leaves the judgement,
                and the disclosure itself, to the writer. */}
            <p className="w-note pk-field__note">
              {sponsorSections.length > 0
                ? `This script marks ${sponsorSections.length === 1 ? 'a sponsor read' : `${sponsorSections.length} sponsor reads`}: ${sponsorSections
                    .map((section) => section.title || 'Untitled section')
                    .join(', ')}. The disclosure belongs in those spoken words as well as here.`
                : 'This script marks no sponsor read. If the video is sponsored, give the section that role in the Inspector — the disclosure has to be in the video itself.'}
            </p>

            {/* The fold, rendered rather than described: the part a viewer sees before
                "Show more" is in normal ink and the rest is faint, so the writer reads
                their own opening exactly as far as it goes. */}
            <div className="pk-fold">
              <p className="w-label pk-fold__label">
                Before “Show more” — an estimate, not a limit. {profile.description.estimateSource}
              </p>
              {/* No isolate around the halves: the block resolves each LINE's own
                  direction (see `.pk-fold__text`), which is what keeps an Arabic
                  opening RTL above LTR `00:00 Hook` chapter lines. */}
              <p className="w-prose pk-fold__text">
                {packaging.description ? (
                  <>
                    {packaging.description.slice(0, foldIndex)}
                    {foldIndex < packaging.description.length && (
                      <>
                        <span className="w-meta pk-fold__marker">… Show more</span>
                        <span className="pk-fold__rest">
                          {packaging.description.slice(foldIndex)}
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="w-empty pk-fold__empty">Nothing written yet.</span>
                )}
              </p>
            </div>
          </section>

          {/* ---- chapters ---------------------------------------------------- */}
          <section className="pk-field" aria-labelledby="pk-chapters-label">
            <h3 className="w-view-title pk-field__title" id="pk-chapters-label">
              Chapters
            </h3>
            <p className="w-meta pk-field__meta">
              Derived from your script: one chapter per section, timed by the speaking
              clock. You can rename any of them; the order and the boundaries follow the
              script. {profile.chapters.limitSource}
            </p>
            <p className="w-note pk-field__note">
              The times are counted from your words at {speakingWpm} words a minute, plus
              any held silence you entered — not from recorded audio. Until there is a
              recording, treat the ORDER as real and the times as an estimate.
            </p>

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
                      dir="auto"
                      value={chapter.label}
                      aria-label={`Chapter at ${chapter.stamp}`}
                      onChange={(event) =>
                        onEdit(
                          (current) =>
                            setChapterLabel(current, chapter.sectionId, event.target.value),
                          `packaging:chapter:${chapter.sectionId}`,
                        )
                      }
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
                  <span className="pk-finding__text">{finding.text}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* ---- tags -------------------------------------------------------- */}
          <section className="pk-field" aria-labelledby="pk-tags-label">
            <h3 className="w-view-title pk-field__title" id="pk-tags-label">
              Tags
            </h3>
            <p className="w-meta pk-field__meta">
              You write them, separated by commas. {profile.tags.limitSource}
            </p>
            <textarea
              className="ed-input ed-input--well pk-textarea"
              dir="auto"
              value={packaging.tags}
              aria-labelledby="pk-tags-label"
              aria-describedby="pk-tags-count"
              onChange={(event) =>
                onEdit(
                  (current) => setPackagingText(current, 'tags', event.target.value),
                  'packaging:tags',
                )
              }
            />
            <CharacterCount count={tagsCount} id="pk-tags-count" />
            <p className="w-note pk-field__note">{profile.tagsNote}</p>
          </section>

          {/* ---- pinned comment ---------------------------------------------- */}
          <section className="pk-field" aria-labelledby="pk-pinned-label">
            <h3 className="w-view-title pk-field__title" id="pk-pinned-label">
              Pinned comment
            </h3>
            <p className="w-meta pk-field__meta">
              You write it, and post it yourself after publishing. Plain text.
            </p>
            <textarea
              className="ed-input ed-input--well pk-textarea"
              dir="auto"
              value={packaging.pinnedComment}
              aria-labelledby="pk-pinned-label"
              onChange={(event) =>
                onEdit(
                  (current) => setPackagingText(current, 'pinnedComment', event.target.value),
                  'packaging:pinnedComment',
                )
              }
            />
            {/* No counter here on purpose: YouTube publishes no comment length limit,
                and counting against a number nobody can cite would be inventing one. */}
            <p className="w-note pk-field__note">{profile.pinnedCommentNote}</p>
          </section>
        </div>

        {/* ---- the preview ---------------------------------------------------- */}
        <aside className="pk-preview" aria-labelledby="pk-preview-label">
          <h3 className="w-view-title pk-field__title" id="pk-preview-label">
            Preview
          </h3>
          <p className="w-note pk-preview__disclaimer">
            A drawing, not the real thing. Real {profile.label} surfaces change with the
            screen, the account and whatever is being tested that week. Nothing here
            becomes a file.
          </p>

          <div className="pk-tabs" role="tablist" aria-label="Preview surface">
            {profile.surfaces.map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                className={
                  option.id === surface?.id
                    ? 'ed-chip ed-chip--outline pk-tab is-current'
                    : 'ed-chip ed-chip--outline pk-tab'
                }
                aria-selected={option.id === surface?.id}
                onClick={() => setSurfaceId(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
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

          <p className="w-note pk-preview__note">
            The grey bars stand in for the channel name and the view count, which the
            studio does not have. The badge over the image is your speaking clock.
          </p>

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
        </aside>
      </div>
    </div>
  )
}

/* ---- the candidate list ---------------------------------------------------- */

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
  const options = config.kind === 'title' ? packaging.titles : packaging.thumbnailTexts
  const primaryId = primaryOptionId(packaging, config.kind)
  const isTitle = config.kind === 'title'
  const groupName = `pk-primary-${config.kind}`

  return (
    <section className="pk-field" aria-labelledby={`pk-${config.kind}-label`}>
      <h3 className="w-view-title pk-field__title" id={`pk-${config.kind}-label`}>
        {config.title}
      </h3>
      <p className="w-meta pk-field__meta">{config.meta}</p>
      <p className="w-note pk-field__note">
        {isTitle
          ? `Around ${profile.title.visibleEstimate ?? 0} characters usually show before a title is cut off. ${profile.title.estimateSource ?? ''}`
          : `${profile.thumbnailTextWords.low}–${profile.thumbnailTextWords.high} words is the usual advice. ${profile.thumbnailTextWords.source}`}
      </p>

      <ul className="pk-options" role="radiogroup" aria-labelledby={`pk-${config.kind}-label`}>
        {options.map((option, index) => {
          const count = isTitle ? packagingCount(option.text, profile.title.max) : null
          const words = isTitle ? 0 : thumbnailWordCount(option.text)
          const countId = `pk-${config.kind}-count-${option.id}`
          return (
            <li className="pk-option" key={option.id}>
              <label className="w-label pk-option__primary">
                <input
                  type="radio"
                  name={groupName}
                  checked={option.id === primaryId}
                  onChange={() =>
                    onEdit((current) =>
                      setPrimaryPackagingOption(current, config.kind, option.id),
                    )
                  }
                />
                <span className="pk-option__primary-label">
                  {option.id === primaryId ? 'Chosen' : `Choose ${index + 1}`}
                </span>
              </label>
              <div className="pk-option__field">
                <input
                  className="ed-input ed-input--well pk-input"
                  dir="auto"
                  value={option.text}
                  aria-label={`${config.title} ${index + 1}`}
                  aria-describedby={isTitle ? countId : undefined}
                  onChange={(event) =>
                    onEdit(
                      (current) =>
                        updatePackagingOption(
                          current,
                          config.kind,
                          option.id,
                          event.target.value,
                        ),
                      `packaging:${config.kind}:${option.id}`,
                    )
                  }
                />
                {count ? (
                  <CharacterCount count={count} id={countId} />
                ) : (
                  <span className="w-meta pk-count is-quiet">
                    {words === 0 ? '' : `${words} ${words === 1 ? 'word' : 'words'}`}
                  </span>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        className="ed-control pk-btn"
        onClick={() => onEdit((current) => addPackagingOption(current, config.kind))}
      >
        {config.addLabel}
      </button>
      <p className="w-note pk-field__note">
        Nothing here is deleted. Add as many as you like; the one marked “Chosen” is what
        the promise strip and the preview show.
      </p>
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
