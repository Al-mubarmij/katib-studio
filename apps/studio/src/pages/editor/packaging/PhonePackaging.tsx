/**
 * PACKAGING ON A PHONE (ADR 0247 P3C; the phone design's §7.11, mocks 53, 53b, 54, 55, 56, 57,
 * 57b): the frame in its card, titles and thumbnail texts as candidate rows with the chosen
 * one ticked, a candidate's own screen with the cut shown while typing, description, chapters,
 * tags, the pinned comment, the premiere time, the two checks, and the preview pushed from
 * More. It reads the destination PROFILE exactly as the desk's `PackagingView` does — nothing
 * about YouTube is hardcoded here either (ADR 0002) — and reuses the desk's own `CharacterCount`,
 * `CapSource` and `PackagingPreview` verbatim (ADR 0046): a phone screen is a second caller,
 * never a second drawing.
 *
 * Built on the deliverables' own local foundation (`InstrumentScreen`, `FrameCard`, `menuAct`,
 * `underLines`), the same "one instrument, one file" idiom `PhoneScreenNotes.tsx` and
 * `PhoneShotList.tsx` already set (ADR 0247 P3A, P3B). Nothing here reaches the desk's own
 * `PackagingView` state; this file owns its own screen, entirely local.
 */
import { useRef, useState } from 'react'
import {
  addPackagingOption,
  appendToDescription,
  bindingCount,
  capCounts,
  capUnitWord,
  chapterFindings,
  chapterLines,
  chromeCount,
  derivedChapters,
  descriptionFoldIndex,
  documentPlayableRuntimeMinutes,
  findPackagingArabicHygiene,
  findPackagingBidiHazards,
  formatSeconds,
  paceBasis,
  premiereTimeText,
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
  type LengthCap,
  type Packaging,
  type PackagingOption,
  type PackagingOptionKind,
} from '@katib/core'
import { Bidi } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { MoreButton } from '@/pages/phone/MoreButton'
import { PhoneField, SwitchRow } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import { backTo } from '@/shared/phone/phoneWords'
import type { TopBarBack } from '@/shared/phone/TopBar'
import type { PackagingSafeZone } from '@katib/packs'
import { CapSource, CharacterCount } from './CharacterCount'
import { HookTime, useHook } from './HookTakes'
import { PackagingPreview } from './PackagingPreview'
import { EmptyLine, FrameCard, InstrumentScreen, menuAct } from '../deliverables/phoneInstrument'
import { testReason, type PackagingViewProps } from './PackagingView'
import './phonePackaging.css'
import { useWrites } from '@/shared/projectLimit'

const NOTHING_WRITTEN = 'Nothing written yet'
/** The Format role a Format gives a paid read (`PackagingView`'s own `SPONSOR_ROLE`). */
const SPONSOR_ROLE = 'sponsor'
/** The phone's own review order for the preview: the writer's own screen first. */
const PHONE_PREVIEW_ORDER = ['mobile', 'thumbnail']

export interface PhonePackagingSeam {
  /** Back from the Packaging overview: the project's own screen. */
  back: TopBarBack
}

export interface PhonePackagingProps extends PackagingViewProps {
  phone: PhonePackagingSeam
}

type Screen =
  | { kind: 'overview' }
  | { kind: 'candidate'; optionKind: PackagingOptionKind; id: string }
  | { kind: 'description' }
  | { kind: 'chapters' }
  | { kind: 'tags' }
  | { kind: 'pinned' }
  | { kind: 'premiere' }
  | { kind: 'bidi' }
  | { kind: 'spine' }
  | { kind: 'preview' }

const firstLineOf = (text: string): string | undefined => text.split('\n')[0]?.trim() || undefined

/**
 * The desk's own preview, on the Preview screen (P3C fix, ADR 0247): the zones' full
 * sentences move behind their own label — a tap standing in for the hover the desk keeps
 * some explanations behind elsewhere — instead of the desk's always-visible paragraphs
 * (`SafeZoneNotes`), which the phone's column has no room to spare (they were leaking onto
 * every frame here, duplicated once per zone). Only where `PackagingPreview` is not already
 * inside another tap target (`FrameCard`'s own "see it full screen", the overview's own "see
 * the Preview"): a button cannot nest inside a button, so the Packaging overview and a
 * candidate's own screen just hide the notes — the same zones are one tap further, here.
 */
