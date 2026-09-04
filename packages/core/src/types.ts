/**
 * Katib core — the shared type vocabulary.
 *
 * Ported from the `tableread` prototype's model, trimmed to what the monorepo
 * skeleton actually uses (ADR 0010). The RETIRED concepts are deliberately not
 * brought over: no `Mode` / `WriteView` (ADR 0003 retires modes) and no cosmetic
 * status scores (ADR 0004). The document / version / take / cut model grows here
 * with the walking skeleton (roadmap Phase 1) and the core domain (Phase 2).
 *
 * The two closed enums below — length unit and editor surface — are owned by the
 * core. A Format CHOOSES from them; a pack never extends them. That is the guard
 * against pack drift (ADR 0002: formats are DATA resolved by a registry).
 */

export type LengthUnit =
  | 'run-min'
  | 'sec'
  | 'read-min'
  | 'words'
  | 'chars'
  | 'posts'
  | 'lines'

export type EditorSurface =
  | 'prose'
  | 'teleprompter'
  | 'post-composer'
  | 'grid'
  | 'oneliners'
  | 'fountain'

/**
 * The closed set of checks the writing-checks engine runs (`checks.ts`).
 *
 * It lives HERE, beside `LengthUnit` and `EditorSurface`, because a Format now DECLARES
 * which of them run over a document written in it (`Format.checkIds`, ADR 0191) — so the
 * set is part of the vocabulary a pack chooses from, exactly like the other two closed
 * enums this file owns. Core owns it; a pack never extends it. `checks.ts` re-exports it,
 * so every existing importer is untouched.
 */
export type CheckId =
  | 'filler'
  | 'echo'
  | 'weak-opening'
  | 'number'
  | 'cliche'
  | 'filter-word'
  | 'coverage'
  | 'bidi'
  | 'arabic'
  // The writer's own declared constraints (ADR 0187).
  | 'constraint'
  // The copy checks (ADR 0191). The first two read the job's brief — the terms the
  // client says the copy must carry and the ones it may never — and the third reads a
  // word list of superlative claims.
  | 'must-say'
  | 'must-not-say'
  | 'superlative'

export type TimelineLane =
  | 'sections'
  | 'threads'
  | 'promises'
  | 'curves'
  | 'reels'
  | 'held-beats'
  // Takes — the alternates kept for a section. Added N5, because it was the ONE
  // reading of the document with no cross-section view anywhere: threads, promises,
  // held beats and Shorts all have a lane, but takes were Inspector-only, one section
  // at a time (interaction QA finding 12). `sections` and `reels` stay in the union —
  // a Format may still declare them, and a document on disk may — but as of N5 none of
  // the three first-party Formats asks for either; see `packages/packs/src/formats.ts`.
  | 'takes'
  // Exposure — the footage-coverage bar (P7 Feature B, ADR 0095). A 1-D positioned bar
  // over the video's own estimated runtime showing which passages have footage marked
  // (`shotCoverage`, ADR 0078) and where the gaps are — a gap is left as a plain,
  // unmarked stretch of the bar, never a separate warning object. Not called "Coverage":
  // that word is already the sections-linked-to-a-Material lens (`CoverageView.tsx`).
  | 'exposure'

/** A named empty slot in a Format's structure template (Hook, Context, CTA…). */
export interface SectionSlot {
  role: string
  label: string
  min?: number
  max?: number
  hint?: string
  /**
   * Does a NEW document of this Format start with one of these? Missing means yes,
   * which is what every slot written before this field meant.
   *
   * `false` says: this is a real kind of section this Format knows about, and the
   * writer can give a section that role — but a new document does not begin with one.
   * A sponsor read is the case that needs it: most videos have no sponsor, and seeding
   * an empty "Sponsor read" beat into every new script would be the studio deciding
   * something about the writer's video that it has no business deciding.
   */
  seed?: boolean
}

/**
 * A Format is pure DATA. One record reshapes the length ticker, the editor
 * surface, the starting structure — and (as they land) the preview / ship /
 * repurpose surfaces. Adding a format is adding a record, not editing components
 * (ADR 0002). Every format is a first-class starting point (ADR 0007).
 */
