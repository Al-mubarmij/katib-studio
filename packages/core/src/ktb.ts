/**
 * Katib core — the `.ktb` v1 portable project file (ADR 0012).
 *
 * `.ktb` is a portable project *file* — for save-a-copy / backup / move-between-
 * machines / hand-off / interchange — NEVER the live editing surface (that stays
 * IndexedDB, ADR 0011). v1 is a SINGLE JSON file: zero new dependencies,
 * human-diffable, validated by `ktbFormatVersion`. The v2 ZIP bundle arrives only
 * when binary assets land (Phase 3) and is deliberately OUT OF SCOPE here.
 *
 * PURE: no `Date`, no DOM, no fs. Timestamps and `appVersion` arrive inside the
 * objects; the browser I/O (File System Access / download) is wired in the UI
 * layer later. These functions only turn a bundle into a string and back.
 */
import {
  isValidIsoTimestamp,
  materialPassageLinkIntegrity,
  migrateLegacyMaterial,
  rangeCommentIntegrity,
  breathMarkIntegrity,
  type HeldBeat,
  type LegacyMaterialFields,
  type MaterialFile,
  type MaterialItem,
  type MarkedPassage,
  type MaterialPassageLink,
  type MaterialSource,
  type CommentAuthor,
  type CommentReply,
  type Covered,
  type RangeComment,
  type Section,
  type SectionLink,
  type StoryMotif,
  type StudioDocument,
  type Verdict,
} from './document'
import { questionFields } from './catchUp'
import { isHandOver, isOutPage } from './handOver'
import { readFact } from './projectFacts'
import { goneMaterials, withoutMaterials, type GoneMaterials } from './deleteForGood'
import { isValidBreathPosition, type BreathMark } from './breathMarks'
import {
  foldSectionDeliveries,
  isDeliverablesEmpty,
  type Deliverables,
  type DoNotTranslate,
  type PronunciationTerm,
  type ScreenNote,
  type ShotRow,
} from './documentDeliverables'
import { packagingOption, type Packaging, type PackagingOption } from './packaging'
import { sequenceStepOf } from './sequence'
import { runtimeTargetOf } from './targets'
import { briefOf, isBriefEmpty } from './brief'
import { type SavedLine } from './craft'
import { countedOf, pilesOf } from './count'
import { usualOf } from './lastDay'
import { constraintsOf, obviousTakesOf, sparkOf, worriesOf } from './craftInstruments'
import { type Project } from './project'
import { type DocTakes } from './takes'
import { type DocumentVersion } from './version'
import { type Lineage } from './lineage'
import { isAlsoKey, isCallKey, isPinKey, isTakeKey, isToldKey, isUsualKey } from './pins'
import { type FindingDismissal } from './findingDismissals'
import { durableTextRangeIntegrity } from './textRange'
import { readTextMarks } from './textMarks'
import { readParagraphDirections } from './paragraphDirection'
import { type SectionRead } from './sectionRead'
import { isTranslationsEmpty, translationsOf } from './translations'
import {
  KTB_FORMAT_VERSION,
  KtbFormatError,
  type KtbBundle,
  type KtbCut,
  type KtbMaterialFile,
} from './ktbFormat'
import { isTranslatorNotesEmpty, translatorNotesOf } from './translatorNotes'

export interface MarkedPassageIntegrityIssue {
  index: number
  reason: 'duplicate-id' | 'owner' | 'keywords' | 'range' | 'quote' | 'context' | 'state' | 'timestamp'
}

/** Every structural problem in this document's marked passages — what `.ktb` validation refuses. */
export function markedPassageIntegrity(doc: StudioDocument): MarkedPassageIntegrityIssue[] {
  const issues: MarkedPassageIntegrityIssue[] = []
  const ids = new Set<string>()
  const materials = new Map((doc.materials ?? []).map((item) => [item.id, item]))
  for (const [index, passage] of (doc.markedPassages ?? []).entries()) {
    if (!passage.id?.trim() || ids.has(passage.id)) issues.push({ index, reason: 'duplicate-id' })
    else ids.add(passage.id)
    if (!isValidIsoTimestamp(passage.createdAt)) issues.push({ index, reason: 'timestamp' })
    const words = passage.keywords ?? []
    if (words.length === 0 || words.some((word) => !word.trim()) || new Set(words).size !== words.length) {
      issues.push({ index, reason: 'keywords' })
    }
    const anchor = passage.material
    if (!anchor?.id?.trim() || ids.has(anchor.id)) issues.push({ index, reason: 'duplicate-id' })
    else ids.add(anchor.id)
    const ownerText = materials.get(anchor?.materialId)?.body
    if (ownerText === undefined) issues.push({ index, reason: 'owner' })
    for (const issue of durableTextRangeIntegrity(anchor, ownerText)) {
      issues.push({ index, reason: issue === 'id' ? 'duplicate-id' : issue })
    }
  }
  return issues
}

/**
 * Recursively rebuild `value` with every object's keys sorted, leaving arrays in
 * place (their order is meaningful — documentIds, sections, versions). This makes
 * the serialized output STABLE: two value-equal bundles produce byte-identical
 * text regardless of the order their keys were inserted in — so `.ktb` files diff
 * cleanly.
 */
function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep)
  if (value !== null && typeof value === 'object') {
    const source = value as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(source).sort()) {
      out[key] = sortKeysDeep(source[key])
    }
    return out
  }
  return value
}

/**
 * Serialize a bundle to the `.ktb` v1 file text — deterministic, stable
 * (key-sorted) and pretty-printed with a 2-space indent. Pure: no clock, no I/O.
 */
export function serializeKtb(bundle: KtbBundle): string {
  return JSON.stringify(sortKeysDeep(bundle), null, 2)
}

/** True for a plain (non-array, non-null) object. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function invalidArchiveField(path: string): never {
  throw new KtbFormatError(`Invalid .ktb file: "${path}" has an invalid shape.`)
}

function requiredString(value: unknown, path: string): string {
  if (typeof value !== 'string') invalidArchiveField(path)
  return value
}

function optionalString(value: unknown, path: string): string | undefined {
  if (value === undefined) return undefined
  return requiredString(value, path)
}

/**
 * Validate a document's packaging record (ADR 0024). Strict about SHAPE — an option
 * is `{ id, text }` with a non-empty unique id, and every text field is a string —
 * because a malformed record read straight into the UI would be a broken panel.
 *
 * Deliberately NOT strict about a chapter label whose section is no longer in the
 * document: unlike a comment anchor, an orphan label is inert (nothing renders it,
 * nothing points at it) and dropping it would quietly destroy a line the writer
 * typed if the archive ever travels back. Shape is validated; content is kept.
 */
function parsePackaging(value: unknown, path: string): Packaging | undefined {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const ids = new Set<string>()
  const parseOptions = (raw: unknown, listPath: string): PackagingOption[] => {
    if (raw === undefined) return []
    if (!Array.isArray(raw)) invalidArchiveField(listPath)
    return raw.map((option, index) => {
      const optionPath = `${listPath}[${index}]`
      if (!isPlainObject(option)) invalidArchiveField(optionPath)
      const id = requiredString(option.id, `${optionPath}.id`)
      if (ids.has(id)) invalidArchiveField(`${optionPath}.id`)
      ids.add(id)
      if (typeof option.text !== 'string') invalidArchiveField(`${optionPath}.text`)
      return packagingOption(id, option.text, option.test)
    })
  }
  const titles = parseOptions(value.titles, `${path}.titles`)
  const thumbnailTexts = parseOptions(value.thumbnailTexts, `${path}.thumbnailTexts`)
  const text = (raw: unknown, field: string): string => {
    if (raw === undefined) return ''
    if (typeof raw !== 'string') invalidArchiveField(`${path}.${field}`)
    return raw
  }
  const packaging: Packaging = {
    titles,
    thumbnailTexts,
    description: text(value.description, 'description'),
    tags: text(value.tags, 'tags'),
    pinnedComment: text(value.pinnedComment, 'pinnedComment'),
  }
  // A primary mark must name an option that is really in its own list; anything else
  // would restore a chosen line that does not exist.
  const primary = (raw: unknown, options: PackagingOption[], field: string): string | undefined => {
    if (raw === undefined) return undefined
    const id = requiredString(raw, `${path}.${field}`)
    if (!options.some((option) => option.id === id)) invalidArchiveField(`${path}.${field}`)
    return id
  }
  const primaryTitleId = primary(value.primaryTitleId, titles, 'primaryTitleId')
  if (primaryTitleId !== undefined) packaging.primaryTitleId = primaryTitleId
  const primaryThumbnailTextId = primary(
    value.primaryThumbnailTextId,
    thumbnailTexts,
    'primaryThumbnailTextId',
  )
  if (primaryThumbnailTextId !== undefined) packaging.primaryThumbnailTextId = primaryThumbnailTextId
  if (value.chapterLabels !== undefined) {
    const labelsPath = `${path}.chapterLabels`
    if (!isPlainObject(value.chapterLabels)) invalidArchiveField(labelsPath)
    const labels: Record<string, string> = {}
    for (const [sectionId, label] of Object.entries(value.chapterLabels)) {
      if (typeof label !== 'string') invalidArchiveField(`${labelsPath}.${sectionId}`)
      labels[sectionId] = label
    }
    if (Object.keys(labels).length > 0) packaging.chapterLabels = labels
  }
  // The sponsor-disclosure fields (P5, ADR 0080) — same keyed-bag shape as
  // `chapterLabels`, since the keys are the destination profile's own field ids.
  if (value.sponsor !== undefined) {
    const sponsorPath = `${path}.sponsor`
    if (!isPlainObject(value.sponsor)) invalidArchiveField(sponsorPath)
    const sponsor: Record<string, string> = {}
    for (const [fieldId, text] of Object.entries(value.sponsor)) {
      if (typeof text !== 'string') invalidArchiveField(`${sponsorPath}.${fieldId}`)
      sponsor[fieldId] = text
    }
    if (Object.keys(sponsor).length > 0) packaging.sponsor = sponsor
  }
  // The premiere moment (ADR 0144) — a plain string, exactly as the date-time control
  // produced it. Named here for the same reason every field above is: this function
  // builds the record from scratch, so an unparsed field is a field the file drops.
  const premiereAt = text(value.premiereAt, 'premiereAt').trim()
  if (premiereAt) packaging.premiereAt = premiereAt
  const empty =
    titles.length === 0 &&
    thumbnailTexts.length === 0 &&
    packaging.description === '' &&
    packaging.tags === '' &&
    packaging.pinnedComment === '' &&
    packaging.chapterLabels === undefined &&
    packaging.sponsor === undefined &&
    packaging.premiereAt === undefined
  return empty ? undefined : packaging
}

/**
 * Validate a document's deliverables record (ADR 0025). The same posture as
 * `parsePackaging`: strict about SHAPE, because a malformed record read straight into
 * the UI is a broken panel — and deliberately tolerant about a section-keyed row whose
 * section is no longer here, because an orphan row is inert and dropping it would
 * quietly destroy words the writer typed if the archive ever travels back.
 *
 * Screen-note ANCHORS are the exception, and are validated like a comment's: their
 * section must exist, their ids must be unique, and an anchor that says it is
 * `attached` must really match the text it claims. An anchor that lies is not inert —
 * it would point a quote card at the wrong words.
 */