function PhonePreview(props: Parameters<typeof PackagingPreview>[0]) {
  const [reveal, setReveal] = useState<{ zone: PackagingSafeZone; opener: HTMLElement } | null>(null)
  return (
    <>
      <PackagingPreview {...props} hideZoneNotes onZoneTap={(zone, opener) => setReveal({ zone, opener })} />
      <Sheet
        open={reveal !== null}
        onClose={() => setReveal(null)}
        title={reveal?.zone.label ?? ''}
        heading
        modal
        close={{ label: 'Close' }}
        opener={reveal?.opener}
      >
        <p className="w-note pk-field__note">{reveal?.zone.estimateSource}</p>
      </Sheet>
    </>
  )
}

export function PhonePackaging(props: PhonePackagingProps) {
  const edits = useWrites()
  const { document: doc, format, profile, packaging, onEdit, deliverables, angle, phone } = props
  const { pace, requestPaceFocus } = usePreferences()
  const hook = useHook(props)
  const [screen, setScreen] = useState<Screen>({ kind: 'overview' })
  const toOverview = () => setScreen({ kind: 'overview' })
  const overviewBack: TopBarBack = { accessibleName: backTo('Packaging'), onBack: toOverview }

  const speakingWpm = spokenWpm(doc, format, pace)
  const basis = paceBasis(doc, format, pace)
  const declaresBeats = format?.timelineLanes.includes('held-beats') === true
  const beats = declaresBeats ? validHeldBeats(doc) : []
  const chapters = derivedChapters(
    doc,
    {
      speakingWpm,
      heldSecondsForSection: (sectionId) =>
        beats.filter((beat) => beat.sectionId === sectionId).reduce((total, beat) => total + beat.durationSeconds, 0),
    },
    packaging.chapterLabels,
  )
  const findings = chapterFindings(chapters, profile.chapters)
  const runtime = formatSeconds(documentPlayableRuntimeMinutes(doc, speakingWpm, format) * 60)
  const sources = sourceLines(doc.materials ?? [])
  const sponsorSections = doc.sections.filter((section) => section.role === SPONSOR_ROLE)
  const bidiHazards = [...findPackagingBidiHazards(packaging), ...findPackagingArabicHygiene(packaging)]
  const spine = storySpineTrace(doc, packaging, deliverables, angle)

  const titleOption = (id: string | null, kind: PackagingOptionKind): string => {
    const options = kind === 'title' ? packaging.titles : packaging.thumbnailTexts
    const chosen = options.find((option) => option.id === id)
    if (chosen) return chosen.text.trim()
    const primary = options.find((option) => option.id === primaryOptionId(packaging, kind))
    return (primary ?? options[0])?.text.trim() ?? ''
  }
  const primaryTitle = titleOption(null, 'title')
  const primaryThumb = titleOption(null, 'thumbnailText')

  const openPreview = () => setScreen({ kind: 'preview' })
  const rows = [menuAct('preview', 'Preview', openPreview)]

  if (screen.kind === 'candidate') {
    const options = screen.optionKind === 'title' ? packaging.titles : packaging.thumbnailTexts
    const option = options.find((candidate) => candidate.id === screen.id) ?? options[0]
    if (option) {
      return (
        <CandidateRecord
          key={screen.optionKind}
          optionKind={screen.optionKind}
          option={option}
          options={options}
          profile={profile}
          packaging={packaging}
          runtime={runtime}
          documentTitle={doc.title}
          onEdit={onEdit}
          onOpen={(id) => setScreen({ kind: 'candidate', optionKind: screen.optionKind, id })}
          back={overviewBack}
        />
      )
    }
  }

  if (screen.kind === 'description') {
    return (
      <DescriptionScreen
        key="description"
        packaging={packaging}
        profile={profile}
        chapters={chapters}
        sources={sources}
        sponsorSections={sponsorSections}
        onEdit={onEdit}
        back={overviewBack}
      />
    )
  }

  if (screen.kind === 'chapters') {
    return (
      <InstrumentScreen key="chapters" title="Chapters" back={overviewBack} helpTopic="packaging" pushed>
        <ListGroup>
          {findings.map((finding) => (
            <ListRow key={finding.id} title={finding.text} value={finding.met ? 'Met' : 'Not yet'} />
          ))}
        </ListGroup>
        {chapters.length === 0 ? (
          <EmptyLine>Your script has no sections yet, so there are no chapters to derive.</EmptyLine>
        ) : (
          <div className="phone-fields pk-chapter-fields">
            {chapters.map((chapter, index) => (
              <ChapterField
                key={chapter.sectionId}
                chapter={chapter}
                last={index === chapters.length - 1}
                nextId={chapters[index + 1]?.sectionId}
                onEdit={onEdit}
              />
            ))}
          </div>
        )}
        <p className="w-note pk-field__note">
          Counted from your words, {basis.sentence} Plus any held silence. The times are estimates.
          {basis.caution ? (
            <>
              {' '}
              <button type="button" className="ed-link" onClick={requestPaceFocus}>
                Set your own pace
              </button>
            </>
          ) : null}
        </p>
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'tags') {
    const counts = capCounts(packaging.tags, profile.tags)
    return (
      <InstrumentScreen key="tags" title="Tags" back={overviewBack} helpTopic="packaging" pushed>
        <div className="phone-fields">
          <PhoneField
            label="Tags"
            multiline
            value={packaging.tags}
            onChange={(value) => onEdit((current) => setPackagingText(current, 'tags', value), 'packaging:tags')}
            count={<CharacterCount counts={counts} cap={profile.tags} destination={profile.label} id="pk-phone-tags-count" />}
            countId="pk-phone-tags-count"
          />
        </div>
        <p className="w-meta pk-field__meta">Separated by commas.</p>
        <CapSource caps={[profile.tags]} />
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'pinned') {
    return (
      <InstrumentScreen key="pinned" title="Pinned comment" back={overviewBack} helpTopic="packaging" pushed>
        <div className="phone-fields">
          <PhoneField
            label="Pinned comment"
            multiline
            value={packaging.pinnedComment}
            onChange={(value) => onEdit((current) => setPackagingText(current, 'pinnedComment', value), 'packaging:pinnedComment')}
          />
        </div>
        <p className="w-meta pk-field__meta">You post it yourself after publishing.</p>
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'premiere' && profile.premiere) {
    const premiere = profile.premiere
    return (
      <InstrumentScreen key="premiere" title={premiere.label} back={overviewBack} helpTopic="packaging" pushed>
        <div className="phone-field">
          <label className="phone-field__label" htmlFor="pk-phone-premiere">
            {premiere.label}
          </label>
          <div className="phone-field__box">
            <input
              id="pk-phone-premiere"
              className="phone-field__input"
              type="datetime-local"
              value={packaging.premiereAt ?? ''}
              aria-describedby="pk-phone-premiere-note"
              {...edits.type((event) => onEdit((current) => setPremiereAt(current, event.target.value), 'packaging:premiereAt'))}
            />
          </div>
        </div>
        <p className="w-meta pk-field__meta" id="pk-phone-premiere-note">
          {premiere.note}
        </p>
        <p className="w-note pk-field__note">{premiere.source}</p>
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'bidi') {
    return (
      <InstrumentScreen key="bidi" title="Arabic rendering check" back={overviewBack} helpTopic="packaging" pushed>
        <ListGroup>
          {bidiHazards.length === 0 ? (
            <ListRow title="None found" detail="No hidden bidi marks or un-isolated Latin/number runs in your packaging text." />
          ) : (
            bidiHazards.map((hazard, index) => (
              <ListRow key={`${hazard.sectionId}-${index}`} title="Found" detail={hazard.message} />
            ))
          )}
        </ListGroup>
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'spine') {
    return (
      <InstrumentScreen key="spine" title="Story spine" back={overviewBack} helpTopic="packaging" pushed>
        <ListGroup>
          {spine.map((row) => (
            <ListRow key={row.id} title={row.label} detail={row.text ? <Bidi>{row.text}</Bidi> : NOTHING_WRITTEN} />
          ))}
        </ListGroup>
      </InstrumentScreen>
    )
  }

  if (screen.kind === 'preview') {
    const ranked = [...profile.surfaces].sort((a, b) => {
      const ai = PHONE_PREVIEW_ORDER.indexOf(a.id)
      const bi = PHONE_PREVIEW_ORDER.indexOf(b.id)
      if (ai === -1 && bi === -1) return 0
      if (ai === -1) return 1
      if (bi === -1) return -1
      return ai - bi
    })
    return (
      <InstrumentScreen key="preview" title="Preview" back={overviewBack} helpTopic="packaging" pushed noMore>
        {ranked.map((surface) => (
          <ListGroup heading={surface.label} key={surface.id}>
            <li className="phone-item pk-preview-frame">
              <PhonePreview
                surface={surface}
                title={primaryTitle}
                thumbnailText={primaryThumb}
                description={packaging.description}
                duration={runtime}
                emptyTitleHint={doc.title || 'No title yet'}
              />
            </li>
          </ListGroup>
        ))}
      </InstrumentScreen>
    )
  }

  /* ---- the overview (F) --------------------------------------------------------------- */
  const mobileSurface = profile.surfaces.find((surface) => surface.id === 'mobile') ?? profile.surfaces[0]
  const chaptersMet = findings.length > 0 && findings.every((finding) => finding.met)

  return (
    <InstrumentScreen title="Packaging" back={phone.back} rows={rows} helpTopic="packaging">
      {mobileSurface ? (
        <button type="button" className="phone-frame-card" aria-label="Preview" onClick={openPreview}>
          <PackagingPreview
            surface={mobileSurface}
            title={primaryTitle}
            thumbnailText={primaryThumb}
            description={packaging.description}
            duration={runtime}
            emptyTitleHint={doc.title || 'No title yet'}
            hideZoneNotes
          />
        </button>
      ) : null}

      <CandidateList
        heading="Title"
        addLabel="Add another title"
        footer={`About ${profile.title.visibleEstimate ?? 0} characters usually show — an estimate.`}
        optionKind="title"
        test={profile.test?.label}
        options={packaging.titles}
        primaryId={primaryOptionId(packaging, 'title')}
        cap={profile.title}
        onOpen={(id) => setScreen({ kind: 'candidate', optionKind: 'title', id })}
        onAdd={() => onEdit((current) => addPackagingOption(current, 'title'))}
      />
      <CandidateList
        heading="Thumbnail text"
        addLabel="Add another thumbnail text"
        footer={`${profile.thumbnailTextWords.low}–${profile.thumbnailTextWords.high} words is the convention.`}
        optionKind="thumbnailText"
        test={profile.test?.label}
        options={packaging.thumbnailTexts}
        primaryId={primaryOptionId(packaging, 'thumbnailText')}
        cap={null}
        onOpen={(id) => setScreen({ kind: 'candidate', optionKind: 'thumbnailText', id })}
        onAdd={() => onEdit((current) => addPackagingOption(current, 'thumbnailText'))}
      />

      {hook.opening ? (
        <ListGroup heading="Hook" footer={<>{hook.opening.limitSource}{hook.note}</>}>
          {hook.takes.map((take) => (
            <ListRow
              key={take.id ?? ''}
              className="pk-candidate"
              title={take.text.trim() || NOTHING_WRITTEN}
              detail={take.text.trim() ? <HookTime take={take} window={hook.opening!.seconds} destination={profile.label} /> : undefined}
              detailWraps
              checked={take.live}
              writes
              onPress={() => hook.choose(take.id)}
            />
          ))}
          {hook.goTo ? <ListRow title={hook.goTo.title} tone="act" onPress={hook.goTo.run} /> : null}
        </ListGroup>
      ) : null}

      <ListGroup>
        <ListRow
          title="Description"
          detail={firstLineOf(packaging.description) ?? NOTHING_WRITTEN}
          chevron
          onPress={() => setScreen({ kind: 'description' })}
        />
        <ListRow
          title="Chapters"
          value={`${chapters.length} · ${chaptersMet ? 'Met' : 'Not yet'}`}
          chevron
          onPress={() => setScreen({ kind: 'chapters' })}
        />
        <ListRow title="Tags" detail={firstLineOf(packaging.tags) ?? NOTHING_WRITTEN} chevron onPress={() => setScreen({ kind: 'tags' })} />
        <ListRow
          title="Pinned comment"
          detail={firstLineOf(packaging.pinnedComment) ?? NOTHING_WRITTEN}
          chevron
          onPress={() => setScreen({ kind: 'pinned' })}
        />
        {profile.premiere ? (
          <ListRow
            title={profile.premiere.label}
            value={premiereTimeText(packaging.premiereAt)}
            chevron
            onPress={() => setScreen({ kind: 'premiere' })}
          />
        ) : null}
      </ListGroup>

      <ListGroup heading="Checks">
        <ListRow
          title="Arabic rendering check"
          value={bidiHazards.length === 0 ? 'None found' : `${bidiHazards.length} found`}
          chevron
          onPress={() => setScreen({ kind: 'bidi' })}
        />
        <ListRow title="Story spine" chevron onPress={() => setScreen({ kind: 'spine' })} />
      </ListGroup>
    </InstrumentScreen>
  )
}

/* ---- the candidate lists (TITLE, THUMBNAIL TEXT) ------------------------------------- */

function CandidateList({
  heading,
  addLabel,
  footer,
  optionKind,
  test,
  options,
  primaryId,
  cap,
  onOpen,
  onAdd,
}: {
  heading: string
  addLabel: string
  footer: string
  optionKind: PackagingOptionKind
  /** The destination's test, said on the candidates in it. */
  test: string | undefined
  options: readonly PackagingOption[]
  primaryId: string | undefined
  cap: LengthCap | null
  onOpen: (id: string) => void
  onAdd: () => void
}) {
  const isTitle = optionKind === 'title'
  return (
    <ListGroup heading={heading} footer={footer}>
      {options.map((option, index) => {
        const label = `${heading} ${index + 1}`
        let detail: string | undefined
        if (isTitle && cap) {
          const count = capCounts(option.text, cap)[0]!
          if (count.over) detail = `${chromeCount(count.overBy)} ${capUnitWord(cap.unit, count.overBy)} too many`
        } else if (!isTitle) {
          const words = thumbnailWordCount(option.text)
          if (words > 0) detail = `${words} ${words === 1 ? 'word' : 'words'}`
        }
        if (test && option.test) detail = detail ? `${detail} · ${test}` : test
        return (
          <ListRow
            key={option.id}
            className="pk-candidate"
            title={option.text}
            label={option.text ? undefined : label}
            detail={detail}
            checked={option.id === primaryId}
            checkAt="leading"
            chevron
            onPress={() => onOpen(option.id)}
          />
        )
      })}
      <ListRow title={addLabel} tone="act" writes onPress={onAdd} />
    </ListGroup>
  )
}

/* ---- a candidate's own screen (S6) ---------------------------------------------------- */

function CandidateRecord({
  optionKind,
  option,
  options,
  profile,
  packaging,
  runtime,
  documentTitle,
  onEdit,
  onOpen,
  back,
}: {
  optionKind: PackagingOptionKind
  option: PackagingOption
  options: readonly PackagingOption[]
  profile: PhonePackagingProps['profile']
  packaging: Packaging
  runtime: string
  documentTitle: string
  onEdit: PhonePackagingProps['onEdit']
  onOpen: (id: string) => void
  back: TopBarBack
}) {
  const { limit } = useWrites()
  const isTitle = optionKind === 'title'
  const index = options.findIndex((candidate) => candidate.id === option.id)
  const primaryId = primaryOptionId(packaging, optionKind)
  const chosen = option.id === primaryId
  const test = profile.test
  const full = test !== undefined && !option.test && testFull(packaging, optionKind, test.max)
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const surface = isTitle
    ? { id: 'mobile', label: 'Mobile', blurb: '' }
    : (profile.surfaces.find((candidate) => candidate.id === 'thumbnail') ?? { id: 'thumbnail', label: 'Thumbnail only', blurb: '' })
  const title = isTitle ? option.text : ''
  const thumbnailText = isTitle ? packaging.thumbnailTexts.find((t) => t.id === primaryOptionId(packaging, 'thumbnailText'))?.text.trim() || '' : option.text

  const counts = isTitle ? capCounts(option.text, profile.title) : null
  const words = isTitle ? 0 : thumbnailWordCount(option.text)

  return (
    <InstrumentScreen
      key={optionKind}
      title={isTitle ? `Title ${index + 1}` : `Thumbnail text ${index + 1}`}
      back={back}
      helpTopic="packaging"
      pushed
      className="pk-candidate-screen"
      primary={{
        label: chosen ? 'Chosen' : 'Choose',
        disabled: chosen || limit !== null,
        reason: limit ?? undefined,
        onPress: () => onEdit((current) => setPrimaryPackagingOption(current, optionKind, option.id)),
      }}
    >
      <FrameCard>
        <PackagingPreview
          surface={surface}
          title={title}
          thumbnailText={thumbnailText}
          description=""
          duration={runtime}
          emptyTitleHint={documentTitle || 'No title yet'}
          hideZoneNotes
        />
      </FrameCard>
      <div className="phone-fields">
        <PhoneField
          label={isTitle ? 'Title' : 'Thumbnail text'}
          labelHidden
          multiline
          value={option.text}
          inputRef={fieldRef}
          enterKeyHint="done"
          onReturn={() => fieldRef.current?.blur()}
          onChange={(value) => onEdit((current) => updatePackagingOption(current, optionKind, option.id, value), `packaging:${optionKind}:${option.id}`)}
          count={
            isTitle && counts ? (
              <CharacterCount counts={counts} cap={profile.title} destination={profile.label} id={`pk-phone-${optionKind}-count`} />
            ) : words > 0 ? (
              <span className="w-meta pk-count">{`${words} ${words === 1 ? 'word' : 'words'}`}</span>
            ) : undefined
          }
        />
      </div>
      {/* Footnote 13, the spec's own exact line (§7.11): the limit alone, never the desk
          overview's added counting sentence — there is no second sentence to fit here. */}
      {isTitle ? <p className="w-note pk-field__note">{profile.title.limitSource}</p> : null}
      {test ? (
        <ListGroup>
          <SwitchRow
            label={test.label}
            detail={full ? testReason(profile, optionKind) : undefined}
            disabled={full}
            checked={option.test === true}
            onChange={() => onEdit((current) => toggleTest(current, optionKind, option.id, test.max))}
          />
        </ListGroup>
      ) : null}
      <DockedToolbar
        label={`${isTitle ? 'Title' : 'Thumbnail text'} navigation`}
        start={{ label: `Previous ${isTitle ? 'title' : 'thumbnail text'}`, disabled: index <= 0, onPress: () => goTo(index - 1) }}
        end={{ label: `Next ${isTitle ? 'title' : 'thumbnail text'}`, disabled: index >= options.length - 1, onPress: () => goTo(index + 1) }}
      />
    </InstrumentScreen>
  )

  function goTo(nextIndex: number) {
    const next = options[nextIndex]
    if (next) onOpen(next.id)
  }
}

/* ---- description (W) ------------------------------------------------------------------ */

function DescriptionScreen({
  packaging,
  profile,
  chapters,
  sources,
  sponsorSections,
  onEdit,
  back,
}: {
  packaging: Packaging
  profile: PhonePackagingProps['profile']
  chapters: readonly ReturnType<typeof derivedChapters>[number][]
  sources: string
  sponsorSections: readonly { title: string }[]
  onEdit: PhonePackagingProps['onEdit']
  back: TopBarBack
}) {
  const edits = useWrites()
  const [sponsorOpen, setSponsorOpen] = useState(false)
  const counts = capCounts(packaging.description, profile.description)
  const binding = bindingCount(counts)
  const foldIndex = descriptionFoldIndex(packaging.description, profile.description.foldEstimate)
  const countLine = counts
    .map((count) => `${chromeCount(count.used)} ${count.countedIn === 'bytes' ? 'UTF-8 bytes' : 'characters'}`)
    .join(' · ')

  const addRows = [
    { id: 'chapters', label: 'Add the chapters', disabled: chapters.length === 0, reason: 'Your script has no sections yet, so there are no chapters to derive.' },
    { id: 'sources', label: 'Add the sources', disabled: sources === '', reason: 'No materials yet.' },
    { id: 'sponsor', label: 'Add a sponsorship line', disabled: false, reason: undefined },
  ]

  const sponsorLine =
    sponsorSections.length > 0
      ? `This script marks ${sponsorSections.length === 1 ? 'a sponsor read' : `${sponsorSections.length} sponsor reads`}: ${sponsorSections
          .map((section) => section.title || 'Untitled section')
          .join(', ')}.`
      : 'This script marks no sponsor read.'

  return (
    <InstrumentScreen
      title="Description"
      back={back}
      helpTopic="packaging"
      pushed
      primary={{ label: 'Done', onPress: () => (document.activeElement as HTMLElement | null)?.blur?.() }}
    >
      <div className="phone-fields pk-description-field">
        <PhoneField label="Description" labelHidden multiline value={packaging.description} onChange={(value) => onEdit((current) => setPackagingText(current, 'description', value), 'packaging:description')} />
      </div>
      <div className="pk-description-foot">
        <MoreButtonAdd
          items={addRows.map((row) =>
            edits.row(row.disabled
              ? { kind: 'action' as const, id: row.id, label: row.label, disabled: true, disabledReason: row.reason, run: () => undefined }
              : {
                  kind: 'action' as const,
                  id: row.id,
                  label: row.label,
                  run: () => {
                    if (row.id === 'chapters') onEdit((current) => setPackagingText(current, 'description', appendToDescription(current.description, chapterLines(chapters))))
                    else if (row.id === 'sources') onEdit((current) => setPackagingText(current, 'description', appendToDescription(current.description, `Sources\n${sources}`)))
                    else setSponsorOpen(true)
                  },
                }),
          )}
        />
        <span className="w-meta pk-description-count">{binding.over ? `${chromeCount(binding.overBy)} too many` : countLine}</span>
      </div>
      <CapSource caps={[profile.description, ...(profile.description.alsoCapped ?? [])]} />
      <div className="pk-fold">
        <p className="w-label pk-fold__label">Before “Show more” — an estimate.</p>
        <p className="w-prose pk-fold__text">
          {packaging.description ? (
            <>
              {packaging.description.slice(0, foldIndex)}
              {foldIndex < packaging.description.length ? <span className="w-meta pk-fold__marker">… Show more</span> : null}
            </>
          ) : (
            <span className="w-empty pk-fold__empty">Nothing written yet.</span>
          )}
        </p>
      </div>
      {sponsorOpen ? (
        <SponsorshipWindow
          profile={profile}
          packaging={packaging}
          sponsorLine={sponsorLine}
          onEdit={onEdit}
          onClose={() => setSponsorOpen(false)}
        />
      ) : null}
    </InstrumentScreen>
  )
}

/** The "Add" pull-down: a `MoreButton` under its own label, not "More" (the spec's own act). */
function MoreButtonAdd({ items }: { items: readonly MenuBarItem[] }) {
  return <MoreButton items={items} label="Add" hint="Add" menuLabel="Add" place="row" />
}

function SponsorshipWindow({
  profile,
  packaging,
  sponsorLine,
  onEdit,
  onClose,
}: {
  profile: PhonePackagingProps['profile']
  packaging: Packaging
  sponsorLine: string
  onEdit: PhonePackagingProps['onEdit']
  onClose: () => void
}) {
  return (
    <Sheet
      open
      onClose={onClose}
      title="Sponsorship line"
      kind="window"
      cancel={onClose}
      act={{
        label: 'Add',
        onAct: () => {
          onEdit((current) => setPackagingText(current, 'description', appendToDescription(current.description, sponsorshipLine(profile.disclosureLine, current.sponsor))))
          onClose()
        },
      }}
    >
      <div className="phone-fields">
        {profile.sponsorFields.map((field) => (
          <PhoneField
            key={field.id}
            label={field.label}
            value={sponsorField(packaging, field.id)}
            placeholder={field.placeholder}
            onChange={(value) => onEdit((current) => setSponsorField(current, field.id, value), `packaging:sponsor:${field.id}`)}
          />
        ))}
      </div>
      <p className="w-note pk-field__note">{sponsorLine}</p>
    </Sheet>
  )
}

/* ---- a chapter's own field, in the Chapters screen ------------------------------------- */

function ChapterField({
  chapter,
  last,
  nextId,
  onEdit,
}: {
  chapter: ReturnType<typeof derivedChapters>[number]
  last: boolean
  nextId: string | undefined
  onEdit: PhonePackagingProps['onEdit']
}) {
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  return (
    <PhoneField
      label={`${chapter.stamp} · ${chapter.durationSeconds}s`}
      value={chapter.label}
      inputRef={ref}
      enterKeyHint={last ? 'done' : 'next'}
      onReturn={() => {
        if (last) {
          ref.current?.blur()
          return
        }
        const next = document.getElementById(`pk-phone-chapter-${nextId}`)
        next?.focus()
      }}
      onChange={(value) => onEdit((current) => setChapterLabel(current, chapter.sectionId, value), `packaging:chapter:${chapter.sectionId}`)}
      className="pk-chapter-field"
    />
  )
}
