/**
 * DELIVERABLE specs (DATA, ADR 0002; contract in ADR 0025).
 *
 * Everything the Deliverables node knows about the trade it is handing work to:
 * which outputs a production of this kind makes, the vocabulary its shot list uses,
 * the caption norms it chunks to, and the conventions its on-screen text follows —
 * each with the plain sentence saying whose rule it is.
 *
 * DATA for the same reason a Format or a packaging profile is: none of these numbers
 * are ours. Netflix moves a character limit, a house adopts a different footage
 * vocabulary, a second kind of production wants a different set of outputs — that is
 * a change to this file and to no component.
 *
 * THREE KINDS OF NUMBER, kept apart on purpose (ADR 0004 — an honest label rides with
 * every proxy). This is the same three-way split the packaging profile uses, and for
 * the same reason: the studio must never be able to present one as another.
 *
 *  - a **rule** is enforced by somebody. Nothing in this file is: no destination
 *    rejects a shot list, and captions here are untimed, so there are no enforced
 *    numbers here at all. The type exists so that a future one cannot be smuggled in
 *    as a convention.
 *  - a **norm** is a published editorial standard from a named body (Netflix's 42
 *    characters a line, BBC's 160–180 words a minute). Real, citable, and other
 *    people's.
 *  - a **convention** is what the trade does without anybody publishing it as a
 *    standard. It is always labelled, and it never colours anything as an error.
 *
 * What is deliberately NOT here: anything that would make the studio produce a
 * VISUAL DESIGN. No fonts, no colours, no sizes, no safe-area geometry, no image
 * dimensions. The studio holds the words that go on a graphic; somebody else makes
 * the graphic.
 */

import { isSpokenSurface, type Format } from '@katib/core'

/** A published editorial standard from a named body. Never presented as enforced. */
export interface DeliverableNorm {
  value: number
  /** Whose standard this is, and where it is written down. */
  source: string
}

/** What the trade does, without anyone publishing it as a standard. Always labelled. */
export interface DeliverableConvention {
  low: number
  high: number
  /** Whose habit this is, and why it is not a rule. */
  source: string
}

/* ---- the shot / B-roll list ------------------------------------------------ */

/**
 * One value of the shot list's "Footage type" column.
 *
 * NOT called "shot type": in StudioBinder's own template "Shot Type" means the CAMERA
 * ANGLE, and framing is "Shot Size". This column is the other axis entirely — where
 * the picture comes from — so it takes a different word and cannot be mistaken for a
 * camera spec the studio has no business having an opinion about.
 */
export interface FootageTypeOption {
  id: string
  label: string
}

/**
 * One value of the shot list's "Delivery" column — HOW this part is delivered, as
 * opposed to what is seen over it (`FR-U264`, ADR 0036 §2).
 *
 * Data for the reason `FootageTypeOption` is data: these are the production's words,
 * not the studio's. R3's evidence is that every trade convention keeps camera and
 * delivery cues structurally apart from the spoken prose, and the newsroom systems that
 * carry them keep them in a declared list rather than as free prose, so the writer picks
 * one rather than typing a cue the edit then has to interpret. `notes` on the same row is
 * still there for anything the list does not say.
 */
export interface DeliveryMarkOption {
  id: string
  /** Plain writer-facing words, in the register a script actually uses. */
  label: string
}

/* ---- translations: languages, register, numerals (LANG-011, LEX-015) -------- */

/**
 * One language the writer can translate the script into — the option a subtitle tool's
 * "Add language" dropdown offers (YouTube Studio, Amara). DATA for the reason every list
 * in this file is: the codes are BCP 47 / the IANA subtag registry, not the studio's.
 */
export interface LanguageOption {
  /** BCP 47 language code — the stable id stored on the translation. */
  code: string
  /** The writer-facing name, in the studio's own chrome language (English). */
  label: string
  /** Base text direction, so the picker and the language's own name render bidi-correct. */
  dir: 'ltr' | 'rtl'
}

/**
 * One Arabic register/variety — shown only for an Arabic translation (LANG-011). The id is
 * the BCP 47 subtag; the label is writer-friendly. `ar` is Modern Standard (Fusha); the
 * others are the region varieties (`research/register-and-language-variety.md`).
 */
export interface RegisterOption {
  /** BCP 47 subtag, stored as the register id. */
  id: string
  label: string
}

/**
 * One numeral family the writer can choose to DISPLAY (LEX-015) — shown only for an Arabic
 * translation. The id is the CLDR numbering-system name; core's `toNumerals` maps to it.
 */
export interface NumeralSystemOption {
  /** CLDR numbering-system id: 'latn' | 'arab' | 'arabext'. */
  id: string
  label: string
  /** A short sample string, so the picker can preview the family beside its name. */
  sample: string
}

/** One answer to how the script's numbers, or the studio's dates, go out (ADR 0257 VD-19). `''` is
 *  the default, which a project keeps nothing for. */
export interface OutgoingOption {
  id: string
  label: string
}

/* ---- captions -------------------------------------------------------------- */

export interface CaptionNorms {
  /** Characters a line, counted in grapheme clusters. */
  charactersPerLine: DeliverableNorm
  /** How many lines one caption may use. */
  linesPerCaption: DeliverableNorm
  /** Reading speed, in characters a second. Stated, never used to invent a timing. */
  charactersPerSecond: DeliverableNorm
  /** Reading speed, in words a minute — the same fact from the other tradition. */
  wordsPerMinute: DeliverableConvention
  /**
   * Why this draft carries no timecodes, in the writer's own language. Load-bearing
   * text, not a disclaimer: it is the single honest reason the studio refuses to emit
   * WebVTT or SRT (ADR 0004).
   */
  untimedNote: string
  /** What the file is for and who accepts it in this shape. */
  handoffNote: string
  /** The trade's own warning about automatic line breaking, quoted. */
  automationCaution: string
}

