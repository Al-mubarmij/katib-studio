/**
 * THE TUTORIAL, PERFORMED AT BIRTH (ADR 0034 addendum 4; owner ruling 2026-08-29).
 *
 * `packages/packs/src/tutorialProject.ts` seeds the DATA a `ProjectTypeSeedContent` can
 * carry — the six script sections, one Material, the Brief. This file performs everything
 * ELSE the studio can hold, the moment the tutorial project is created, by running the
 * studio's OWN action closures over that seed: the same doors a writer's clicks use, in
 * plain sequence. The owner's mechanism, verbatim: "run the SAME domain operations a
 * writer's own hands run, through the store's existing action layer." So the tutorial
 * opens as a finished, annotated example — not a page of instructions — and every record
 * in it is born the way a real project's is, which is what keeps a future schema change
 * reaching the tutorial like any other project.
 *
 * WHY IT LIVES HERE, NOT IN THE PROVIDER. The provider owns the action closures; this
 * file owns only the SCRIPT of which acts to run, on which words, in which order. It is
 * handed the closures it needs (`TutorialActions`) and a reader for the live document, and
 * knows nothing about how any act is implemented. Anchoring is by `indexOf` against the
 * seeded body: every phrase below is a verbatim substring of a section in
 * `tutorialProject.ts`, and `tutorialPerformsAtBirth.test.tsx` fails loudly if one drifts.
 * A phrase that cannot be found is SKIPPED rather than thrown, so a drift can never stop a
 * writer opening the tutorial — the test is where drift is caught, not the writer's screen.
 *
 * Strings here are measured against `docs/studio/reference/ai-writing-signs.md`. The
 * Arabic translation is a first pass, flagged per house convention.
 */
