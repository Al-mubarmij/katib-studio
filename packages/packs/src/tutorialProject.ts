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
 * The seeded script — a finished six-section explainer, one section per role the Video
 * script Format declares (`format.long-video.structureTemplate`: hook, context, payoff,
 * section, sponsor, cta), plus one ROLE-LESS extra at the end that the birth routine
 * removes into the Cuts tray (so the tray is not empty on day one). The payoff is marked
 * as the Short. Every anchor phrase the birth routine attaches a record to is a verbatim
 * substring of a body below — `tutorialSeed.ts` finds it with `indexOf`, and the
 * perform-at-birth test fails loudly if one ever drifts.
 */
const TUTORIAL_SECTIONS = [
  {
    role: 'hook',
    title: 'A word you already know',
    body: [
      'Every morning, most of the planet says a word it borrowed. Coffee. Kaffee. Café. Kawa. Same word, several accents, carried a few thousand miles before it landed in your mouth.',
      '',
      "I'll show you where it started, how it changed on the way, and why the coffee you ordered this morning is older than the language you ordered it in.",
    ].join('\n'),
  },
  {
    role: 'context',
    title: 'Where the word starts',
    /*
     * The verse is real and verified (owner-approved 2026-08-31): Al-A'sha's
     * Mu'allaqa (ودّع هريرة), where قهوة is wine — the primary-source witness for
     * the sentence before it. The bayt is set the classical staggered way, صدر
     * then عجز pushed leftward — the leading spaces on the عجز line are the
     * owner's own demonstrated mechanism in this editor and are CONTENT, not
     * formatting; do not trim them.
     */
    body: [
      'The word starts in Arabic, as قهوة, qahwa. Arabic writers used it first as an old name for wine.',
      '',
      "Al-A'sha, one of the Jahili poets, used it that way in his Mu'allaqa:",
      '',
      'نازَعْتُهُمْ قُضُبَ الرَيْحانِ مُتَّكِئًا',
      '                        وَقَهْوَةً مُزَّةً راوُوقُها خَضِلُ',
      '- الأعشى، ودع هريرة.',
      '',
      '"Reclining, I passed sprigs of basil back and forth with them, and a tart qahwa, its strainer never dry."',
      '',
      "Sometime around the fifteenth century, in Yemen's coffee houses, people began giving that same name to a new dark drink brewed from roasted beans, and within a couple of generations the wine sense of the word had mostly dropped out of use.",
      '',
      'That is the whole story of how qahwa got its meaning. The drink did not get a freshly invented name. It inherited somebody else\'s.',
    ].join('\n'),
  },
  {
    role: 'payoff',
    title: 'The sound change that got you here',
    body: [
      'From Yemen, coffee moved north with traders into the Ottoman Empire, and the word moved with it. Ottoman Turkish took qahwa and reshaped it into kahve, the same way any borrowed word gets rebuilt to fit sounds the new language actually has.',
      '',
      'From Istanbul, the drink and the word traveled again, this time by ship, into Dutch trading ports. Dutch merchants turned kahve into koffie, adding the ending that a long list of Dutch loanwords carry. English took the word from Dutch traders in the late 1500s and flattened koffie into coffee, the spelling we still use.',
      '',
      "Say the four words in a row and you can hear the whole trip. Qahwa. Kahve. Koffie. Coffee. Every time you order one, you're speaking a sentence that has already crossed three languages and a few hundred years just to reach your mouth.",
    ].join('\n'),
    // The four-word reveal is the clip that stands on its own — marked as the Short.
    reel: true,
  },
  {
    role: 'section',
    title: 'How the word traveled',
    body: [
      'Words travel the way cargo does, through ports and whoever is doing business in them. Coffee left Yemen through the port of Mocha, on the Red Sea, and Ottoman and Venetian merchants carried the beans and the word together up through the eastern Mediterranean, each stop adding its own accent before passing both along.',
      '',
      'By the time the word reached Amsterdam, it had already been resaid by Yemeni traders, Ottoman officials and Venetian merchants, each one keeping the sounds their own language could hold and dropping the rest. Dutch ships carried the plant and the word past Europe into Java and Ceylon, which is why coffee now grows on the opposite side of the world from where its name started.',
    ].join('\n'),
  },
  {
    role: 'sponsor',
    title: 'A word from today\'s sponsor',
    body: [
      "This video is sponsored by Wordtrail, a language app built around word histories. Each entry shows where a word came from and how it changed on the way to its current meaning, alongside the usual lesson. I used it to check my own Turkish for this video, which is where kahve's story came from.",
      '',
      'Wordtrail is free to start. The first 500 people to use the link in the description get three months of the full plan at no charge, and that link is also how they know this channel sent you.',
    ].join('\n'),
  },
  {
    role: 'cta',
    title: 'What\'s next',
    body: [
      `If you want the next word's story, it's coming: why "the" is the most common word in English, and where that word came from.`,
      '',
      "Subscribe if you want it when it's out. I'll see you there.",
    ].join('\n'),
  },
  {
    // ROLE-LESS on purpose: the birth routine finds this section by having no role and
    // removes it into the Cuts tray, so a writer opening the tutorial sees the tray
    // already holding a real cut to restore.
    title: 'Where "café" comes from too',
    body: [
      "The same root gives French café for the coffeehouse itself too, by the late 1600s, alongside the drink. That's true and tidy, but it just repeats the point the sound change already made, so this section goes.",
    ].join('\n'),
  },
] as const

/**
 * One source, so Materials starts with something the script links to. Held at exactly one
 * (`helpAndPreferences.test.ts` asserts `doc.materials` has length 1). Its body is
 * paraphrase, never the dictionary's own words, so nothing copyrighted is reproduced; the
 * birth routine links one script phrase to one phrase in this body.
 */
const TUTORIAL_MATERIALS = [
  {
    title: 'How the Word "Coffee" Crossed Three Languages',
    sources: ['Merriam-Webster, Word History: "Coffee"'],
    body: [
      "Merriam-Webster's own word-history note traces coffee through Dutch koffie and Ottoman Turkish kahve back to Arabic qahwa, the same word Arabic dictionaries had long used for wine before it shifted onto the roasted drink sometime in the fifteenth century. The dictionary dates the English word's arrival to the late 1500s, by way of Dutch and Italian trade with the Ottoman Empire. It is a short entry, three sentences long, but every word in this video's sound-change chain is confirmed there.",
    ].join('\n'),
  },
] as const

/** The four brief fields, filled in as a real worked brief for THIS video. */
const TUTORIAL_BRIEF: Record<string, string> = {
  'key-message':
    'The English word "coffee" is a reshaped version of the Arabic word qahwa, carried here through Ottoman Turkish and Dutch trade.',
  audience: "People who like language and history videos but don't already know etymology as a subject.",
  'call-to-action': 'Subscribe for the next word-history video.',
  angle:
    "Follow one word through four languages and a few hundred years of trade, without touching the drink's own history.",
}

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
      content: {
        sections: TUTORIAL_SECTIONS,
        materials: TUTORIAL_MATERIALS,
        brief: TUTORIAL_BRIEF,
      },
    },
  ],
  // The same cap as a real YouTube video project: one job, one script (ADR 0029).
  singleDocumentFormatIds: ['format.long-video'],
  // The same shape as a real YouTube video project: Packaging and Deliverables hang under
  // the DOCUMENT they act on, not under the project (ADR 0037).
  rootNodes: ['brief', 'documents', 'materials'],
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
