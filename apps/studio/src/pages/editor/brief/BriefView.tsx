import { apart } from '@/shared/words'
import { Suspense, lazy, useState, type ReactNode } from 'react'
import { briefField, setBriefField, type Brief } from '@katib/core'
import { type BriefField, type BriefProfile } from '@katib/packs'
import { fieldDir, Words } from '@katib/ui'
import { BRIEF_FILES, chooseFile } from '@/shared/chooseFile'
import { HelpLink } from '@/shared/helpLink'
import { backTo } from '@/shared/phone/phoneWords'
import { useWrites } from '@/shared/projectLimit'
import { useCompactShell } from '@/shared/useCompactShell'
import { RuntimeTargetPointer } from '../RuntimeTargetPointer'
import { type BriefFileImportOutcome } from '@/features/session/StudioProvider'
import type { PhoneBriefSeam } from './PhoneBrief'
import type { PrepSheetSeam } from './usePrepSheet'
import { DAY_AND_YEAR, when } from '@/shared/when'

// Under 600, the phone's own screen (ADR 0247 P3E; the phone design's §7.13), fetched only
// there (ADR 0129's budget); the desk never loads it — the same lazy seam `PublishView`
// already uses for `PhonePublish`. A line comment, not a JSDoc block, so it never reads as
// this file's own leading doc comment (precedents.test.ts's leadingCommentOf) ahead of the
// real one below.
const PhoneBrief = lazy(() => import('./PhoneBrief').then((m) => ({ default: m.PhoneBrief })))
// The prep sheet (ADR 0257 VD-20), fetched when it is opened.
const PrepSheetView = lazy(() => import('./PrepSheetView').then((m) => ({ default: m.PrepSheetView })))
// A line at a time, where the Brief's lines are owed by some kinds of piece (ADR 0259 point 6).
const MustSayLines = lazy(() => import('./MustSayLines').then((m) => ({ default: m.MustSayLines })))
const PhonePrepSheet = lazy(() => import('./PhonePrepSheet').then((m) => ({ default: m.PhonePrepSheet })))