import {
  setChapterLabel,
  setPackagingText,
  setPremiereAt,
  setPrimaryPackagingOption,
  setShortPlanField,
  setSponsorField,
  setTeaserField,
  toggleTextMark,
  updatePackagingOption,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { type StudioValue } from './StudioProvider'

/** Exactly the studio doors the tutorial's birth routine calls — nothing more. */
export type TutorialActions = Pick<
  StudioValue,
  | 'addRangeComment'
  | 'addScreenNote'
  | 'editScreenNote'
  | 'addShotRow'
  | 'editShotRow'
  | 'addPronunciationAnchor'
  | 'addDoNotTranslate'
  | 'addBreathMark'
  | 'editSection'
  | 'addHeldBeat'
  | 'markPromiseSetup'
  | 'markPromisePayoff'
  | 'setSectionThreads'
  | 'addTranslation'
  | 'setTranslationSection'
  | 'editPackaging'
  | 'editDeliverables'
  | 'linkMaterialPassage'
  | 'addTake'
  | 'removeSection'
  | 'lockDraft'
>

/** The words each act attaches to — every one a verbatim substring of its section body. */
const ANCHOR = {
  hookPromise:
    "I'll show you where it started, how it changed on the way, and why the coffee you ordered this morning is older than the language you ordered it in.",
  payoffPromise:
    "Every time you order one, you're speaking a sentence that has already crossed three languages and a few hundred years just to reach your mouth.",
  onScreen: "in Yemen's coffee houses",
  quoteLine: "It inherited somebody else's.",
  shot:
    'Ottoman and Venetian merchants carried the beans and the word together up through the eastern Mediterranean',
  pronunciation: 'kahve',
  doNotTranslate: 'قهوة',
  breathAfter:
    'By the time the word reached Amsterdam, it had already been resaid by Yemeni traders, Ottoman officials and Venetian merchants,',
  emphasis: 'rebuilt',
  sponsorLine: 'This video is sponsored by Wordtrail, a language app built around word histories.',
  scriptLinkPhrase:
    'English took the word from Dutch traders in the late 1500s and flattened koffie into coffee, the spelling we still use.',
  materialLinkPhrase:
    "The dictionary dates the English word's arrival to the late 1500s, by way of Dutch and Italian trade with the Ottoman Empire.",
} as const

/** The teaching, which lives in the comments (choice A, the owner's ruling). */
const COMMENT = {
  hook:
    'A hook makes one promise and starts a clock the viewer is quietly running. This one runs about twenty seconds, which is normal for an explainer this length.',
  payoff:
    "This line pays off the hook's promise, in the hook's own words: mouth, language. Echoing the hook's own words here is what makes the ending feel like a close instead of just a stop.",
  sponsor:
    'This is the sponsor read. Wordtrail is invented for this example — a real one names a real sponsor, in your own voice, and the disclosure is set in Packaging.',
} as const

const ON_SCREEN_TEXT = 'Yemen, 15th century.'
const PRONUNCIATION_RESPELLING = 'kah-VEH'
const SHOT_VISUAL =
  'Map of the Red Sea and the eastern Mediterranean, Ottoman trade routes marked. Slow push in as each stop is named.'
const HELD_BEAT_SECONDS = 2
const HELD_BEAT_INTENTION = 'Let the map land before the next line.'
const KEYWORDS = ['etymology', 'trade routes']
const VERSION_LABEL = 'First full draft'

const PACKAGING = {
  titles: [
    "The Word 'Coffee' Is Older Than English",
    "How 'Coffee' Got Its Sound, Language by Language",
    'Why Half the World Says the Same Word for Coffee',
  ],
  thumbnails: ['Older Than English', 'Same Word, Four Languages', "It's Not Even English"],
  description:
    'The English word "coffee" came from Dutch koffie, which came from Ottoman Turkish kahve, which came from Arabic qahwa. This video follows that one word across four languages and a few hundred years of trade. Arabic qahwa first named wine, not coffee, before the meaning shifted in Yemen in the 1400s. This is about the word, not the drink\'s own history.',
  tags: 'etymology, word origins, coffee, language history, linguistics, Arabic, Ottoman history, Dutch trade',
  pinnedComment:
    "If you want to hear the four words back to back: qahwa, kahve, koffie, coffee. That's the whole video in four words.",
  chapterLabel: 'The trade route',
  sponsorFunder: 'Wordtrail paid for this video.',
  sponsorRestriction: 'They had no say over the script.',
  premiereAt: '2026-09-15T18:00',
} as const

const TEASER = {
  caption: 'The word on your coffee cup is older than English. Full video Monday.',
  picture: 'A cup of coffee sitting on an old trade map, steam rising over the marked trade routes.',
} as const

/** The plan for the marked Short — its own title, hook, cover line and caption. */
const SHORT = {
  title: "Where the word 'coffee' comes from",
  hook: 'Say four words in a row and you hear the whole trip.',
  coverLine: 'One word, four languages',
  caption: 'قهوة, kahve, koffie, coffee. One word, four languages. #etymology #coffee',
} as const

/**
 * The full Arabic translation, aligned by role to the six English sections. FIRST PASS —
 * professional Modern Standard Arabic to the same plain register as the English, not yet
 * checked by a native speaker (house convention).
 */
const ARABIC_BY_ROLE: Record<string, string> = {
  hook: [
    'كل صباح، يقول معظم سكان الأرض كلمة استعاروها من غيرهم. قهوة. Kaffee. Café. Kawa. الكلمة نفسها، بلهجات مختلفة، قطعت آلاف الكيلومترات قبل أن تصل إلى فمك.',
    '',
    'سأريك من أين بدأت هذه الكلمة، وكيف تغيّرت في طريقها إلى هنا، ولماذا القهوة التي طلبتها هذا الصباح أقدم من اللغة التي طلبتها بها.',
  ].join('\n'),
  context: [
    'تبدأ الكلمة في اللغة العربية، بصيغة قهوة. استخدمها الكتّاب العرب قديمًا اسمًا للخمر. وفي وقتٍ ما من القرن الخامس عشر، في مقاهي اليمن، بدأ الناس يطلقون الاسم نفسه على شراب داكن جديد يُحضّر من حبوب محمّصة، وخلال جيلين تقريبًا كاد المعنى القديم المرتبط بالخمر يختفي من الاستخدام.',
    '',
    'هذه هي القصة كاملة لكيف اكتسبت كلمة قهوة معناها. لم يخترعوا للشراب اسمًا جديدًا. هو ورث اسمًا كان لغيره.',
  ].join('\n'),
  payoff: [
    'من اليمن، انتقلت القهوة شمالًا مع التجار إلى الدولة العثمانية، وانتقلت الكلمة معها. أخذت التركية العثمانية كلمة قهوة وأعادت تشكيلها لتصبح kahve، بالطريقة نفسها التي تُعاد بها صياغة أي كلمة مستعارة لتناسب الأصوات الموجودة فعلًا في اللغة الجديدة.',
    '',
    'من إسطنبول، سافر الشراب والكلمة مرة أخرى، هذه المرة بحرًا، إلى الموانئ التجارية الهولندية. حوّل التجار الهولنديون kahve إلى koffie، مضيفين اللاحقة نفسها التي تحملها قائمة طويلة من الكلمات الهولندية المستعارة. أخذت الإنجليزية الكلمة من التجار الهولنديين في أواخر القرن السادس عشر، واختصرت koffie إلى coffee، وهي الصيغة التي لا نزال نستخدمها.',
    '',
    'قل الكلمات الأربع متتالية وستسمع الرحلة كاملة. قهوة. kahve. koffie. coffee. في كل مرة تطلب فيها كوب قهوة، أنت تنطق جملة عبرت ثلاث لغات وقرابة أربعة قرون لمجرد أن تصل إلى فمك.',
  ].join('\n'),
  section: [
    'تنتقل الكلمات بالطريقة نفسها التي تنتقل بها البضائع، عبر الموانئ ومن خلال من يعمل بالتجارة فيها. خرجت القهوة من اليمن عبر ميناء المخا على البحر الأحمر، وحمل التجار العثمانيون والبنادقة حبوب البن والكلمة معًا شمالًا عبر شرق البحر الأبيض المتوسط، وأضافت كل محطة لهجتها الخاصة قبل أن تُمرر الاثنين معًا.',
    '',
    'وبحلول الوقت الذي وصلت فيه الكلمة إلى أمستردام، كانت قد أُعيد نطقها بالفعل على ألسنة تجار يمنيين ومسؤولين عثمانيين وتجار من البندقية، وكل واحد منهم يحتفظ بالأصوات التي تستطيع لغته حملها ويُسقط الباقي. كانت السفن الهولندية هي من نقلت نبتة البن والكلمة معًا إلى ما وراء أوروبا، إلى جاوة وسيلان، وهذا سبب نمو القهوة اليوم في الجهة المقابلة من العالم لحيث بدأ اسمها.',
  ].join('\n'),
  sponsor: [
    'هذا الفيديو برعاية Wordtrail، وهو تطبيق لتعلّم اللغات مبني على أصل الكلمات. كل مادة في التطبيق تعرض من أين جاءت الكلمة وكيف تغيّرت في طريقها إلى معناها الحالي، إلى جانب الدرس المعتاد. استخدمتُ التطبيق للتحقق من التركية التي استخدمتها في هذا الفيديو، ومن هناك جاءت قصة كلمة kahve.',
    '',
    'تطبيق Wordtrail مجاني في البداية. أول خمسمئة شخص يستخدمون الرابط الموجود في الوصف يحصلون على ثلاثة أشهر من الخطة الكاملة مجانًا، واستخدام هذا الرابط بدلًا من البحث عن التطبيق مباشرة هو ما يُعلمهم أن هذه القناة أرسلتك.',
  ].join('\n'),
  cta: [
    'إذا كنت تريد قصة الكلمة التالية، فهي قادمة: لماذا كلمة the هي الأكثر استخدامًا في اللغة الإنجليزية، ومن أين جاءت هي الأخرى.',
    '',
    'اشترك إذا كنت تريد مشاهدتها فور صدورها. أراكم في الفيديو القادم.',
  ].join('\n'),
}

/** Where a phrase sits in a body, or `null` when it is not there (a drift the test catches). */
function rangeOf(body: string, phrase: string): { start: number; end: number } | null {
  const start = body.indexOf(phrase)
  if (start < 0) return null
  return { start, end: start + phrase.length }
}

/** The studio's own doors for the documents made from the Script. */
interface TutorialDocuments {
  /** Save the open Script as it stands, with a history that starts here. */
  saved: (script: StudioDocument) => Promise<void>
  promoteShort: (sectionId: string) => Promise<void>
  newFromScript: (targetFormatId: string) => Promise<void>
  clearBackup: (id: string) => void
  openDocument: (id: string) => Promise<void>
}

/** The tutorial on its open Script: every act, then the documents made from it, and back to it. */
export async function performTutorial(
  actions: TutorialActions,
  getDoc: () => StudioDocument | null,
  { saved, promoteShort, newFromScript, clearBackup, openDocument }: TutorialDocuments,
): Promise<void> {
  performTutorialActs(actions, getDoc)
  const script = getDoc()
  if (!script) return
  await saved(script)
  // The marked section becomes its own Short document (this stays on the Script);
  // the Script then derives a Newsletter (which lands on itself).
  const reel = script.sections.find((section) => section.reel === true)
  if (reel) await promoteShort(reel.id)
  await newFromScript('format.newsletter')
  // Return the writer to the Script (the landing), clean, with no crash backup of either left, so
  // a freshly-seeded tutorial never opens under a "restore" banner.
  const newsletterId = getDoc()?.id
  clearBackup(script.id)
  await openDocument(script.id)
  if (newsletterId && newsletterId !== script.id) clearBackup(newsletterId)
}

/**
 * Perform every act the seeded script wears. Synchronous: each closure writes
 * `activeDocRef` before it returns (`StudioProvider.commitSnapshot`), so the next act sees
 * the last one's effect. The caller resets history and saves afterwards — nothing here
 * touches history or persistence.
 */
function performTutorialActs(
  actions: TutorialActions,
  getDoc: () => StudioDocument | null,
): void {
  const doc = getDoc()
  if (!doc) return

  const byRole = (role: string): Section | undefined =>
    doc.sections.find((section) => section.role === role)
  const hook = byRole('hook')
  const context = byRole('context')
  const payoff = byRole('payoff')
  const body = byRole('section')
  const sponsor = byRole('sponsor')
  // The extra section carries no role on purpose — it is the one the tutorial cuts.
  const throwaway = doc.sections.find((section) => !section.role)

  // ── Comments — the teaching ────────────────────────────────────────────────
  if (hook) {
    const range = rangeOf(hook.body, ANCHOR.hookPromise)
    if (range) actions.addRangeComment(hook.id, range.start, range.end, COMMENT.hook)
  }
  if (payoff) {
    const range = rangeOf(payoff.body, ANCHOR.payoffPromise)
    if (range) actions.addRangeComment(payoff.id, range.start, range.end, COMMENT.payoff)
  }
  if (sponsor) {
    const range = rangeOf(sponsor.body, ANCHOR.sponsorLine)
    if (range) actions.addRangeComment(sponsor.id, range.start, range.end, COMMENT.sponsor)
  }

  // ── On-screen text and a quote card ────────────────────────────────────────
  if (context) {
    const onScreen = rangeOf(context.body, ANCHOR.onScreen)
    if (onScreen)
      actions.addScreenNote(context.id, onScreen.start, onScreen.end, 'lower-third', ON_SCREEN_TEXT)
    const quote = rangeOf(context.body, ANCHOR.quoteLine)
    if (quote) {
      // A quote card's words are its quote, not its first field: that field is the Speaker.
      const cardId = actions.addScreenNote(context.id, quote.start, quote.end, 'quote-card')
      if (cardId) actions.editScreenNote(cardId, 'quoteText', ANCHOR.quoteLine)
    }
    // Keep the Arabic word itself unchanged in every translation.
    const dnt = rangeOf(context.body, ANCHOR.doNotTranslate)
    if (dnt) actions.addDoNotTranslate(context.id, dnt.start, dnt.end)
  }

  // ── A shot row on the trade-route beat ─────────────────────────────────────
  if (body) {
    const shot = rangeOf(body.body, ANCHOR.shot)
    if (shot) {
      const rowId = actions.addShotRow(body.id, shot.start, shot.end)
      if (rowId) actions.editShotRow(rowId, 'visual', SHOT_VISUAL)
    }
    // A breath after a long clause, and a held beat on the section.
    const breath = rangeOf(body.body, ANCHOR.breathAfter)
    if (breath) actions.addBreathMark(body.id, breath.end)
    actions.addHeldBeat(body.id, HELD_BEAT_SECONDS, HELD_BEAT_INTENTION)
    actions.setSectionThreads(body.id, KEYWORDS)
  }

  // ── A pronunciation guide and an emphasis mark on the payoff ───────────────
  if (payoff) {
    const say = rangeOf(payoff.body, ANCHOR.pronunciation)
    if (say)
      actions.addPronunciationAnchor(payoff.id, say.start, say.end, PRONUNCIATION_RESPELLING)
    const stress = rangeOf(payoff.body, ANCHOR.emphasis)
    if (stress) {
      const marks = toggleTextMark(payoff.marks ?? [], payoff.body, 'emphasis', stress.start, stress.end)
      actions.editSection(payoff.id, { marks })
    }
  }

  // ── A promise, set up in the hook and paid off in the payoff ───────────────
  if (hook && payoff) {
    actions.markPromiseSetup(hook.id)
    const open = getDoc()?.promises?.find((promise) => !promise.payoffSectionId)
    if (open) actions.markPromisePayoff(open.id, payoff.id)
  }

  // ── The full Arabic translation, section by section ────────────────────────
  const translationId = actions.addTranslation('ar', 'العربية')
  for (const role of ['hook', 'context', 'payoff', 'section', 'sponsor', 'cta']) {
    const section = byRole(role)
    const text = ARABIC_BY_ROLE[role]
    if (section && text) actions.setTranslationSection(translationId, section.id, text, section.body)
  }

  // ── Packaging, filled the way a real one would be ──────────────────────────
  const chapterSectionId = body?.id
  actions.editPackaging((pkg) => {
    let next = pkg
    const titleIds = next.titles.map((option) => option.id)
    const thumbIds = next.thumbnailTexts.map((option) => option.id)
    PACKAGING.titles.forEach((text, index) => {
      const id = titleIds[index]
      if (id) next = updatePackagingOption(next, 'title', id, text)
    })
    if (titleIds[0]) next = setPrimaryPackagingOption(next, 'title', titleIds[0])
    PACKAGING.thumbnails.forEach((text, index) => {
      const id = thumbIds[index]
      if (id) next = updatePackagingOption(next, 'thumbnailText', id, text)
    })
    if (thumbIds[0]) next = setPrimaryPackagingOption(next, 'thumbnailText', thumbIds[0])
    next = setPackagingText(next, 'description', PACKAGING.description)
    next = setPackagingText(next, 'tags', PACKAGING.tags)
    next = setPackagingText(next, 'pinnedComment', PACKAGING.pinnedComment)
    if (chapterSectionId) next = setChapterLabel(next, chapterSectionId, PACKAGING.chapterLabel)
    next = setSponsorField(next, 'funder', PACKAGING.sponsorFunder)
    next = setSponsorField(next, 'restriction', PACKAGING.sponsorRestriction)
    next = setPremiereAt(next, PACKAGING.premiereAt)
    return next
  })

  // ── The teaser post, and the marked Short's own plan ───────────────────────
  actions.editDeliverables((deliverables) => {
    let next = setTeaserField(deliverables, 'caption', TEASER.caption)
    next = setTeaserField(next, 'picture', TEASER.picture)
    if (payoff) {
      // The plan travels with the section into the promoted Short document (Unit 2).
      next = setShortPlanField(next, payoff.id, 'title', SHORT.title)
      next = setShortPlanField(next, payoff.id, 'hook', SHORT.hook)
      next = setShortPlanField(next, payoff.id, 'coverLine', SHORT.coverLine)
      next = setShortPlanField(next, payoff.id, 'caption', SHORT.caption)
    }
    return next
  })

  // ── A passage link from the script to the source ───────────────────────────
  const material = getDoc()?.materials?.[0]
  if (material && payoff) {
    const mRange = rangeOf(material.body, ANCHOR.materialLinkPhrase)
    const sRange = rangeOf(payoff.body, ANCHOR.scriptLinkPhrase)
    if (mRange && sRange)
      actions.linkMaterialPassage(
        material.id,
        mRange.start,
        mRange.end,
        payoff.id,
        sRange.start,
        sRange.end,
      )
  }

  // ── A filed take on the hook (the section a writer redrafts most) ──────────
  if (hook) actions.addTake(hook.id)

  // ── One section removed into the Cuts tray, left there on purpose ──────────
  if (throwaway) actions.removeSection(throwaway.id)

  // ── A named version, capturing the finished draft ──────────────────────────
  actions.lockDraft(VERSION_LABEL)
}