function parseDeliverables(
  value: unknown,
  path: string,
  sections: readonly Section[],
): Deliverables | undefined {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const next: Deliverables = {}
  const sectionById = new Map(sections.map((section) => [section.id, section]))

  const parseKeyed = <T>(
    raw: unknown,
    keyedPath: string,
    read: (item: Record<string, unknown>, itemPath: string) => T,
  ): Record<string, T> | undefined => {
    if (raw === undefined) return undefined
    if (!isPlainObject(raw)) invalidArchiveField(keyedPath)
    const out: Record<string, T> = {}
    for (const [sectionId, item] of Object.entries(raw)) {
      const itemPath = `${keyedPath}.${sectionId}`
      if (!sectionId.trim() || !isPlainObject(item)) invalidArchiveField(itemPath)
      out[sectionId] = read(item, itemPath)
    }
    return Object.keys(out).length > 0 ? out : undefined
  }
  const text = (raw: unknown, textPath: string): string => {
    if (raw === undefined) return ''
    if (typeof raw !== 'string') invalidArchiveField(textPath)
    return raw
  }
  const parseKeyedText = (raw: unknown, keyedPath: string): Record<string, string> | undefined => {
    if (raw === undefined) return undefined
    if (!isPlainObject(raw)) invalidArchiveField(keyedPath)
    const out: Record<string, string> = {}
    for (const [sectionId, item] of Object.entries(raw)) {
      const itemPath = `${keyedPath}.${sectionId}`
      const value = text(item, itemPath).trim()
      if (!sectionId.trim() || !value) invalidArchiveField(itemPath)
      out[sectionId] = value
    }
    return Object.keys(out).length > 0 ? out : undefined
  }

  // Shot rows are ANCHORED since the ADR 0025 addendum — validated like a screen note's
  // anchor (its section must exist; its ids must be unique; an anchor claiming `attached`
  // must really match its text).
  if (value.shots !== undefined) {
    const shotsPath = `${path}.shots`
    if (!Array.isArray(value.shots)) invalidArchiveField(shotsPath)
    const shotIds = new Set<string>()
    const shots: ShotRow[] = value.shots.map((record, index) => {
      const rowPath = `${shotsPath}[${index}]`
      if (!isPlainObject(record) || !isPlainObject(record.anchor)) invalidArchiveField(rowPath)
      const id = requiredString(record.id, `${rowPath}.id`)
      if (!id.trim() || shotIds.has(id)) invalidArchiveField(`${rowPath}.id`)
      shotIds.add(id)
      const anchor = parseDurableRange(record.anchor, `${rowPath}.anchor`)
      if (shotIds.has(anchor.id)) invalidArchiveField(`${rowPath}.anchor.id`)
      shotIds.add(anchor.id)
      const sectionId = requiredString(record.anchor.sectionId, `${rowPath}.anchor.sectionId`)
      const section = sectionById.get(sectionId)
      if (!section) invalidArchiveField(`${rowPath}.anchor.sectionId`)
      if (
        anchor.state === 'attached' &&
        (anchor.end > section.body.length || section.body.slice(anchor.start, anchor.end) !== anchor.quote)
      ) invalidArchiveField(`${rowPath}.anchor`)
      const createdAt = requiredString(record.createdAt, `${rowPath}.createdAt`)
      if (!isValidIsoTimestamp(createdAt)) invalidArchiveField(`${rowPath}.createdAt`)
      const row: ShotRow = {
        id,
        anchor: { ...anchor, sectionId },
        visual: text(record.visual, `${rowPath}.visual`),
        footageType: text(record.footageType, `${rowPath}.footageType`),
        source: text(record.source, `${rowPath}.source`),
        notes: text(record.notes, `${rowPath}.notes`),
        createdAt,
      }
      // The row's own delivery mark (`FR-U264`, ADR 0058). `text` reads an absent
      // field as '', so an archive written before the field validates unchanged.
      const delivery = text(record.delivery, `${rowPath}.delivery`).trim()
      if (delivery) row.delivery = delivery
      const speaker = text(record.speaker, `${rowPath}.speaker`).trim()
      if (speaker) row.speaker = speaker
      return row
    })
    if (shots.length > 0) next.shots = shots
  }

  // BOTH delivery shapes are accepted; only the new one is ever written back. An
  // archive from before ADR 0058 carries the per-section `deliveries` map — still
  // validated as strictly as it always was (a malformed field is refused, same as any
  // other), then FOLDED onto that section's rows that lack their own value, the same
  // lossless read `deliverablesOf` makes. The map itself never lands on the record,
  // so serializing writes the new shape.
  const deliveries = parseKeyedText(value.deliveries, `${path}.deliveries`)
  if (deliveries && next.shots) next.shots = foldSectionDeliveries(next.shots, deliveries)

  // `title` and `coverLine` arrived with ADR 0030. `text` reads an ABSENT field as '',
  // so an archive written by an older build still validates and reads back with those
  // two simply unset — which is what they mean.
  const shorts = parseKeyed(value.shorts, `${path}.shorts`, (item, itemPath) => ({
    title: text(item.title, `${itemPath}.title`),
    hook: text(item.hook, `${itemPath}.hook`),
    coverLine: text(item.coverLine, `${itemPath}.coverLine`),
    caption: text(item.caption, `${itemPath}.caption`),
  }))
  if (shorts) next.shorts = shorts

  // The teaser post (ADR 0144) — ONE record for the whole document, so it is not keyed
  // and there is no section to check it against. Same posture as everything above:
  // strict about SHAPE (a non-object, or a field that is not a string, is refused), and
  // an absent field reads as '' so an archive written before this feature validates
  // unchanged. Named HERE because this function builds `next` from scratch: a field
  // nobody parses is a field the file silently drops (caught by ktb.test.ts).
  if (value.teaser !== undefined) {
    const teaserPath = `${path}.teaser`
    if (!isPlainObject(value.teaser)) invalidArchiveField(teaserPath)
    const teaser = {
      picture: text(value.teaser.picture, `${teaserPath}.picture`),
      caption: text(value.teaser.caption, `${teaserPath}.caption`),
    }
    if (teaser.picture.trim() || teaser.caption.trim()) next.teaser = teaser
  }

  if (value.screenNotes !== undefined) {
    const notesPath = `${path}.screenNotes`
    if (!Array.isArray(value.screenNotes)) invalidArchiveField(notesPath)
    const ids = new Set<string>()
    const notes: ScreenNote[] = value.screenNotes.map((record, index) => {
      const notePath = `${notesPath}[${index}]`
      if (!isPlainObject(record) || !isPlainObject(record.anchor)) invalidArchiveField(notePath)
      const id = requiredString(record.id, `${notePath}.id`)
      if (!id.trim() || ids.has(id)) invalidArchiveField(`${notePath}.id`)
      ids.add(id)
      const anchor = parseDurableRange(record.anchor, `${notePath}.anchor`)
      if (ids.has(anchor.id)) invalidArchiveField(`${notePath}.anchor.id`)
      ids.add(anchor.id)
      const sectionId = requiredString(record.anchor.sectionId, `${notePath}.anchor.sectionId`)
      const section = sectionById.get(sectionId)
      if (!section) invalidArchiveField(`${notePath}.anchor.sectionId`)
      if (
        anchor.state === 'attached' &&
        (anchor.end > section.body.length || section.body.slice(anchor.start, anchor.end) !== anchor.quote)
      ) invalidArchiveField(`${notePath}.anchor`)
      const kind = record.kind
      if (kind !== 'lower-third' && kind !== 'quote-card') invalidArchiveField(`${notePath}.kind`)
      const createdAt = requiredString(record.createdAt, `${notePath}.createdAt`)
      if (!isValidIsoTimestamp(createdAt)) invalidArchiveField(`${notePath}.createdAt`)
      const note: ScreenNote = {
        id,
        kind,
        anchor: { ...anchor, sectionId },
        primary: text(record.primary, `${notePath}.primary`),
        secondary: text(record.secondary, `${notePath}.secondary`),
        createdAt,
      }
      // A quote card's authored text (de-personalization #5): read TOLERANTLY, an absent or
      // non-string value is an empty card. Quote-card-only, so a lower third carrying it is
      // read past — the same fold `readScreenNotes` makes.
      if (kind === 'quote-card' && typeof record.quoteText === 'string' && record.quoteText) {
        note.quoteText = record.quoteText
      }
      // The authored hold (ADR 0078). Validated as STRICTLY as a held beat's `durationSeconds`
      // — an ABSENT field is fine (fall back to the pack default), but a PRESENT one must be a
      // finite positive number, because a stored graphic hold that is 0, negative or NaN is a
      // damaged record, not "no hold". Residue-free: only a real value lands on the note.
      if (record.holdSeconds !== undefined) {
        if (
          typeof record.holdSeconds !== 'number' ||
          !Number.isFinite(record.holdSeconds) ||
          record.holdSeconds <= 0
        ) invalidArchiveField(`${notePath}.holdSeconds`)
        note.holdSeconds = record.holdSeconds
      }
      return note
    })
    if (notes.length > 0) next.screenNotes = notes
  }

  if (value.terms !== undefined) {
    const termsPath = `${path}.terms`
    if (!Array.isArray(value.terms)) invalidArchiveField(termsPath)
    const ids = new Set<string>()
    const terms: PronunciationTerm[] = value.terms.map((record, index) => {
      const termPath = `${termsPath}[${index}]`
      if (!isPlainObject(record)) invalidArchiveField(termPath)
      const id = requiredString(record.id, `${termPath}.id`)
      if (!id.trim() || ids.has(id)) invalidArchiveField(`${termPath}.id`)
      ids.add(id)
      const term: PronunciationTerm = {
        id,
        term: text(record.term, `${termPath}.term`),
        respelling: text(record.respelling, `${termPath}.respelling`),
      }
      const ipa = text(record.ipa, `${termPath}.ipa`).trim()
      if (ipa) term.ipa = ipa
      const transliteration = text(record.transliteration, `${termPath}.transliteration`).trim()
      if (transliteration) term.transliteration = transliteration
      const variant = text(record.variant, `${termPath}.variant`).trim()
      if (variant) term.variant = variant
      // The optional first-mention anchor (ADR 0073) — validated like a screen note's when
      // present: its section must exist, its id must be unique, and an anchor claiming
      // `attached` must really match the words it names. An anchor that lies would draw the
      // pronouncer over the wrong word.
      if (record.anchor !== undefined) {
        if (!isPlainObject(record.anchor)) invalidArchiveField(`${termPath}.anchor`)
        const anchor = parseDurableRange(record.anchor, `${termPath}.anchor`)
        if (ids.has(anchor.id)) invalidArchiveField(`${termPath}.anchor.id`)
        ids.add(anchor.id)
        const sectionId = requiredString(record.anchor.sectionId, `${termPath}.anchor.sectionId`)
        const section = sectionById.get(sectionId)
        if (!section) invalidArchiveField(`${termPath}.anchor.sectionId`)
        if (
          anchor.state === 'attached' &&
          (anchor.end > section.body.length || section.body.slice(anchor.start, anchor.end) !== anchor.quote)
        ) invalidArchiveField(`${termPath}.anchor`)
        term.anchor = { ...anchor, sectionId }
      }
      return term
    })
    if (terms.length > 0) next.terms = terms
  }

  // Do-not-translate marks are ANCHORED (LEX-037, ADR 0072) — validated like a screen
  // note's anchor: their section must exist, their ids (mark and anchor) must be unique,
  // and an anchor claiming `attached` must really match the phrase it names. An anchor
  // that lies would keep the wrong words verbatim.
  if (value.doNotTranslate !== undefined) {
    const dntPath = `${path}.doNotTranslate`
    if (!Array.isArray(value.doNotTranslate)) invalidArchiveField(dntPath)
    const ids = new Set<string>()
    const marks: DoNotTranslate[] = value.doNotTranslate.map((record, index) => {
      const markPath = `${dntPath}[${index}]`
      if (!isPlainObject(record) || !isPlainObject(record.anchor)) invalidArchiveField(markPath)
      const id = requiredString(record.id, `${markPath}.id`)
      if (!id.trim() || ids.has(id)) invalidArchiveField(`${markPath}.id`)
      ids.add(id)
      const anchor = parseDurableRange(record.anchor, `${markPath}.anchor`)
      if (ids.has(anchor.id)) invalidArchiveField(`${markPath}.anchor.id`)
      ids.add(anchor.id)
      const sectionId = requiredString(record.anchor.sectionId, `${markPath}.anchor.sectionId`)
      const section = sectionById.get(sectionId)
      if (!section) invalidArchiveField(`${markPath}.anchor.sectionId`)
      if (
        anchor.state === 'attached' &&
        (anchor.end > section.body.length || section.body.slice(anchor.start, anchor.end) !== anchor.quote)
      ) invalidArchiveField(`${markPath}.anchor`)
      const createdAt = requiredString(record.createdAt, `${markPath}.createdAt`)
      if (!isValidIsoTimestamp(createdAt)) invalidArchiveField(`${markPath}.createdAt`)
      return { id, anchor: { ...anchor, sectionId }, createdAt }
    })
    if (marks.length > 0) next.doNotTranslate = marks
  }

  return isDeliverablesEmpty(next) ? undefined : next
}

function parseHeldBeats(
  value: unknown,
  path: string,
  ownedSectionIds: ReadonlySet<string>,
): HeldBeat[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const ids = new Set<string>()
  return value.map((record, index) => {
    const beatPath = `${path}[${index}]`
    if (!isPlainObject(record)) invalidArchiveField(beatPath)
    const id = requiredString(record.id, `${beatPath}.id`)
    if (id.trim().length === 0 || ids.has(id)) invalidArchiveField(`${beatPath}.id`)
    ids.add(id)
    const sectionId = requiredString(record.sectionId, `${beatPath}.sectionId`)
    if (!ownedSectionIds.has(sectionId)) invalidArchiveField(`${beatPath}.sectionId`)
    const durationSeconds = record.durationSeconds
    if (
      typeof durationSeconds !== 'number' ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0
    ) invalidArchiveField(`${beatPath}.durationSeconds`)
    const createdAt = requiredString(record.createdAt, `${beatPath}.createdAt`)
    if (!isValidIsoTimestamp(createdAt)) invalidArchiveField(`${beatPath}.createdAt`)
    const intention = optionalString(record.intention, `${beatPath}.intention`)
    if (intention !== undefined && intention.trim().length === 0) {
      invalidArchiveField(`${beatPath}.intention`)
    }
    return {
      id,
      sectionId,
      durationSeconds,
      ...(intention === undefined ? {} : { intention }),
      createdAt,
    }
  })
}

/** The people a comment or a reply mentions (S-9): each one kept when it is whole. */
function parseCommentPeople(value: unknown): CommentAuthor[] | undefined {
  if (!Array.isArray(value)) return undefined
  const people = value
    .filter((person): person is { id: string; name: string } => isPlainObject(person) && typeof person.id === 'string' && typeof person.name === 'string')
    .map((person) => ({ id: person.id, name: person.name }))
  return people.length > 0 ? people : undefined
}

/** A comment's replies (S-9), each with its own id, a text and its two times. */
function parseCommentReplies(value: unknown, path: string): CommentReply[] {
  if (!Array.isArray(value)) invalidArchiveField(path)
  const ids = new Set<string>()
  return value.map((record, index) => {
    const replyPath = `${path}[${index}]`
    if (!isPlainObject(record)) invalidArchiveField(replyPath)
    const id = requiredString(record.id, `${replyPath}.id`)
    if (!id.trim() || ids.has(id)) invalidArchiveField(`${replyPath}.id`)
    ids.add(id)
    const body = requiredString(record.body, `${replyPath}.body`)
    if (!body.trim()) invalidArchiveField(`${replyPath}.body`)
    const createdAt = requiredString(record.createdAt, `${replyPath}.createdAt`)
    const updatedAt = requiredString(record.updatedAt, `${replyPath}.updatedAt`)
    if (!isValidIsoTimestamp(createdAt) || !isValidIsoTimestamp(updatedAt)) invalidArchiveField(`${replyPath}.updatedAt`)
    const author = isPlainObject(record.author) && typeof record.author.id === 'string' && typeof record.author.name === 'string'
      ? { author: { id: record.author.id, name: record.author.name } }
      : {}
    const mentions = parseCommentPeople(record.mentions)
    return { id, body, createdAt, updatedAt, ...author, ...(mentions ? { mentions } : {}) }
  })
}

function parseVerdict(value: unknown): Verdict | undefined {
  if (!isPlainObject(value) || (value.said !== 'approved' && value.said !== 'change') || !Array.isArray(value.covers)) return undefined
  const covers: Covered[] = []
  for (const one of value.covers) {
    if (!isPlainObject(one) || typeof one.id !== 'string' || typeof one.title !== 'string' || typeof one.body !== 'string') return undefined
    covers.push({ id: one.id, title: one.title, body: one.body })
  }
  const pictures = (Array.isArray(value.pictures) ? value.pictures : []).flatMap((one: unknown) => (isPlainObject(one) && typeof one.on === 'string' && typeof one.key === 'string' ? [{ on: one.on, key: one.key }] : []))
  return { said: value.said, ...(value.whole === true ? { whole: true } : {}), covers, ...(pictures.length > 0 && { pictures }) }
}

