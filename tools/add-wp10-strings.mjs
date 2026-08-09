#!/usr/bin/env node
/**
 * WP10 — the Library's object pages: one claim, one entity, one registry entry,
 * one timeline event, one snapshot (spec 07 §4, 09 §1, 11 §1.2, §2, §3.2).
 *
 * Same shape as `add-wp9-strings.mjs`: one paired tree projected into `ar.json`
 * and `en.json`, additions only, Arabic authored rather than translated.
 *
 * Where a collection table reports, an object page *explains* — so the copy here
 * carries more sentences and fewer labels than WP9's, and three rules shape most
 * of it:
 *
 *   - **A not-found body says what would fill the page** (13 §6), never "not
 *     found". The five here each name the collection the id should have been in,
 *     because a mistyped id and a deleted object need different next steps.
 *   - **An absence states which kind of absence it is.** "The house rules could
 *     not be read" and "there is no cooldown" are different sentences, and the
 *     product is not allowed to render the second when it means the first.
 *   - **A missing receipt is a defect, and says so** (09 §3). `receiptMissing` is
 *     deliberately not softened: a claim whose source was never captured is a
 *     hole in the archive, and the copy is the only place that shows.
 *
 * English chrome uses curly apostrophes throughout (13 §2).
 *
 *   node tools/add-wp10-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP10 = {
  library: {
    // ── Back links ──────────────────────────────────────────────────────────
    backToClaims: S('← سجلّ الادّعاءات', '← Claim ledger'),
    backToEntities: S('← الكيانات', '← Entities'),
    backToRegistry: S('← سجلّ النكات واللوازم', '← Jokes & motifs'),
    backToTimeline: S('← الخط الزمني', '← Timeline'),
    backToSnapshots: S('← اللقطات المؤرشفة', '← Snapshots'),

    // ── Page titles ─────────────────────────────────────────────────────────
    claim: S('ادّعاء', 'Claim'),
    entity: S('كيان', 'Entity'),
    registryEntry: S('مدخل في السجلّ', 'Registry entry'),
    timelineEvent: S('حدث زمني', 'Timeline event'),
    snapshot: S('لقطة مؤرشفة', 'Snapshot'),

    // ── Not found. Each names the collection the id belongs to (13 §6). ──────
    claimNotFound: S('لا ادّعاء بهذا المعرّف', 'No claim with that ID'),
    claimNotFoundBody: S(
      'المعرّف غير موجود في السجلّ. راجع الرابط الذي أتيت منه، أو ابحث في سجلّ الادّعاءات.',
      'That ID isn’t in the ledger. Check the link you followed, or search the claim ledger.',
    ),
    entityNotFound: S('لا كيان بهذا المعرّف', 'No entity with that ID'),
    entityNotFoundBody: S(
      'قد يكون الكيان قد دُمج في كيان آخر. ابحث عنه بالاسم في قائمة الكيانات.',
      'The entity may have been merged into another. Search for it by name in the canon.',
    ),
    entryNotFound: S('لا مدخل بهذا المعرّف', 'No entry with that ID'),
    entryNotFoundBody: S(
      'المعرّف غير موجود في سجلّ النكات واللوازم. تصفّح السجلّ للوصول إليه.',
      'That ID isn’t in the jokes & motifs registry. Browse the registry to find it.',
    ),
    eventNotFound: S('لا حدث بهذا المعرّف', 'No event with that ID'),
    eventNotFoundBody: S(
      'قد يكون الحدث قد حلّ محلّه تصحيح لاحق. تصفّح الخط الزمني للوصول إلى الحدث الحالي.',
      'The event may have been superseded by a correction. Browse the timeline for the current one.',
    ),
    snapshotNotFound: S('لا لقطة بهذا المعرّف', 'No snapshot with that ID'),
    snapshotNotFoundBody: S(
      'المعرّف غير موجود في الأرشيف. الادّعاء الذي أرسلك إلى هنا قد يكون بلا إيصال.',
      'That ID isn’t in the archive. The claim that sent you here may have no receipt.',
    ),

    // ── Registry entry (11 §3.2) ────────────────────────────────────────────
    entryCanonicalText: S('النصّ الأصلي', 'Canonical text'),
    entryUsageHistory: S('تاريخ الاستخدام', 'Usage history'),
    entryCooldown: S('فترة الراحة', 'Cooldown'),
    entryAudienceSignal: S('إشارة الجمهور', 'Audience signal'),
    entryProvenance: S('المصدر', 'Provenance'),
    entryStateControls: S('تغيير الحالة', 'State controls'),
    entryFirstDetectedBy: S('أول رصد', 'First detected by'),
    entryDetectedBy: S('النوع: {kind}', 'Type: {kind}'),
    entryProtected: S('مدخل محمي', 'Protected entry'),
    entryProtectedNoReason: S(
      'حُمي هذا المدخل دون سبب مكتوب — والحماية بلا سبب قرار لا يمكن مراجعته.',
      'This entry was protected with no reason recorded — a shield with no reason can’t be reviewed.',
    ),
    // The rules, as house decisions with an address, not as refusals.
    cooldownPerEpisode: S('الحدّ الأقصى في الحلقة', 'Per-episode cap'),
    cooldownPerEntry: S('الحدّ الأقصى للمدخل الواحد', 'Per-entry cap'),
    cooldownEpisodes: S('حلقات الراحة', 'Cooldown episodes'),
    cooldownAvailable: S('متاح الآن.', 'Available now.'),
    cooldownRestingUntil: S('يرتاح حتى الحلقة', 'Resting until episode'),
    cooldownUnavailable: S('غير متاح الآن.', 'Not available now.'),
    houseRulesLink: S('قواعد البيت', 'House rules'),
    houseRulesUnavailable: S(
      'تعذّرت قراءة قواعد البيت من الإعدادات، فلا أرقام تُعرض هنا — وعرض رقم مُخمَّن أسوأ من عدم عرضه.',
      'The house rules couldn’t be read from settings, so no numbers are shown — a guessed number is worse than none.',
    ),
    signalNone: S(
      'لم يُقتبس هذا المدخل قط، أو لم يُذَع بعد. غياب القياس ليس قياسًا للغياب.',
      'This entry has never been quoted back, or hasn’t aired yet. An absence of measurement isn’t a measurement of absence.',
    ),
    signalSeries: S(
      '{count, plural, one {استخدام واحد} two {استخدامان} few {# استخدامات} other {# استخدامًا}} · {total} اقتباس',
      '{count, plural, one {# use} other {# uses}} · {total} quote-backs',
    ),
    signalLastUsed: S('آخر استخدام:', 'Last used:'),
    quotedBack: S(
      '{count, plural, one {اقتباس واحد} two {اقتباسان} few {# اقتباسات} other {# اقتباسًا}}',
      '{count, plural, one {# quote-back} other {# quote-backs}}',
    ),

    // ── Timeline event (11 §2) ──────────────────────────────────────────────
    eventFacts: S('تفاصيل الحدث', 'Event'),
    eventEntities: S('الكيانات المذكورة', 'Entities'),
    eventSources: S('المصادر المرشّحة', 'Candidate sources'),
    eventCuration: S('تصحيح التاريخ', 'Date correction'),
    eventUsedOnAir: S('استُخدم على الهواء', 'Used on air'),
    eventClaim: S('الادّعاء المرتبط', 'Linked claim'),
    eventUpdated: S('آخر تحديث: {at}', 'Updated {at}'),
    disputed: S('متنازع عليه', 'Disputed'),
    eventConflict: S('المصادر لا تتفق على التاريخ', 'The sources disagree on the date'),
    eventConflictBody: S(
      'كلا التاريخين معروض ولم يُختَر أيّهما. الحسم تصحيح يستشهد بمصدر واحد بعينه.',
      'Both dates are shown and neither has been chosen. Resolving it is a correction that must cite one source.',
    ),
    candidateSources: S(
      '{count, plural, =0 {لا مصدر} one {مصدر واحد} two {مصدران} few {# مصادر} other {# مصدرًا}}',
      '{count, plural, =0 {no sources} one {# source} other {# sources}}',
    ),
    eventSuperseded: S('حلّ محلّه تصحيح', 'Superseded by a correction'),
    eventSupersededBody: S('النسخة الحالية من هذا الحدث هي', 'The current version of this event is'),
    receiptMissing: S(
      'الإيصال مفقود — لم تُحفظ نسخة من هذا المصدر.',
      'Receipt missing — no copy of this source was ever captured.',
    ),
    openSnapshot: S('افتح النسخة المحفوظة', 'Open the archived capture'),

    // ── Snapshot (07 §4) ────────────────────────────────────────────────────
    snapshotMeta: S('بيانات اللقطة', 'Capture details'),
    snapshotUrl: S('الرابط الأصلي', 'Original URL'),
    snapshotDomain: S('النطاق', 'Domain'),
    snapshotHash: S('بصمة المحتوى', 'Content hash'),
    snapshotMirror: S('نسخة احتياطية', 'Mirror'),
    snapshotNoMirror: S('لا نسخة احتياطية', 'No mirror'),
    snapshotViewer: S('عارض النسخة المحفوظة', 'Sandboxed viewer'),
    snapshotCapturedAt: S('حُفظت في {at}', 'Captured {at}'),
    captureChain: S('سلسلة المحاولات', 'Capture chain'),
    captureFailed: S('فشل الحفظ', 'Capture failed'),
    captureFailedBody: S(
      'لم تنجح أي محاولة بعد {attempts} من المحاولات، فلا نسخة محفوظة من هذه الصفحة.',
      'No attempt succeeded after {attempts}, so there is no saved copy of this page.',
    ),
    captureFailedCited: S(
      'ويستند إليها {count, plural, one {عنصر واحد} two {عنصران} few {# عناصر} other {# عنصرًا}} أدناه.',
      '{count, plural, one {# item} other {# items}} below rests on it.',
    ),
    captureIncomplete: S('الحفظ لم يكتمل', 'Capture incomplete'),
    citedBy: S('استُشهد بها في', 'Cited by'),
    citedByClaim: S('ادّعاء', 'Claim'),
    citedByEvent: S('حدث زمني', 'Timeline event'),

    // ── Claim (09 §1) ───────────────────────────────────────────────────────
    claimFacts: S('تفاصيل الادّعاء', 'Claim'),
    claimEvidence: S('الأدلّة', 'Evidence'),
    claimUsage: S('أين استُخدم', 'Used in'),
    claimHistory: S('السجلّ الكامل', 'History'),
    claimVolatility: S('دورة إعادة التحقّق', 'Re-check cycle'),
    claimLastChecked: S('آخر تحقّق', 'Last checked'),
    claimNeverChecked: S('لم يُتحقَّق منه بعد', 'Never checked'),
    claimProducedBy: S('أنتجه', 'Produced by'),
    claimUpdated: S('آخر تحديث: {at}', 'Updated {at}'),
    claimUnsourced: S('ادّعاء بلا مصدر', 'Unsourced claim'),
    claimUnsourcedBody: S(
      'لا مصدر مرفق بهذا الادّعاء. لا يجوز الاستناد إليه على الهواء قبل إرفاق مصدر.',
      'No source is attached. This claim can’t be asserted on air until one is.',
    ),
    claimRecheckDue: S('حان موعد إعادة التحقّق', 'Re-check is due'),
    claimRecheckDueBody: S(
      'كان موعد المراجعة {at}. الادّعاءات المتغيّرة تفقد صلاحيتها بمرور الوقت.',
      'The review was due {at}. Volatile claims go stale with time.',
    ),
    claimUsagesUnavailable: S(
      'تعذّر قراءة جدول الاستخدامات، فلا يمكن عرض أين استُخدم — وهذا ليس معناه أنه لم يُستخدم.',
      'The usages table couldn’t be read, so where this was used can’t be shown — which is not the same as it never having been used.',
    ),
    claimSourcesUnavailable: S(
      'تعذّر قراءة جدول المصادر، فلا يمكن عرض الأدلّة — وهذا ليس معناه أن الادّعاء بلا مصدر.',
      'The sources table couldn’t be read, so the evidence can’t be shown — which is not the same as the claim having none.',
    ),
    assertedAs: S('صيغة الإسناد: {as}', 'Asserted as: {as}'),

    // ── Entity (11 §1.2) ────────────────────────────────────────────────────
    entityFacts: S('تفاصيل الكيان', 'Entity'),
    entityTabs: S('أقسام صفحة الكيان', 'Entity sections'),
    entityLastMentioned: S('آخر ذكر', 'Last mentioned'),
    curatedBy: S('دقّقه {who} في {at}', 'Curated by {who} on {at}'),
    notYetCurated: S('لم يُدقَّق بعد — في قائمة التدقيق الشهرية.', 'Not yet curated — it’s in the monthly queue.'),
    sensitivityFlagged: S('كيان حسّاس', 'Sensitive entity'),
    sensitivityNoReason: S(
      'وُسم هذا الكيان كحسّاس دون سبب مكتوب — والتحذير بلا سبب لا يُفيد من يقرأه.',
      'This entity was flagged sensitive with no reason recorded — a warning with no reason helps no one.',
    ),
    contradictionStrip: S('البرنامج قال قولين مختلفين', 'The show has said two different things'),
    contradictionStripBody: S(
      'حلقتان تتبنّيان موقفين متعارضين من الكيان نفسه. لم يُرجَّح أيّهما — الترجيح قرار اتّساق.',
      'Two episodes took opposing positions on the same subject. Neither has been ruled correct — that’s a consistency decision.',
    ),
    contradicts: S('يتعارض مع', 'contradicts'),
    tabDossier: S('الملفّ', 'Dossier'),
    tabMentionsPlain: S('الإشارات', 'Mentions'),
    tabRelationsPlain: S('العلاقات', 'Relations'),
    tabTimelinePlain: S('الخط الزمني', 'Timeline'),
    tabMentions: S(
      'الإشارات ({count, plural, =0 {لا شيء} other {#}})',
      'Mentions ({count, plural, =0 {none} other {#}})',
    ),
    tabRelations: S(
      'العلاقات ({count, plural, =0 {لا شيء} other {#}})',
      'Relations ({count, plural, =0 {none} other {#}})',
    ),
    tabTimeline: S(
      'الخط الزمني ({count, plural, =0 {لا شيء} other {#}})',
      'Timeline ({count, plural, =0 {none} other {#}})',
    ),
    dossierRebuilt: S('أُعيد بناء الملفّ من الإشارات في {at}.', 'Rebuilt from mentions on {at}.'),
    dossierNeverBuilt: S('لم يُبنَ هذا الملفّ بعد.', 'This dossier hasn’t been built yet.'),
    regenerateDossier: S('إعادة بناء الملفّ', 'Regenerate dossier'),
    mentionUnpaired: S('ملفّ غير مقترن بحلقة', 'Unpaired document'),
    relationInverse: S('{rel} (معكوسة)', '{rel} (inbound)'),
    relationsProposed: S(
      'العلاقات يقترحها التحليل ولا تُعتمد تلقائيًا — التأكيد قرار بشري.',
      'Relations are machine-proposed and never auto-adopted — confirming one is a human decision.',
    ),
    mergeCandidates: S('كيانات قد تكون هي نفسها', 'Possible duplicates'),
    mergeBenchNotBuilt: S(
      'الدمج نفسه غير مبني بعد؛ ما يظهر هنا هو الدليل الذي سيفتح به.',
      'The merge bench itself isn’t built yet; what’s here is the evidence it would open with.',
    ),
    claimsCountNotListable: S(
      'العدد مخزَّن، لكن لا جدول يربط الادّعاءات بالكيانات — فلا قائمة تُفتح منه.',
      'The count is stored, but no table links claims to entities — so there is no list behind it.',
    ),

    columns: {
      claimsCount: S('الادّعاءات', 'Claims'),
      claimsCount_def: S(
        'كم ادّعاءً في السجلّ يمسّ هذا الكيان.',
        'How many ledger claims touch this entity.',
      ),
      episodesCount: S('الحلقات', 'Episodes'),
      episodesCount_def: S(
        'في كم حلقة وردت إشارة إلى هذا الكيان.',
        'How many episodes mention this entity at least once.',
      ),
      aliases: S('الأسماء البديلة', 'Aliases'),
      aliases_def: S(
        'الصيغ الأخرى التي يُكتب بها الاسم نفسه في النصوص.',
        'The other spellings the same name appears under in the scripts.',
      ),
    },
  },

  // ── Empty states: each names the pipeline that fills it (07 §2). ──────────
  empty: {
    registryUses: S(
      'لم يُستخدم هذا المدخل في أي حلقة بعد. الاستخدامات تُسجَّل تلقائيًا عند قفل نصّ يحتويه.',
      'This entry hasn’t been used in an episode yet. Uses are recorded when a script containing it locks.',
    ),
    eventSources: S(
      'لا مصادر مرفقة بهذا الحدث. المصادر تُستخرج من ملفّات الأبحاث أثناء التحضير.',
      'No sources are attached to this event. Sources are extracted from research packets during preparation.',
    ),
    eventEntities: S(
      'لم يُربط هذا الحدث بأي كيان بعد.',
      'This event isn’t linked to any entity yet.',
    ),
    captureChain: S(
      'لا سجلّ لمحاولات الحفظ — النسخة أُدخلت دون مرور بخدمة الأرشفة.',
      'No capture attempts were recorded — this copy was entered without going through the archiver.',
    ),
    citedBy: S(
      'لا شيء يستند إلى هذه اللقطة بعد. الاستشهادات تُسجَّل عند إرفاق المصدر بادّعاء أو حدث.',
      'Nothing rests on this snapshot yet. Citations are recorded when the source is attached to a claim or an event.',
    ),
    claimSources: S(
      'لا مصادر مرفقة. المصادر تُرفق أثناء التحقّق، وادّعاء بلا مصدر لا يُذاع.',
      'No sources attached. Sources are attached during verification, and an unsourced claim doesn’t air.',
    ),
    claimUsages: S(
      'لم يُستخدم هذا الادّعاء في أي نصّ بعد.',
      'This claim hasn’t been used in a script yet.',
    ),
    dossier: S(
      'لم يُبنَ ملفّ لهذا الكيان بعد. الملفّات تُبنى من الإشارات بعد تراكم عدد كافٍ منها.',
      'No dossier has been built yet. Dossiers are built from mentions once enough accumulate.',
    ),
    mentions: S(
      'لا إشارات إلى هذا الكيان في الأرشيف. الإشارات تُستخرج آليًا من النصوص عند إدخالها.',
      'No mentions of this entity in the archive. Mentions are extracted from scripts as they’re ingested.',
    ),
    relations: S(
      'لا علاقات مقترحة لهذا الكيان بعد. العلاقات تُستخرج من النصوص ثم تنتظر تأكيدًا بشريًا.',
      'No relations proposed yet. Relations are read from the scripts, then wait for a human to confirm them.',
    ),
    mergeCandidates: S(
      'لا كيانات مشتبه بتطابقها مع هذا الكيان.',
      'Nothing looks like a duplicate of this entity.',
    ),
    entityTimeline: S(
      'لا أحداث مؤرَّخة مرتبطة بهذا الكيان بعد.',
      'No dated events are linked to this entity yet.',
    ),
  },

  provenance: {
    whySimilarityAria: S('لماذا يُظنّ أنهما الكيان نفسه؟', 'Why are these thought to be the same?'),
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
  const added = mergeAdditive(bundle, project(WP10, lang))
  writeFileSync(file, `${JSON.stringify(bundle, null, 2)}\n`, 'utf8')
  console.log(`${lang}.json: +${added} keys`)
}
