/**
 * Katib core - THE JOB'S OWN FINDINGS (ADR 0193; roadmap M1, M2 and M3).
 *
 * Every check the studio has ever run reads ONE document. That is the right shape for
 * filler words and echoes, and it is the wrong shape for the pain a campaign is built
 * around: one idea has to become thirty assets, and they drift apart from the idea and
 * from each other (`reference/copywriting-studio/01-pains-and-answers.md` section 1, the
 * pain that page names as the one no tool solves). Nothing a single document can see says
 * the proposition changed on Tuesday and eleven assets still carry Monday's.
 *
 * So this module reads the JOB - the source document every asset was cut from, and the
 * assets themselves - and returns findings in exactly the shape `checks.ts` returns: a
 * plainly-labeled observation with a place, never a score, a grade or a verdict (ADR
 * 0004). The Findings panel puts them in the same list beside the rest.
 *
 * WHAT IT OBSERVES, AND WHAT IT REFUSES TO
 *
 * Three readings, each one a FACT about records the writer made by hand:
 *
 *  - A lane the source declares that an asset does not carry. The source's lane sections
 *    (a Message's Pillars) name the ideas the job carries; a section names one by
 *    carrying it as a thread (`Section.threads`, shipped — the Inspector calls it a
 *    KEYWORD, which is the word these findings use, so a writer reads the sentence and
 *    knows the control it names). Two facts follow: an asset that names none of them,
 *    and a lane no asset names.
 *  - A setup nothing pays off, anywhere in the job. A promise's payoff has always been a
 *    section of the SAME document (`StoryPromise.payoffSectionId`); a job whose ad
 *    promises and whose page pays off had no way to say so. `KeptPromise` is that record,
 *    and this reading is what it is for.
 *  - A proof nothing draws on, and an asset that carries a lane and draws on no proof.
 *    "Draws on" is not inferred: it is the birth record ADR 0149 already keeps - this
 *    section was cut from THAT section of the source, with the exact words. A page that
 *    started empty (`Format.targetsStartEmpty`, ADR 0258) has no such record, so nothing is
 *    said of it.
 *
 * What it does NOT do, deliberately: it never reads the prose to decide that a sentence
 * is a claim, that two sentences promise the same thing, or that an asset is off-message.
 * Every one of those is a judgement, and the studio does not make judgements about
 * writing (ADR 0004; ADR 0080's sourcing posture). Every observation here is countable
 * from marks the writer made, and a job where the writer has marked nothing is silent.
 *
 * WHY THE WORDS ARE INPUTS
 *
 * Core does not know what a campaign is, and must not learn: "Pillar", "Proof" and
 * "Message" are a pack's own labels, and a second project type will bring its own
 * (`JobWords`). Which of the three readings a job runs at all is pack data too -
 * `ProjectType.jobObservations` - so a type with no source document to be cut from
 * declares none and this module produces nothing for it (the feature-availability rule,
 * CLAUDE.md; ADR 0002).
 *
 * PURE: no clock, no I/O, no ids minted. The caller loads the job's documents.
 */
import { makeJobFinding, type CheckFinding } from './checks'
import { nameInQuotes } from './deliveredWords'
import { openPromises, type Section, type StudioDocument } from './document'

/** The closed set of job-wide readings. Adding one adds a member here and a pack row. */
export type JobObservationId = 'pillar' | 'payoff' | 'proof'

/**
 * The pack's own words for the three things this module talks about, so no writer-facing
 * sentence here contains a word core invented (ADR 0039 - one word, one thing).
 *
 * They come from data the pack already declares: `lane` and `proof` are the labels of the
 * source Format's `laneRole` and `proofRole` slots, and `source` is its `sourceRoleLabel`
 * - the word the derive menu already says (ADR 0167).
 */
export interface JobWords {
  /** What the job's source document is called: "Message". */
  readonly source: string
  /** The lane slot's own label, singular: "Pillar". */
  readonly lane: string
  /** The proof slot's own label, singular: "Proof". */
  readonly proof: string
}

/** One document of the job, as this module needs to read it. */
export interface JobDocumentInput {
  readonly document: StudioDocument
  /** The title as the tree shows it - the open document's is read live, not from store. */
  readonly title: string
}