function parseRangeComments(value: unknown, path: string, sections: readonly Section[]): RangeComment[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const commentIds = new Set<string>()
  const anchorIds = new Set<string>()
  const sectionById = new Map(sections.map((section) => [section.id, section]))
  const comments: RangeComment[] = value.map((record, index) => {
    const commentPath = `${path}[${index}]`
    if (!isPlainObject(record) || !isPlainObject(record.anchor)) invalidArchiveField(commentPath)
    const id = requiredString(record.id, `${commentPath}.id`)
    const anchorId = requiredString(record.anchor.id, `${commentPath}.anchor.id`)
    if (!id.trim() || commentIds.has(id)) invalidArchiveField(`${commentPath}.id`)
    if (!anchorId.trim() || anchorIds.has(anchorId)) invalidArchiveField(`${commentPath}.anchor.id`)
    commentIds.add(id); anchorIds.add(anchorId)
    const sectionId = requiredString(record.anchor.sectionId, `${commentPath}.anchor.sectionId`)
    const section = sectionById.get(sectionId)
    if (!section) invalidArchiveField(`${commentPath}.anchor.sectionId`)
    const start = record.anchor.start
    const end = record.anchor.end
    const quote = requiredString(record.anchor.quote, `${commentPath}.anchor.quote`)
    const prefix = requiredString(record.anchor.prefix, `${commentPath}.anchor.prefix`)
    const suffix = requiredString(record.anchor.suffix, `${commentPath}.anchor.suffix`)
    const rawAnchorState = record.anchor.state
    if (!Number.isInteger(start) || !Number.isInteger(end) || (start as number) < 0 || (end as number) <= (start as number) || (end as number) - (start as number) !== quote.length || !quote || prefix.length > 32 || suffix.length > 32 || (rawAnchorState !== 'attached' && rawAnchorState !== 'detached')) invalidArchiveField(`${commentPath}.anchor`)
    const anchorState: RangeComment['anchor']['state'] = rawAnchorState
    if (anchorState === 'attached' && ((end as number) > section.body.length || section.body.slice(start as number, end as number) !== quote)) invalidArchiveField(`${commentPath}.anchor`)
    const rawState = record.state
    if (rawState !== 'open' && rawState !== 'resolved') invalidArchiveField(`${commentPath}.state`)
    const state: RangeComment['state'] = rawState
    const createdAt = requiredString(record.createdAt, `${commentPath}.createdAt`)
    const updatedAt = requiredString(record.updatedAt, `${commentPath}.updatedAt`)
    if (!isValidIsoTimestamp(createdAt) || !isValidIsoTimestamp(updatedAt)) invalidArchiveField(`${commentPath}.updatedAt`)
    const body = requiredString(record.body, `${commentPath}.body`)
    if (!body.trim()) invalidArchiveField(`${commentPath}.body`)
    // Who wrote it, in a shared project (S-6b): kept when the file carries it whole.
    const author = isPlainObject(record.author) && typeof record.author.id === 'string' && typeof record.author.name === 'string'
      ? { author: { id: record.author.id, name: record.author.name } }
      : {}
    // Whom it mentions and its replies (S-9): the people kept when each is whole; every reply
    // checked as the comment is, since a reply is the writing of the person who made it.
    const mentions = parseCommentPeople(record.mentions)
    const replies = record.replies === undefined ? undefined : parseCommentReplies(record.replies, `${commentPath}.replies`)
    // The sent page it came from (ADR 0235 L-3): kept when the file carries it whole.
    const fromSentPage = isPlainObject(record.fromSentPage) && typeof record.fromSentPage.id === 'string' && typeof record.fromSentPage.forWhom === 'string'
      ? { fromSentPage: { id: record.fromSentPage.id, forWhom: record.fromSentPage.forWhom } }
      : {}
    // The answer it is (ADR 0259 point 3), and the picture it is on: kept when each is whole.
    const verdict = parseVerdict(record.verdict)
    const picture = isPlainObject(record.material) && typeof record.material.materialId === 'string' ? { material: { materialId: record.material.materialId } } : {}
    return {
      id, anchor: { id: anchorId, sectionId, start: start as number, end: end as number, quote, prefix, suffix, state: anchorState }, body, state, createdAt, updatedAt, ...author,
      ...(mentions ? { mentions } : {}),
      ...(replies && replies.length > 0 ? { replies } : {}),
      ...questionFields(record),
      ...fromSentPage,
      ...(verdict ? { verdict, ...picture, ...(record.awaitsStage === true && { awaitsStage: true as const }) } : {}),
    }
  })
  const validationDoc: StudioDocument = {
    id: 'range-validation', title: '', formatId: '', status: 'draft', sections: [...sections],
    comments, createdAt: '1970-01-01T00:00:00.000Z', updatedAt: '1970-01-01T00:00:00.000Z',
  }
  if (rangeCommentIntegrity(validationDoc).length > 0) invalidArchiveField(path)
  return comments
}

/** Breath marks (ADR 0091 piece 2) — a plain grapheme-snapped offset, not a `DurableTextRange`. */
function parseBreathMarks(value: unknown, path: string, sections: readonly Section[]): BreathMark[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const ids = new Set<string>()
  const sectionById = new Map(sections.map((section) => [section.id, section]))
  return value.map((record, index) => {
    const markPath = `${path}[${index}]`
    if (!isPlainObject(record)) invalidArchiveField(markPath)
    const id = requiredString(record.id, `${markPath}.id`)
    if (!id.trim() || ids.has(id)) invalidArchiveField(`${markPath}.id`)
    ids.add(id)
    const sectionId = requiredString(record.sectionId, `${markPath}.sectionId`)
    const section = sectionById.get(sectionId)
    if (!section) invalidArchiveField(`${markPath}.sectionId`)
    const position = record.position
    if (typeof position !== 'number' || !isValidBreathPosition(section.body, position)) {
      invalidArchiveField(`${markPath}.position`)
    }
    return { id, sectionId, position: position as number }
  })
}

function parseDurableRange(value: unknown, path: string): Omit<RangeComment['anchor'], 'sectionId'> {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const id = requiredString(value.id, `${path}.id`)
  const start = value.start
  const end = value.end
  const quote = requiredString(value.quote, `${path}.quote`)
  const prefix = requiredString(value.prefix, `${path}.prefix`)
  const suffix = requiredString(value.suffix, `${path}.suffix`)
  const state = value.state
  if (
    !id.trim() || !Number.isInteger(start) || !Number.isInteger(end) || (start as number) < 0 ||
    (end as number) <= (start as number) || (end as number) - (start as number) !== quote.length ||
    !quote || prefix.length > 32 || suffix.length > 32 ||
    (state !== 'attached' && state !== 'detached')
  ) invalidArchiveField(path)
  return { id, start: start as number, end: end as number, quote, prefix, suffix, state }
}

/** A quote's translations and what was attested of them (ADR 0257 VD-6), read by `translationsOfQuote`,
 *  which leaves a damaged one out. */
const quoteTranslationFields = (record: Record<string, unknown>): Partial<MaterialPassageLink> =>
  Object.fromEntries(Object.entries(record).filter(([key]) => /^(?:translation|attested):/.test(key))) as Partial<MaterialPassageLink>

function parsePassageLinks(
  value: unknown,
  path: string,
  sections: readonly Section[],
  materials: readonly MaterialItem[],
  ownersRequired = true,
): MaterialPassageLink[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const links = value.map((record, index): MaterialPassageLink => {
    const linkPath = `${path}[${index}]`
    if (!isPlainObject(record) || !isPlainObject(record.material) || !isPlainObject(record.manuscript)) invalidArchiveField(linkPath)
    return {
      id: requiredString(record.id, `${linkPath}.id`),
      material: {
        ...parseDurableRange(record.material, `${linkPath}.material`),
        materialId: requiredString(record.material.materialId, `${linkPath}.material.materialId`),
      },
      manuscript: {
        ...parseDurableRange(record.manuscript, `${linkPath}.manuscript`),
        sectionId: requiredString(record.manuscript.sectionId, `${linkPath}.manuscript.sectionId`),
      },
      createdAt: requiredString(record.createdAt, `${linkPath}.createdAt`),
      ...(record.exact === true ? { exact: true } : {}),
      ...(typeof record.edited === 'string' ? { edited: record.edited } : {}),
      ...quoteTranslationFields(record),
    }
  })
  const validation: StudioDocument = {
    id: 'passage-validation', title: '', formatId: '', status: 'draft',
    sections: [...sections], materials: [...materials], passageLinks: links,
    createdAt: '1970-01-01T00:00:00.000Z', updatedAt: '1970-01-01T00:00:00.000Z',
  }
  if (ownersRequired) {
    if (materialPassageLinkIntegrity(validation).length > 0) invalidArchiveField(path)
  } else {
    const ids = new Set<string>()
    for (const link of links) {
      if (!isValidIsoTimestamp(link.createdAt)) invalidArchiveField(path)
      for (const id of [link.id, link.material.id, link.manuscript.id]) {
        if (!id.trim() || ids.has(id)) invalidArchiveField(path)
        ids.add(id)
      }
      if (durableTextRangeIntegrity(link.material).length > 0 || durableTextRangeIntegrity(link.manuscript).length > 0) invalidArchiveField(path)
    }
  }
  return links
}

/**
 * The marked passages of one document (ADR 0228), read exactly as the passage links
 * above are: every field required, every anchor checked against the Material it points
 * into, and the keyword list refused when it is empty, blank or repeated — a mark with
 * no keyword says nothing, and the live record can never hold one.
 */
function parseMarkedPassages(
  value: unknown,
  path: string,
  materials: readonly MaterialItem[],
): MarkedPassage[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const passages = value.map((record, index): MarkedPassage => {
    const passagePath = `${path}[${index}]`
    if (!isPlainObject(record) || !isPlainObject(record.material) || !Array.isArray(record.keywords)) {
      invalidArchiveField(passagePath)
    }
    return {
      id: requiredString(record.id, `${passagePath}.id`),
      material: {
        ...parseDurableRange(record.material, `${passagePath}.material`),
        materialId: requiredString(record.material.materialId, `${passagePath}.material.materialId`),
      },
      keywords: record.keywords.map((keyword: unknown, at: number) =>
        requiredString(keyword, `${passagePath}.keywords[${at}]`),
      ),
      createdAt: requiredString(record.createdAt, `${passagePath}.createdAt`),
    }
  })
  const validation: StudioDocument = {
    id: 'marked-passage-validation', title: '', formatId: '', status: 'draft',
    sections: [], materials: [...materials], markedPassages: passages,
    createdAt: '1970-01-01T00:00:00.000Z', updatedAt: '1970-01-01T00:00:00.000Z',
  }
  if (markedPassageIntegrity(validation).length > 0) invalidArchiveField(path)
  return passages
}

/** One exact record shape, shared by live imported documents and History snapshots. */
function parseImportRecord(value: unknown, path: string): NonNullable<StudioDocument['importRecord']> {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const kind = value.kind
  const sourceTrail = value.sourceTrail
  const sourceFormat = value.sourceFormat
  if (
    kind !== 'back-catalogue' ||
    sourceTrail !== 'unknown' ||
    (sourceFormat !== 'txt' && sourceFormat !== 'markdown' && sourceFormat !== 'docx')
  ) {
    invalidArchiveField(path)
  }
  return {
    kind,
    sourceTrail,
    sourceFormat,
    originalFilename: requiredString(value.originalFilename, `${path}.originalFilename`),
    importedAt: requiredString(value.importedAt, `${path}.importedAt`),
  }
}