export interface Format {
  id: string
  /** Grouping only, e.g. 'long-video' | 'social' | 'newsletter'. */
  family: string
  label: string
  /** The unit the length ticker reads. */
  lengthUnit: LengthUnit
  /** Overrides the core default tempo; omitted where tempo is meaningless (a tagline). */
  tempoWpm?: number
  /**
   * Where `tempoWpm` comes from, in one cited sentence — the same posture as ADR 0024's
   * `estimateSource` (`packagingProfiles.ts`). Every writer-facing surface that states
   * this Format's pace names this sentence rather than restating the number's origin in
   * its own words (ADR 0042 §1). Omitted only where `tempoWpm` itself is (a tagline has
   * no pace to cite).
   */
  tempoSource?: string
  hardCap?: { unit: LengthUnit; value: number }
  /**
   * The frame this Format's video previews in, `'16:9'` for landscape long-form or `'9:16'`
   * for a vertical Short (ADR 0076). DATA per Format (ADR 0002), so a 9:16 Short stops
   * previewing inside a 16:9 box: the Preview lens reads this into the stage's `aspect-ratio`.
   * A Format with no video frame (a newsletter, a thread) omits it, and the lens falls back
   * to 16:9.
   */
  aspectRatio?: '16:9' | '9:16'
  /**
   * The footage-type id the Preview lens's frame falls back to when a section carries no shot
   * mark and Frame is set to Auto (ADR 0076) — a `footage.*` id from the deliverables profile.
   * DATA per Format (ADR 0002): the Video script declares `'footage.talking-head'` because
   * that is the base shot its genre draws from; a Format with a different convention (or none)
   * omits it. Never interpreted by core; the lens resolves its label through the pack.
   */
  defaultFrameKind?: string
  /** Which core editor surface a new document of this Format mounts. */
  editorSurface: EditorSurface
  /** The empty structure a new document of this Format starts from. */
  structureTemplate: SectionSlot[]
  timelineLanes: TimelineLane[]
  /** Preview lens ids; the first is the Format's native default. */
  previewLenses: string[]
  shipPresets: string[]
  /** Optional Production Packet recipes. Missing means this Format declares none (ADR 0021). */
  deliverableSetIds?: string[]
  /**
   * The publishing DESTINATIONS this Format's own packaging is written for, by
   * packaging-profile id (ADR 0169). The exact shape of `deliverableSetIds` one line
   * above, and for the same reason: a project type names the destination its production
   * publishes to (`ProjectType.packagingProfileId`), and this says which Formats have
   * packaging to write FOR that destination. The Packaging node appears where the two
   * meet, and nowhere else.
   *
   * The Video script and the Short declare `'packaging.youtube'`, because a video really
   * is packaged there — a title, thumbnail words, a description, tags, chapters, a pinned
   * comment. A Newsletter, Thread or Article declares NONE, which is a decision rather
   * than an omission: what those Formats are packaged by is already their own writing.
   * A newsletter's subject line and preheader are the `subject` and `dek` slots in its
   * `structureTemplate`; a thread's advert is its hook post; an article's is its headline
   * and dek. Giving them a second, YouTube-shaped Packaging record would be one fact with
   * two homes (ADR 0013) — and the wrong fact, since none of them has a thumbnail.
   *
   * Absent or empty means this Format carries no packaging anywhere. The seam stays open:
   * a written destination profile, when one exists, is declared here as data and needs no
   * code change (ADR 0002).
   */
  packagingProfileIds?: readonly string[]
  /** Format ids this can derive into — the optional repurpose action reads these (ADR 0007). */
  repurposeTargets: string[]
  /**
   * What a document written in this Format is CALLED when another document is cut from
   * it — the word the derive menu names as its source ("Add document from Script").
   *
   * It exists because that word was a literal in the studio's command registry, and the
   * literal said "Script": the source role of ONE project type, read by a writer working
   * in any of them. A Campaign writer deriving an email from the campaign's Message was
   * told they were adding a document from a Script (ADR 0167).
   *
   * It is the writer-facing ROLE, not the Format's own `label`: a project's source
   * document is "Script", while the Format it is written in is "Video script" (ADR 0023's
   * two levels), so the two words are genuinely different and the menu wants this one.
   * Declared beside `repurposeTargets` above, because it is that field's other half —
   * one says what a document turns into, this one says what it is called while it does.
   * Omitted means the Format's own `label` stands in (`sourceRoleLabelFor`); a Format
   * that declares targets must declare it, which `deriveMenuSourceRole.test.ts` pins.
   */
  sourceRoleLabel?: string
  /**
   * Whether a document of this Format can be created from scratch inside a project —
   * a blank document, not derived from anything (ADR 0135). A project holds one video's
   * job (ADR 0029), so from-scratch creation is a per-Format CAPABILITY the pack
   * declares, never a menu offered for every Format: a Short declares it because an
   * original Short is planned alongside the episode and shot with it (related by
   * production, not derivation); every other Format is derive-only by omission. The
   * sibling of `repurposeTargets` above — that field says what a document turns INTO,
   * this one says what can be made WITHOUT turning from anything. DATA per Format
   * (ADR 0002), the same optional shape as `aspectRatio` and `deliverableSetIds`.
   */
  standaloneCreation?: boolean
  /**
   * Whether a section of this Format can be MARKED as a Short — "this moment could stand
   * on its own" (surface brief 002) — and promoted into its own Short document (ADR 0037
   * §4). A per-Format CAPABILITY the pack declares (ADR 0149 phase 2b, register row 55a),
   * the same optional shape as `standaloneCreation` above: only a long-form video has
   * moments to cut into vertical shorts, so only the Video script declares it. A Short is
   * already a short, and a Newsletter/Thread/Article is text — all omit it, so
   * "Mark as a Short" greys there rather than acting on a format it does not belong to.
   * Deliberately NOT a `timelineLanes` entry — `'reels'` was removed from lanes on
   * purpose (formats.ts) and must not be resurrected there (the leakage audit's own note).
   */
  reelCapable?: boolean
  /**
   * WHICH WRITING CHECKS RUN over a document written in this Format (ADR 0191).
   *
   * Until this field the engine ran ONE list over every document, whatever it was
   * (`checks.ts`'s `runChecks`), which is the hardcoding CLAUDE.md's feature-availability
   * rule names: a capability that belongs to some kinds of writing and not others has to
   * be DECLARED in the data that says which kinds carry it. A copy check that reads a
   * client's must-say terms has no business firing on a video script, and would have,
   * because nothing said where it belonged.
   *
   * The same optional shape as `deliverableSetIds` and `packagingProfileIds` above, and
   * the same reading: absent or empty means this Format declares NONE. Every Format the
   * studio ships declares its list, which `formatChecks.test.ts` pins — so an omission is
   * a defect the build catches rather than a Format that quietly stops being checked.
   *
   * Two checks are NOT declarable and never appear here: Bidi and Arabic. Their real
   * condition is has-Arabic-content, not what kind of writing this is, and they gate
   * themselves on it paragraph by paragraph (`findArabicHygiene`'s own note). Naming them
   * per Format would be the wrong gate — the same rule that says a genuinely universal
   * capability is gated on the real condition and not on nothing. `DECLARABLE_CHECKS` in
   * `checks.ts` is the set this field may hold.
   */
  checkIds?: readonly CheckId[]
  methodTags: string[]
}