export interface JobFindingsInput {
  /** Which readings this project type declares. An empty list means no findings at all. */
  readonly observations: readonly JobObservationId[]
  /** Every document in the job, in the tree's own order, the source among them. */
  readonly documents: readonly JobDocumentInput[]
  /** The one document the assets are cut from, by id. Null when the job has none. */
  readonly sourceDocumentId: string | null
  /** The source Format's lane slot role, when it declares one. */
  readonly laneRole?: string
  /** The source Format's proof slot role, when it declares one. */
  readonly proofRole?: string
  /** The pack's words for the source, the lane and the proof. */
  readonly words: JobWords
  /** The document whose Findings panel is being filled. */
  readonly activeDocumentId: string
}

/** A section's threads, read the way every other reader reads them. */
const threadsOf = (section: Section): string[] => section.threads ?? []

/** The first section of a document - where a finding about the WHOLE document lands. */
const anchorOf = (doc: StudioDocument): Section | undefined => doc.sections[0]

/**
 * The lane names the source declares: the title of each of its lane-role sections, in the
 * source's own order, blank ones dropped and duplicates kept once. A lane is a NAME, so a
 * Pillar the writer has not titled yet declares nothing - silence, not a nag.
 */
function lanesOf(source: StudioDocument, laneRole: string | undefined): string[] {
  if (laneRole === undefined) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const section of source.sections) {
    if (section.role !== laneRole) continue
    const name = section.title.trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    out.push(name)
  }
  return out
}

/** Which sections of the source are its proof, by id. */
function proofSectionIds(source: StudioDocument, proofRole: string | undefined): Set<string> {
  if (proofRole === undefined) return new Set()
  return new Set(source.sections.filter((s) => s.role === proofRole).map((s) => s.id))
}

/** The source sections an asset was cut from - the birth record, read as a set of ids. */
function cutFrom(doc: StudioDocument): Set<string> {
  return new Set(Object.values(doc.sectionLinks ?? {}).map((link) => link.sourceSectionId))
}

/** Does this document name any of the job's lanes? */
function namesALane(doc: StudioDocument, lanes: readonly string[]): boolean {
  if (lanes.length === 0) return false
  const declared = new Set(lanes)
  return doc.sections.some((section) => threadsOf(section).some((t) => declared.has(t)))
}

/** The plural of a slot label, lower-cased, for a sentence that counts them. */
const many = (word: string, count: number): string =>
  count === 1 ? word.toLowerCase() : `${word.toLowerCase()}s`

/**
 * THE READING. Returns the findings for `activeDocumentId` only - the job is read whole,
 * and what it says is reported where the writer is standing.
 */