function parseSection(value: unknown, path: string): Section {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const section: Section = {
    id: requiredString(value.id, `${path}.id`),
    title: requiredString(value.title, `${path}.title`),
    body: requiredString(value.body, `${path}.body`),
  }
  const role = optionalString(value.role, `${path}.role`)
  if (role !== undefined) section.role = role
  // The rung this block is written for (ADR 0216), read exactly as `role` is: a plain
  // string, kept as written. A rung id THIS build does not know is left where it is
  // rather than dropped — an archive written by a later build carries marks this one has
  // never heard of, and rewriting it would silently delete the writer's decision.
  const stage = optionalString(value.stage, `${path}.stage`)
  if (stage !== undefined) section.stage = stage
  if (value.threads !== undefined) {
    if (!Array.isArray(value.threads) || !value.threads.every((thread) => typeof thread === 'string')) {
      invalidArchiveField(`${path}.threads`)
    }
    section.threads = [...value.threads]
  }
  if (value.reel !== undefined) {
    if (value.reel !== true) invalidArchiveField(`${path}.reel`)
    section.reel = true
  }
  const intention = optionalString(value.intention, `${path}.intention`)
  if (intention !== undefined) section.intention = intention
  const obstacle = optionalString(value.obstacle, `${path}.obstacle`)
  if (obstacle !== undefined) section.obstacle = obstacle
  // What the next person needs to know to build it (ADR 0195), as it was typed.
  const handoffNote = optionalString(value.handoffNote, `${path}.handoffNote`)
  if (handoffNote !== undefined) section.handoffNote = handoffNote
  // The writer's formatting (ADR 0035), read through `readTextMarks` — the SAME tolerant
  // reader the live document uses, rather than a second, differently strict copy of it.
  // It clamps every span inside this body, snaps it to whole graphemes and drops what is
  // left of nothing, so a hand-edited archive cannot produce an out-of-range offset. A
  // section with no formatting writes no key, so an older file round-trips unchanged.
  if (value.marks !== undefined) {
    if (!Array.isArray(value.marks)) invalidArchiveField(`${path}.marks`)
    const marks = readTextMarks(value.marks, section.body)
    if (marks.length > 0) section.marks = marks
  }
  // The writer's per-paragraph direction (ADR 0175), read through the same tolerant
  // reader the live document uses rather than a second, differently strict copy: it
  // snaps every span to a real paragraph of THIS body and drops what lands nowhere, so a
  // hand-edited archive cannot produce an override pointing past the end of the text. A
  // section with no override writes no key, so an older file round-trips unchanged.
  if (value.paragraphDirections !== undefined) {
    if (!Array.isArray(value.paragraphDirections)) {
      invalidArchiveField(`${path}.paragraphDirections`)
    }
    const directions = readParagraphDirections(value.paragraphDirections, section.body)
    if (directions.length > 0) section.paragraphDirections = directions
  }
  // The section's kept read (ADR 0257 VD-8), as it came: every surface reads it through
  // `sectionReadOf`, to which a damaged one is none.
  if (value.read) section.read = value.read as SectionRead
  // How it is said and the time it is given (ADR 0238), the same way (`saidOf`, `plannedSecondsOf`).
  if (value.spoken !== undefined) section.spoken = value.spoken as Section['spoken']
  if (value.plannedSeconds !== undefined) section.plannedSeconds = value.plannedSeconds as number
  // What it must say and what is heard as it starts, the same way (`mustSayOf`, `soundCueOf`,
  // `meaningOf`).
  if (value.mustSay !== undefined) section.mustSay = value.mustSay as string
  if (value.soundCue !== undefined) section.soundCue = value.soundCue as string
  if (value.meaning !== undefined) section.meaning = value.meaning as string
  // Who says it, the same way (`saidBy`).
  if (value.speaker !== undefined) section.speaker = value.speaker as string
  // The day its words are used from, the same way (`fromOf`).
  if (value.from !== undefined) section.from = value.from as string
  // The picture it is seen with, by its material's id (`pictureIn`).
  if (typeof value.picture === 'string') section.picture = value.picture
  // What goes first when it runs long, the same way (`cutFirst`).
  if (value.cutRank !== undefined) section.cutRank = value.cutRank as number
  if (value.offSheet === true) section.offSheet = true
  // The room there is for it, the same way (`roomOf`).
  if (value.room !== undefined) section.room = value.room as number
  // When it starts in the finished file and whether it is a chapter, the same way (`chapters.ts`).
  if (value.cutAt !== undefined) section.cutAt = value.cutAt as number
  if (value.chapter !== undefined) section.chapter = value.chapter as boolean
  // What it keeps on its words (`pins.ts`): the ones that still need a source (VD-15) and the show's
  // questions (ADR 0238), the same way (`sourceNeedsOf`, `usesIn`), and its lines with their takes
  // (ADR 0262, `linesIn`); the parts it calls back to, the one that is it in another language
  // (`inTwoLanguages.ts`), and the one it stands for in a set (`lineUp.ts`).
  if (typeof value.standsFor === 'string') section.standsFor = value.standsFor
  // How a part went one night, and the day it was published (`nights.ts`).
  if (value.outcome !== undefined) section.outcome = value.outcome as Section['outcome']
  if (typeof value.publishedOn === 'string') section.publishedOn = value.publishedOn
  for (const [key, pin] of Object.entries(value)) if (isPinKey(key) || isTakeKey(key) || isCallKey(key) || isAlsoKey(key) || isToldKey(key) || isUsualKey(key)) Object.assign(section, { [key]: pin })
  return section
}

function parseCuts(value: unknown): Record<string, KtbCut[]> {
  if (value === undefined) return {}
  if (!isPlainObject(value)) invalidArchiveField('cuts')
  const cuts: Record<string, KtbCut[]> = {}
  for (const [docId, records] of Object.entries(value)) {
    if (!Array.isArray(records)) invalidArchiveField(`cuts.${docId}`)
    cuts[docId] = records.map((record, index) => {
      const path = `cuts.${docId}[${index}]`
      if (!isPlainObject(record)) invalidArchiveField(path)
      const recordDocId = requiredString(record.docId, `${path}.docId`)
      if (recordDocId !== docId) invalidArchiveField(`${path}.docId`)
      const section = parseSection(record.section, `${path}.section`)
      const heldBeats = parseHeldBeats(record.heldBeats, `${path}.heldBeats`, new Set([section.id]))
      const comments = parseRangeComments(record.comments, `${path}.comments`, [section])
      const breathMarks = parseBreathMarks(record.breathMarks, `${path}.breathMarks`, [section])
      if (breathMarks?.some((mark) => mark.sectionId !== section.id)) invalidArchiveField(`${path}.breathMarks`)
      let links: Lineage[] | undefined
      if (record.links !== undefined) {
        if (!Array.isArray(record.links)) invalidArchiveField(`${path}.links`)
        links = record.links.map((link, linkIndex) => {
          const linkPath = `${path}.links[${linkIndex}]`
          if (!isPlainObject(link)) invalidArchiveField(linkPath)
          const note = optionalString(link.note, `${linkPath}.note`)
          return {
            id: requiredString(link.id, `${linkPath}.id`),
            materialId: requiredString(link.materialId, `${linkPath}.materialId`),
            sectionId: requiredString(link.sectionId, `${linkPath}.sectionId`),
            ...(note === undefined ? {} : { note }),
            createdAt: requiredString(link.createdAt, `${linkPath}.createdAt`),
          }
        })
        if (links.some((link) => link.sectionId !== section.id)) invalidArchiveField(`${path}.links`)
      }
      const passageLinks = parsePassageLinks(record.passageLinks, `${path}.passageLinks`, [section], [], false)
      if (passageLinks?.some((link) => link.manuscript.sectionId !== section.id)) invalidArchiveField(`${path}.passageLinks`)
      const deliverables =
        record.deliverables === undefined
          ? undefined
          : parseDeliverables(record.deliverables, `${path}.deliverables`, [section])
      return {
        id: requiredString(record.id, `${path}.id`),
        docId: recordDocId,
        section,
        title: requiredString(record.title, `${path}.title`),
        preview: requiredString(record.preview, `${path}.preview`),
        cutAt: requiredString(record.cutAt, `${path}.cutAt`),
        ...(heldBeats === undefined || heldBeats.length === 0 ? {} : { heldBeats }),
        ...(comments === undefined || comments.length === 0 ? {} : { comments }),
        ...(breathMarks === undefined || breathMarks.length === 0 ? {} : { breathMarks }),
        ...(links === undefined || links.length === 0 ? {} : { links }),
        ...(passageLinks === undefined || passageLinks.length === 0 ? {} : { passageLinks }),
        ...(deliverables === undefined ? {} : { deliverables }),
      }
    })
  }
  return cuts
}

function parseTakes(value: unknown): Record<string, DocTakes> {
  if (value === undefined) return {}
  if (!isPlainObject(value)) invalidArchiveField('takes')
  const takesByDocument: Record<string, DocTakes> = {}
  for (const [docId, record] of Object.entries(value)) {
    const path = `takes.${docId}`
    if (!isPlainObject(record) || !Array.isArray(record.anchors) || !Array.isArray(record.takes)) {
      invalidArchiveField(path)
    }
    const anchorIds = new Set<string>()
    const anchors = record.anchors.map((anchor, index) => {
      const anchorPath = `${path}.anchors[${index}]`
      if (!isPlainObject(anchor)) invalidArchiveField(anchorPath)
      const id = requiredString(anchor.id, `${anchorPath}.id`)
      if (anchorIds.has(id)) invalidArchiveField(`${anchorPath}.id`)
      anchorIds.add(id)
      const sectionId = anchor.sectionId
      if (sectionId !== null && typeof sectionId !== 'string') {
        invalidArchiveField(`${anchorPath}.sectionId`)
      }
      // `currentId` (the stable-slot pointer, ADR 0140 addendum) is absent in every
      // archive written before this rebuild — that reads forward as `null`, exactly
      // the shape `migrateDocTakes` looks for and repairs once the document opens.
      const currentId = anchor.currentId === undefined ? null : anchor.currentId
      if (currentId !== null && typeof currentId !== 'string') {
        invalidArchiveField(`${anchorPath}.currentId`)
      }
      return { id, sectionId, text: requiredString(anchor.text, `${anchorPath}.text`), currentId }
    })
    const takeIds = new Set<string>()
    const takes = record.takes.map((take, index) => {
      const takePath = `${path}.takes[${index}]`
      if (!isPlainObject(take)) invalidArchiveField(takePath)
      const id = requiredString(take.id, `${takePath}.id`)
      if (takeIds.has(id)) invalidArchiveField(`${takePath}.id`)
      takeIds.add(id)
      const anchorId = requiredString(take.anchorId, `${takePath}.anchorId`)
      if (!anchorIds.has(anchorId)) invalidArchiveField(`${takePath}.anchorId`)
      const state: 'kept' | 'cut' =
        take.state === 'kept' ? 'kept' : take.state === 'cut' ? 'cut' : invalidArchiveField(`${takePath}.state`)
      return {
        id,
        anchorId,
        text: requiredString(take.text, `${takePath}.text`),
        preview: requiredString(take.preview, `${takePath}.preview`),
        // ADR 0194. Optional on the way in, and only on the way in: an archive written
        // before a take could be named carries neither key, and reads as the empty
        // string rather than as a corrupt file. Everything the studio writes from here
        // on carries both, so a name and its reason survive export and re-import.
        name: optionalString(take.name, `${takePath}.name`) ?? '',
        note: optionalString(take.note, `${takePath}.note`) ?? '',
        createdAt: requiredString(take.createdAt, `${takePath}.createdAt`),
        state,
      }
    })
    takesByDocument[docId] = { anchors, takes }
  }
  return takesByDocument
}

function parseSavedLines(value: unknown): SavedLine[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) invalidArchiveField('savedLines')
  const ids = new Set<string>()
  return value.map((line, index) => {
    const path = `savedLines[${index}]`
    if (!isPlainObject(line)) invalidArchiveField(path)
    const id = requiredString(line.id, `${path}.id`)
    if (ids.has(id)) invalidArchiveField(`${path}.id`)
    ids.add(id)
    const sectionId = line.sectionId
    if (sectionId !== null && typeof sectionId !== 'string') {
      invalidArchiveField(`${path}.sectionId`)
    }
    return {
      id,
      text: requiredString(line.text, `${path}.text`),
      docId: requiredString(line.docId, `${path}.docId`),
      docTitle: requiredString(line.docTitle, `${path}.docTitle`),
      sectionId,
      sectionTitle: requiredString(line.sectionTitle, `${path}.sectionTitle`),
      savedAt: requiredString(line.savedAt, `${path}.savedAt`),
    }
  })
}

/** Every key a material carried before ADR 0170 — read forward, never written back. */
const LEGACY_MATERIAL_KEYS: readonly (keyof LegacyMaterialFields)[] = [
  'source',
  'acquisition',
  'accessLimits',
  'unknowns',
  'licenceSource',
  'licenceNote',
  'expiresOn',
]

/**
 * One material's `sources` array (ADR 0170), or `undefined` when the file predates it —
 * `undefined` is what tells `migrateLegacyMaterial` to fold the old single `source`
 * line and the six retired Sourcing/Rights facts forward instead. An array that IS
 * present is validated strictly, like every other identified record here: a row must be
 * an object with a string id and string text, and two rows in ONE material may not share
 * an id (they need not be unique across the archive — no other record points at them,
 * which is why they are absent from `claim`'s own id space).
 */
/** A material's kept file (ADR 0244 §1): its name, type, size and the key to its bytes. */
function parseMaterialFile(value: unknown, path: string): MaterialFile | undefined {
  if (value === undefined) return undefined
  if (!isPlainObject(value)) invalidArchiveField(path)
  const key = requiredString(value.key, `${path}.key`)
  if (key === '') invalidArchiveField(`${path}.key`)
  const size = value.size
  if (typeof size !== 'number' || !Number.isInteger(size) || size < 0) invalidArchiveField(`${path}.size`)
  const { table, seconds } = value
  if (table !== undefined && (typeof table !== 'number' || !Number.isInteger(table) || table < 0)) invalidArchiveField(`${path}.table`)
  if (seconds !== undefined && (typeof seconds !== 'number' || !(seconds >= 0) || seconds === Infinity)) invalidArchiveField(`${path}.seconds`)
  return {
    name: requiredString(value.name, `${path}.name`),
    type: requiredString(value.type, `${path}.type`),
    size,
    key,
    ...(table !== undefined && { table }),
    ...(seconds !== undefined && { seconds }),
  }
}

const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/

/** The bytes the materials' files keep, by key (ADR 0244 §1). Absent reads as none. */
function parseMaterialFiles(value: unknown): Record<string, KtbMaterialFile> | undefined {
  if (value === undefined) return undefined
  if (!isPlainObject(value)) invalidArchiveField('materialFiles')
  const files: Record<string, KtbMaterialFile> = {}
  for (const [key, entry] of Object.entries(value)) {
    const path = `materialFiles.${key}`
    if (key === '' || !isPlainObject(entry)) invalidArchiveField(path)
    const data = requiredString(entry.data, `${path}.data`)
    if (data.length % 4 !== 0 || !BASE64.test(data)) invalidArchiveField(`${path}.data`)
    files[key] = { type: requiredString(entry.type, `${path}.type`), data }
  }
  return files
}

function parseMaterialSources(value: unknown, path: string): MaterialSource[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  const ids = new Set<string>()
  return value.map((row, index) => {
    const rowPath = `${path}[${index}]`
    if (!isPlainObject(row)) invalidArchiveField(rowPath)
    const id = requiredString(row.id, `${rowPath}.id`)
    if (ids.has(id)) invalidArchiveField(`${rowPath}.id`)
    ids.add(id)
    return { id, text: requiredString(row.text, `${rowPath}.text`) }
  })
}

/** Validate the complete document shape stored inside a restorable version snapshot. */
/**
 * Section birth records (ADR 0149): keyed by THIS document's own section ids, each a
 * `{ sourceSectionId, sourceTitle, sourceText, linkedAt }`. The KEY must name a section
 * of this document (like a promise's setup id, so a hand-edited archive cannot orphan
 * one); `sourceSectionId` points at ANOTHER document's section (the script), so it is a
 * free string kept as written, not checked here. An empty map writes no key, so a
 * document with no links round-trips unchanged, and a `.ktb` written before the field
 * validates exactly as it always did.
 */
