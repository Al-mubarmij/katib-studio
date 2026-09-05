/**
 * CRAFT profiles (DATA, ADR 0002; contract in ADR 0192).
 *
 * WHICH named craft methods the Craft drawer's Method picker offers a project, and in
 * what order. A profile is a list of method ids and nothing else — the methods
 * themselves live in `@katib/core` (`craft.ts` for the story structures, its own module
 * for the copy structures), because what a method IS is a fact about the method and
 * WHICH ONES a production kind is offered is a fact about the production kind.
 *
 * WHY IT EXISTS. Until this file the catalogue was one flat list in core, shown to every
 * project there is. That was harmless while every project was a video and became wrong
 * the moment the Campaign shipped (ADR 0158): the fifteen-step story sheet stood in a
 * copywriter's drawer, and the published copy structures would have stood in a
 * scriptwriter's. `CLAUDE.md`'s feature-availability rule names exactly this shape — a
 * capability that belongs to some project types and not others is DECLARED in pack data,
 * never wired to appear everywhere because the studio only really had one type.
 *
 * WHAT A PROFILE IS NOT. It is not a gate on anything the writer has already done: a
 * method is a way of LOOKING at a piece, so a profile that stops offering one can never
 * change, hide or invalidate a document. It is not a claim that the methods it leaves
 * out are wrong for this kind of work either — it is the studio's answer to "what should
 * be in front of a writer of THIS", and every one of them is one id in a list away.
 *
 * A DANGLING ID IS INERT, the same rule the Format pack's leaf ids follow: an id no
 * installed catalogue resolves is skipped rather than drawn as a row that opens onto
 * nothing.
 */

export interface CraftProfile {
  /** Stable id a project type names. Never renamed. */
  id: string
  /**
   * The method ids this kind of production is offered, in picker order. They are core's
   * own ids — a `CraftTemplateId` or a `CopyScaffoldId` — kept as plain strings here so
   * a pack never has to import a catalogue to name a row in it.
   */
  methodIds: readonly string[]
}

/**
 * The story structures: the three a script is written with. They are what the drawer has
 * always offered, in the order it has always offered them, so a video project's Method
 * picker is byte-identical to the one before this file existed.
 */
export const STORY_STRUCTURE_CRAFT_PROFILE: CraftProfile = {
  id: 'craft.story-structure',
  methodIds: ['act-ruler', 'beat-sheet', 'scene-card'],
}

/**
 * The published copy structures a campaign is written with — filled in below from
 * `copyScaffolds.ts` in core, in the order the catalogue publishes them. The drawer
 * REORDERS this list at render time from the two closed choices on the brief; this is
 * the order it falls back to when nothing has been chosen.
 */
export const COPY_STRUCTURE_CRAFT_PROFILE: CraftProfile = {
  id: 'craft.copy-structure',
  methodIds: [
    'attention-interest-desire-action',
    'problem-agitate-solve',
    'before-after-bridge',
    'features-advantages-benefits',
    'awareness-comprehension-conviction-action',
    'promise-picture-prove-push',
    'situation-complication-question-answer',
    'proposition-conditions',
    'headline-questions',
    'copy-questions',
  ],
}

const PROFILES: Record<string, CraftProfile> = {
  [STORY_STRUCTURE_CRAFT_PROFILE.id]: STORY_STRUCTURE_CRAFT_PROFILE,
  [COPY_STRUCTURE_CRAFT_PROFILE.id]: COPY_STRUCTURE_CRAFT_PROFILE,
}

/** Every registered craft profile, in registration order. */
export function craftProfiles(): CraftProfile[] {
  return Object.values(PROFILES)
}

/**
 * The profile a project type names, or null when it names none (or names one that does
 * not exist). Null means this project is offered no named methods — the same rule an
 * undeclared brief or packaging profile follows.
 */
export function craftProfileFor(id: string | undefined): CraftProfile | null {
  if (!id) return null
  return PROFILES[id] ?? null
}