/* ---- on-screen text -------------------------------------------------------- */

/** The two kinds of on-screen words this studio writes. Ids match core's `ScreenNoteKind`. */
export type ScreenNoteKindId = 'lower-third' | 'quote-card'

export interface ScreenNoteSpec {
  kind: ScreenNoteKindId
  /** The writer-facing name. The neutral trade word, never a genericised brand. */
  label: string
  /** One plain sentence: what this is and where it appears. */
  blurb: string
  /** What the first slot holds. */
  primaryLabel: string
  /** What the second slot holds. */
  secondaryLabel: string
  /**
   * The script cue this is written as in a screenplay — cue word in capitals, colon,
   * the words in quotation marks. It is what the handoff view prints.
   */
  scriptCue: string
  /** Roughly how many characters fit on one line. Convention, never enforced. */
  lineCharacters?: DeliverableConvention
  /** How long it typically stays up, in seconds. Convention. */
  screenSeconds?: DeliverableConvention
  /** Anything else the writer should know, in plain words. */
  note: string
}

/* ---- the set of outputs ----------------------------------------------------- */

/**
 * What a capability needs from the WRITING SURFACE of the document it would appear on
 * (ADR 0169). A production kind declares its outputs; this says which of them a given
 * document's Format is actually able to have.
 *
 * It is the requirement half of a two-sided declaration, and that is the point: the
 * capability says what it needs, the Format says what it is (`editorSurface`,
 * `reelCapable` — both already shipped pack data), and availability is the two meeting.
 * Neither side lists the other, so a sixth Format arriving in the pack is scoped
 * correctly the day it is written, with no list anywhere to keep in step.
 *
 *  - `'spoken-surface'` — the words are said out loud off a prompter. A shot list,
 *    on-screen text, a caption draft, a pronunciation guide and a teaser post all need
 *    this: each one is paperwork for a shoot, and a Newsletter is not shot.
 *  - `'reels'` — the Format's sections can be marked as Shorts (`Format.reelCapable`,
 *    ADR 0149 phase 2b). Only Shorts to cut needs it.
 */
export type FormatRequirement = 'spoken-surface' | 'reels'

/**
 * One child node under Deliverables. The tree renders these in order, so which
 * outputs a production makes is DATA — a different kind of production declares a
 * different list and no component changes.
 */
export interface DeliverableNodeSpec {
  /** Stable id; also the middle-pane view id (`deliverable.shot-list`). Never renamed. */
  id: string
  /** Plain writer language. */
  label: string
  /** One honest sentence for the node's own header. */
  blurb: string
  /**
   * What a document's Format must be for this node to exist for it (ADR 0169). Absent
   * means every Format in the project carries it — Translations and the Editor handoff
   * page are the two that really are universal, because a newsletter is translated and
   * handed over exactly as a script is.
   *
   * This is the seam the format-capability leak ran through: the profile is named by the
   * PROJECT TYPE, so before this field every document in a YouTube video project — the
   * script, and the newsletter, thread and article cut from it — was offered the whole
   * list, shot list and captions included.
   */
  requires?: readonly FormatRequirement[]
}

/**
 * WHAT ABSENCE LOOKS LIKE when a surface reads a field the profile does not declare
 * (ADR 0213) — empty headings and zero norms, never another production kind's words.
 *
 * The posture is `exportLabels.ts`'s own, written when the Campaign first declared no
 * profile at all (ADR 0158) and now the one home for it: a table drawn with a visibly
 * blank heading is honest, and one quietly labelled "Footage type" for a copy job is not.
 * `profileDataGaps` makes every one of these unreachable for a node that needs the data,
 * so they are the shape of a bug rather than a fallback anyone is meant to hit.
 */
export const NO_SHOT_COLUMNS: NonNullable<DeliverablesProfile['shotColumns']> = {
  ordinal: '',
  section: '',
  passage: '',
  start: '',
  end: '',
  visual: '',
  footageType: '',
  source: '',
  notes: '',
  delivery: '',
}

export const NO_SHORT_COLUMNS: NonNullable<DeliverablesProfile['shortColumns']> = {
  ordinal: '',
  section: '',
  title: '',
  hook: '',
  coverLine: '',
  caption: '',
  duration: '',
  position: '',
  end: '',
  script: '',
}

const NO_NORM: DeliverableNorm = { value: 0, source: '' }

export const NO_CAPTION_NORMS: CaptionNorms = {
  charactersPerLine: NO_NORM,
  linesPerCaption: NO_NORM,
  charactersPerSecond: NO_NORM,
  wordsPerMinute: { low: 0, high: 0, source: '' },
  untimedNote: '',
  handoffNote: '',
  automationCaution: '',
}

/**
 * WHICH FIELDS A PROFILE MUST DECLARE, and which it declares only if it has them
 * (ADR 0213).
 *
 * Four fields are required of every production kind: its `id`, its `label`, the `nodes`
 * it hands over, and the `languages` those nodes are written in — with the Arabic
 * register and numeral options that ride with a language. Nothing there is a fact about
 * video. A studio whose first law is that both languages are one writer's work has no
 * production kind that answers "none" to which languages it writes in.
 *
 * Everything else is OPTIONAL, and every optional field belongs to a node: the shot
 * columns and the footage vocabulary to the shot list, the caption norms to the caption
 * draft, the screen-note specs and the graphic hold to on-screen text and quote cards,
 * the short columns and the frame to the shorts export. A campaign has no shoot, so it
 * declares none of them — which is the difference between a profile that says nothing
 * about a shot list and one that declares an empty one.
 *
 * The pairing is not left to a reader: `profileDataGaps` below states which data each
 * node needs, and `deliverablesProfileData.test.ts` fails the build for a profile that
 * declares a node whose data is missing. So optional here never means a node with
 * nothing behind it.
 */