/**
 * True when this document's Format is SPOKEN, teleprompter-read content (C-082,
 * ADR 0002/ADR 0081) — the one fact that decides whether a teleprompter script, a
 * spoken-pace chapter clock, a shot list or a caption draft mean anything for a
 * document of this Format at all.
 *
 * Reads `Format.editorSurface`, already shipped pack data (`packages/packs/src/
 * formats.ts`) — no new field, and no per-format list of ids anywhere in core. An
 * absent/unresolved Format reads as NOT spoken, the "when in doubt, no" posture
 * `publish.ts`'s own data predicates take: it is safer to omit a video artifact than to
 * hand a text document paperwork for a shoot that isn't one.
 *
 * It lives HERE, beside the `EditorSurface` enum it reads, rather than in `publish.ts`
 * where ADR 0081 first wrote it, because two files that `publish.ts` itself imports need
 * the same one predicate and cannot read it back the other way without a cycle:
 * `deliverableExports.ts`, the hand-off page's serializer (ADR 0156), and `document.ts`,
 * whose `clockTempos`/`formatClockWpm` decide which of a Format's numbers is which clock
 * (ADR 0169). Same name, same behaviour, same public export from `@katib/core`; only the
 * file moved, and `publish.ts` re-exports it so every existing import path still resolves.
 */
export function isSpokenSurface(format: Format | null | undefined): boolean {
  return format?.editorSurface === 'teleprompter'
}

/**
 * A paragraph's kind, inferred deterministically. This drives the length proxy
 * only (dialogue reads faster, description slower). It is an honestly-labeled
 * proxy, never a quality score (ADR 0004).
 */
export type BlockKind = 'dialogue' | 'action' | 'interiority' | 'description'

export interface Block {
  id: string
  kind: BlockKind
  text: string
  /** Per-block direction for the bidi engine. Defaults to 'auto'. */
  dir?: 'ltr' | 'rtl' | 'auto'
}