export function findJobObservations(input: JobFindingsInput): CheckFinding[] {
  const { observations, documents, sourceDocumentId, laneRole, proofRole, words } = input
  // One document is not a job: nothing here can be true of a project holding only its
  // source, and a writer who has not cut anything yet is told nothing.
  if (observations.length === 0 || documents.length < 2) return []

  const active = documents.find((d) => d.document.id === input.activeDocumentId)
  if (!active) return []
  const source = documents.find((d) => d.document.id === sourceDocumentId) ?? null
  const isSource = source !== null && source.document.id === active.document.id
  const assets = documents.filter((d) => d.document.id !== sourceDocumentId)

  const out: CheckFinding[] = []
  const say = (id: JobObservationId, label: string, message: string, anchor: Section | undefined) => {
    if (!anchor) return
    out.push(makeJobFinding(id, label, anchor, message))
  }

  const lanes = source ? lanesOf(source.document, laneRole) : []

  /* The lanes the job declares, and who carries them. */
  if (observations.includes('pillar') && source && lanes.length > 0) {
    if (isSource) {
      // On the source itself: which of its own lanes no asset carries. The finding sits
      // on the lane's own section, because that is the one the writer would open.
      for (const section of source.document.sections) {
        if (section.role !== laneRole) continue
        const name = section.title.trim()
        if (!name) continue
        const carried = assets.some((a) =>
          a.document.sections.some((s) => threadsOf(s).includes(name)),
        )
        if (!carried) {
          say(
            'pillar',
            words.lane,
            `No section in another document names the ${words.lane.toLowerCase()} ${nameInQuotes(name)} as a keyword.`,
            section,
          )
        }
      }
    } else if (!namesALane(active.document, lanes)) {
      say(
        'pillar',
        words.lane,
        lanes.length === 1
          ? `No section in ${nameInQuotes(active.title)} names the ${words.source}'s ${words.lane.toLowerCase()} as a keyword.`
          : `No section in ${nameInQuotes(active.title)} names any of the ${words.source}'s ${lanes.length} ${many(words.lane, lanes.length)} as a keyword.`,
        anchorOf(active.document),
      )
    }
  }

  /* The setups nothing in the job keeps. */
  if (observations.includes('payoff')) {
    const kept = new Set<string>()
    for (const entry of documents) {
      for (const row of entry.document.keptPromises ?? []) {
        kept.add(`${row.sourceDocumentId} ${row.promiseId}`)
      }
    }
    for (const entry of documents) {
      // A document's own open promises are already the Findings panel's Promises rows;
      // what only the job can see is the one made NEXT DOOR that nothing pays off.
      if (entry.document.id === active.document.id) continue
      for (const promise of openPromises(entry.document)) {
        if (kept.has(`${entry.document.id} ${promise.id}`)) continue
        const setup = promise.setupText.trim()
        say(
          'payoff',
          'Payoff',
          setup
            ? `${nameInQuotes(setup)} is set up in ${nameInQuotes(entry.title)} and no document in this project is marked as its payoff.`
            : `A setup in ${nameInQuotes(entry.title)} has no payoff marked in any document of this project.`,
          anchorOf(active.document),
        )
      }
    }
  }

  /* The proof, and what rests on it. */
  if (observations.includes('proof') && source) {
    const proofIds = proofSectionIds(source.document, proofRole)
    if (proofIds.size > 0) {
      if (isSource) {
        const drawnOn = new Set<string>()
        for (const asset of assets) for (const id of cutFrom(asset.document)) drawnOn.add(id)
        for (const section of source.document.sections) {
          // No page holds words cut from the source: there is no record to read (ADR 0258).
          if (drawnOn.size === 0) break
          if (!proofIds.has(section.id) || drawnOn.has(section.id)) continue
          // An empty Proof slot is a slot the writer has not filled, not a proof nobody
          // used. The seeded skeleton must never report itself.
          if (!section.body.trim()) continue
          say(
            'proof',
            words.proof,
            `No other document in this project was cut from the ${words.proof.toLowerCase()} ${nameInQuotes(section.title.trim() || section.body.trim().slice(0, 40))}.`,
            section,
          )
        }
      } else if (namesALane(active.document, lanes)) {
        const here = cutFrom(active.document)
        if (here.size > 0 && ![...proofIds].some((id) => here.has(id))) {
          say(
            'proof',
            words.proof,
            `${nameInQuotes(active.title)} names a ${words.lane.toLowerCase()} and was cut from none of the ${words.source}'s ${words.proof.toLowerCase()}.`,
            anchorOf(active.document),
          )
        }
      }
    }
  }

  return out
}

/** One document of the job that carries a lane, as the reading below returns it. */
export interface LaneCarrier {
  /** The document's id — what a jump needs. */
  readonly documentId: string
  /** Its title as the tree shows it — what a row says. */
  readonly title: string
}

/**
 * THE SAME FACT, READ THE OTHER WAY (ADR 0224).
 *
 * `findJobObservations` reports the ABSENCE: a lane the source declares and no asset
 * carries. A writer standing on a lane section wants the presence — before they rewrite
 * that Pillar or cut it again, which documents already carry it. That is the very
 * relationship `namesALane` computes, asked per lane NAME and answered with the carriers
 * instead of with their absence, so core learns nothing new about campaigns and no record
 * gains a field.
 *
 * Its rules are the shipped reading's own, on purpose:
 *
 *  · A project type that does not declare `'pillar'` gets nothing. Same seam, same data
 *    (`ProjectType.jobObservations`), no second gate.
 *  · A lane is a NAME. A lane the source does not declare — an untitled slot, or a name
 *    that is no lane section's — carries nobody, and says so with an empty list rather
 *    than by searching for it anyway.
 *  · The source is never its own carrier. A lane section TITLES the lane; carrying it is
 *    what another document does, with a keyword (`Section.threads`).
 *  · The job's own order is kept, because that is the order the tree shows.
 *
 * PURE, like the rest of this module: the caller has already loaded the job.
 */
export function findLaneCarriers(input: JobFindingsInput, lane: string): LaneCarrier[] {
  const { observations, documents, sourceDocumentId, laneRole } = input
  if (!observations.includes('pillar')) return []
  const name = lane.trim()
  if (!name) return []
  const source = documents.find((entry) => entry.document.id === sourceDocumentId)
  if (!source || !lanesOf(source.document, laneRole).includes(name)) return []
  return documents
    .filter(
      (entry) =>
        entry.document.id !== sourceDocumentId &&
        entry.document.sections.some((section) => threadsOf(section).includes(name)),
    )
    .map((entry) => ({ documentId: entry.document.id, title: entry.title }))
}
