#!/usr/bin/env node
/**
 * WP9 — the Library's surface: collection tables, the registries, the Bible
 * aliases (spec 07, 11, 03 §§4, 7; copy standards 13 §§2–4).
 *
 * Same shape as `add-wp8-strings.mjs`: one paired tree projected into `ar.json`
 * and `en.json`, additions only. The Arabic is authored, not translated — these
 * are the show's own words for its own archive, and a table whose Arabic is a
 * rendering of an English original reads like one (12 §8.6).
 *
 * Two rules govern the bulk of what follows, and they are the reason this file is
 * long for what it delivers:
 *
 *   - **Every column carries a `_def`** (13 §4). Not a restatement of the header —
 *     a sentence that answers "what does this number actually count?". `sources`
 *     is not "the sources"; it is "how many archived sources back this claim".
 *     A definition that only rephrases its header is a definition that was skipped.
 *   - **Empty states name the producing pipeline** (07 §2), never "no data". A
 *     person reading an empty table needs to know whether something is broken,
 *     something is pending, or nothing was ever going to be there.
 *
 * The sub-view labels are the health hooks from 07 §1. They are written as states
 * of the corpus rather than as instructions — «تحتاج إعادة تحقّق» rather than
 * "re-check these" — because the Library reports; it does not assign chores.
 *
 *   node tools/add-wp9-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP9 = {
  library: {
    frontSubtitle: S(
      'كل ما يعرفه البرنامج، بمعرّفات ثابتة وإيصالات: النصوص والمصادر والتفريغات والادّعاءات والكيانات والتواريخ واللوازم والمحذوفات.',
      'Everything the show knows, with permanent IDs and receipts: scripts, sources, transcripts, claims, entities, dates, running material and cuts.',
    ),
    collections: S('المجموعات', 'Collections'),
    recent: S('أحدث الإضافات', 'Recent additions'),
    reader: S('القارئ', 'Reader'),
    showingCount: S('{count, plural, =0 {لا صفوف} one {صف واحد} two {صفّان} few {# صفوف} other {# صفًّا}}', '{count, plural, =0 {No rows} one {# row} other {# rows}}'),

    // ── The collection tiles (07 §1) ────────────────────────────────────────
    collectionDefinition: {
      scripts: S('نصوص الحلقات بكل نسخها.', 'Episode scripts, all versions.'),
      sources: S('ملفات المصادر المرفقة بالحلقات.', 'Source packets attached to episodes.'),
      transcripts: S('تفريغات ما قيل فعلًا على الهواء.', 'Transcripts of what was actually said on air.'),
      claims: S('كل جملة قابلة للتحقق مرّت على البرنامج.', 'Every checkable statement the show has handled.'),
      entities: S('الأشخاص والأماكن والجهات التي ذُكرت.', 'The people, places and organisations mentioned.'),
      timeline: S('التواريخ والأحداث المستخرجة من المصادر والنصوص.', 'Dates and events extracted from sources and scripts.'),
      registry: S('النكات واللوازم والصور المتكررة، وحالاتها.', 'Jokes, running gags and recurring images, with their states.'),
      snapshots: S('نسخ محفوظة من الصفحات التي استُشهد بها.', 'Saved copies of every page cited.'),
      floor: S('ما حُذف من النصوص، وسبب حذفه.', 'What was cut from the scripts, and why.'),
      comments: S('تعليقات الجمهور عبر كل الفيديوهات.', 'Audience comments across every video.'),
    },
    subView: {
      'local-only': S('محليّة فقط', 'local-only'),
      pending: S('بانتظار التفريغ', 'awaiting transcription'),
      'needs-recheck': S('تحتاج إعادة تحقّق', 'need re-checking'),
      uncurated: S('بلا تدقيق', 'uncurated'),
      disputed: S('تواريخ متنازع عليها', 'disputed dates'),
      resting: S('في فترة راحة', 'resting'),
      failed: S('فشل حفظها', 'failed to capture'),
      available: S('متاحة لإعادة الاستعمال', 'available to resurface'),
      held: S('محجوزة للمراجعة', 'held for review'),
    },

    // ── Page subtitles ──────────────────────────────────────────────────────
    claimsSubtitle: S(
      'كل جملة قابلة للتحقق، بحالة إثباتها ومصادرها وموعد إعادة التحقق منها.',
      'Every checkable statement, with its evidence state, its sources, and when it is next due for a re-check.',
    ),
    entitiesSubtitle: S(
      'من ذُكر ومن دُقّق. الحساسية مضبوطة يدويًا، ومعها سببها.',
      'Who has been mentioned, and who has been curated. Sensitivity is set by a person, and carries its reason.',
    ),
    registrySubtitle: S(
      'التكرار أداة مقصودة لا صدفة. لكل مدخل حالته وسقف استعماله وأثره عند الجمهور.',
      'Repetition is a chosen device, never an accident. Each entry carries its state, its usage cap, and how the audience answered it.',
    ),
    timelineSubtitle: S(
      'التواريخ كما وردت في المصادر، بدقّتها المعلنة. «١٩٦٤» بدقّة سنة و«١٩٦٤» بدقّة يوم ادّعاءان مختلفان.',
      'Dates as the sources gave them, at their stated precision. “1964” to the year and “1964” to the day are two different claims.',
    ),
    floorSubtitle: S(
      'ما خرج من النصوص ولم يُرمَ: سبب الحذف، والنسخة التي خرج عندها، وهل عاد.',
      'What left the scripts without being thrown away: why it was cut, the version it was cut at, and whether it came back.',
    ),

    // ── Filters ─────────────────────────────────────────────────────────────
    filterState: S('الحالة', 'State'),
    filterKind: S('النوع', 'Type'),
    filterCuration: S('التدقيق', 'Curation'),
    filterSensitivity: S('الحساسية', 'Sensitivity'),
    filterPrecision: S('دقّة التاريخ', 'Date precision'),
    filterEra: S('الحقبة', 'Era'),
    filterDisputed: S('التنازع', 'Dispute'),
    filterUsedOnAir: S('البثّ', 'On air'),
    filterWhyCut: S('سبب الحذف', 'Why cut'),
    disputedOnly: S('المتنازع عليها فقط', 'Disputed only'),
    usedOnAir: S('ذُكر على الهواء', 'Used on air'),
    inSourcesOnly: S('في المصادر فقط', 'In sources only'),

    // ── Registry (11 §3, §4) ────────────────────────────────────────────────
    registryViews: S('عروض السجل', 'Registry views'),
    registryEntries: S('المداخل', 'Entries'),
    motifFields: S('حقول الصور', 'Motif fields'),
    motifUpdated: S('آخر تحديث', 'Updated'),
    neverUsed: S('لم يُستعمل بعد', 'Never used'),
    restingUntil: S('يرتاح حتى', 'Rests until'),
    protectedBy: S('محميّ بقرار من {who}', 'Protected by {who}'),
    antiExample: S('محفوظ كمثال مضاد', 'kept as anti-example'),

    // ── Columns. Each `_def` answers "what does this count?", not "what is
    //    this called?" (13 §4).
    columns: {
      confidence: S('الثقة', 'Confidence'),
      confidence_def: S(
        'درجة ثقة الآلة في هذه القيمة، ومعها زر يفتح كيف حُسبت.',
        "The machine's confidence in this value, with a button that opens how it was computed.",
      ),
      id: S('المعرّف', 'ID'),
      id_def: S('المعرّف الثابت لهذا العنصر — لا يتغيّر أبدًا.', "This object's permanent ID — it never changes."),

      entity: S('الكيان', 'Entity'),
      entity_def: S('الاسم المعتمد بالعربية، ومقابله بالإنجليزية إن وُجد.', 'The canonical Arabic name, and its English counterpart where one exists.'),
      kind: S('النوع', 'Type'),
      kind_def: S('شخص أو مكان أو جهة أو حدث أو مفهوم أو عمل.', 'Person, place, organisation, event, concept or work.'),
      sensitivity: S('الحساسية', 'Sensitivity'),
      sensitivity_def: S(
        'درجة حساسية ضبطها إنسان لا آلة، ونصّ السبب يظهر عند المرور فوقها.',
        'A sensitivity level set by a person, not the machine; its stated reason appears on hover.',
      ),
      curation: S('التدقيق', 'Curation'),
      curation_def: S('هل راجع إنسانٌ هذا الكيان وأقرّ اسمه وحساسيته.', 'Whether a person has reviewed this entity and confirmed its name and sensitivity.'),
      mentions: S('الإشارات', 'Mentions'),
      mentions_def: S('كم مرة ورد هذا الكيان في النصوص والتفريغات.', 'How many times this entity appears across scripts and transcripts.'),
      episodes: S('الحلقات', 'Episodes'),
      episodes_def: S('في كم حلقة مختلفة ورد هذا الكيان.', 'How many distinct episodes this entity appears in.'),
      aliases: S('الأسماء البديلة', 'Aliases'),
      aliases_def: S('كم تهجئة أو تسمية أخرى تشير إلى الكيان نفسه.', 'How many other spellings or names point at this same entity.'),
      lastMentioned: S('آخر ذكر', 'Last mentioned'),
      lastMentioned_def: S('تاريخ آخر مرة ورد فيها الكيان في النصوص.', 'The date this entity last appeared in the scripts.'),

      entry: S('المدخل', 'Entry'),
      entry_def: S('عنوان اللازمة ونصّها كما سُجّلت.', 'The entry’s title and its text as registered.'),
      registryKind_def: S('نكتة، أو لازمة متكررة، أو عائلة استعارات، أو سكّة لفظية، أو قالب.', 'A joke, a running gag, a metaphor family, a coinage, or a format bit.'),
      registryState: S('حالة المدخل', 'Entry state'),
      registryState_def: S(
        'موقعه من دورة الاستعمال: جديد، نشط، مرتاح، متقاعد، أو محميّ.',
        'Where it sits in the usage cycle: fresh, active, resting, retired, or protected.',
      ),
      uses: S('مرات الاستعمال', 'Uses'),
      uses_def: S('كم مرة استُعمل هذا المدخل على الهواء.', 'How many times this entry has been used on air.'),
      lastUsed: S('آخر حلقة', 'Last episode'),
      lastUsed_def: S('آخر حلقة ظهر فيها هذا المدخل.', 'The most recent episode this entry appeared in.'),
      lastUsedAt: S('تاريخ آخر استعمال', 'Last used'),
      lastUsedAt_def: S('تاريخ آخر استعمال مسجَّل لهذا المدخل.', 'The date of this entry’s most recent recorded use.'),
      audienceSignal: S('أثر الجمهور', 'Audience signal'),
      audienceSignal_def: S(
        'كم أعاد الجمهور اقتباس هذا المدخل في التعليقات — مقيسًا، لا مقدَّرًا.',
        'How much the audience quoted this entry back in the comments — measured, not estimated.',
      ),
      fitTags: S('وسوم الملاءمة', 'Fit tags'),
      fitTags_def: S('المواضيع التي يناسبها هذا المدخل.', 'The subjects this entry fits.'),

      date: S('التاريخ', 'Date'),
      date_def: S('التاريخ كما ورد، ومعه دقّته المعلنة.', 'The date as recorded, with its stated precision.'),
      event: S('الحدث', 'Event'),
      event_def: S('نص الحدث بالعربية كما استُخرج من المصادر.', 'The event text in Arabic, as extracted from the sources.'),
      era: S('الحقبة', 'Era'),
      era_def: S('الحقبة التي يقع فيها هذا التاريخ في تقسيم البرنامج.', 'The era this date falls in, in the show’s own periodisation.'),
      entitiesTouched: S('الكيانات', 'Entities'),
      entitiesTouched_def: S('الكيانات المرتبطة بهذا الحدث.', 'The entities this event is linked to.'),
      usedOnAir: S('على الهواء', 'On air'),
      usedOnAir_def: S('هل ذُكر هذا الحدث في حلقة، أم بقي في المصادر.', 'Whether this event was said in an episode, or stayed in the sources.'),

      cutText: S('النص المحذوف', 'Cut text'),
      cutText_def: S('النص كما كان قبل حذفه من الحلقة.', 'The text as it stood before it was cut from the episode.'),
      floorKind_def: S('نوع الوحدة المحذوفة: مدخل، نكتة، تصعيد، انتقال، خاتمة…', 'What kind of unit was cut: a setup, a joke, an escalation, a transition, a close…'),
      cutFrom: S('الحلقة والنسخة', 'Episode & version'),
      cutFrom_def: S('الحلقة التي حُذف منها، وبين أي نسختين وقع الحذف.', 'The episode it was cut from, and the two versions the cut happened between.'),
      whyCut: S('سبب الحذف', 'Why cut'),
      whyCut_def: S('الوقت، أو الملاءمة، أو المخاطرة، أو الجودة.', 'Time, fit, risk, or quality.'),
      floorState: S('المآل', 'Outcome'),
      floorState_def: S(
        'متاح لإعادة الاستعمال، أو عاد في حلقة، أو صُرف عنه، أو حُفظ كمثال مضاد.',
        'Available to resurface, returned in an episode, discarded, or kept as an anti-example.',
      ),
      tags: S('الوسوم', 'Tags'),
      tags_def: S('وسوم الموضوع التي تجعل هذا النص قابلًا للعثور عليه لاحقًا.', 'The subject tags that make this text findable again later.'),
      cutAt: S('تاريخ الحذف', 'Cut on'),
      cutAt_def: S('تاريخ وقوع الحذف.', 'The date the cut was made.'),
    },
  },

  empty: {
    libraryRecent: S(
      'لا إضافات بعد. المكتبة تمتلئ من رفع الأرشيف ومن كل حلقة تُنشر.',
      'Nothing added yet. The Library fills from archive uploads and from each published episode.',
    ),
    claims: S(
      'لا ادّعاءات بهذا الوصف. السجل يمتلئ من فحص الوقائع في كل حلقة.',
      'No claims match. The ledger fills from the fact pass on each episode.',
    ),
    entities: S(
      'لا كيانات بهذا الوصف. الكيانات تُستخرج من النصوص عند إدخالها، ثم تُدقَّق يدويًا.',
      'No entities match. Entities are extracted from scripts on ingest, then curated by hand.',
    ),
    motifFields: S(
      'لا حقول صور بعد. تتكوّن من تجميع اللوازم المتقاربة في السجل.',
      'No motif fields yet. They form by clustering related registry entries.',
    ),
  },

  provenance: {
    // Distinct aria labels: a row can carry three "why" buttons, and three
    // identical accessible names in one row is a screen-reader dead end.
    whyConfidenceAria: S('لماذا هذه الثقة؟', 'Why this confidence?'),
    whySignalAria: S('لماذا هذا الأثر؟', 'Why this signal?'),
    whyFreshnessAria: S('لماذا هذه الطزاجة؟', 'Why this freshness?'),
  },

  bible: {
    aliasNote: S('هذه المجموعة بيتها في المكتبة:', 'This collection lives in the Library:'),
    aliasHome: S('افتحها هناك', 'Open it there'),
    dna: S('حمض الحلقة', 'Episode DNA'),
    fingerprint: S('البصمة الصوتية', 'Voice fingerprint'),
    lexicon: S('المعجم', 'Lexicon'),
    audience: S('الجمهور', 'Audience'),
    avoidance: S('سجل التجنّب', 'Avoidance register'),
    craft: S('أوزان الحرفة', 'Craft priors'),
    preferences: S('قواعد الذوق', 'Preference rules'),
  },
}

/* ------------------------------------------------------------------ */

function project(tree, lang) {
  if (tree && typeof tree === 'object' && 'ar' in tree && 'en' in tree) return tree[lang]
  const out = {}
  for (const [k, v] of Object.entries(tree)) out[k] = project(v, lang)
  return out
}

/** Additions only: an existing key keeps its authored value. */
function mergeAdditive(target, additions, path = []) {
  let added = 0
  for (const [k, v] of Object.entries(additions)) {
    if (v && typeof v === 'object') {
      target[k] ??= {}
      added += mergeAdditive(target[k], v, [...path, k])
    } else if (!(k in target)) {
      target[k] = v
      added += 1
    }
  }
  return added
}

for (const lang of ['ar', 'en']) {
  const file = join(LOCALES, `${lang}.json`)
  const bundle = JSON.parse(readFileSync(file, 'utf8'))
  const added = mergeAdditive(bundle, project(WP9, lang))
  writeFileSync(file, `${JSON.stringify(bundle, null, 2)}\n`, 'utf8')
  console.log(`${lang}.json: +${added} keys`)
}