/**
 * The BRIEF node's view (ADR 0026) — the few plain lines this video is decided by,
 * reached from the project tree.
 *
 * It is a small card of optional fields and nothing else. There is no wizard, no
 * required field, no completeness meter, no "your brief is 3/4 done", and no reading of
 * the script back against it — a brief that says one thing while the script says
 * another is a fact about the writer's thinking, not an error for the studio to report
 * (ADR 0004 forbids the fake measure such a check would need, and ADR 0024 already
 * refused exactly this for titles).
 *
 * The FIELDS come from the pack (ADR 0002): a profile declares which lines this kind of
 * production is briefed with, their order, and the sentence of help naming the trade's
 * own word for each. Nothing about advertising's or journalism's vocabulary is
 * hardcoded here, and a second kind of production is a second data record.
 *
 * The record belongs to the PROJECT (ADR 0037 §1, building out ADR 0029's D1). One idea
 * decides the video, and everything cut from it — a Short, a newsletter version, a
 * draft — is the same video, so it inherits the same idea rather than getting a second
 * one. It was the one record ADR 0029 named as genuinely in the wrong place.
 *
 * The move keeps every promise the document-owned version made. ⌘Z in a field still
 * undoes THAT field, because the project half rides the provider's own edit ledger
 * beside the document half — which is exactly the hazard ADR 0024 chose
 * document-ownership to avoid, answered rather than re-argued. A brief a project has
 * never had is read forward from its documents, so an existing project opens showing
 * the lines the writer already wrote, and nothing on disk is rewritten until they type.
 *
 * A brief usually ARRIVES rather than starting here (ADR 0182), so the file it arrived
 * as fills the fields it names. That control wears the form this studio already ships
 * for taking a file — the Library's own import panel: a file, a button, and a factual
 * list of what happened, including what had no field to go to. It fills only fields
 * that are empty and it is one ⌘Z, so nothing the writer typed is ever at risk.
 *
 * Precedent: ADR 0026 — the pack-declared optional-fields brief form this view
 * transcribes: no wizard, no required field, no completeness meter. The import row
 * transcribes this studio's own shipped import panel
 * (`pages/library/BackCatalogueImport.tsx`), which is where a writer has already met
 * this act (`../../../../../docs/studio/research/brief-fields-and-document-to-form-import.md`).
 *
 * The CLOSED-CHOICE field (ADR 0192) is a vertical list of real `<input type="radio">`
 * with a name and a line of help per row — the shape Preferences and Packaging's
 * candidate list already ship, reused rather than written a third time (ADR 0046;
 * `patterns.test.ts` allows a native-radio group written beside its own inputs). Its
 * first row is the EMPTY answer, because on a brief "not decided yet" is a real
 * answer and has to be reachable again once something is chosen — the same posture
 * Preferences' pace field takes with "no pace of my own", and the reason this list
 * cannot simply be five rows.
 *
 * THE ONE AIM, AND THE BRIEF READ BACK (ADR 0226). The campaign's first question is that
 * same closed-choice list, and the last field on its page is the writer's own restatement
 * with one control beside it that records the date the client confirmed it. Both are
 * declared by the PROFILE (`strategyFieldId`, `readBackFieldId`), so a video brief, which
 * declares neither, is exactly the page it was. The three rules above still hold: the
 * confirm control gates nothing and measures nothing.
 *
 * Precedent: the aim's form is this view's OWN shipped closed-choice list (ADR 0192) over
 * a published rule that is not this studio's — the IPA and BetterBriefs guide's
 * "one brief = one strategy" and its three aims
 * (`../../../../../docs/studio/research/real-briefs-and-hand-offs.md` D1, first-party
 * from ipa.co.uk). The read-back's CONFIRM control is transcribed from
 * `../../../../../docs/studio/research/scope-confirmation-and-acceptance-blocks.md`,
 * checked 2026-09-11: HoneyBook shows the agreed state in place, a past-tense word with
 * its date beside the words agreed, which is the plainer of the two shapes found
 * (PandaDoc puts the who and the when behind an audit-trail menu). The PRACTICE is
 * `../../../../../docs/studio/research/copywriting-discovery-client-side-edges-and-unbuilt.md`
 * F7, which records the read-back as verbal and states that F7 itself found NO tool that
 * ships one — so the control's form is borrowed from a neighbouring trade, not from a
 * copywriting tool, and this line says so rather than implying a transcription.
 */
export interface BriefViewProps {
  profile: BriefProfile
  brief: Brief
  onEdit: (updater: (brief: Brief) => Brief, coalesceKey?: string) => void
  /**
   * Reveal the runtime target where it lives (F6, C-051). The Brief was the FIRST place
   * a writer looked for how long the video should be, and it is the wrong place by
   * design: a brief is the whole job's, and how long one script runs is that script's
   * own (ADR 0013, ADR 0037 §1). So the header says where the fact is instead of the
   * pack growing a fifth field — ADR 0026's fields stay exactly what the pack declares.
   *
   * Absent where the job has no runtime target to point at — no spoken Format anywhere
   * in this kind of project (ADR 0002; the caller reads that from the pack) — and then
   * the header carries no signpost, rather than one to a field the Inspector hides.
   */
  onShowRuntimeTarget?: () => void
  /** What this kind of project calls its main document in a sentence ("script"). */
  documentWord: string
  /** Fill the brief from a file it arrived as. The fields come from the profile above. */
  onImportFile: (file: File, fields: BriefProfile['fields']) => Promise<BriefFileImportOutcome>
  /**
   * The day the read-back NOW ON THE PAGE was marked confirmed, `YYYY-MM-DD`, or null
   * when it has not been. Resolved by the caller, because the mark lives on the project
   * and this view is handed the brief (ADR 0226). Words that have moved since the mark
   * read as null, which is how editing takes the mark down without clearing anything.
   */
  readBackConfirmedOn: string | null
  /** Mark the read-back on the page confirmed, dated today. */
  onConfirmReadBack: () => void
  /** Under 600, the phone's own screen (ADR 0247 P3E); absent on the desk. */
  phone?: PhoneBriefSeam
  /** The prep sheet made from this job (ADR 0257 VD-20), which shows in the Brief's place while the
   *  writer looks at it; absent where the profile has none. */
  prep?: PrepSheetSeam
}

