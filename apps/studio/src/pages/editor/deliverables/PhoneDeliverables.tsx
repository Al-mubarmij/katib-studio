/**
 * THE DELIVERABLES ON A PHONE (ADR 0247 P3A; the phone design's §7.1, §7.5, §7.9 and §7.10).
 * The list: the pack's rows in the pack's order, each with the desk page's own count under
 * it while there is something to count, else the Hand off page's word for the item ("Ready",
 * "Nothing written yet"), never "0 entries"; no row for the Shorts list, which stands with
 * the document's own rows. Captions: a read-only list under its count, a language choice
 * where a translation exists, and the desk's facts as value rows. The teaser post: its frame
 * in its card over Picture, Caption and the premiere row, which goes to Packaging, that
 * moment's one home (ADR 0144). The editor handoff: the desk's page at the phone's reading
 * sizes, with no stamp. Each screen wears its own bar; the desk's views are untouched
 * (`DeliverablesView.tsx`), and the shot list, translations, pronunciation and Shorts are
 * their own files beside this one.
 *
 * Precedent: `reference/patterns/the-instruments-on-a-phone.md` (Settings' rows with a
 * value; YouTube Studio's edit screen), `reference/patterns/rows-and-lists-on-a-phone.md`
 * and `reference/patterns/previewing-and-exporting-on-a-phone.md`, laid out by the phone
 * design's Part 7 (`reference/phone-design-2026-09-26/phone-design.md`).
 *
 * On-screen text and quote cards (ADR 0247 P3B; §7.3, §7.4) are `PhoneScreenNotes.tsx`,
 * beside this file, on the same "one file per instrument" idiom as the shot list and Shorts.
 */
import { Suspense, lazy, useMemo, useState } from 'react'
import {
  captionsFromSections,
  captionsText,
  derivedCaptions,
  documentPlayableRuntimeMinutes,
  dubbingScript,
  formatSeconds,
  longestCaptionLine,
  premiereTimeText,
  screenNotesOfKind,
  setTeaserField,
  shotListRows,
  spokenWpm,
  teaserPlanOf,
  toNumerals,
  inItsVariety,
  inShownNumerals,
  outgoingOf,
  shownFile,
  translationCaptionsText,
  translationCaptionBodies,
  translationsOf,
  type CaptionRules,
  type Deliverables,
  type StudioDocument,
} from '@katib/core'
import { NO_CAPTION_NORMS, SHORTS_DELIVERABLE_ID, captionRulesOf, deliverableListNodes, type DeliverableNodeSpec } from '@katib/packs'
import { autoDir, passageLang, translationDir } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { downloadFile } from '@/shared/download'
import { ChoiceRow, OptionList, PhoneField } from '@/shared/phone/controls'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { OpenToAll } from '@/shared/projectLimit'
import { type DeliverablesViewProps, type PhoneDeliverablesSeam } from './DeliverablesView'
import { deliveredIn } from './exportLabels'
import { HandoffView } from './HandoffView'
import { EmptyLine, FrameCard, InstrumentScreen, PlainHeading, menuAct } from './phoneInstrument'
import { PhonePronunciation } from './PhonePronunciation'
import { PhoneOnScreenText, PhoneQuoteCards } from './PhoneScreenNotes'
import { PhoneShorts } from './PhoneShorts'
import { PhoneShotList, type PhoneNodeProps } from './PhoneShotList'
import { PhoneTranslations } from './PhoneTranslations'
import { TeaserFrame } from './ShortFrame'

const PhoneDubbingScript = lazy(() => import('./PhoneDubbingScript').then((m) => ({ default: m.PhoneDubbingScript })))

const LIST_TITLE = 'Deliverables'
const READY = 'Ready'
const NOTHING_WRITTEN = 'Nothing written yet'

export interface PhoneDeliverablesProps extends DeliverablesViewProps {
  phone: PhoneDeliverablesSeam
}