export interface DeliverablesProfile {
  id: string
  label: string
  nodes: readonly DeliverableNodeSpec[]
  /** The shot list's origin vocabulary. Declared only by a kind that is shot. */
  footageTypes?: readonly FootageTypeOption[]
  /**
   * The delivery vocabulary this production speaks. An empty list means this kind of
   * production has no delivery channel, and the shot-list column and the canvas marker
   * both disappear — a surface never opens onto something that does not exist here.
   * Absent says the same thing one step earlier: this kind is not performed at all.
   */
  deliveryMarks?: readonly DeliveryMarkOption[]
  /**
   * The languages this production's Translations node offers in its "Add a language"
   * picker (LANG-011). DATA per project type (ADR 0002): a production that ships a
   * Translations node ships its own language list; one that declares none can leave this
   * empty. The set is a curated list of real subtitle languages, each with its BCP 47 code.
   */
  languages: readonly LanguageOption[]
  /**
   * The Arabic register/variety options a translation can be tagged with (LANG-011),
   * shown only when the picked language is Arabic. Data, same shape as `deliveryMarks`.
   */
  arabicRegisters: readonly RegisterOption[]
  /**
   * The numeral families an Arabic translation can DISPLAY its derived output in (LEX-015),
   * shown only when the picked language is Arabic. Data; core's `toNumerals` does the map.
   */
  numeralSystems: readonly NumeralSystemOption[]
  /** How the script's numbers and the studio's dates may go out, for the hand-off's settings. */
  scriptNumerals: readonly OutgoingOption[]
  calendars: readonly OutgoingOption[]
  /** The caption draft's published norms. Declared only by a kind that is spoken. */
  captions?: CaptionNorms
  /**
   * The default hold (in seconds) an on-screen graphic — a lower third or a quote card —
   * stays up in the preview when the writer has authored no hold of its own on the note
   * (ADR 0078). DATA per project type (ADR 0002): this is the seam that decides the
   * graphic-hold value, so a different kind of production declares its own default without
   * touching the preview code. It replaces the hardcoded `GRAPHIC_WINDOW_SECONDS = 5` the
   * preview used to carry; the value stays 5, but it is pack DATA now and an authored
   * `ScreenNote.holdSeconds` overrides it. One default is enough — a name card and a quote
   * card can each be overridden individually where they need to differ.
   */
  defaultGraphicHoldSeconds?: number
  /** The on-screen text kinds. Declared only by a kind that puts words over a picture. */
  screenNotes?: readonly ScreenNoteSpec[]
  /**
   * The shot list's column headers, in order, as the trade names them. Data because
   * they are somebody else's words: "Visual" is Boords', "Notes" is universal, and
   * "Footage type" exists because "Shot type" is already taken (see above).
   */
  shotColumns?: {
    ordinal: string
    section: string
    passage: string
    /** When the marked passage's DERIVED coverage estimates to start (ADR 0089). Plain,
     *  broad-audience wording — not the broadcast rundown's own "Front time". */
    start: string
    /** When it estimates to end. */
    end: string
    visual: string
    footageType: string
    source: string
    notes: string
    delivery: string
    /** Who speaks the passage (ADR 0257 VD-13). A production that declares no word for it has
     *  no Speaker on its rows and none in its files. */
    speaker?: string
  }
  /** Where the shot list's one-row-per-marked-passage shape comes from. */
  shotListNote?: string
  /**
   * The shorts list's column headers, in order — data for the same reason
   * `shotColumns` is: they are the destination's words, not the studio's, and a second
   * destination is a second record rather than a second panel (ADR 0030).
   */
  shortColumns?: {
    ordinal: string
    section: string
    title: string
    hook: string
    coverLine: string
    caption: string
    duration: string
    /** When this short is estimated to appear on the video's own running clock (ADR
     *  0051's deferred column, ADR 0093) — the SAME `sectionFrontTimeSeconds` arithmetic
     *  and `formatFrontTime` `~` estimate stamp the Inspector's own "Appears at" row
     *  already uses, so the exported column and the screen a writer marked it on can
     *  never disagree. */
    position: string
    /** When it is estimated to be OVER — `position` plus the section's own playable
     *  runtime, so a Short states both its ends rather than one (ADR 0172). Derived from
     *  the same two shipped functions the columns beside it read, never a third clock. */
    end: string
    script: string
  }
  /**
   * The one surface a marked short is met on, drawn as a labelled mock frame under
   * ADR 0024's preview law: nothing false is drawn, and it never becomes a file. The
   * aspect is DATA because it belongs to the destination — 9:16 is the shape a short
   * is watched in, not a fact about this studio.
   */
  shortFrame?: {
    /** The name creators already use for this place. */
    label: string
    /** The frame's aspect, as two numbers so the drawing can compute its own box. */
    aspectWidth: number
    aspectHeight: number
    // `blurb` was removed here (view-headers-and-standing-explainers.md, 2026-08-21
    // census): `ShortFrame.tsx` never read it — `grep -rn "shortFrame\." apps/studio/src
    // packages/packs/src` found only `.aspectWidth`/`.aspectHeight` outside tests. The
    // hardcoded figcaption this comment used to cite as the "load-bearing" reason to
    // keep this dead field was itself cut studio-wide (owner direction 16, 2026-08-27,
    // register row 45 — no standing disclaimer prose anywhere) — the frame's own crude
    // drawn look carries the "this is a drawing" fact now, not a printed sentence.
  }
  /**
   * The teaser post's own mock frame (ADR 0144), the second instance of the same
   * preview law `shortFrame` above states — and deliberately not a second MECHANISM:
   * `ShortFrame.tsx` draws both from one shared plate.
   *
   * OPTIONAL, and that is the whole feature-availability rule (ADR 0002): a profile
   * that carries no `deliverable.teaser` node declares no frame either, so a project
   * type that does not announce its episodes ahead of time simply has none of this.
   *
   * The aspect belongs to the destination, exactly as 9:16 does above: **1:1**, from
   * YouTube's own Community-post spec — the artifact ADR 0144 actually models, a photo
   * in the channel's feed, not the Premiere page it deliberately declines. YouTube's
   * own Help page states it plainly: "We suggest 1:1 ratio because that's how images
   * are shown in the feed" (`support.google.com/youtube/answer/7124474`,
   * `research/episode-teaser-and-announcement-assets.md`, "Second pass, 2026-08-28" —
   * correcting the 16:9 premiere-thumbnail figure the teaser first shipped with, which
   * was the spec for the mechanism the ADR chose NOT to model).
   */
  teaserFrame?: {
    /** The frame's aspect, as two numbers so the drawing can compute its own box. */
    aspectWidth: number
    aspectHeight: number
  }
  /**
   * Promoting a marked short into its OWN document — the item ADR 0023 logged as
   * deferred and ADR 0029 sequenced into N8.
   *
   * The Format the new document is written in is DATA for the same reason every other
   * id in this file is: a different destination cuts its shorts into a different
   * writing surface, and nothing in core or in the studio should know the id
   * `format.short-video` by name. A profile that declares none offers no promotion,
   * exactly as an undeclared destination shows no Packaging node.
   */
  shortDocument?: {
    /** The Format the promoted document is written in, by pack id. */
    formatId: string
    /** The writer-facing name of the act. Never an internal id. */
    action: string
    /** One plain sentence naming what travels and what stays where it was written. */
    note: string
  }
}