/**
 * Under 600 the phone's own screen draws (ADR 0247 P3E), the same seam `PackagingView` and
 * `PublishView` already use for their own phone screens: one hook, then the branch, so the
 * desk's own hooks below stay in `DeskBriefView`, called in the same order on every one of
 * ITS renders (`react-hooks/rules-of-hooks`).
 */
export function BriefView(props: BriefViewProps) {
  const compact = useCompactShell()
  const { prep, profile, brief } = props
  if (prep?.visit) {
    return (
      <Suspense fallback={null}>
        {compact && props.phone ? (
          <PhonePrepSheet profile={profile} brief={brief} seam={prep} back={{ accessibleName: backTo(profile.label), onBack: () => prep.onVisit(null) }} />
        ) : (
          <PrepSheetView profile={profile} brief={brief} seam={prep} />
        )}
      </Suspense>
    )
  }
  if (compact && props.phone) {
    return (
      <Suspense fallback={null}>
        <PhoneBrief {...props} phone={props.phone} />
      </Suspense>
    )
  }
  return <DeskBriefView {...props} />
}

function DeskBriefView({
  profile,
  brief,
  onEdit,
  onShowRuntimeTarget,
  documentWord,
  onImportFile,
  readBackConfirmedOn,
  onConfirmReadBack,
  prep,
}: BriefViewProps) {
  const edits = useWrites()
  return (
    <div className="br-view">
      <header className="br-head">
        <h1 className="w-page-title br-head__title">{profile.label}</h1>
        {/* No generated "For the whole job — {project}" sentence and no standing blurb
            paragraph (re-grounded 2026-08-21, research/view-headers-and-standing-explainers.md):
            no surveyed tool prints either — context is already ambient in the project bar
            and the tree, and "every document in this project shares it" is now said on
            the Brief Help page instead of every time this header opens (helpContent.test.ts). */}
        <p className="w-meta br-head__meta">
          <HelpLink topic="brief" />
        </p>
        {/* The one fact writers came here for and never found (C-051). It is the one
            header note left, because it points at a live control rather than explaining
            something (ADR 0034 §5's kept-always-visible class). Only where the job has
            the fact to point at (ADR 0002). */}
        {onShowRuntimeTarget && (
          <RuntimeTargetPointer
            className="br-head__blurb"
            documentWord={documentWord}
            onShow={onShowRuntimeTarget}
          />
        )}
      </header>

      <BriefFileImport profile={profile} onImportFile={onImportFile}>
        {prep ? (
          <button type="button" className="ed-control" onClick={() => prep.onVisit({ ticked: [] })}>
            Prep sheet
          </button>
        ) : null}
      </BriefFileImport>

      <div className="br-fields">
        {profile.fields.map((field) => {
          const id = `br-${field.id}`
          const value = briefField(brief, field.id)
          const pins = profile.promiseFieldId === field.id
          const write = (text: string) =>
            onEdit((current) => setBriefField(current, field.id, text), `brief:${field.id}`)
          return (
            <section className="br-field" key={field.id} aria-labelledby={`${id}-label`}>
              <h2 className="w-view-title br-field__title" id={`${id}-label`}>
                {/* A choice field is a group of inputs, not one control, so its title
                    labels the group through `aria-labelledby` on the section and must
                    NOT be a `<label for>` pointing at an element that does not exist. */}
                {field.shape === 'choice' ? field.label : <label htmlFor={id}>{field.label}</label>}
              </h2>
              <p className="w-note br-field__help" id={`${id}-help`}>
                {field.help}
                {/* Said here, where the writer is typing it, rather than left for them
                    to discover: this is the line that pins above the manuscript. */}
                {pins ? (profile.promiseLabel ? ' It stays in view while you write.' : ' It pins to the promise strip while you write.') : ''}
              </p>
              {field.id === profile.mustSayFieldId && profile.mustSayKinds ? (
                <Suspense fallback={null}>
                  <MustSayLines profile={profile} brief={brief} id={id} placeholder={field.placeholder} />
                </Suspense>
              ) : field.shape === 'choice' ? (
                <ChoiceField field={field} id={id} value={value} onChoose={write} />
              ) : field.shape === 'line' ? (
                <input
                  id={id}
                  className="ed-input ed-input--well br-input"
                  type="text"
                  {...fieldDir(value, field.placeholder)}
                  value={value}
                  placeholder={field.placeholder}
                  {...edits.type((event) =>
                    onEdit(
                      (current) => setBriefField(current, field.id, event.target.value),
                      `brief:${field.id}`,
                    ))} aria-describedby={edits.described(`${id}-help`)}
                />
              ) : (
                <textarea
                  id={id}
                  className="ed-input ed-input--well br-textarea"
                  {...fieldDir(value, field.placeholder)}
                  rows={3}
                  value={value}
                  placeholder={field.placeholder}
                  {...edits.type((event) =>
                    onEdit(
                      (current) => setBriefField(current, field.id, event.target.value),
                      `brief:${field.id}`,
                    ))} aria-describedby={edits.described(`${id}-help`)}
                />
              )}
              {/* One field on one profile carries the confirm control, and the profile
                  says which (ADR 0226). Nothing appears until there is something to have
                  agreed to — an empty restatement has no confirming in it. */}
              {profile.readBackFieldId === field.id && value.trim() !== '' && (
                <ReadBackMark confirmedOn={readBackConfirmedOn} onConfirm={onConfirmReadBack} />
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The read-back's confirmed mark: the writer's press, and afterwards the date in words.
 *
 * TWO STATES AND ONE CONTROL. Before, a button that says what pressing it records; after,
 * the fact it recorded. The word carries the state and the colour carries nothing (WCAG
 * 1.4.1, the rule `PackagingView.tsx` states for its own findings), so a screen reader and
 * a high-contrast theme read it the same way the page does.
 *
 * NOTHING UNDOES IT HERE, and that is deliberate rather than missing. Two things already
 * take it back and neither needs a second control: ⌘Z, because the mark rides the same
 * ledger as every project fact, and rewriting the restatement, because the mark was given
 * for particular words and stops standing when they move (`packages/core/src/brief.ts`).
 */
function ReadBackMark({
  confirmedOn,
  onConfirm,
}: {
  confirmedOn: string | null
  onConfirm: () => void
}) {
  const edits = useWrites()
  if (confirmedOn === null) {
    return (
      <p className="br-readback">
        <button type="button" className="br-readback__confirm" {...edits.press(onConfirm)}>
          Mark confirmed
        </button>
      </p>
    )
  }
  return (
    <p className="br-readback">
      <span className="w-value br-readback__mark">Confirmed on {readableDay(confirmedOn)}</span>
    </p>
  )
}

/**
 * `YYYY-MM-DD` as a person reads it. A stamp that will not parse is
 * shown as it was stored rather than as an em dash: the writer's own record is a better
 * answer than a placeholder for something that is really there.
 */
export function readableDay(stamp: string): string {
  return when(`${stamp}T00:00:00`, DAY_AND_YEAR, stamp)
}

/**
 * A closed-choice brief field: the settled set the pack declares, as a real native
 * radio group, plus the empty answer at the top.
 *
 * WHY THE EMPTY ROW IS FIRST AND NOT A "CLEAR" BUTTON. A radio group has no way back
 * to nothing once a button is pressed — that is the platform's own behaviour, not an
 * oversight — and a brief field must always be clearable, because every field here is
 * optional and an unanswered brief is a perfectly good brief (ADR 0026). A row that
 * says so is reachable by the same arrow keys as every other answer; a separate clear
 * button would be a second control for the same fact.
 *
 * The stored value is the choice's id, and an id this build does not offer selects
 * NOTHING rather than adding a row — a brief written by a later build stays readable
 * and stays honest about what this build knows (`briefChoiceFor`'s own rule).
 */
function ChoiceField({
  field,
  id,
  value,
  onChoose,
}: {
  field: BriefField
  id: string
  value: string
  onChoose: (choiceId: string) => void
}) {
  const edits = useWrites()
  const choices = field.choices ?? []
  const chosen = choices.some((choice) => choice.id === value) ? value : ''
  return (
    <div className="br-choices" role="radiogroup" aria-labelledby={`${id}-label`}>
      <label className="br-choice__label" {...edits.around}>
        <input
          type="radio"
          name={id}
          value=""
          checked={chosen === ''}
          {...edits.tick(() => onChoose(''))} aria-describedby={edits.described(`${id}-help`)}
        />
        <span className="br-choice__text">
          <span className="w-value br-choice__name">Not decided yet</span>
        </span>
      </label>
      {choices.map((choice) => (
        <label className="br-choice__label" key={choice.id} {...edits.around}>
          <input
            type="radio"
            name={id}
            value={choice.id}
            checked={chosen === choice.id}
            {...edits.tick(() => onChoose(choice.id))}
          />
          <span className="br-choice__text">
            <span className="w-value br-choice__name">{choice.label}</span>
            <span className="w-note br-choice__help">{choice.help}</span>
          </span>
        </label>
      ))}
    </div>
  )
}

/**
 * "Fill from a file…" — the file a client, a producer or an editor wrote the brief in. One
 * button that opens the computer's own file dialog and fills from the file chosen, as
 * Materials takes a file (`patterns/attaching-a-file.md` row 4) and as the phone's Brief
 * does in the same words (`PhoneBrief.tsx`). It was the browser's own file field and a second
 * button.
 *
 * It says what it did in facts and nothing else: how many lines it filled, and every
 * passage it did NOT place with the reason. There is no completeness figure and no
 * judgement about the brief that arrived (ADR 0004), and a passage with no field to go
 * to is SHOWN rather than pushed into whichever field was still empty.
 */
function BriefFileImport({
  profile,
  onImportFile,
  children,
}: {
  profile: BriefProfile
  onImportFile: (file: File, fields: BriefProfile['fields']) => Promise<BriefFileImportOutcome>
  /** The page's other act, which stands in the same row. */
  children: ReactNode
}) {
  const edits = useWrites()
  const [outcome, setOutcome] = useState<BriefFileImportOutcome | null>(null)
  const [running, setRunning] = useState(false)

  // The file dialog opens inside the press, which a browser requires.
  const run = () =>
    void chooseFile(BRIEF_FILES).then(async (file) => {
      if (!file) return
      setRunning(true)
      setOutcome(await onImportFile(file, profile.fields))
      setRunning(false)
    })

  return (
    <div className="br-import">
      <div className="br-import__row">
        {children}
        <button type="button" className="ed-control" {...edits.press(run, running)}>
          {running ? 'Reading…' : 'Fill from a file…'}
        </button>
      </div>
      {outcome && (
        <div className="br-import__result" aria-live="polite">
          {!outcome.ok ? (
            <p className="w-note">{outcome.reason}</p>
          ) : (
            <>
              <p className="w-note">
                {outcome.placed.length === 0
                  ? 'Nothing in that file matched a field here.'
                  : `Filled ${outcome.placed.length === 1 ? '1 field' : `${outcome.placed.length} fields`}: ${apart(outcome.placed.map((row) => row.heading))}.`}
              </p>
              {outcome.left.length > 0 && (
                <p className="w-note">Not brought across: {apart(outcome.left, '; ')}.</p>
              )}
              {outcome.unplaced.length > 0 && (
                <>
                  <p className="w-note">These have no field here. They are yours to place:</p>
                  <ul className="br-import__unplaced">
                    {outcome.unplaced.map((row, index) => (
                      <li key={`${row.heading}-${index}`}>
                        <Words as="b">{row.heading}</Words>
                        {row.reason === 'field-already-written' ? ' — you have already written this field' : ''}
                        <Words as="p">{row.text}</Words>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
