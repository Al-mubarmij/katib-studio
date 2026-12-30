/**
 * THE TUTORIAL PROJECT (DATA; N6, ADR 0034; Feature Register `FR-U229`).
 *
 * Scrivener's pattern, and the owner's ruling of 2026-08-29 (ADR 0034 addendum 4)
 * sharpened it to the letter Scrivener already practises: the tutorial is a REAL,
 * fully-worked project a writer opens and reads — not a page of "try this now"
 * instructions. Scrivener's own tutorial is a finished short-story project carrying real
 * annotations; ours is a finished short VIDEO SCRIPT carrying every mark a writer can
 * make. The teaching lives in the pre-performed COMMENTS, not in second-person prose:
 * you open a built project and read how it was built.
 *
 * TWO HALVES, TWO HOMES. This file is DATA — the script's sections, one source Material
 * and the Brief, the only things `ProjectTypeSeedContent` can carry (sections are
 * title/body/role/reel; materials are title/source/body; brief is field values). The
 * SECOND half — the comments, on-screen text, quote card, shot, pronunciation guide,
 * keep-as-is mark, breath, emphasis, held beat, promises, keywords, translation,
 * packaging, teaser, passage link, take, cut and named version — cannot be seeded from
 * here (no `DocumentSeedContent` key holds them) and is PERFORMED AT BIRTH by the
 * provider running the studio's own action closures over this seed
 * (`features/session/tutorialSeed.ts`, called from `StudioProvider.createProjectOfType`).
 * The owner's mechanism, verbatim: "run the SAME domain operations a writer's own hands
 * run, through the store's existing action layer" — so every record is born valid and a
 * future schema change reaches the tutorial the way it reaches any real project. The seed
 * DTO is deliberately NOT widened (owner ruling).
 *
 * WHY IT IS STILL ONLY A REAL PROJECT. There is no tutorial MODE. Nothing in the studio
 * can tell this project from one the writer made: same records, same tree, same undo,
 * same Save, deletable like any other. A writer types over the script, re-marks a Short,
 * restores the cut section — every one of those is the real action. `hidden` keeps it out
 * of `File > New project`, where Scrivener also does not list its own: that menu lists the
 * kinds of production a writer chooses between, and a worked example is not one. It is a
 * YouTube video project in every other respect, because a tutorial showing a reduced
 * studio would teach a studio that does not exist.
 *
 * THE TOPIC is the linguistic journey of the word "coffee" — Arabic قهوة → Ottoman
 * Turkish kahve → Dutch koffie → English coffee. Chosen so Arabic appears in the canvas
 * naturally (the studio's bidi shows on day one, not on a deadline), with a real source to
 * cite and a clean hook/promise/payoff a comment can point at. The English is the chrome
 * language; one Arabic word sits inside the context section, and a full Arabic TRANSLATION
 * is performed at birth. That Arabic is a first pass — professional Modern Standard
 * Arabic to the same plain register as the English, not yet checked by a native speaker,
 * flagged here per house convention like every other first-pass Arabic string.
 *
 * The prose is measured against `docs/studio/reference/ai-writing-signs.md`.
 */
import { type ProjectType } from './projectTypes'

/**
 * The tutorial as a project TYPE. A YouTube video in every respect — same tree, same
 * Packaging destination, same Deliverables, same handoff recipe — because a tutorial that
 * showed a reduced studio would teach a studio that does not exist.
 *
 * `hidden` keeps it out of `File > New project`: it is offered from Help, which is where
 * Scrivener offers its own, and a worked example is not a kind of work a writer chooses
 * between.
 */
export const TUTORIAL_PROJECT_TYPE: ProjectType = {
  id: 'project.tutorial',
  label: 'Tutorial project',
  blurb:
    'A finished example: a real script with every feature already used on it. Read how it was built, change it, delete it when you are done.',
  hidden: true,
  documents: [
    {
      title: 'The word for coffee',
      formatId: 'format.long-video',
      landing: true,
      // Fetched, not carried: the script, its Material and its Brief are the tutorial's
      // whole weight, and a writer who never opens Help never needs them (ADR 0196).
      loadContent: () => import('./tutorialContent').then((m) => m.TUTORIAL_SEED_CONTENT),
    },
  ],
  // The same cap as a real YouTube video project: one job, one script (ADR 0029).
  singleDocumentFormatIds: ['format.long-video'],
  // The same shape as a real YouTube video project: Packaging and Deliverables hang under
  // the DOCUMENT they act on, not under the project (ADR 0037).
  rootNodes: ['brief', 'documents', 'materials', 'terms', 'keywords'],
  documentNodes: ['packaging', 'deliverables'],
  deliverableSetIds: [],
  packagingProfileId: 'packaging.youtube',
  briefProfileId: 'brief.long-video',
  deliverablesProfileId: 'deliverables.long-video',
  // The same methods as a real YouTube video project — the tutorial is an ordinary
  // project in every respect (ADR 0192).
  craftProfileId: 'craft.story-structure',
  publishRecipeId: 'publish.long-video',
}

/**
 * THE TUTORIALS THERE ARE, and what each is offered as: in Help, in a phone's Library and in the Help window
 * (ADR 0034 addendum 6). The Campaign's is no type of its own. It is a Campaign that the studio performs, whole,
 * from words of its own (`tutorialCampaign/`), so its id names only what is asked for.
 */
export const CAMPAIGN_TUTORIAL = 'tutorial.campaign'
export const TUTORIALS = [
  { id: TUTORIAL_PROJECT_TYPE.id, label: 'Open the YouTube video tutorial project' },
  { id: CAMPAIGN_TUTORIAL, label: 'Open the Campaign tutorial project' },
] as const