/**
 * THE LANGUAGES A PRODUCTION IS WRITTEN IN, and the two choices that ride with Arabic —
 * shared by every profile rather than copied into each (ADR 0213).
 *
 * A curated set of real languages, each with its BCP 47 code and base direction: the set
 * a subtitle tool's "Add language" dropdown offers (YouTube Studio's own list is this
 * shape), which is also the set a campaign runs in. Codes are BCP 47 / the IANA subtag
 * registry; `dir` is the language's base direction, so an RTL language renders right. Not
 * the full registry (~8000 entries): the common languages every tool actually lists
 * (research/register-and-language-variety.md). Nothing in it is a fact about video, so a
 * second production kind reads the same list rather than keeping a second copy of it. A
 * kind that genuinely writes in a different set declares its own array instead.
 */
export const WRITTEN_LANGUAGES: readonly LanguageOption[] = [
  { code: 'ar', label: 'Arabic', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Spanish', dir: 'ltr' },
  { code: 'fr', label: 'French', dir: 'ltr' },
  { code: 'de', label: 'German', dir: 'ltr' },
  { code: 'pt', label: 'Portuguese', dir: 'ltr' },
  { code: 'it', label: 'Italian', dir: 'ltr' },
  { code: 'nl', label: 'Dutch', dir: 'ltr' },
  { code: 'pl', label: 'Polish', dir: 'ltr' },
  { code: 'ru', label: 'Russian', dir: 'ltr' },
  { code: 'uk', label: 'Ukrainian', dir: 'ltr' },
  { code: 'tr', label: 'Turkish', dir: 'ltr' },
  { code: 'fa', label: 'Persian', dir: 'rtl' },
  { code: 'ur', label: 'Urdu', dir: 'rtl' },
  { code: 'he', label: 'Hebrew', dir: 'rtl' },
  { code: 'hi', label: 'Hindi', dir: 'ltr' },
  { code: 'bn', label: 'Bengali', dir: 'ltr' },
  { code: 'ta', label: 'Tamil', dir: 'ltr' },
  { code: 'id', label: 'Indonesian', dir: 'ltr' },
  { code: 'vi', label: 'Vietnamese', dir: 'ltr' },
  { code: 'th', label: 'Thai', dir: 'ltr' },
  { code: 'ja', label: 'Japanese', dir: 'ltr' },
  { code: 'ko', label: 'Korean', dir: 'ltr' },
  { code: 'zh', label: 'Chinese', dir: 'ltr' },
  { code: 'sw', label: 'Swahili', dir: 'ltr' },
]

/**
 * The Arabic varieties, each a BCP 47 subtag. `ar` is Modern Standard (Fusha) — the
 * pan-Arab default; the others are the region varieties a conversational piece may want
 * (research/register-and-language-variety.md). `ajp` (South Levantine) is deprecated in
 * favour of `apc`, so Levantine stores `apc`. A campaign reads the same list: which
 * Arabic an ad speaks is the same question a subtitle asks.
 */
export const ARABIC_REGISTERS: readonly RegisterOption[] = [
  { id: 'ar', label: 'Modern Standard (Fusha)' },
  { id: 'arz', label: 'Egyptian' },
  { id: 'apc', label: 'Levantine' },
  { id: 'afb', label: 'Gulf' },
  // "Moroccan / Maghrebi", the register record's own form for `ary`
  // (research/register-and-language-variety.md): the variety is named after its language
  // as "Arabic (Moroccan / Maghrebi)", and a bracket inside that bracket read as a fault.
  { id: 'ary', label: 'Moroccan / Maghrebi' },
]

/**
 * The three numeral families CLDR names (UTS #35 Part 3). `latn` is the default, so a
 * translation left on it stores nothing. The sample previews the family beside its name.
 */
const NUMERAL_SYSTEMS: readonly NumeralSystemOption[] = [
  { id: 'latn', label: 'Western', sample: '0123456789' },
  { id: 'arab', label: 'Arabic-Indic', sample: '٠١٢٣٤٥٦٧٨٩' },
  { id: 'arabext', label: 'Extended (Eastern)', sample: '۰۱۲۳۴۵۶۷۸۹' },
]

/** The script's own numbers: as typed, by the words around (Word's Context), or in one family. */
const SCRIPT_NUMERALS: readonly OutgoingOption[] = [
  { id: '', label: 'As typed' },
  { id: 'context', label: 'By the words around' },
  ...NUMERAL_SYSTEMS,
]

const CALENDARS: readonly OutgoingOption[] = [
  { id: '', label: 'Gregorian' },
  { id: 'hijri', label: 'Hijri' },
  { id: 'both', label: 'Gregorian and Hijri' },
]

/**
 * The long-video (YouTube documentary/explainer) deliverable set, as of the
 * 2026-08-16 research pass. Every `source` below names a real published document;
 * see ADR 0025's research record.
 */
/**
 * The one node whose row stands among the DOCUMENT's own rows, "Shorts to cut", beside
 * Sections and Cuts, and not in the Deliverables list (ADR 0247; the phone design's §7.1
 * and §7.8). The marks a writer makes in the script and the list handed over are one
 * thing, so they are one row: the tree's row opens this node, on every width.
 */
export const SHORTS_DELIVERABLE_ID = 'deliverable.shorts'

export const LONG_VIDEO_DELIVERABLES_PROFILE = {
  id: 'deliverables.long-video',
  label: 'YouTube video',
  nodes: [
    {
      id: 'deliverable.shot-list',
      label: 'Shot list',
      blurb:
        'What the edit puts on screen over the script, and where it comes from. Mark a passage in the script to add a row — as many or as few as the piece needs.',
      // A shot list is what a camera and an edit are given. A Newsletter, Thread or
      // Article has neither (ADR 0169).
      requires: ['spoken-surface'],
    },
    {
      id: 'deliverable.on-screen-text',
      label: 'On-screen text',
      blurb:
        'Lower thirds and other words that appear over the picture, each belonging to the exact line of script it goes with.',
      // There is no picture to put words over unless the piece is shot (ADR 0169).
      requires: ['spoken-surface'],
    },
    {
      id: 'deliverable.quote-cards',
      label: 'Quote cards',
      blurb:
        'A quoted line, who said it, and where it came from. The words only — the studio never makes the card itself.',
      // The card is a graphic the edit builds and puts on screen (ADR 0169).
      requires: ['spoken-surface'],
    },
    {
      id: 'deliverable.captions',
      label: 'Captions',
      blurb:
        'The script as caption-sized lines, with no timings. Real WebVTT or SRT needs the recorded audio. Pick a language to see its captions once you have added a translation.',
      // A caption draft is the script split for words somebody says out loud; prose read
      // silently has none (ADR 0156, and the same predicate here — ADR 0169).
      requires: ['spoken-surface'],
    },
    {
      id: 'deliverable.translations',
      label: 'Translations',
      blurb:
        'The script in other languages, paragraph by paragraph. Type or paste each one — the studio never translates. Captions for each language fall out on the Captions page.',
    },
    {
      id: 'deliverable.dubbing-script',
      label: 'Dubbing script',
      blurb: 'Who says what in each language.',
      // Words somebody records in another language (ADR 0257 VD-14).
      requires: ['spoken-surface'],
    },
    {
      id: 'deliverable.pronunciation',
      label: 'Pronunciation',
      blurb: 'How to say the names and terms in this script, for whoever reads it aloud.',
      // Its own blurb states the requirement: "for whoever reads it aloud" (ADR 0169).
      requires: ['spoken-surface'],
    },
    {
      id: SHORTS_DELIVERABLE_ID,
      // One row, "Shorts to cut": the row among the document's own rows that used to be a
      // branch of locators opens this list instead, and the Deliverables list has no second
      // row for it (`deliverableListNodes`; ADR 0247, the phone design's §7.1 and §7.8).
      // The list you hand over and the marks it is made of are one thing.
      label: 'Shorts to cut',
      blurb:
        'The moments already marked in the script, with the title, opening line, cover line and description each one would be posted with, and how long each is estimated to run.',
      // The list of what was MARKED, so it needs the Format that can mark
      // (`reelCapable`, ADR 0149 phase 2b) — not merely a spoken one (ADR 0169).
      requires: ['reels'],
    },
    {
      // ADR 0144. The writing half of the announcement a creator posts before the
      // episode airs: an image SLOT described in words, and the caption itself. The
      // premiere date and time is NOT here — it is a structured platform fact about the
      // video, so it lives with the other structured platform facts in Packaging
      // (`PackagingProfile.premiere`), and this page only reads it back.
      id: 'deliverable.teaser',
      label: 'Teaser post',
      blurb:
        'The photo and caption creators post to announce an episode before it airs — the words and the slot, never a finished image.',
      // An episode announced before it airs — there is no airing for a piece that is
      // read (ADR 0169).
      requires: ['spoken-surface'],
    },
    {
      id: 'deliverable.handoff',
      label: 'Editor handoff',
      blurb: 'The script and everything above, on one read-only page to hand over.',
    },
  ],
  // The origin axis, drawn from documentary/explainer practice: archival, stock,
  // re-enactment and establishing shots (Riverside, Wikipedia "B-roll"), plus the
  // screen recordings, motion graphics and talking-head rows an explainer really uses
  // (TechSmith, Celtx's AV video-column list).
  footageTypes: [
    { id: 'footage.talking-head', label: 'Talking head' },
    { id: 'footage.original', label: 'Original footage' },
    { id: 'footage.stock', label: 'Stock' },
    { id: 'footage.archival', label: 'Archival' },
    { id: 'footage.screen-recording', label: 'Screen recording' },
    { id: 'footage.graphic', label: 'Graphic / motion graphic' },
    { id: 'footage.animation', label: 'Animation' },
    { id: 'footage.still', label: 'Still or photo' },
    { id: 'footage.reenactment', label: 'Re-enactment' },
    { id: 'footage.text-on-screen', label: 'Text on screen' },
  ],
  // The delivery vocabulary a documentary/explainer really uses. "To camera" and
  // "Voice-over" are the two named in every AV script; the numbered camera calls are the
  // multi-camera and TV-news convention R3 cites; "Piece to camera" is the BBC's own term
  // for a presenter addressing the lens on location.
  deliveryMarks: [
    { id: 'delivery.to-camera', label: 'To camera' },
    { id: 'delivery.to-camera-1', label: 'To camera 1' },
    { id: 'delivery.to-camera-2', label: 'To camera 2' },
    { id: 'delivery.piece-to-camera', label: 'Piece to camera' },
    { id: 'delivery.voice-over', label: 'Voice-over' },
    { id: 'delivery.off-camera', label: 'Off camera' },
    { id: 'delivery.interview', label: 'Interview answer' },
  ],
  languages: WRITTEN_LANGUAGES,
  arabicRegisters: ARABIC_REGISTERS,
  numeralSystems: NUMERAL_SYSTEMS,
  scriptNumerals: SCRIPT_NUMERALS,
  calendars: CALENDARS,
  shotColumns: {
    ordinal: '#',
    section: 'Section',
    // The passage the writer marked — the audio side of a two-column AV script, the words
    // the picture goes over. It is the anchor's own quote, never retyped (ADR 0025 addendum).
    passage: 'Passage',
    // Plain "Start"/"End" (ADR 0089) — not the broadcast rundown's own "Front time"/"Back
    // time" jargon, following this studio's own plain-English voice (the Inspector's
    // "Appears at" precedent). Both are estimates over the estimated speaking pace, never
    // a shoot-day time; `formatFrontTime`'s `~` says so on every value.
    start: 'Start',
    end: 'End',
    visual: 'Visual',
    footageType: 'Footage type',
    source: 'Source',
    notes: 'Notes',
    // "Delivery" rather than "Camera": half the values are not a camera call at all
    // (voice-over, off camera), and R3's own framing for FR-U264 is the presenter's
    // DELIVERY, not the camera department's plan. Per SECTION since the ADR 0025 addendum.
    delivery: 'Delivery',
    // The quote card's word for the same person.
    speaker: 'Speaker',
  },
  // "Cover line" rather than "Thumbnail": YouTube's own Help calls the per-Short
  // picture a COVER and documents a frame picker for it, and this studio holds the
  // WORDS deciding which moment that is, never the picture (ADR 0025/0030).
  shortColumns: {
    ordinal: '#',
    section: 'Section',
    title: 'Title',
    hook: 'Hook',
    coverLine: 'Cover line',
    caption: 'Caption',
    duration: 'Estimated duration',
    // "Appears at" (ADR 0093), not the broadcast rundown's own "Front time" — the
    // studio's own already-shipped precedent (the Inspector's "Appears at" row on a
    // marked short, `InspectorTab.tsx`'s `ReelRow`), plain-English per this studio's
    // own voice, the same reasoning `shotColumns.start`/`.end` already state above.
    position: 'Appears at',
    // Its out, in the grammar of the "Appears at" beside it rather than the shot list's
    // bare "End" — one row reading "Appears at … End" is two grammars in one line, and
    // renaming the shipped "Appears at" to "Start" is a writer-facing rename this unit has
    // no broader evidence for (ADR 0039 D8; queued in OPEN-QUESTIONS). Same one meaning:
    // the moment it is estimated to be over (ADR 0172).
    end: 'Ends at',
    script: 'Script',
  },
  shortFrame: {
    label: 'Short',
    aspectWidth: 9,
    aspectHeight: 16,
  },
  // 1:1 — YouTube Help's own Community-post spec (ADR 0144 addendum, 2026-08-28): "We
  // suggest 1:1 ratio because that's how images are shown in the feed." Corrects the
  // 16:9 premiere-thumbnail figure this frame first shipped with — the ADR models the
  // Community post, not the Premiere page, and the aspect now matches what it models.
  teaserFrame: {
    aspectWidth: 1,
    aspectHeight: 1,
  },
  // A short cut from this script becomes a document in the Short Format — the peer
  // Format that has existed since ADR 0007, not a new kind of thing (R7: "a Short is
  // already a Format, not a mode inside a video project").
  shortDocument: {
    formatId: 'format.short-video',
    action: 'Make this a Short document',
    note: 'Copies this short into its own document in the same project — its words, its title, its cover line and its description. The marked short stays in the script exactly as it is; nothing is moved and nothing is removed.',
  },
  shotListNote:
    'One row per passage you mark in the script — the shape of a two-column AV script and a documentary paper edit, where each row is one synchronised moment: what they hear on one side, what they see on the other. You decide where a row goes by marking the words it covers, so a section can have as many rows as it has beats, or none. A classic shot list is one row per camera setup with size, angle, lens and take; the studio knows the script and knows nothing about the camera, so it does not pretend to fill that in.',
  captions: {
    charactersPerLine: {
      value: 42,
      source:
        'Netflix’s Timed Text Style Guide: 42 characters a line, for English and for Arabic. The BBC’s broadcast figure is 37, because Teletext only has 40 bytes a line and some are control codes.',
    },
    linesPerCaption: {
      value: 2,
      source:
        'Netflix and the BBC both cap a caption at two lines, and Netflix asks for one line unless the characters exceed the limit. The BBC allows a third line for vertical video.',
    },
    charactersPerSecond: {
      value: 20,
      source:
        'Netflix: up to 20 characters a second for adult programming, 17 for children’s. Stated here as a fact about reading speed — nothing in this studio turns it into a timecode.',
    },
    wordsPerMinute: {
      low: 160,
      high: 180,
      source:
        'The BBC’s recommended subtitle speed. The same reading speed as Netflix’s figure, counted the other way.',
    },
    untimedNote:
      'This is an untimed draft. Every caption line below is the script’s own words, split at caption length. There are no timecodes; there is no recorded audio yet.',
    handoffNote:
      'Hand this to a service that times a transcript for you. YouTube’s own transcript upload takes plain text with no timings and syncs it to the video. It treats a blank line as the start of a new caption, which is how this file is split.',
    automationCaution:
      'The BBC’s subtitle guidelines say line breaks are better inserted by hand and that “implementers should avoid automatic line breaking”. This split is a starting draft on that basis: it breaks at sentences and never inside a word, and it is meant to be read over.',
  },
  // The pack-declared default graphic hold (ADR 0078), the value the preview used to carry
  // as a hardcoded constant. Five seconds sits inside the cited 3–7s broadcast-CG band
  // (research/video-player-and-preview-patterns.md §4); the writer overrides it per note.
  defaultGraphicHoldSeconds: 5,
  screenNotes: [
    {
      kind: 'lower-third',
      label: 'Lower third',
      blurb:
        'The name and role that appear over someone speaking, in the bottom third of the frame.',
      primaryLabel: 'Name',
      secondaryLabel: 'Role',
      scriptCue: 'LOWER THIRD',
      lineCharacters: {
        low: 30,
        high: 40,
        source:
          'A working default, not a broadcast standard. The only published number found is CBC/Radio-Canada’s, and that is their advertising spec: 30 characters a frame, 60 at most.',
      },
      screenSeconds: {
        low: 3,
        high: 6,
        source:
          'Trade convention, not a standard. Frame.io and StudioBinder both give the same rule of thumb: leave it up long enough to read every word twice.',
      },
      note:
        'Two lines: the name on the first, the role on the second. That is the convention on screen and it is what the broadcast graphics systems themselves store — Vizrt’s lower-third template fields are literally “name” and “role”. The separator is the line break, so no dash or comma is added here. Whether the role line is capitalised is a house choice: AP’s rule depends on whether a title sits before or after a name, and a line of its own is neither.',
    },
    {
      kind: 'quote-card',
      label: 'Quote card',
      blurb: 'A quoted line held on screen, with who said it and where it came from.',
      primaryLabel: 'Speaker',
      secondaryLabel: 'Source',
      scriptCue: 'FULLSCREEN',
      screenSeconds: {
        low: 3,
        high: 6,
        source: 'The same read-it-twice convention as a lower third.',
      },
      note:
        'The quote is the script’s own words, taken from the line you marked — it is not a field you retype, so it cannot drift from what the script says. In a newsroom this is a “fullscreen”, which is the word NBCU uses for a quotation held on screen. Leave the source blank to use the one the script already records for that passage.',
    },
  ],
  // `satisfies`, not an annotation: the video profile declares every field, and the code
  // that reads THIS constant by name — the Help pages' shot-list and screen-note pages —
  // reads them as present rather than as maybe-absent. The contract is still checked, and
  // the registry below still holds it as a `DeliverablesProfile` (ADR 0213).
} satisfies DeliverablesProfile

/**
 * THE CAMPAIGN's deliverable set (ADR 0213) — what a copy job hands over that is derived
 * from the Message, and nothing else.
 *
 * ADR 0158 declared no profile at all for this type, on the stated ground that the
 * designer's per-asset notes did not exist yet. Those notes shipped as a section field
 * declared by the publish RECIPE (`PublishRecipe.sectionNote`, ADR 0195), written in the
 * Inspector beside the section they belong to, so they are not a node here and this
 * profile does not carry a second copy of them. What the absent profile actually cost was
 * something else: with no profile, a Campaign has no Deliverables view, so the Arabic of
 * a copy job could not be written anywhere in the app, and File ▸ Publish offered no
 * language to hand the deck over in.
 *
 * ONE node, and the absences are the design:
 *  · NO shot list, on-screen text, quote cards, caption draft, pronunciation guide,
 *    shorts export or teaser post. Every one of those is paperwork for a shoot.
 *  · NO editor handoff node. A campaign's hand off is the deck — one folder per document,
 *    declared by `publish.campaign` (ADR 0158) — and a second read-only page beside it
 *    would be a second home for one fact (ADR 0013).
 *  · NO footage vocabulary, delivery marks, screen notes, caption norms, shot columns,
 *    short columns or frame. The fields are optional above precisely so that this profile
 *    can decline them rather than declare a video's words it will never print.
 */
export const CAMPAIGN_DELIVERABLES_PROFILE = {
  id: 'deliverables.campaign',
  label: 'Campaign',
  nodes: [
    {
      id: 'deliverable.translations',
      label: 'Translations',
      blurb:
        'The copy in other languages, section by section. Type or paste each one — the studio never translates.',
      // No `requires`: every document in a campaign is written words, and every one of
      // them is handed over in whichever languages the campaign runs in. The Message and
      // each asset cut from it carry this node alike.
    },
  ],
  languages: WRITTEN_LANGUAGES,
  arabicRegisters: ARABIC_REGISTERS,
  numeralSystems: NUMERAL_SYSTEMS,
  scriptNumerals: SCRIPT_NUMERALS,
  calendars: CALENDARS,
} satisfies DeliverablesProfile

const PROFILES: Record<string, DeliverablesProfile> = {
  [LONG_VIDEO_DELIVERABLES_PROFILE.id]: LONG_VIDEO_DELIVERABLES_PROFILE,
  [CAMPAIGN_DELIVERABLES_PROFILE.id]: CAMPAIGN_DELIVERABLES_PROFILE,
}

/** Every registered deliverables profile, in registration order. */
export function listDeliverablesProfiles(): DeliverablesProfile[] {
  return Object.values(PROFILES)
}

/**
 * Resolve a deliverables profile by id, or null when the project type declares none.
 * Null is a real answer — such a project shows no Deliverables node — so this does
 * NOT fall back to a default, and an unknown id reads as null rather than silently
 * becoming the long-video set. Same posture as `packagingProfileFor`.
 */
export function deliverablesProfileFor(id: string | null | undefined): DeliverablesProfile | null {
  if (!id) return null
  return PROFILES[id] ?? null
}

/**
 * WHAT EACH NODE NEEDS FROM ITS PROFILE (ADR 0213) — the pairing that makes the optional
 * fields above safe.
 *
 * A production kind declares the outputs it makes; each output is drawn from data that
 * belongs to it. This table says which, and `profileDataGaps` reads it, so a profile can
 * never declare a shot list and leave the columns to be invented at render time. Every
 * shipped profile is checked against it by `deliverablesProfileData.test.ts`.
 *
 * A node absent from the table needs no data of its own beyond the writing: the editor
 * handoff page prints what the other nodes already hold, and the pronunciation guide is
 * the writer's own list of words.
 */
const NODE_DATA_NEEDS: Readonly<Record<string, readonly (keyof DeliverablesProfile)[]>> = {
  'deliverable.shot-list': ['shotColumns', 'shotListNote', 'footageTypes'],
  'deliverable.on-screen-text': ['screenNotes', 'defaultGraphicHoldSeconds'],
  'deliverable.quote-cards': ['screenNotes', 'defaultGraphicHoldSeconds'],
  'deliverable.captions': ['captions'],
  'deliverable.shorts': ['shortColumns', 'shortFrame'],
  'deliverable.teaser': ['teaserFrame'],
  'deliverable.translations': ['languages'],
  'deliverable.dubbing-script': ['shotColumns', 'languages'],
}

/**
 * Every node this profile declares whose data it does not carry, as one plain sentence
 * each. An empty list is a complete profile.
 */
export function profileDataGaps(profile: DeliverablesProfile): string[] {
  const gaps: string[] = []
  for (const node of profile.nodes) {
    for (const field of NODE_DATA_NEEDS[node.id] ?? []) {
      if (profile[field] === undefined) gaps.push(`${node.id} needs ${field}`)
    }
  }
  return gaps
}

/** One footage-type option's writer-facing label, or the raw id when it is unknown. */
export function footageTypeLabel(profile: DeliverablesProfile, id: string): string {
  return profile.footageTypes?.find((option) => option.id === id)?.label ?? id
}

/** The same, for the delivery vocabulary (ADR 0036 §2). An unknown id prints itself. */
export function deliveryMarkLabel(profile: DeliverablesProfile, id: string): string {
  return profile.deliveryMarks?.find((option) => option.id === id)?.label ?? id
}

/** One Arabic register's writer-facing label (LANG-011), or the raw subtag when unknown. */
export function registerLabel(profile: DeliverablesProfile, id: string): string {
  return profile.arabicRegisters.find((option) => option.id === id)?.label ?? id
}

/**
 * Does this Format meet what a capability declared it needs (ADR 0169)? Pure, and both
 * sides are pack data: the requirement list comes from the capability's own spec, and
 * every answer is read off the Format record.
 *
 * An absent or unresolved Format meets nothing but the empty requirement — the same
 * "when in doubt, no" posture `isSpokenSurface` itself takes (ADR 0081): it is safer to
 * omit a video output than to hand a text document paperwork for a shoot that isn't one.
 */
export function formatMeets(
  format: Format | null | undefined,
  requirements: readonly FormatRequirement[] | undefined,
): boolean {
  if (!requirements || requirements.length === 0) return true
  return requirements.every((requirement) => {
    switch (requirement) {
      case 'spoken-surface':
        return isSpokenSurface(format)
      case 'reels':
        return format?.reelCapable === true
    }
  })
}

/**
 * The child nodes under Deliverables THIS document's Format actually carries (ADR 0169)
 * — the production kind's declared list, filtered by what each node says it needs.
 *
 * Every surface that lists the nodes reads this rather than `profile.nodes`, so the tree,
 * the Deliverables view's own rail and the routing all agree; `profile.nodes` remains the
 * unfiltered declaration, which is what the packet engine and the exports still read.
 */
export function deliverableNodesFor(
  profile: DeliverablesProfile,
  format: Format | null | undefined,
): readonly DeliverableNodeSpec[] {
  return profile.nodes.filter((node) => formatMeets(format, node.requires))
}

/** The nodes the Deliverables list shows: every offered node but the one that stands with
 *  the document's own rows. The offered list itself stays whole, because a route still
 *  opens that node by id. */
export function deliverableListNodes<T extends { id: string }>(nodes: readonly T[]): T[] {
  return nodes.filter((node) => node.id !== SHORTS_DELIVERABLE_ID)
}

/**
 * One child node's spec, by id — so a surface that SENDS the writer to a deliverable can
 * name itself after the node it opens rather than keeping its own copy of the word.
 */
export function deliverableNodeFor(
  profile: DeliverablesProfile,
  id: string,
): DeliverableNodeSpec | undefined {
  return profile.nodes.find((node) => node.id === id)
}

/** The spec for one kind of screen note. */
export function screenNoteSpecFor(
  profile: DeliverablesProfile,
  kind: ScreenNoteKindId,
): ScreenNoteSpec | undefined {
  return profile.screenNotes?.find((spec) => spec.kind === kind)
}