export function PhoneDeliverables(props: PhoneDeliverablesProps) {
  const { nodes, activeId, phone } = props
  const node = nodes.find((candidate) => candidate.id === activeId)
  // A deliverable's screen is pushed over the list and holds one history entry; the Shorts
  // list is reached from the project's own screen, whose entry the page already holds.
  const pushed = node !== undefined && node.id !== SHORTS_DELIVERABLE_ID
  const listBack: TopBarBack = phone.from ?? { accessibleName: backTo(LIST_TITLE), onBack: phone.onClose }
  useHistoryLayer(pushed, listBack.onBack)
  if (!node) return <DeliverablesList {...props} />
  const shared: PhoneNodeProps = { ...props, node, back: listBack }
  switch (node.id) {
    case 'deliverable.shot-list':
      return <PhoneShotList {...shared} />
    case 'deliverable.on-screen-text':
      return <PhoneOnScreenText {...shared} />
    case 'deliverable.quote-cards':
      return <PhoneQuoteCards {...shared} />
    case 'deliverable.captions':
      return (
        <OpenToAll>
          <PhoneCaptions {...shared} />
        </OpenToAll>
      )
    case 'deliverable.translations':
      return <PhoneTranslations {...shared} />
    case 'deliverable.dubbing-script':
      return (
        <Suspense fallback={null}>
          <OpenToAll>
            <PhoneDubbingScript {...shared} />
          </OpenToAll>
        </Suspense>
      )
    case 'deliverable.pronunciation':
      return <PhonePronunciation {...shared} />
    case SHORTS_DELIVERABLE_ID:
      return <PhoneShorts {...shared} back={phone.back} />
    case 'deliverable.teaser':
      return <PhoneTeaser {...shared} />
    case 'deliverable.handoff':
      return <PhoneHandoff {...shared} />
    default:
      return <DeliverablesList {...props} />
  }
}

/* ---- the list (§7.1) ------------------------------------------------------------------ */

const countOf = (n: number, one: string, many: string): string => (n === 0 ? NOTHING_WRITTEN : `${n} ${n === 1 ? one : many}`)

/** The desk page's own count, or the Hand off page's word for the item. */
function secondLineOf(node: DeliverableNodeSpec, doc: StudioDocument, deliverables: Deliverables, rules: CaptionRules): string | undefined {
  switch (node.id) {
    case 'deliverable.shot-list':
      return countOf(shotListRows(doc, deliverables).length, 'shot', 'shots')
    case 'deliverable.on-screen-text':
      return countOf(screenNotesOfKind(deliverables, 'lower-third').length, 'entry', 'entries')
    case 'deliverable.quote-cards':
      return countOf(screenNotesOfKind(deliverables, 'quote-card').length, 'entry', 'entries')
    case 'deliverable.captions': {
      const n = derivedCaptions(doc, rules).length
      return n === 0 ? NOTHING_WRITTEN : `${n} ${n === 1 ? 'caption' : 'captions'} · untimed draft`
    }
    case 'deliverable.translations': {
      const names = translationsOf(doc)
        .map((item) => item.language.trim())
        .filter(Boolean)
      return names.length > 0 ? names.join(' · ') : NOTHING_WRITTEN
    }
    case 'deliverable.dubbing-script':
      return countOf(dubbingScript(doc, null).events.length, 'event', 'events')
    case 'deliverable.pronunciation':
      return countOf((deliverables.terms ?? []).length, 'term', 'terms')
    case 'deliverable.teaser': {
      const plan = teaserPlanOf(deliverables)
      return plan.caption.trim() || plan.picture.trim() ? READY : NOTHING_WRITTEN
    }
    case 'deliverable.handoff':
      return doc.sections.some((section) => section.body.trim()) ? READY : NOTHING_WRITTEN
    default:
      return undefined
  }
}

function DeliverablesList({ nodes, document: doc, deliverables, profile, phone, onOpen }: PhoneDeliverablesProps) {
  const norms = profile.captions ?? NO_CAPTION_NORMS
  const rules = useMemo(() => captionRulesOf(norms), [norms])
  const list = deliverableListNodes(nodes)
  return (
    <InstrumentScreen title={LIST_TITLE} back={phone.back} helpTopic="deliverables">
      <PlainList>
        {list.map((node) => (
          <ListRow key={node.id} title={node.label} detail={secondLineOf(node, doc, deliverables, rules)} chevron onPress={() => onOpen(node.id)} />
        ))}
      </PlainList>
    </InstrumentScreen>
  )
}

/* ---- captions (§7.5) ------------------------------------------------------------------ */