function parseSectionLinks(
  value: unknown,
  path: string,
  sectionIds: ReadonlySet<string>,
): Record<string, SectionLink> | undefined {
  if (value === undefined) return undefined
  if (!isPlainObject(value)) invalidArchiveField(path)
  const out: Record<string, SectionLink> = {}
  for (const [sectionId, entry] of Object.entries(value)) {
    const entryPath = `${path}.${sectionId}`
    if (!sectionIds.has(sectionId) || !isPlainObject(entry)) invalidArchiveField(entryPath)
    out[sectionId] = {
      sourceSectionId: requiredString(entry.sourceSectionId, `${entryPath}.sourceSectionId`),
      sourceTitle: requiredString(entry.sourceTitle, `${entryPath}.sourceTitle`),
      sourceText: requiredString(entry.sourceText, `${entryPath}.sourceText`),
      linkedAt: requiredString(entry.linkedAt, `${entryPath}.linkedAt`),
    }
  }
  return Object.keys(out).length > 0 ? out : undefined
}

/**
 * The findings a writer had already judged when the snapshot was taken (ADR 0177).
 *
 * Rebuilt field by field like everything else in a version snapshot, because this
 * function builds `snapshot` from scratch — a document that merely passes through
 * `parseKtb` keeps the key by being spread whole, but a snapshot only keeps what is
 * copied here. Every field is checked: a judgement is the one record that makes a
 * finding NOT appear, so a malformed one must be refused loudly rather than silently
 * hiding something nobody set aside.
 */
function parseDismissedFindings(value: unknown, path: string): FindingDismissal[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) invalidArchiveField(path)
  if (value.length === 0) return undefined
  return value.map((record, index) => {
    const recordPath = `${path}[${index}]`
    if (!isPlainObject(record)) invalidArchiveField(recordPath)
    if (record.grain !== 'instance' && record.grain !== 'class') invalidArchiveField(`${recordPath}.grain`)
    const dismissal: FindingDismissal = {
      grain: record.grain,
      check: requiredString(record.check, `${recordPath}.check`) as FindingDismissal['check'],
      // '' is legitimate — a whole-section finding names no words (see `FindingDismissal`).
      text: typeof record.text === 'string' ? record.text : invalidArchiveField(`${recordPath}.text`),
    }
    if (record.grain === 'class') return dismissal
    dismissal.sectionId = requiredString(record.sectionId, `${recordPath}.sectionId`)
    dismissal.before = typeof record.before === 'string' ? record.before : invalidArchiveField(`${recordPath}.before`)
    dismissal.after = typeof record.after === 'string' ? record.after : invalidArchiveField(`${recordPath}.after`)
    if (typeof record.fact === 'string') dismissal.fact = record.fact
    return dismissal
  })
}

/** One material as a file holds it, a page's own or the project's: the one reading of both. */
function parseMaterial(material: unknown, materialPath: string): MaterialItem {
  if (!isPlainObject(material)) invalidArchiveField(materialPath)
  // A4 (ADR 0077) cut the "Direct quotation" and "Rights" fields a material could
  // carry. A `.ktb` written before the cut can still have `quotation`/`rights` keys
  // on some materials — the reader simply stops reading them (the same tolerant
  // rule ADR 0052 used for `quoteFrom -> quoteText`): nothing on disk is rewritten,
  // and nothing is fabricated for a material that never had them.
  //
  // P5 (ADR 0080) added six optional facts back in a re-scoped shape; ADR 0170
  // retired them again, together with the single `source` line, in favour of the
  // sources LIST. This reader accepts BOTH shapes and folds the old one forward
  // through `migrateLegacyMaterial` — the one definition of that fold, shared with
  // the open path, so a file and a stored document can never migrate differently.
  // A material carrying neither shape reads as a material with no sources, which is
  // what it is; nothing is invented for it.
  const sources = parseMaterialSources(material.sources, `${materialPath}.sources`)
  // Each legacy key is spread in only when the file actually HAS it — a key present
  // with an `undefined` value is still a key, and this material's whole shape is
  // asserted byte-for-byte by the round-trip tests.
  const legacy: Record<string, unknown> = {
    id: requiredString(material.id, `${materialPath}.id`),
    title: requiredString(material.title, `${materialPath}.title`),
    body: requiredString(material.body, `${materialPath}.body`),
  }
  if (sources !== undefined) legacy.sources = sources
  const file = parseMaterialFile(material.file, `${materialPath}.file`)
  if (file !== undefined) legacy.file = file
  const address = optionalString(material.address, `${materialPath}.address`)
  if (address !== undefined) legacy.address = address
  const kind = optionalString(material.kind, `${materialPath}.kind`)
  if (kind !== undefined) legacy.kind = kind
  const proof = optionalString(material.proof, `${materialPath}.proof`)
  if (proof !== undefined) legacy.proof = proof
  for (const key of LEGACY_MATERIAL_KEYS) {
    const value = optionalString(material[key], `${materialPath}.${key}`)
    if (value !== undefined) legacy[key] = value
  }
  return migrateLegacyMaterial(legacy as unknown as MaterialItem & LegacyMaterialFields)
}

/** `elsewhere` is every material of a format 2 file; a file of format 1 has a page's links end on the page. */
function parseVersionSnapshot(value: unknown, path: string, expectedDocumentId: string, elsewhere: readonly MaterialItem[] = []): StudioDocument {
  if (!isPlainObject(value)) invalidArchiveField(path)
  const id = requiredString(value.id, `${path}.id`)
  if (id !== expectedDocumentId) invalidArchiveField(`${path}.id`)
  const status = value.status
  if (status !== 'draft' && status !== 'revised' && status !== 'final') {
    invalidArchiveField(`${path}.status`)
  }
  if (!Array.isArray(value.sections)) invalidArchiveField(`${path}.sections`)

  const snapshot: StudioDocument = {
    id,
    title: requiredString(value.title, `${path}.title`),
    formatId: requiredString(value.formatId, `${path}.formatId`),
    status,
    sections: value.sections.map((section, index) => parseSection(section, `${path}.sections[${index}]`)),
    createdAt: requiredString(value.createdAt, `${path}.createdAt`),
    updatedAt: requiredString(value.updatedAt, `${path}.updatedAt`),
  }

  if (typeof value.finalFor === 'string') snapshot.finalFor = value.finalFor
  const snapshotSectionIds = new Set(snapshot.sections.map((section) => section.id))
  const heldBeats = parseHeldBeats(value.heldBeats, `${path}.heldBeats`, snapshotSectionIds)
  if (heldBeats !== undefined && heldBeats.length > 0) snapshot.heldBeats = heldBeats
  const comments = parseRangeComments(value.comments, `${path}.comments`, snapshot.sections)
  if (comments !== undefined && comments.length > 0) snapshot.comments = comments
  const breathMarks = parseBreathMarks(value.breathMarks, `${path}.breathMarks`, snapshot.sections)
  if (breathMarks !== undefined && breathMarks.length > 0) snapshot.breathMarks = breathMarks

  const notes = optionalString(value.notes, `${path}.notes`)
  if (notes !== undefined) snapshot.notes = notes
  const projectId = optionalString(value.projectId, `${path}.projectId`)
  if (projectId !== undefined) snapshot.projectId = projectId
  if (value.importRecord !== undefined) snapshot.importRecord = parseImportRecord(value.importRecord, `${path}.importRecord`)
  if (value.beatSheet !== undefined) {
    if (!Array.isArray(value.beatSheet) || !value.beatSheet.every((beat) => typeof beat === 'string')) {
      invalidArchiveField(`${path}.beatSheet`)
    }
    snapshot.beatSheet = [...value.beatSheet]
  }
  const dismissedFindings = parseDismissedFindings(value.dismissedFindings, `${path}.dismissedFindings`)
  if (dismissedFindings !== undefined) snapshot.dismissedFindings = dismissedFindings
  if (value.scaffoldSheets !== undefined) {
    // The same shape check the sheet above gets, one level deeper: a bag of string
    // arrays, keyed by scaffold id. Unknown keys and unknown step ids are LEFT ALONE
    // rather than dropped — an archive written by a later build carries sheets this one
    // has never heard of, and rewriting it would silently delete the writer's ticks.
    if (!isPlainObject(value.scaffoldSheets)) invalidArchiveField(`${path}.scaffoldSheets`)
    const sheets: Record<string, string[]> = {}
    for (const [sheetId, steps] of Object.entries(value.scaffoldSheets as Record<string, unknown>)) {
      if (!Array.isArray(steps) || !steps.every((step) => typeof step === 'string')) {
        invalidArchiveField(`${path}.scaffoldSheets.${sheetId}`)
      }
      sheets[sheetId] = [...(steps as string[])]
    }
    snapshot.scaffoldSheets = sheets
  }
  // The four craft instruments (ADR 0187). Each is read through its own tolerant reader
  // in `craftInstruments.ts` rather than validated field by field here: those readers
  // already drop a damaged row and keep the rest, which is the behaviour an archive
  // wants — one malformed worry must not refuse the whole project. A record that reads
  // as empty writes no key, so a `.ktb` round trip of a document that never used an
  // instrument is byte-identical.
  const spark = sparkOf(value)
  if (spark) snapshot.spark = spark
  const worries = worriesOf(value)
  if (worries.length > 0) snapshot.worries = worries
  const obviousTakes = obviousTakesOf(value)
  if (obviousTakes.length > 0) snapshot.obviousTakes = obviousTakes
  const constraints = constraintsOf(value)
  if (constraints.length > 0) snapshot.constraints = constraints
  // The usual words of its headings and other texts, where others stand until a day, the same way.
  const usual = usualOf(value as Pick<StudioDocument, 'usual'>)
  if (usual.length > 0) snapshot.usual = usual
  // A count's piles and examples, a damaged one dropped and the rest kept, as above.
  const piles = pilesOf(value)
  if (piles.length > 0) snapshot.piles = piles
  const counted = countedOf(value)
  if (counted.length > 0) snapshot.counted = counted
  // Where it stands in a sequence or a season: how long after the one before, and why it is there.
  const sequenceStep = sequenceStepOf(value as unknown as StudioDocument)
  if (sequenceStep) snapshot.sequenceStep = sequenceStep
  // An episode's place in its show and a post's in its month, as written: `episodes.ts` and
  // `posts.ts` read past a damaged value.
  for (const field of ['episodeStage', 'season', 'episodeNumber', 'episodeType', 'cutSeconds', 'day', 'hour', 'makes', 'pinned', 'creator', 'picture', 'place', 'goesTo', 'leadsTo'] as const) {
    if (['string', 'number', 'boolean'].includes(typeof value[field])) Object.assign(snapshot, { [field]: value[field] })
  }
  if (typeof value.fromIdea === 'string') snapshot.fromIdea = value.fromIdea
  if (isPlainObject(value.toldFrom) && typeof value.toldFrom.id === 'string' && typeof value.toldFrom.title === 'string') snapshot.toldFrom = { id: value.toldFrom.id, title: value.toldFrom.title }
  if (typeof value.publishedAt === 'string') snapshot.publishedAt = value.publishedAt
  // Who is on it, the same way (`guestIdsOf`).
  if (Array.isArray(value.guestIds)) snapshot.guestIds = value.guestIds as string[]
  if (value.materials !== undefined) {
    if (!Array.isArray(value.materials)) invalidArchiveField(`${path}.materials`)
    snapshot.materials = value.materials.map((material, index) => parseMaterial(material, `${path}.materials[${index}]`))
  }
  if (value.links !== undefined) {
    if (!Array.isArray(value.links)) invalidArchiveField(`${path}.links`)
    snapshot.links = value.links.map((link, index) => {
      const linkPath = `${path}.links[${index}]`
      if (!isPlainObject(link)) invalidArchiveField(linkPath)
      const note = optionalString(link.note, `${linkPath}.note`)
      return {
        id: requiredString(link.id, `${linkPath}.id`),
        materialId: requiredString(link.materialId, `${linkPath}.materialId`),
        sectionId: requiredString(link.sectionId, `${linkPath}.sectionId`),
        ...(note === undefined ? {} : { note }),
        createdAt: requiredString(link.createdAt, `${linkPath}.createdAt`),
      }
    })
  }
  const reach = [...(snapshot.materials ?? []), ...elsewhere.filter(({ id }) => !snapshot.materials?.some((own) => own.id === id))]
  const passageLinks = parsePassageLinks(
    value.passageLinks,
    `${path}.passageLinks`,
    snapshot.sections,
    reach,
  )
  if (passageLinks !== undefined && passageLinks.length > 0) snapshot.passageLinks = passageLinks
  const markedPassages = parseMarkedPassages(
    value.markedPassages,
    `${path}.markedPassages`,
    reach,
  )
  if (markedPassages !== undefined && markedPassages.length > 0) snapshot.markedPassages = markedPassages
  if (value.promises !== undefined) {
    if (!Array.isArray(value.promises)) invalidArchiveField(`${path}.promises`)
    snapshot.promises = value.promises.map((promise, index) => {
      const promisePath = `${path}.promises[${index}]`
      if (!isPlainObject(promise)) invalidArchiveField(promisePath)
      const payoffSectionId = optionalString(promise.payoffSectionId, `${promisePath}.payoffSectionId`)
      return {
        id: requiredString(promise.id, `${promisePath}.id`),
        setupSectionId: requiredString(promise.setupSectionId, `${promisePath}.setupSectionId`),
        setupText: requiredString(promise.setupText, `${promisePath}.setupText`),
        ...(payoffSectionId === undefined ? {} : { payoffSectionId }),
        createdAt: requiredString(promise.createdAt, `${promisePath}.createdAt`),
      }
    })
  }
  // The writer's motifs (ADR 0257 VD-16); a file from before them has none.
  if (value.motifs !== undefined) {
    if (!Array.isArray(value.motifs)) invalidArchiveField(`${path}.motifs`)
    const motifs = value.motifs.map((motif, index): StoryMotif => {
      const motifPath = `${path}.motifs[${index}]`
      if (!isPlainObject(motif)) invalidArchiveField(motifPath)
      const rule = (key: 'restSeconds' | 'most') => {
        const kept = motif[key]
        if (kept === undefined) return {}
        if (!Number.isInteger(kept) || (kept as number) < 1) invalidArchiveField(`${motifPath}.${key}`)
        return { [key]: kept as number }
      }
      return {
        id: requiredString(motif.id, `${motifPath}.id`),
        phrase: requiredString(motif.phrase, `${motifPath}.phrase`),
        ...rule('restSeconds'),
        ...rule('most'),
        createdAt: requiredString(motif.createdAt, `${motifPath}.createdAt`),
      }
    })
    if (new Set(motifs.map(({ id }) => id)).size < motifs.length) invalidArchiveField(`${path}.motifs`)
    if (motifs.length > 0) snapshot.motifs = motifs
  }
  // The promises this document keeps for ANOTHER document of the job (ADR 0193). Read
  // exactly as `promises` above is, with one difference that is the record's own shape:
  // `sourceDocumentId` is NOT checked against the archive, because a single-document
  // export legitimately carries a row pointing at a document the file does not hold. The
  // section it names HERE is checked, below, with the rest of the section references.
  if (value.keptPromises !== undefined) {
    if (!Array.isArray(value.keptPromises)) invalidArchiveField(`${path}.keptPromises`)
    snapshot.keptPromises = value.keptPromises.map((kept, index) => {
      const keptPath = `${path}.keptPromises[${index}]`
      if (!isPlainObject(kept)) invalidArchiveField(keptPath)
      return {
        id: requiredString(kept.id, `${keptPath}.id`),
        sourceDocumentId: requiredString(kept.sourceDocumentId, `${keptPath}.sourceDocumentId`),
        sourceTitle: requiredString(kept.sourceTitle, `${keptPath}.sourceTitle`),
        promiseId: requiredString(kept.promiseId, `${keptPath}.promiseId`),
        setupText: requiredString(kept.setupText, `${keptPath}.setupText`),
        payoffSectionId: requiredString(kept.payoffSectionId, `${keptPath}.payoffSectionId`),
        createdAt: requiredString(kept.createdAt, `${keptPath}.createdAt`),
      }
    })
  }
  if (value.packaging !== undefined) {
    const packaging = parsePackaging(value.packaging, `${path}.packaging`)
    if (packaging !== undefined) snapshot.packaging = packaging
  }
  if (value.deliverables !== undefined) {
    const deliverables = parseDeliverables(value.deliverables, `${path}.deliverables`, snapshot.sections)
    if (deliverables !== undefined) snapshot.deliverables = deliverables
  }
  // The runtime goal (targets.ts). `runtimeTargetOf` is already the tolerant reader for
  // it — a damaged or out-of-range record reads as NO target rather than as a goal of
  // nothing — so the archive uses that one rule instead of a second, differently strict
  // copy of it. A file with no goal keeps no key.
  if (value.target !== undefined) {
    const target = runtimeTargetOf({ target: value.target })
    if (target !== undefined) snapshot.target = target
  }
  // The brief, through its own tolerant reader for the same reason: a damaged field
  // reads as an empty brief rather than as a file that will not open. An empty one
  // writes no key, so a document with no brief round-trips unchanged.
  if (value.brief !== undefined) {
    const brief = briefOf({ brief: value.brief })
    if (!isBriefEmpty(brief)) snapshot.brief = brief
  }
  // The translations (de-personalization #6), through their own tolerant reader for the
  // same reason as the brief above. An empty list writes no key.
  if (value.translations !== undefined) {
    const translations = translationsOf({ translations: value.translations })
    if (!isTranslationsEmpty(translations)) snapshot.translations = translations
  }
  // The translator's note per section (LEX-036), through its own tolerant reader for
  // the same reason as translations above. An empty map writes no key.
  if (value.translatorNotes !== undefined) {
    const translatorNotes = translatorNotesOf({ translatorNotes: value.translatorNotes })
    if (!isTranslatorNotesEmpty(translatorNotes)) snapshot.translatorNotes = translatorNotes
  }
  // The per-section birth records (ADR 0149). Unlike the tolerant readers above this one
  // is STRICT — an unparsed field is a field the file silently drops (this parser's own
  // rule), so a key that names no section of this document is a corruption, not a
  // survivable orphan. `snapshotSectionIds` is the set built when the sections were parsed.
  const sectionLinks = parseSectionLinks(value.sectionLinks, `${path}.sectionLinks`, snapshotSectionIds)
  if (sectionLinks !== undefined) snapshot.sectionLinks = sectionLinks
  if (value.ancestry !== undefined) {
    const ancestryPath = `${path}.ancestry`
    if (!isPlainObject(value.ancestry)) invalidArchiveField(ancestryPath)
    const kind = value.ancestry.kind
    // Three kinds, all strict. A promoted Short (ADR 0037 §4) names the SECTION it was
    // cut from as well as the document; a DERIVED document (ADR 0038) names the source's
    // saved VERSION it was copied from, which is what the stale-output guard reads. A
    // `.ktb` written before either existed carries only `duplicate`, and an unknown kind
    // is still refused rather than silently dropped — this is the strict archive reader,
    // not a tolerant field read.
    if (kind === 'duplicate') {
      snapshot.ancestry = {
        kind: 'duplicate',
        sourceDocumentId: requiredString(value.ancestry.sourceDocumentId, `${ancestryPath}.sourceDocumentId`),
        sourceTitle: requiredString(value.ancestry.sourceTitle, `${ancestryPath}.sourceTitle`),
        duplicatedAt: requiredString(value.ancestry.duplicatedAt, `${ancestryPath}.duplicatedAt`),
      }
    } else if (kind === 'short') {
      snapshot.ancestry = {
        kind: 'short',
        sourceDocumentId: requiredString(value.ancestry.sourceDocumentId, `${ancestryPath}.sourceDocumentId`),
        sourceTitle: requiredString(value.ancestry.sourceTitle, `${ancestryPath}.sourceTitle`),
        sourceSectionId: requiredString(value.ancestry.sourceSectionId, `${ancestryPath}.sourceSectionId`),
        promotedAt: requiredString(value.ancestry.promotedAt, `${ancestryPath}.promotedAt`),
      }
    } else if (kind === 'derived') {
      // The three version fields travel TOGETHER or not at all: a source that had never
      // been saved when the copy was made has no version to name, and the stamp is honest
      // about that rather than inventing one. Each is validated on its own so a half-
      // written stamp is refused like any other malformed field.
      snapshot.ancestry = {
        kind: 'derived',
        sourceDocumentId: requiredString(value.ancestry.sourceDocumentId, `${ancestryPath}.sourceDocumentId`),
        sourceTitle: requiredString(value.ancestry.sourceTitle, `${ancestryPath}.sourceTitle`),
        ...(value.ancestry.sourceVersionId === undefined
          ? {}
          : { sourceVersionId: requiredString(value.ancestry.sourceVersionId, `${ancestryPath}.sourceVersionId`) }),
        ...(value.ancestry.sourceVersionLabel === undefined
          ? {}
          : { sourceVersionLabel: requiredString(value.ancestry.sourceVersionLabel, `${ancestryPath}.sourceVersionLabel`) }),
        ...(value.ancestry.sourceVersionSavedAt === undefined
          ? {}
          : { sourceVersionSavedAt: requiredString(value.ancestry.sourceVersionSavedAt, `${ancestryPath}.sourceVersionSavedAt`) }),
        derivedAt: requiredString(value.ancestry.derivedAt, `${ancestryPath}.derivedAt`),
      }
    } else {
      invalidArchiveField(ancestryPath)
    }
  }

  const sectionIds = new Set<string>()
  for (const section of snapshot.sections) {
    if (sectionIds.has(section.id)) invalidArchiveField(`${path}.sections`)
    sectionIds.add(section.id)
  }
  const materialIds = new Set<string>()
  for (const material of snapshot.materials ?? []) {
    if (materialIds.has(material.id)) invalidArchiveField(`${path}.materials`)
    materialIds.add(material.id)
  }
  const linkIds = new Set<string>()
  for (const link of snapshot.links ?? []) {
    if (
      linkIds.has(link.id) ||
      !reach.some(({ id }) => id === link.materialId) ||
      !sectionIds.has(link.sectionId)
    ) {
      invalidArchiveField(`${path}.links`)
    }
    linkIds.add(link.id)
  }
  const promiseIds = new Set<string>()
  for (const promise of snapshot.promises ?? []) {
    if (
      promiseIds.has(promise.id) ||
      !sectionIds.has(promise.setupSectionId) ||
      (promise.payoffSectionId !== undefined && !sectionIds.has(promise.payoffSectionId))
    ) {
      invalidArchiveField(`${path}.promises`)
    }
    promiseIds.add(promise.id)
  }
  const keptIds = new Set<string>()
  for (const kept of snapshot.keptPromises ?? []) {
    if (keptIds.has(kept.id) || !sectionIds.has(kept.payoffSectionId)) {
      invalidArchiveField(`${path}.keptPromises`)
    }
    keptIds.add(kept.id)
  }
  if (rangeCommentIntegrity(snapshot).length > 0) invalidArchiveField(`${path}.comments`)
  if (breathMarkIntegrity(snapshot).length > 0) invalidArchiveField(`${path}.breathMarks`)
  if (materialPassageLinkIntegrity({ ...snapshot, materials: reach }).length > 0) invalidArchiveField(`${path}.passageLinks`)
  return snapshot
}

