#!/usr/bin/env node
/**
 * Merge the WP3 (Human authority — decisions, gates, ceremonies) copy into the
 * file-13 tables.
 *
 * Same shape as `add-wp1-strings.mjs` / `add-wp2-strings.mjs`: one source where
 * every key carries its Arabic and its English together, so a missing
 * translation is impossible to introduce. Arabic is authored, not translated.
 *
 * The ceremony copy here is the load-bearing part of WP3. Spec 13 §5's triplet —
 * what happened → its effect → the next step — applies hardest to the acts that
 * cannot be undone, so the override and lock strings name the consequence before
 * the verb, every time.
 *
 *   node tools/add-wp3-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP3 = {
  gates: {
    title: S('لوحة البوابات', 'Gate Board'),
    subtitle: S(
      'اثنتا عشرة محطة، كل واحدة تسأل سؤالًا واحدًا عن النص. البوابات تقرأ ولا تكتب: تعرض حكمًا، ولا تُعدّل سطرًا.',
      'Twelve stations, each asking one question about the text. Gates read; they never rewrite: they render a verdict and change nothing.',
    ),
    boardLabel: S('محطات البوابات', 'Gate stations'),
    checkpointLegend: S(
      'أثناء الكتابة تُعلِمك البوابات. عند ما قبل القفل تُلزِمك. وبعد القفل لا يتغيّر النص دون إعادة فحص.',
      'While drafting, the gates inform you. At pre-lock, they bind. Once locked, the text cannot change without re-gating.',
    ),
    emptyTitle: S('لا أحكام بعد', 'No verdicts yet'),
    emptyBody: S(
      'لم تُشغَّل البوابات على هذه النسخة بعد. تظهر الأحكام هنا فور انتهاء أول جولة فحص.',
      'The gates have not run on this version yet. Verdicts appear here as soon as the first pass finishes.',
    ),
    advisoryTag: S('استشاري', 'advisory'),
    instrumentUnavailable: S('الأداة غير متاحة', 'instrument unavailable'),
    hardSetTitle: S(
      '{count, plural, zero{لا بنود صارمة مفتوحة} one{بند صارم واحد يمنع القفل} two{بندان صارمان يمنعان القفل} few{# بنود صارمة تمنع القفل} many{# بندًا صارمًا تمنع القفل} other{# بند صارم يمنع القفل}}',
      '{count, plural, one{One hard-set condition is blocking the lock} other{# hard-set conditions are blocking the lock}}',
    ),
    detectedBy: S('رصدتها', 'detected by'),
    affectedLines: S(
      '{count, plural, zero{لا سطور} one{سطر واحد} two{سطران} few{# سطور} many{# سطرًا} other{# سطر}}',
      '{count, plural, one{1 line} other{# lines}}',
    ),
    fixIt: S('أصلِح السطر', 'Fix the line'),
    overrideIt: S('تجاوز بسبب', 'Override with a reason'),
    lockBlockedTitle: S('القفل غير متاح الآن', 'Lock is not available yet'),
    lockBlockedBody: S(
      'بقي {conditions} من البنود الصارمة و{warns} من التنبيهات دون بتّ. ← أصلِح أو تجاوز كل بند، وابتّ في كل تنبيه.',
      '{conditions} hard-set condition(s) and {warns} undispositioned warning(s) remain. → Fix or override each condition, and disposition each warning.',
    ),
    noFindingsTitle: S('لا ملاحظات على هذه المحطة', 'No findings at this station'),
    noFindingsBody: S(
      'شغّلت المحطة ولم تجد ما يستحق الوقوف عنده في هذه النسخة.',
      'The station ran and found nothing worth stopping for in this version.',
    ),
    showEvidence: S('اعرض الدليل', 'Show evidence'),
    hideEvidence: S('أخفِ الدليل', 'Hide evidence'),
    accept: S('اقبل', 'Accept'),
    orderFix: S('اطلب إصلاحًا', 'Order fix'),
    acceptAll: S(
      '{count, plural, zero{لا شيء لقبوله} one{اقبل التنبيه} two{اقبل التنبيهين} few{اقبل التنبيهات #} many{اقبل # تنبيهًا} other{اقبل # تنبيه}} كقرار واحد',
      'Accept {count, plural, one{the warning} other{all # warnings}} as one decision',
    ),
    warnsPhrase: S(
      '{count, plural, zero{لا تنبيهات} one{تنبيهًا واحدًا} two{تنبيهين} few{# تنبيهات} many{# تنبيهًا} other{# تنبيه}}',
      '{count, plural, one{1 warning} other{# warnings}}',
    ),
    demotedFrom: S('ثقة منخفضة — خُفِّضت من {from}', 'low confidence — demoted from {from}'),
    dispositionTitle: S('البتّ في التنبيهات', 'Disposition warnings'),
    orderFixConsequence: S(
      'سيُسجَّل طلب إصلاح على {count, plural, zero{لا شيء} one{تنبيه واحد} two{تنبيهين} few{# تنبيهات} many{# تنبيهًا} other{# تنبيه}}، ويبقى النص كما هو حتى يصل الإصلاح.',
      'A fix will be ordered for {count, plural, one{1 warning} other{# warnings}}. The text stays as it is until the fix arrives.',
    ),
    dispositionRecorded: S(
      '{count, plural, zero{لم يُسجَّل شيء} one{بُتَّ في تنبيه واحد} two{بُتَّ في تنبيهين} few{بُتَّ في # تنبيهات} many{بُتَّ في # تنبيهًا} other{بُتَّ في # تنبيه}}',
      '{count, plural, one{1 warning dispositioned} other{# warnings dispositioned}}',
    ),
    overrideConsequence: S(
      'التجاوز يخصّ هذه الملاحظة وهذه النسخة وحدها — لا يصير قاعدة دائمة. سيبقى ظاهرًا في سجل الاعتماد إلى الأبد. الملاحظة: «{title}»',
      'This override covers this finding, in this version only — it never becomes standing. It stays visible in the approval record permanently. The finding: “{title}”',
    ),
    hallRedStatement: S(
      'أنت تتجاوز إشارة اختلاق. سيُذكر هذا أولًا في سجل الاعتماد.',
      'You are overriding a fabrication flag. This will be listed first in the approval record.',
    ),
    overrideRecorded: S('سُجِّل التجاوز بتوقيعك', 'Override recorded under your signature'),
    overrideLedger: S(
      '{count, plural, zero{لا تجاوزات} one{تجاوز واحد مسجَّل} two{تجاوزان مسجَّلان} few{# تجاوزات مسجَّلة} many{# تجاوزًا مسجَّلة} other{# تجاوز مسجَّل}}',
      '{count, plural, one{1 recorded override} other{# recorded overrides}}',
    ),
    overrideHeadline: S('{name} تجاوز بوابة {station}', '{name} overrode the {station} gate'),
    findingState: {
      open: S('مفتوحة', 'open'),
      accepted: S('مقبولة', 'accepted'),
      ordered: S('طُلب إصلاحها', 'fix ordered'),
      overridden: S('متجاوَزة', 'overridden'),
      'ruled-intended': S('حُكم بأنها مقصودة', 'ruled intended'),
      fixed: S('أُصلحت', 'fixed'),
    },
  },
  ceremony: {
    blastRadius: S('ما الذي سيتأثر', 'What else this touches'),
    blastRadiusNothing: S(
      'لا شيء آخر يتأثر بهذا الإجراء.',
      'Nothing else is affected by this action.',
    ),
    blastRadiusUnavailable: S(
      'تعذّر حساب الأثر — المخزن غير متاح. القائمة أدناه ناقصة وليست فارغة.',
      'The impact could not be computed — the store is unavailable. The list below is incomplete, not empty.',
    ),
    impact: {
      invalidated: S('{count} {group} — ستسقط', '{count} {group} — will be invalidated'),
      'rerun-advised': S('{count} {group} — يُنصح بإعادتها', '{count} {group} — should be re-run'),
      'marked-stale': S('{count} {group} — ستُعلَّم قديمة', '{count} {group} — will be marked stale'),
      'stays-valid': S('{count} {group} — تبقى صالحة', '{count} {group} — stay valid'),
    },
    costClass: S('كلفة التشغيل: {label}', 'Run cost: {label}'),
    reasonHelp: S(
      'يقرأ هذا شخصٌ بعد أشهر ليفهم لماذا. اكتب السبب لا الإجراء.',
      'Someone will read this months from now to understand why. Write the reason, not the action.',
    ),
    noteLabel: S('ملاحظة (اختيارية)', 'Note (optional)'),
    signedBy: S('يوقّع: {name}', 'Signed by {name}'),
    refused: S('لم يُنفَّذ', 'Not carried out'),
    cooldownOpen: S('انتهت المهلة — المفتاح الثاني متاح الآن.', 'The pause has elapsed — the second key is available now.'),
    firstKey: S('المفتاح الأول: {name}', 'First key: {name}'),
    secondKey: S('المفتاح الثاني: {name} — {when}', 'Second key: {name} — {when}'),
    secondKeyPending: S('المفتاح الثاني لم يُدَر بعد', 'The second key has not been turned yet'),
    secondSignerUnknown: S('الموقّع الثاني', 'the second signer'),
    firstKeyRecorded: S(
      'سُجِّل مفتاحك. لم ينفَّذ شيء بعد — ينتظر الإجراء المفتاح الثاني.',
      'Your key is recorded. Nothing has happened yet — the action waits for the second key.',
    ),
    genericConsequence: S(
      'سيُسجَّل «{action}» باسمك في سجل القرارات.',
      '“{action}” will be recorded under your name in the decision log.',
    ),
  },
  decisions: {
    queueSubtitle: S(
      'كل ما ينتظر قرارًا بشريًا. الترتيب بالأحدث لا بالأهم — النظام لا يعرف ما هو عاجل، ويعرض العمر لتحكم أنت.',
      'Everything waiting on a human. Ordered newest-first, not by urgency — the system does not know what is urgent, so it shows age and lets you judge.',
    ),
    emptyTitle: S('لا قرارات معلّقة', 'No decisions waiting'),
    emptyBody: S(
      'كل ما يحتاج قرارًا بشريًا حُسم. تظهر القرارات الجديدة هنا فور فتحها.',
      'Everything needing a human has been decided. New decisions appear here as they open.',
    ),
    backToQueue: S('العودة إلى قائمة القرارات', 'Back to the Decision Queue'),
    familyFilter: S('العائلة', 'Family'),
    stateFilter: S('الحالة', 'State'),
    parkBadge: S('محطة {park} من أربع', 'Park {park} of four'),
    resolvedAs: S('حُسم بـ«{choice}»', 'Resolved as “{choice}”'),
    latency: S('زمن القرار: {ms} ملّي ثانية', 'Decision latency: {ms}ms'),
    unknownTypeTitle: S('نوع قرار غير معروف لهذه النسخة', 'A decision type this build does not know'),
    unknownTypeBody: S(
      'وصل قرار من نوع «{type}» لا تعرفه هذه النسخة من الواجهة. يُعرض بخياراته كما سجّلها الخادم، دون أي ادّعاء عمّا يفعله. ← راجع الخادم قبل البتّ.',
      'A decision of type “{type}” arrived that this build of the interface does not recognise. It is shown with the options the server recorded, and makes no claim about what it does. → Check with the server before deciding.',
    ),
    twoKeySameSignerTitle: S('لا يمكنك إدارة المفتاحين', 'You cannot turn both keys'),
    twoKeySameSignerBody: S(
      'أنت من أدار المفتاح الأول. ينتظر هذا القرار توقيع شخص آخر.',
      'You turned the first key. This decision is waiting on someone else’s signature.',
    ),
    twoKeyCooldownBody: S(
      'المهلة مقصودة: دقائق للتروّي قبل أن يصير الإجراء نهائيًا.',
      'The pause is deliberate: a few minutes to reflect before the act becomes final.',
    ),
    families: {
      production: S('الإنتاج', 'Production'),
      intake: S('الاستلام', 'Intake'),
      library: S('المكتبة', 'Library'),
      rituals: S('الطقوس', 'Rituals'),
      system: S('النظام', 'System'),
    },
    states: {
      open: S('مفتوح', 'Open'),
      'awaiting-second-key': S('بانتظار المفتاح الثاني', 'Awaiting second key'),
      resolved: S('محسوم', 'Resolved'),
    },
  },
}

function project(node, lang) {
  if (node && typeof node === 'object' && 'ar' in node && 'en' in node) return node[lang]
  const out = {}
  for (const [k, v] of Object.entries(node)) out[k] = project(v, lang)
  return out
}

function mergeInto(base, add, path = [], kept = []) {
  for (const [k, v] of Object.entries(add)) {
    const here = [...path, k]
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      base[k] = base[k] && typeof base[k] === 'object' ? base[k] : {}
      mergeInto(base[k], v, here, kept)
    } else if (k in base) {
      kept.push(here.join('.'))
    } else {
      base[k] = v
    }
  }
  return kept
}

for (const lang of ['ar', 'en']) {
  const file = join(LOCALES, `${lang}.json`)
  const table = JSON.parse(readFileSync(file, 'utf8'))
  const kept = mergeInto(table, project(WP3, lang))
  writeFileSync(file, `${JSON.stringify(table, null, 2)}\n`, 'utf8')
  console.log(`✓ ${lang}.json updated${kept.length ? ` (kept ${kept.length} existing: ${kept.slice(0, 5).join(', ')}…)` : ''}`)
}