function PhoneCaptions({ document: doc, language, scriptVariety, project, format, profile, node, documentWord, back }: PhoneNodeProps) {
  const { pace } = usePreferences()
  const norms = profile.captions ?? NO_CAPTION_NORMS
  const rules = useMemo(() => captionRulesOf(norms), [norms])
  const translations = useMemo(() => translationsOf(doc), [doc])
  const [languageId, setLanguageId] = useState<string | null>(null)
  const [choosing, setChoosing] = useState(false)
  const shown = translations.find((item) => item.id === languageId) ?? null
  const { numerals } = outgoingOf(project)
  // The same chunker for the script and each language (de-personalization #6).
  const cues = useMemo(
    () => (shown ? captionsFromSections(translationCaptionBodies(doc, shown), rules) : derivedCaptions(inShownNumerals(doc, numerals), rules)),
    [doc, shown, rules, numerals],
  )
  const own = useMemo(() => deliveredIn(profile, { document: doc, language, project }), [profile, doc, language, project])
  const numeralSystem = shown?.numerals ?? null
  const speaking = formatSeconds(documentPlayableRuntimeMinutes(doc, spokenWpm(doc, format, pace), format) * 60)
  const original = `Original (the ${documentWord})`
  const languageName = (item: { language: string }) => item.language.trim() || 'Untitled language'

  if (choosing) {
    return (
      <InstrumentScreen key="language" title="Language" back={{ accessibleName: backTo(node.label), onBack: () => setChoosing(false) }} helpTopic="deliverable.captions" pushed>
        <OptionList
          legend="Language"
          options={[{ id: '', label: original }, ...translations.map((item) => ({ id: item.id, label: languageName(item) }))]}
          value={languageId ?? ''}
          onChoose={(id) => {
            setLanguageId(id || null)
            setChoosing(false)
          }}
        />
      </InstrumentScreen>
    )
  }

  return (
    <InstrumentScreen
      key="list"
      title={node.label}
      back={back}
      helpTopic="deliverable.captions"
      rows={[
        menuAct('download-draft', 'Download the untimed draft', () =>
          downloadFile(shown ? translationCaptionsText(doc, shown, own.labels, own.chrome) : shownFile(inItsVariety(doc, scriptVariety), numerals, (out) => captionsText(out, own.labels, own.chrome))),
        ),
      ]}
    >
      {translations.length > 0 ? (
        <PlainList>
          <ChoiceRow label="Language" answer={shown ? languageName(shown) : original} onPress={() => setChoosing(true)} />
        </PlainList>
      ) : null}
      <PlainHeading>
        {cues.length} {cues.length === 1 ? 'caption' : 'captions'} · untimed draft
      </PlainHeading>
      {cues.length === 0 ? (
        <EmptyLine>Nothing written yet.</EmptyLine>
      ) : (
        <ol className="phone-cues">
          {cues.map((cue) => (
            <li className="phone-cue" key={cue.index}>
              <span className="phone-cue__num">{cue.index}</span>
              <p className="phone-cue__lines" lang={shown ? translationDir(shown, cue.lines.join(' ')).lang : passageLang(cue.lines.join(' '))}>
                {cue.lines.map((line, index) => (
                  <span className="phone-cue__line" {...autoDir(line)} key={index}>
                    {numeralSystem ? toNumerals(line, numeralSystem) : line}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      )}
      <ListGroup>
        <ListRow title="Characters a line" value={norms.charactersPerLine.value} />
        <ListRow title="Longest line" value={longestCaptionLine(cues)} />
        <ListRow title="Lines a caption" value={norms.linesPerCaption.value} />
        <ListRow title="Reading speed" value={`${norms.charactersPerSecond.value} characters a second`} />
        <ListRow title="Speaking clock" value={speaking} />
      </ListGroup>
    </InstrumentScreen>
  )
}

/* ---- the teaser post (§7.9) ----------------------------------------------------------- */

function PhoneTeaser({ profile, packaging, packagingProfile, deliverables, node, back, onEdit, phone }: PhoneNodeProps) {
  const plan = teaserPlanOf(deliverables)
  const premiere = packagingProfile?.premiere
  const premiereAt = premiere ? premiereTimeText(packaging?.premiereAt) : ''
  return (
    <InstrumentScreen title={node.label} back={back} helpTopic="deliverable.teaser">
      {profile.teaserFrame ? (
        <FrameCard>
          <TeaserFrame frame={profile.teaserFrame} picture={plan.picture} caption={plan.caption} />
        </FrameCard>
      ) : null}
      <div className="phone-fields">
        <PhoneField
          label="Picture"
          multiline
          value={plan.picture}
          onChange={(value) => onEdit((current) => setTeaserField(current, 'picture', value), 'deliverables:teaser:picture')}
        />
        <PhoneField
          label="Caption"
          multiline
          value={plan.caption}
          onChange={(value) => onEdit((current) => setTeaserField(current, 'caption', value), 'deliverables:teaser:caption')}
        />
      </div>
      {premiere && phone ? (
        <ListGroup>
          <OpenToAll>
            <ChoiceRow label={premiere.label} answer={premiereAt || 'not set'} onPress={phone.openPackaging} />
          </OpenToAll>
        </ListGroup>
      ) : null}
    </InstrumentScreen>
  )
}

/* ---- the editor handoff (§7.10) ------------------------------------------------------- */

function PhoneHandoff(props: PhoneNodeProps) {
  const { node, back } = props
  return (
    <InstrumentScreen title={node.label} back={back} helpTopic="deliverable.handoff" className="phone-handoff">
      <HandoffView {...props} node={{ ...node, blurb: '' }} bare />
    </InstrumentScreen>
  )
}