/**
 * Validate relationships that span the complete one-Project aggregate. This is kept
 * separate from tolerant JSON parsing so older text can still receive a precise,
 * pre-write compatibility error.
 */
export function validateKtbAggregate(bundle: KtbBundle): KtbBundle {
  const project = bundle.project
  if (
    !isPlainObject(project) ||
    typeof project.id !== 'string' ||
    project.id.length === 0 ||
    typeof project.title !== 'string' ||
    typeof project.createdAt !== 'string' ||
    typeof project.updatedAt !== 'string' ||
    !Array.isArray(project.documentIds) ||
    !project.documentIds.every((id) => typeof id === 'string') ||
    !Array.isArray(project.sharedMaterials)
  ) {
    invalidArchiveField('project')
  }
  if ((bundle.projects?.length ?? 0) > 1) {
    throw new KtbFormatError('Invalid .ktb file: this archive contains more than one Project.')
  }

  const claimedIds = new Set<string>()
  const claim = (id: string, path: string): void => {
    if (!id || claimedIds.has(id)) invalidArchiveField(path)
    claimedIds.add(id)
  }
  const commentIdentityOwners = new Map<string, { documentId: string; anchorId: string }>()
  const anchorIdentityOwners = new Map<string, { documentId: string; commentId: string }>()
  const claimCommentIdentity = (documentId: string, comment: RangeComment, path: string): void => {
    const commentOwner = commentIdentityOwners.get(comment.id)
    if (commentOwner) {
      if (commentOwner.documentId !== documentId || commentOwner.anchorId !== comment.anchor.id) {
        invalidArchiveField(`${path}.id`)
      }
    } else {
      claim(comment.id, `${path}.id`)
      commentIdentityOwners.set(comment.id, { documentId, anchorId: comment.anchor.id })
    }
    const anchorOwner = anchorIdentityOwners.get(comment.anchor.id)
    if (anchorOwner) {
      if (anchorOwner.documentId !== documentId || anchorOwner.commentId !== comment.id) {
        invalidArchiveField(`${path}.anchor.id`)
      }
    } else {
      claim(comment.anchor.id, `${path}.anchor.id`)
      anchorIdentityOwners.set(comment.anchor.id, { documentId, commentId: comment.id })
    }
  }
  /**
   * Screen-note identity, with the same tolerance a comment's has: the SAME note may
   * legitimately appear in the live document, in every History snapshot, and in a Cut
   * it was removed with — but always as the same note, in the same document, over the
   * same anchor. A second thing wearing that id is refused (ADR 0025).
   */
  const screenNoteIdentityOwners = new Map<string, { documentId: string; anchorId: string }>()
  const screenNoteAnchorOwners = new Map<string, { documentId: string; noteId: string }>()
  const claimScreenNoteIdentity = (documentId: string, note: ScreenNote, path: string): void => {
    const owner = screenNoteIdentityOwners.get(note.id)
    if (owner) {
      if (owner.documentId !== documentId || owner.anchorId !== note.anchor.id) {
        invalidArchiveField(`${path}.id`)
      }
    } else {
      claim(note.id, `${path}.id`)
      screenNoteIdentityOwners.set(note.id, { documentId, anchorId: note.anchor.id })
    }
    const anchorOwner = screenNoteAnchorOwners.get(note.anchor.id)
    if (anchorOwner) {
      if (anchorOwner.documentId !== documentId || anchorOwner.noteId !== note.id) {
        invalidArchiveField(`${path}.anchor.id`)
      }
    } else {
      claim(note.anchor.id, `${path}.anchor.id`)
      screenNoteAnchorOwners.set(note.anchor.id, { documentId, noteId: note.id })
    }
  }
  /**
   * Shot-row identity, with the same tolerance a screen note's has (ADR 0025 addendum):
   * an anchored shot row may appear in the live document, in every History snapshot, and
   * in a Cut it was removed with — but always as the same row over the same anchor.
   */
  const shotRowIdentityOwners = new Map<string, { documentId: string; anchorId: string }>()
  const shotRowAnchorOwners = new Map<string, { documentId: string; rowId: string }>()
  const claimShotRowIdentity = (documentId: string, row: ShotRow, path: string): void => {
    const owner = shotRowIdentityOwners.get(row.id)
    if (owner) {
      if (owner.documentId !== documentId || owner.anchorId !== row.anchor.id) {
        invalidArchiveField(`${path}.id`)
      }
    } else {
      claim(row.id, `${path}.id`)
      shotRowIdentityOwners.set(row.id, { documentId, anchorId: row.anchor.id })
    }
    const anchorOwner = shotRowAnchorOwners.get(row.anchor.id)
    if (anchorOwner) {
      if (anchorOwner.documentId !== documentId || anchorOwner.rowId !== row.id) {
        invalidArchiveField(`${path}.anchor.id`)
      }
    } else {
      claim(row.anchor.id, `${path}.anchor.id`)
      shotRowAnchorOwners.set(row.anchor.id, { documentId, rowId: row.id })
    }
  }
  /**
   * Do-not-translate identity, with the same tolerance a shot row's has (ADR 0072): the
   * SAME anchored mark may appear in the live document, in every History snapshot, and in
   * a Cut it was removed with — but always as the same mark over the same anchor. A second
   * thing wearing that id is refused.
   */
  const dntIdentityOwners = new Map<string, { documentId: string; anchorId: string }>()
  const dntAnchorOwners = new Map<string, { documentId: string; markId: string }>()
  const claimDoNotTranslateIdentity = (documentId: string, mark: DoNotTranslate, path: string): void => {
    const owner = dntIdentityOwners.get(mark.id)
    if (owner) {
      if (owner.documentId !== documentId || owner.anchorId !== mark.anchor.id) {
        invalidArchiveField(`${path}.id`)
      }
    } else {
      claim(mark.id, `${path}.id`)
      dntIdentityOwners.set(mark.id, { documentId, anchorId: mark.anchor.id })
    }
    const anchorOwner = dntAnchorOwners.get(mark.anchor.id)
    if (anchorOwner) {
      if (anchorOwner.documentId !== documentId || anchorOwner.markId !== mark.id) {
        invalidArchiveField(`${path}.anchor.id`)
      }
    } else {
      claim(mark.anchor.id, `${path}.anchor.id`)
      dntAnchorOwners.set(mark.anchor.id, { documentId, markId: mark.id })
    }
  }
  /**
   * Pronunciation first-mention anchor identity (ADR 0073): only an ANCHORED term carries a
   * durable id that must be globally unique — an unanchored term is a plain list row and is
   * untouched here. The SAME anchored term may appear in the live document, in a History
   * snapshot, and in a Cut it travelled with, but always as the same term owning the same
   * anchor id; a second thing wearing that anchor id is refused.
   */
  const pronAnchorOwners = new Map<string, { documentId: string; termId: string }>()
  const claimPronunciationAnchorIdentity = (documentId: string, term: PronunciationTerm, path: string): void => {
    if (!term.anchor) return
    const owner = pronAnchorOwners.get(term.anchor.id)
    if (owner) {
      if (owner.documentId !== documentId || owner.termId !== term.id) {
        invalidArchiveField(`${path}.anchor.id`)
      }
    } else {
      claim(term.anchor.id, `${path}.anchor.id`)
      pronAnchorOwners.set(term.anchor.id, { documentId, termId: term.id })
    }
  }
  /**
   * Breath-mark identity (ADR 0091 piece 2): the SAME mark may appear in the live
   * document, in every History snapshot, and in a Cut it travelled with — but always as
   * the same mark, owned by the same document and section. Unlike a comment's, there is
   * no second (anchor) id to pair-check: a breath mark's whole identity is its own id.
   */
  const breathMarkIdentityOwners = new Map<string, { documentId: string; sectionId: string }>()
  const claimBreathMarkIdentity = (documentId: string, mark: BreathMark, path: string): void => {
    const owner = breathMarkIdentityOwners.get(mark.id)
    if (owner) {
      if (owner.documentId !== documentId || owner.sectionId !== mark.sectionId) {
        invalidArchiveField(`${path}.id`)
      }
    } else {
      claim(mark.id, `${path}.id`)
      breathMarkIdentityOwners.set(mark.id, { documentId, sectionId: mark.sectionId })
    }
  }
  const lineageIdentityOwners = new Map<string, { documentId: string; materialId: string; sectionId: string }>()
  const claimLineageIdentity = (documentId: string, link: Lineage, path: string): void => {
    const owner = lineageIdentityOwners.get(link.id)
    if (owner) {
      if (
        owner.documentId !== documentId || owner.materialId !== link.materialId ||
        owner.sectionId !== link.sectionId
      ) invalidArchiveField(`${path}.id`)
      return
    }
    claim(link.id, `${path}.id`)
    lineageIdentityOwners.set(link.id, {
      documentId,
      materialId: link.materialId,
      sectionId: link.sectionId,
    })
  }
  const passageIdentityOwners = new Map<string, {
    documentId: string
    materialAnchorId: string
    manuscriptAnchorId: string
    materialId: string
    sectionId: string
  }>()
  const passageMaterialAnchorOwners = new Map<string, { documentId: string; linkId: string }>()
  const passageManuscriptAnchorOwners = new Map<string, { documentId: string; linkId: string }>()
  const claimPassageIdentity = (documentId: string, link: MaterialPassageLink, path: string): void => {
    const owner = passageIdentityOwners.get(link.id)
    if (owner) {
      if (
        owner.documentId !== documentId || owner.materialAnchorId !== link.material.id ||
        owner.manuscriptAnchorId !== link.manuscript.id ||
        owner.materialId !== link.material.materialId ||
        owner.sectionId !== link.manuscript.sectionId
      ) invalidArchiveField(`${path}.id`)
    } else {
      claim(link.id, `${path}.id`)
      passageIdentityOwners.set(link.id, {
        documentId,
        materialAnchorId: link.material.id,
        manuscriptAnchorId: link.manuscript.id,
        materialId: link.material.materialId,
        sectionId: link.manuscript.sectionId,
      })
    }
    for (const [anchor, owners, anchorPath] of [
      [link.material, passageMaterialAnchorOwners, `${path}.material.id`],
      [link.manuscript, passageManuscriptAnchorOwners, `${path}.manuscript.id`],
    ] as const) {
      const anchorOwner = owners.get(anchor.id)
      if (anchorOwner) {
        if (anchorOwner.documentId !== documentId || anchorOwner.linkId !== link.id) invalidArchiveField(anchorPath)
      } else {
        claim(anchor.id, anchorPath)
        owners.set(anchor.id, { documentId, linkId: link.id })
      }
    }
  }
  /**
   * Marked-passage identity (ADR 0228): the same mark may appear in the live document
   * and in every History snapshot, always owned by the same document and pinned into the
   * same Material. Two ids to claim, the record's and its anchor's, the same pair a
   * passage link carries — and no section, because a mark has no manuscript half.
   */
  const markedPassageOwners = new Map<string, { documentId: string; anchorId: string; materialId: string }>()
  const markedPassageAnchorOwners = new Map<string, { documentId: string; passageId: string }>()
  const claimMarkedPassageIdentity = (documentId: string, passage: MarkedPassage, path: string): void => {
    const owner = markedPassageOwners.get(passage.id)
    if (owner) {
      if (
        owner.documentId !== documentId || owner.anchorId !== passage.material.id ||
        owner.materialId !== passage.material.materialId
      ) invalidArchiveField(`${path}.id`)
    } else {
      claim(passage.id, `${path}.id`)
      markedPassageOwners.set(passage.id, {
        documentId,
        anchorId: passage.material.id,
        materialId: passage.material.materialId,
      })
    }
    const anchorOwner = markedPassageAnchorOwners.get(passage.material.id)
    if (anchorOwner) {
      if (anchorOwner.documentId !== documentId || anchorOwner.passageId !== passage.id) {
        invalidArchiveField(`${path}.material.id`)
      }
    } else {
      claim(passage.material.id, `${path}.material.id`)
      markedPassageAnchorOwners.set(passage.material.id, { documentId, passageId: passage.id })
    }
  }
  claim(project.id, 'project.id')
  if (
    project.sharedMaterials.length > 0 &&
    bundle.materials.length > 0 &&
    JSON.stringify(project.sharedMaterials) !== JSON.stringify(bundle.materials)
  ) {
    invalidArchiveField('materials')
  }
  const transportedShared = project.sharedMaterials.length > 0 ? project.sharedMaterials : bundle.materials
  const sharedIds = new Set<string>()
  project.sharedMaterials = transportedShared.map((value, index) => {
    const path = `project.sharedMaterials[${index}]`
    const material = parseMaterial(value, path)
    if (sharedIds.has(material.id)) invalidArchiveField(`${path}.id`)
    sharedIds.add(material.id)
    claim(material.id, `${path}.id`)
    return material
  })
  bundle.materials = structuredClone(project.sharedMaterials)
  // What was deleted for good (ADR 0259): a record that does not read is left out, since nothing
  // in the file rests on it.
  let gone: GoneMaterials | null = null
  if (project.deletedMaterials !== undefined) {
    const deleted = (Array.isArray(project.deletedMaterials) ? project.deletedMaterials : []).filter(
      (record: unknown) => isPlainObject(record) && typeof record.id === 'string' && typeof record.at === 'string' && (record.files === undefined || Array.isArray(record.files)),
    )
    if (deleted.length > 0) {
      project.deletedMaterials = deleted
      gone = goneMaterials(deleted)
    } else delete project.deletedMaterials
  }
  // Nor on a fact: a passage linked to one that is not there is only not linked (ADR 0259 point 5).
  if (project.facts !== undefined) {
    const facts = (Array.isArray(project.facts) ? project.facts : []).flatMap((fact: unknown) => readFact(fact) ?? [])
    if (facts.length > 0) project.facts = facts
    else delete project.facts
  }
  // Nor on what went out (ADR 0259 point 9).
  for (const [field, reads] of [['handOvers', isHandOver], ['wentOut', isOutPage]] as const) {
    if (project[field] === undefined) continue
    const kept: unknown[] = (Array.isArray(project[field]) ? project[field] : []).filter(reads)
    if (kept.length > 0) Object.assign(project, { [field]: kept })
    else delete project[field]
  }

  const elsewhere = bundle.ktbFormatVersion >= 2 ? acrossPages([project.sharedMaterials, ...bundle.documents.map((document) => document?.materials)]) : []
  const documentIds = new Set<string>()
  const sectionIds = new Set<string>()
  const sectionIdsByDocument = new Map<string, Set<string>>()
  const materialsByDocument = new Map<string, Map<string, MaterialItem>>()
  for (let index = 0; index < bundle.documents.length; index += 1) {
    const raw = bundle.documents[index]
    if (!raw || typeof raw.id !== 'string') invalidArchiveField(`documents[${index}]`)
    const document = parseVersionSnapshot(raw, `documents[${index}]`, raw.id, elsewhere)
    bundle.documents[index] = document
    if (documentIds.has(document.id)) invalidArchiveField(`documents[${index}].id`)
    documentIds.add(document.id)
    claim(document.id, `documents[${index}].id`)
    const membership = document.projectId?.trim() || (project.id === 'default' ? 'default' : project.id)
    const projectMembership = project.id === 'default' ? 'default' : project.id
    if (membership !== projectMembership) invalidArchiveField(`documents[${index}].projectId`)
    if (project.id !== 'default' && document.projectId === undefined) document.projectId = project.id
    for (const section of document.sections) {
      if (sectionIds.has(section.id)) invalidArchiveField(`documents[${index}].sections`)
      sectionIds.add(section.id)
      claim(section.id, `documents[${index}].sections`)
    }
    sectionIdsByDocument.set(document.id, new Set(document.sections.map((section) => section.id)))
    materialsByDocument.set(document.id, new Map([...elsewhere, ...(document.materials ?? [])].map((material) => [material.id, material])))
    for (const material of document.materials ?? []) claim(material.id, `documents[${index}].materials`)
    for (const link of document.links ?? []) claimLineageIdentity(document.id, link, `documents[${index}].links`)
    for (const promise of document.promises ?? []) claim(promise.id, `documents[${index}].promises`)
    for (const motif of document.motifs ?? []) claim(motif.id, `documents[${index}].motifs`)
    for (const kept of document.keptPromises ?? []) claim(kept.id, `documents[${index}].keptPromises`)
    for (const beat of document.heldBeats ?? []) claim(beat.id, `documents[${index}].heldBeats`)
    for (const comment of document.comments ?? []) {
      claimCommentIdentity(document.id, comment, `documents[${index}].comments`)
    }
    for (const mark of document.breathMarks ?? []) {
      claimBreathMarkIdentity(document.id, mark, `documents[${index}].breathMarks`)
    }
    for (const link of document.passageLinks ?? []) {
      claimPassageIdentity(document.id, link, `documents[${index}].passageLinks`)
    }
    for (const passage of document.markedPassages ?? []) {
      claimMarkedPassageIdentity(document.id, passage, `documents[${index}].markedPassages`)
    }
    for (const note of document.deliverables?.screenNotes ?? []) {
      claimScreenNoteIdentity(document.id, note, `documents[${index}].deliverables.screenNotes`)
    }
    for (const row of document.deliverables?.shots ?? []) {
      claimShotRowIdentity(document.id, row, `documents[${index}].deliverables.shots`)
    }
    for (const mark of document.deliverables?.doNotTranslate ?? []) {
      claimDoNotTranslateIdentity(document.id, mark, `documents[${index}].deliverables.doNotTranslate`)
    }
    for (const term of document.deliverables?.terms ?? []) {
      claimPronunciationAnchorIdentity(document.id, term, `documents[${index}].deliverables.terms`)
    }
  }
  const orderIds = new Set<string>()
  for (const id of project.documentIds) {
    if (orderIds.has(id) || !documentIds.has(id)) invalidArchiveField('project.documentIds')
    orderIds.add(id)
  }
  for (const document of bundle.documents) {
    if (!orderIds.has(document.id)) {
      project.documentIds.push(document.id)
      orderIds.add(document.id)
    }
  }

  for (const [docId, records] of Object.entries(bundle.versions)) {
    const versionIds = new Set(records.map((version) => version.id))
    for (const id of versionIds) claim(id, 'versions.id')
    for (const version of records) {
      if (version.parentId !== undefined && !versionIds.has(version.parentId)) {
        invalidArchiveField('versions.parentId')
      }
      for (const comment of version.snapshot.comments ?? []) {
        claimCommentIdentity(docId, comment, `versions.${docId}.snapshot.comments`)
      }
      for (const mark of version.snapshot.breathMarks ?? []) {
        claimBreathMarkIdentity(docId, mark, `versions.${docId}.snapshot.breathMarks`)
      }
      for (const link of version.snapshot.links ?? []) {
        claimLineageIdentity(docId, link, `versions.${docId}.snapshot.links`)
      }
      for (const link of version.snapshot.passageLinks ?? []) {
        claimPassageIdentity(docId, link, `versions.${docId}.snapshot.passageLinks`)
      }
      for (const passage of version.snapshot.markedPassages ?? []) {
        claimMarkedPassageIdentity(docId, passage, `versions.${docId}.snapshot.markedPassages`)
      }
      for (const note of version.snapshot.deliverables?.screenNotes ?? []) {
        claimScreenNoteIdentity(docId, note, `versions.${docId}.snapshot.deliverables.screenNotes`)
      }
      for (const row of version.snapshot.deliverables?.shots ?? []) {
        claimShotRowIdentity(docId, row, `versions.${docId}.snapshot.deliverables.shots`)
      }
      for (const mark of version.snapshot.deliverables?.doNotTranslate ?? []) {
        claimDoNotTranslateIdentity(docId, mark, `versions.${docId}.snapshot.deliverables.doNotTranslate`)
      }
      for (const term of version.snapshot.deliverables?.terms ?? []) {
        claimPronunciationAnchorIdentity(docId, term, `versions.${docId}.snapshot.deliverables.terms`)
      }
    }
  }
  for (const [docId, records] of Object.entries(bundle.cuts ?? {})) {
    if (!documentIds.has(docId)) invalidArchiveField(`cuts.${docId}`)
    const ids = new Set<string>()
    const cutCommentIds = new Set<string>()
    const cutAnchorIds = new Set<string>()
    const cutBreathMarkIds = new Set<string>()
    const cutLinkIds = new Set<string>()
    const cutPassageIds = new Set<string>()
    const cutPassageAnchorIds = new Set<string>()
    const cutScreenNoteIds = new Set<string>()
    const cutShotRowIds = new Set<string>()
    const cutDoNotTranslateIds = new Set<string>()
    const cutPronunciationAnchorIds = new Set<string>()
    for (const cut of records) {
      if (ids.has(cut.id)) invalidArchiveField(`cuts.${docId}`)
      ids.add(cut.id)
      claim(cut.id, `cuts.${docId}.id`)
      claim(cut.section.id, `cuts.${docId}.section.id`)
      for (const beat of cut.heldBeats ?? []) {
        if (beat.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.heldBeats.sectionId`)
        claim(beat.id, `cuts.${docId}.heldBeats.id`)
      }
      for (const comment of cut.comments ?? []) {
        if (comment.anchor.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.comments.sectionId`)
        if (cutCommentIds.has(comment.id)) invalidArchiveField(`cuts.${docId}.comments.id`)
        if (cutAnchorIds.has(comment.anchor.id)) invalidArchiveField(`cuts.${docId}.comments.anchor.id`)
        cutCommentIds.add(comment.id)
        cutAnchorIds.add(comment.anchor.id)
        claimCommentIdentity(docId, comment, `cuts.${docId}.comments`)
      }
      for (const mark of cut.breathMarks ?? []) {
        if (mark.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.breathMarks.sectionId`)
        if (cutBreathMarkIds.has(mark.id)) invalidArchiveField(`cuts.${docId}.breathMarks.id`)
        cutBreathMarkIds.add(mark.id)
        claimBreathMarkIdentity(docId, mark, `cuts.${docId}.breathMarks`)
      }
      for (const link of cut.links ?? []) {
        if (link.sectionId !== cut.section.id || !materialsByDocument.get(docId)?.has(link.materialId) || cutLinkIds.has(link.id)) invalidArchiveField(`cuts.${docId}.links`)
        cutLinkIds.add(link.id)
        claimLineageIdentity(docId, link, `cuts.${docId}.links`)
      }
      for (const note of cut.deliverables?.screenNotes ?? []) {
        if (note.anchor.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.deliverables.screenNotes.sectionId`)
        if (cutScreenNoteIds.has(note.id) || cutScreenNoteIds.has(note.anchor.id)) {
          invalidArchiveField(`cuts.${docId}.deliverables.screenNotes.id`)
        }
        cutScreenNoteIds.add(note.id)
        cutScreenNoteIds.add(note.anchor.id)
        claimScreenNoteIdentity(docId, note, `cuts.${docId}.deliverables.screenNotes`)
      }
      for (const row of cut.deliverables?.shots ?? []) {
        if (row.anchor.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.deliverables.shots.sectionId`)
        if (cutShotRowIds.has(row.id) || cutShotRowIds.has(row.anchor.id)) {
          invalidArchiveField(`cuts.${docId}.deliverables.shots.id`)
        }
        cutShotRowIds.add(row.id)
        cutShotRowIds.add(row.anchor.id)
        claimShotRowIdentity(docId, row, `cuts.${docId}.deliverables.shots`)
      }
      for (const mark of cut.deliverables?.doNotTranslate ?? []) {
        if (mark.anchor.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.deliverables.doNotTranslate.sectionId`)
        if (cutDoNotTranslateIds.has(mark.id) || cutDoNotTranslateIds.has(mark.anchor.id)) {
          invalidArchiveField(`cuts.${docId}.deliverables.doNotTranslate.id`)
        }
        cutDoNotTranslateIds.add(mark.id)
        cutDoNotTranslateIds.add(mark.anchor.id)
        claimDoNotTranslateIdentity(docId, mark, `cuts.${docId}.deliverables.doNotTranslate`)
      }
      // Pronunciation terms in a cut are the anchored ones that travelled with it (ADR
      // 0073): each must anchor to the cut's own section, and its anchor id is unique.
      for (const term of cut.deliverables?.terms ?? []) {
        if (term.anchor) {
          if (term.anchor.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.deliverables.terms.anchor.sectionId`)
          if (cutPronunciationAnchorIds.has(term.anchor.id)) {
            invalidArchiveField(`cuts.${docId}.deliverables.terms.anchor.id`)
          }
          cutPronunciationAnchorIds.add(term.anchor.id)
        }
        claimPronunciationAnchorIdentity(docId, term, `cuts.${docId}.deliverables.terms`)
      }
      for (const link of cut.passageLinks ?? []) {
        if (link.manuscript.sectionId !== cut.section.id) invalidArchiveField(`cuts.${docId}.passageLinks.manuscript.sectionId`)
        // A detached source end may outlive its material (ADR 0244 §6): removing a
        // material detaches the links a Cut holds to it, the same as the live document's.
        const sourceGone = link.material.state === 'detached' && !materialsByDocument.get(docId)?.has(link.material.materialId)
        if (!sourceGone && !materialsByDocument.get(docId)?.has(link.material.materialId)) invalidArchiveField(`cuts.${docId}.passageLinks.material.materialId`)
        const materialText = materialsByDocument.get(docId)?.get(link.material.materialId)?.body
        if (
          (materialText === undefined && !sourceGone) || durableTextRangeIntegrity(link.material, materialText).length > 0 ||
          durableTextRangeIntegrity(link.manuscript, cut.section.body).length > 0 ||
          !isValidIsoTimestamp(link.createdAt)
        ) invalidArchiveField(`cuts.${docId}.passageLinks`)
        if (cutPassageIds.has(link.id)) invalidArchiveField(`cuts.${docId}.passageLinks.id`)
        if (cutPassageAnchorIds.has(link.material.id) || cutPassageAnchorIds.has(link.manuscript.id)) invalidArchiveField(`cuts.${docId}.passageLinks.anchor.id`)
        cutPassageIds.add(link.id)
        cutPassageAnchorIds.add(link.material.id)
        cutPassageAnchorIds.add(link.manuscript.id)
        claimPassageIdentity(docId, link, `cuts.${docId}.passageLinks`)
      }
    }
  }
  for (const [docId, takes] of Object.entries(bundle.takes ?? {})) {
    if (!documentIds.has(docId)) invalidArchiveField(`takes.${docId}`)
    const ownedSections = sectionIdsByDocument.get(docId)
    for (const anchor of takes.anchors) {
      if (anchor.sectionId !== null && !ownedSections?.has(anchor.sectionId)) {
        invalidArchiveField(`takes.${docId}.anchors.sectionId`)
      }
      claim(anchor.id, `takes.${docId}.anchors`)
    }
    for (const take of takes.takes) claim(take.id, `takes.${docId}.takes`)
  }
  for (const line of bundle.savedLines ?? []) {
    if (!documentIds.has(line.docId)) invalidArchiveField('savedLines.docId')
    if (
      line.sectionId !== null &&
      !sectionIdsByDocument.get(line.docId)?.has(line.sectionId)
    ) {
      invalidArchiveField('savedLines.sectionId')
    }
    claim(line.id, 'savedLines.id')
  }
  // A file never holds what its project deleted for good, written or read.
  return gone ? withoutMaterials(bundle, gone) : bundle
}

/** Every material of a format 2 file, which a link on any page may name. */
const acrossPages = (lists: readonly unknown[]): MaterialItem[] =>
  lists.flatMap((list, at) => (Array.isArray(list) ? list.map((material, index) => parseMaterial(material, `materials[${at}][${index}]`)) : []))

/** Strictly parse history because import re-keys every nested snapshot before writing. */
function parseVersions(value: unknown, documentIds: ReadonlySet<string>, elsewhere: readonly MaterialItem[]): Record<string, DocumentVersion[]> {
  if (value === undefined) return {}
  if (!isPlainObject(value)) invalidArchiveField('versions')
  const versionsByDocument: Record<string, DocumentVersion[]> = {}
  const versionIds = new Set<string>()
  for (const [docId, records] of Object.entries(value)) {
    const path = `versions.${docId}`
    if (!documentIds.has(docId) || !Array.isArray(records)) invalidArchiveField(path)
    versionsByDocument[docId] = records.map((record, index) => {
      const versionPath = `${path}[${index}]`
      if (!isPlainObject(record)) invalidArchiveField(versionPath)
      const id = requiredString(record.id, `${versionPath}.id`)
      if (versionIds.has(id)) invalidArchiveField(`${versionPath}.id`)
      versionIds.add(id)
      const recordDocId = requiredString(record.docId, `${versionPath}.docId`)
      if (recordDocId !== docId) invalidArchiveField(`${versionPath}.docId`)
      const parentId = optionalString(record.parentId, `${versionPath}.parentId`)
      const wordCount = record.wordCount
      if (typeof wordCount !== 'number' || !Number.isFinite(wordCount) || wordCount < 0) {
        invalidArchiveField(`${versionPath}.wordCount`)
      }
      return {
        id,
        docId: recordDocId,
        label: requiredString(record.label, `${versionPath}.label`),
        createdAt: requiredString(record.createdAt, `${versionPath}.createdAt`),
        wordCount,
        // ADR 0198. Optional on the way in, and only on the way in: an archive written
        // before a version could carry a change note has no such key, and reads as no
        // note rather than as a corrupt file. Everything the studio writes from here on
        // carries it, so what changed survives export and re-import.
        note: optionalString(record.note, `${versionPath}.note`) ?? '',
        ...(parentId === undefined ? {} : { parentId }),
        snapshot: parseVersionSnapshot(record.snapshot, `${versionPath}.snapshot`, docId, elsewhere),
      }
    })
  }
  return versionsByDocument
}

/**
 * Parse + VALIDATE `.ktb` v1 file text into a `KtbBundle`. Throws `KtbFormatError`
 * on: text that is not JSON; a top level that is not an object; a
 * `ktbFormatVersion` that is missing or is none of `1` to `6` (the forward-compat gate —
 * an unknown FUTURE version is rejected, never silently accepted); a missing
 * `project` or `documents`. The optional arrays are tolerant: an absent
 * `materials` defaults to `[]`, an absent `versions` to `{}`, and an absent
 * `projects` to `[]` (an older file with no grouping — everything in it belongs to
 * the default project). The later optional v1 archive fields follow the same rule:
 * absent Cuts, Takes, or Saved Lines read as empty rather than rejecting a valid
 * older backup.
 */
export function parseKtb(text: string): KtbBundle {
  // An empty file is not "invalid JSON" — it is the husk a failed save leaves behind
  // (the Save dialog creates the file first; a write that dies afterwards leaves 0
  // bytes, observed 2026-08-24). Name that plainly so the writer knows the fix is to
  // export again, not that their copy is corrupt.
  if (text.trim() === '') {
    throw new KtbFormatError(
      'Not a valid .ktb file: the file is empty. An empty copy usually means the save that made it failed partway — export the project again and import the new file.',
    )
  }
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new KtbFormatError('Not a valid .ktb file: the contents are not valid JSON.')
  }
  if (!isPlainObject(raw)) {
    throw new KtbFormatError('Not a valid .ktb file: expected a JSON object at the top level.')
  }
  const format = raw.ktbFormatVersion
  if (format !== 1 && format !== 2 && format !== 3 && format !== 4 && format !== 5 && format !== KTB_FORMAT_VERSION) {
    throw new KtbFormatError(
      `Unsupported .ktb format version: this build reads up to version ${KTB_FORMAT_VERSION}, ` +
        `but the file says ${JSON.stringify(raw.ktbFormatVersion)}.`,
    )
  }
  if (!isPlainObject(raw.project)) {
    throw new KtbFormatError('Invalid .ktb file: it is missing the "project".')
  }
  if (!Array.isArray(raw.documents)) {
    throw new KtbFormatError('Invalid .ktb file: it is missing the "documents" list.')
  }

  const materialFiles = parseMaterialFiles(raw.materialFiles)
  const documentIds = new Set(
    raw.documents
      .filter(isPlainObject)
      .map((document) => document.id)
      .filter((id): id is string => typeof id === 'string'),
  )
  const documents = raw.documents.map((value, index) => {
    if (!isPlainObject(value)) return value as unknown as StudioDocument
    // The v1 parser remains tolerant of older live-document fields, but this one
    // claimed structured fact must be valid wherever it appears.
    if (value.importRecord === undefined) return value as unknown as StudioDocument
    return {
      ...value,
      importRecord: parseImportRecord(value.importRecord, `documents[${index}].importRecord`),
    } as unknown as StudioDocument
  })

  const elsewhere = format >= 2 ? acrossPages([raw.project.sharedMaterials, ...raw.documents.map((document) => isPlainObject(document) && document.materials)]) : []

  return {
    ktbFormatVersion: format,
    app: 'katib-studio',
    appVersion: typeof raw.appVersion === 'string' ? raw.appVersion : '',
    project: raw.project as unknown as Project,
    documents,
    materials: Array.isArray(raw.materials) ? (raw.materials as unknown as MaterialItem[]) : [],
    versions: parseVersions(raw.versions, documentIds, elsewhere),
    cuts: parseCuts(raw.cuts),
    takes: parseTakes(raw.takes),
    savedLines: parseSavedLines(raw.savedLines),
    projects: Array.isArray(raw.projects) ? (raw.projects as unknown as Project[]) : [],
    ...(materialFiles ? { materialFiles } : {}),
  }
}
