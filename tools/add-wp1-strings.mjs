#!/usr/bin/env node
/**
 * One-shot authoring aid: merge the WP1 copy into the file-13 tables.
 *
 * The tables (`ar.json` / `en.json`) are hand-authored and authoritative, but a
 * phase's worth of copy is ~200 keys across both languages and hand-editing two
 * large JSON files in lockstep is exactly how parity drifts. This script writes
 * both from ONE source where every key carries its ar and its en together, so a
 * missing translation is impossible to introduce — the shape enforces it.
 *
 * Run once per phase, then delete or leave as the record of what was added.
 *
 *   node tools/add-wp1-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

/** [arabic, english] for every key. Both, always — that is the whole point. */
const S = (ar, en) => ({ ar, en })

const WP1 = {
  today: {
    // ── Waiting on you (06 §2.1) ────────────────────────────────────────────
    waitingOnYouEmpty: S(
      'لا شيء يحتاج قرارك. النظام يعمل أو ينتظر جدوله.',
      'Nothing needs you. The system is working or waiting on schedule.',
    ),
    queueOverflow: S(
      '{count, plural, zero{} one{وواحد آخر في قائمتك} two{واثنان آخران في قائمتك} few{و# أخرى في قائمتك} many{و# أخرى في قائمتك} other{و# أخرى في قائمتك}}',
      '{count, plural, one{+1 more in your queue} other{+# more in your queue}}',
    ),
    effortHint: S('~{minutes} دقيقة', '~{minutes} min'),
    openedAgo: S('مفتوح منذ {when}', 'Open {when}'),
    // ── This week's episode (06 §2.2) ───────────────────────────────────────
    episodeEmptyTitle: S('لا حلقة قيد العمل', 'No episode in flight'),
    episodeEmptyBody: S(
      'حلقة هذا الأسبوع تظهر هنا فور تكليفها من التخطيط أو استلام موادّها في المدخل.',
      "This week's episode appears here once it's commissioned from Planning or its material lands in Intake.",
    ),
    stageRail: S('مسار المراحل', 'Stage rail'),
    stageRailDefinition: S(
      'المراحل العشر لخط الإنتاج. المرحلة الحالية مميّزة، وما قبلها مكتمل.',
      'The ten stages of the production line. The current stage is marked; everything before it is done.',
    ),
    riskGrade: S('درجة الحساسية', 'Risk grade'),
    openBlocks: S(
      '{count, plural, zero{لا موانع} one{مانع واحد} two{مانعان} few{# موانع} many{# مانعًا} other{# مانع}}',
      '{count, plural, one{1 block} other{# blocks}}',
    ),
    openWarns: S(
      '{count, plural, zero{لا تحفّظات} one{تحفّظ واحد} two{تحفّظان} few{# تحفّظات} many{# تحفّظًا} other{# تحفّظ}}',
      '{count, plural, one{1 warning} other{# warnings}}',
    ),
    openEpisode: S('افتح الحلقة', 'Open episode'),
    // ── Now running (06 §2.3) ───────────────────────────────────────────────
    nowRunningIdle: S('لا شيء يعمل الآن.', 'Idle — nothing running.'),
    nowRunningIdleBody: S(
      'التشغيلات تبدأ بجدولها أو حين تطلبها مرحلة. الصفحة تتحدّث نفسها فور بدء أيٍّ منها.',
      'Runs start on their schedule, or when a stage calls for one. This updates itself the moment one starts.',
    ),
    runsQueued: S(
      '{count, plural, zero{لا شيء في الطابور} one{واحد في الطابور} two{اثنان في الطابور} few{# في الطابور} many{# في الطابور} other{# في الطابور}}',
      '{count, plural, one{+1 queued} other{+# queued}}',
    ),
    seeAllRuns: S('كل التشغيلات', 'All runs'),
    // ── Attention (06 §2.4) ─────────────────────────────────────────────────
    attentionEmpty: S('لا شيء يحتاج انتباهك.', 'Nothing needs attention.'),
    // ── Recent activity (06 §2.5) ───────────────────────────────────────────
    activityEmptyTitle: S('لا نشاط مسجَّل بعد', 'No activity logged yet'),
    activityEmptyBody: S(
      'كل ما يجري يُسجَّل في السجل الدائم أولًا، ثم يظهر هنا مقروءًا.',
      'Everything that happens is written to the permanent journal first, then shown here in plain words.',
    ),
    seeAllActivity: S('كل النشاط', 'All activity'),
    // ── Pulse + digest (06 §2.6, §2.7) ──────────────────────────────────────
    pulseEmptyTitle: S('لا مؤشرات محسوبة بعد', 'No measures computed yet'),
    pulseEmptyBody: S(
      'المؤشرات تُحسب من السجل الدائم بعد أول تشغيل مكتمل.',
      'Measures are computed from the permanent journal after the first completed run.',
    ),
    digestAt: S('موجز الصباح · {time}', 'Morning digest · {time}'),
    lastDay: S('آخر ٢٤ ساعة', 'Last 24 hours'),
  },

  /**
   * Attention rows (06 §2.4). Each row is state + CONSEQUENCE + action link —
   * the "what the system is deliberately not doing" surface. The count is read
   * from the store; only the sentence lives here.
   */
  attention: {
    quarantineHeld: S('ملفات موقوفة', 'Files held back'),
    quarantineHeldConsequence: S(
      'ملفات لم يستطع Deewan قراءتها أو نسبتها بثقة، فأوقفها بدل تخمينها. لا تدخل الأرشيف حتى تُحسم.',
      "Files Deewan couldn't read or place confidently, held rather than guessed. They stay out of the archive until you resolve them.",
    ),
    degradedProviders: S('خدمات منقوصة', 'Providers degraded'),
    degradedProvidersConsequence: S(
      'خدمة أو أكثر خارج الخدمة. الأعمال التي تعتمد عليها تنتظر ولا يُعاد توجيهها إلى بديل أدنى.',
      'One or more providers are down. Work that depends on them waits; nothing is rerouted to a lesser one.',
    ),
    episodesWithBlocks: S('حلقات عليها موانع', 'Episodes with blocks'),
    episodesWithBlocksConsequence: S(
      'القفل متعذّر على هذه الحلقات حتى يُرفع المانع أو يُتجاوز بقرار موثّق.',
      'Lock is unreachable on these episodes until the block clears or is overridden on the record.',
    ),
    failedRuns: S('تشغيلات فاشلة', 'Failed runs'),
    failedRunsConsequence: S(
      'تشغيلات انتهت بخطأ وتنتظر إعادة المحاولة. ما تُنتجه هذه التشغيلات غائب حتى تنجح.',
      'Runs that ended in error and await retry. What they produce is missing until they succeed.',
    ),
    missedBackup: S('نسخة احتياطية فائتة', 'Backup missed'),
    missedBackupConsequence: S(
      'آخر نسخة احتياطية لم تكتمل في موعدها. نافذة فقدان البيانات مفتوحة حتى تنجح التالية.',
      'The last backup did not complete on schedule. The data-loss window stays open until the next one succeeds.',
    ),
    deadCron: S('مؤقّت متوقف', 'Timer dead'),
    deadCronConsequence: S(
      'مهمّة مجدولة لم تُبلّغ عن نفسها. ما تنتجه لن يصل حتى تعود.',
      "A scheduled job hasn't checked in. What it produces won't arrive until it returns.",
    ),
    budgetBreach: S('تجاوز في الميزانية', 'Budget exceeded'),
    budgetBreachConsequence: S(
      'الصرف تجاوز السقف الشهري. أعمال الحملات تتوقف؛ فحوص السلامة محميّة ولا تُقطع.',
      'Spend has passed the monthly ceiling. Campaign work stops; safety passes are protected and never cut.',
    ),
    calibrationDebt: S('دَين معايرة متأخر', 'Calibration debt overdue'),
    calibrationDebtConsequence: S(
      'مؤشرات موسومة بأنها غير معايَرة تجاوزت مهلتها. اقرأها كاتجاه لا كرقم.',
      'Measures flagged uncalibrated have passed their clearing date. Read them as direction, not as a number.',
    ),
    // Unknown kinds must render generically-safe rather than crash or invent copy.
    unknown: S('حالة تحتاج نظرًا', 'A state that needs a look'),
    unknownConsequence: S(
      'النظام أبلغ عن حالة لا تعرف هذه النسخة من الواجهة نصَّها. الرقم صحيح؛ افتح الوجهة لتفاصيلها.',
      "The system reported a state this build of the interface has no wording for. The count is real; open the target for detail.",
    ),
    view: S('اعرض', 'View'),
  },

  ops: {
    subtitle: S('حالة الآلة: ما يعمل، ما تعطّل، ما كلّف.', 'The machine: what runs, what broke, what it cost.'),
    /**
     * Run lanes. The API emits `line | standing | campaign`, but `lane` is not one
     * of the 25 frozen vocabulary families in contracts/vocabulary.json — so the
     * labels live here rather than being smuggled in as a 26th family. Widening a
     * frozen contract is a deliberate act for its own change, not a side effect of
     * building a table. Recorded as D-022 in docs/DEVIATIONS.md.
     */
    lane: {
      line: S('العمل الجاري', 'Line'),
      standing: S('مهمّة دائمة', 'Standing'),
      campaign: S('حملة', 'Campaign'),
      unknown: S('مسار غير معروف', 'Unknown lane'),
    },
    // ── Overview panels (06 §4) ─────────────────────────────────────────────
    runsNow: S('التشغيل الآن', 'Runs now'),
    runsNowDefinition: S(
      'عدد التشغيلات الجارية والمنتظرة والفاشلة في آخر ٢٤ ساعة، بحسب المسار.',
      'Runs currently running, queued, and failed in the last 24 hours, by lane.',
    ),
    providers: S('الخدمات', 'Providers'),
    providersDefinition: S(
      'حالة كل نموذج وخدمة وعامل، مع منذ متى — بعد تثبيت يمنع الذبذبة.',
      'The state of every model, service and worker, with since-when — after hysteresis that prevents flapping.',
    ),
    cronsTimers: S('المؤقّتات', 'Crons & timers'),
    spend: S('الصرف', 'Spend'),
    spendDefinition: S(
      'ما أُنفق منذ بداية الشهر التقويمي على كل النماذج والخدمات.',
      'Spent since the start of the calendar month, across all models and services.',
    ),
    backupState: S('حالة النسخ الاحتياطي', 'Backup state'),
    quality: S('الجودة', 'Quality'),
    running: S('يعمل', 'Running'),
    queued: S('في الطابور', 'Queued'),
    failed24h: S('فشل (٢٤ س)', 'Failed (24h)'),
    degradedCount: S('خدمات منقوصة', 'Degraded providers'),
    monthToDate: S('منذ بداية الشهر', 'Month to date'),
    byLane: S('بحسب المسار', 'By lane'),
    openPanel: S('افتح', 'Open'),
    // ── Runs table (06 §5) ──────────────────────────────────────────────────
    runsSubtitle: S(
      'كل تشغيل جرى أو يجري، بحالته وكلفته. تتحدّث حيّة.',
      'Every run that has happened or is happening, with its state and its cost. Updates live.',
    ),
    filterState: S('الحالة', 'State'),
    filterLane: S('المسار', 'Lane'),
    filterFamily: S('الأسرة', 'Family'),
    filterEpisode: S('الحلقة', 'Episode'),
    filterAll: S('الكل', 'All'),
    clearFilters: S('امسح المرشّحات', 'Clear filters'),
    loadMore: S('حمّل المزيد', 'Load more'),
    endOfList: S('نهاية القائمة.', 'End of list.'),
    showingCount: S(
      '{count, plural, zero{لا تشغيلات} one{تشغيل واحد} two{تشغيلان} few{# تشغيلات} many{# تشغيلًا} other{# تشغيل}}',
      '{count, plural, one{1 run} other{# runs}}',
    ),
    // ── Run page (06 §5) ────────────────────────────────────────────────────
    runTitle: S('تشغيل', 'Run'),
    runInputs: S('المدخلات', 'Inputs'),
    runOutput: S('المخرجات', 'Output'),
    runCostWorker: S('الكلفة والعامل', 'Cost & worker'),
    runRetries: S('المحاولات والأخطاء', 'Retries & errors'),
    runTiming: S('التوقيت', 'Timing'),
    runStarted: S('بدأ', 'Started'),
    runFinished: S('انتهى', 'Finished'),
    runDuration: S('المدة', 'Duration'),
    runStillRunning: S('ما زال يعمل', 'Still running'),
    runIdempotency: S(
      'إعادة التشغيل تُعيد النتيجة نفسها ما لم تتغيّر المدخلات.',
      'Re-running returns the same result unless the inputs changed.',
    ),
    runRetryCount: S(
      '{count, plural, zero{بلا إعادة محاولة} one{إعادة محاولة واحدة} two{إعادتا محاولة} few{# إعادات محاولة} many{# إعادة محاولة} other{# إعادة محاولة}}',
      '{count, plural, =0{No retries} one{1 retry} other{# retries}}',
    ),
    runConsequence: S('الأثر', 'Consequence'),
    runConsequenceGate: S(
      'هذا التشغيل يخدم بوابة: القفل متعذّر حتى ينجح أو يُتجاوز بقرار موثّق.',
      'This run serves a gate: Lock is blocked until it passes or is overridden on the record.',
    ),
    runConsequenceConvenience: S(
      'هذا التشغيل مساعد لا مانع: تُخُطّي وسُجِّل، والعمل يمضي بدونه.',
      'This run is convenience, not a gate: it was skipped with a flag, and work continues without it.',
    ),
    runConsequenceDegraded: S(
      'اكتمل هذا التشغيل بأداة ناقصة. النتيجة صالحة لكنها أضعف ممّا لو عملت الأداة كاملة.',
      'This run completed with an instrument missing. The result stands, but it is weaker than a full run.',
    ),
    runFailureReason: S('سبب الفشل', 'Why it failed'),
    runDegradedReason: S('ما الذي نقص', 'What was missing'),
    runNoOutput: S('لا مخرجات', 'No output'),
    runNoOutputBody: S(
      'لم يُنتج هذا التشغيل أثرًا محفوظًا. التشغيلات الفاشلة والمتخطّاة لا تُنتج شيئًا بحكم التصميم.',
      'This run produced no stored artefact. Failed and skipped runs produce nothing by design.',
    ),
    runNotFound: S('لا تشغيل بهذا المعرّف', 'No run with that ID'),
    runNotFoundBody: S(
      'المعرّف غير موجود في السجل. تحقّق من الرابط، أو افتح جدول التشغيلات وابحث فيه.',
      'That ID is not in the record. Check the link, or open the runs table and search there.',
    ),
    backToRuns: S('عودة إلى التشغيلات', 'Back to runs'),
    // ── Journal (06 §7) ─────────────────────────────────────────────────────
    journalSubtitle: S(
      'السجل الخام كما كُتب، بلا تحرير.',
      'The raw record, exactly as written.',
    ),
    journalAppendOnlyBanner: S(
      'هذا السجل يُكتب ولا يُعدّل؛ التصحيحات أحداث جديدة تُضاف فوقه.',
      'This log is append-only; corrections are new events written on top of it.',
    ),
    journalExpand: S('اعرض الحدث كاملًا', 'Show the full event'),
    journalCollapse: S('اطوِ', 'Collapse'),
    journalFilterActor: S('الفاعل', 'Actor'),
    journalFilterAction: S('نوع الحدث', 'Event type'),
    journalEmptyTitle: S('لا أحداث بهذا المرشّح', 'No events match this filter'),
    journalEmptyBody: S(
      'السجل يمتلئ من كل ما يجري في النظام. جرّب مرشّحًا أوسع.',
      'The journal fills from everything the system does. Try a wider filter.',
    ),
    // ── Health (06 §9) ──────────────────────────────────────────────────────
    healthSubtitle: S(
      'حالة كل خدمة وعامل، وما الذي يتوقّف حين تتوقّف.',
      'The state of every provider and worker, and what stops when they stop.',
    ),
    healthStoreUnavailable: S('مخزن القراءة غير متاح', 'The read store is unavailable'),
    healthStoreUnavailableBody: S(
      'الأرقام أدناه آخر ما عُرف، وقد لا تكون الآن. لا شيء يُكتب في هذه الحالة.',
      'The numbers below are the last known state and may be stale. Nothing is being written while this holds.',
    ),
    providerQuota: S('الحصة', 'Quota'),
    providerQueueDepth: S('عمق الطابور', 'Queue depth'),
    providerSince: S('منذ', 'Since'),
    providerConsequence: S('ما الذي يتوقّف', 'What this stops'),
    quotaUsed: S('{used} من {limit}', '{used} of {limit}'),
    systemStateLabel: S('حالة النظام', 'System state'),
    // ── Costs (06 §9) ───────────────────────────────────────────────────────
    costsSubtitle: S(
      'الصرف بحسب اليوم والأسرة والعامل والحلقة. كل رقم يفتح صفوفه.',
      'Spend by day, family, worker and episode. Every figure opens its rows.',
    ),
    costsByDay: S('بحسب اليوم', 'By day'),
    costsByFamily: S('بحسب الأسرة', 'By family'),
    costsByWorker: S('بحسب العامل', 'By worker'),
    costsByEpisode: S('بحسب الحلقة', 'By episode'),
    costsTotal: S('المجموع في المعروض', 'Total in view'),
    costsTotalDefinition: S(
      'مجموع الصفوف المحمّلة في هذه الشاشة — لا كل الصرف، بل ما تراه.',
      'The sum of the rows loaded on this screen — not all spend, only what you can see.',
    ),
    costsSafetyShare: S(
      'فحوص السلامة محميّة ولا تُقطع عند ضغط الميزانية.',
      'Safety passes are protected and are never cut under budget pressure.',
    ),
    costsEmptyTitle: S('لا صرف مسجَّل', 'No spend recorded'),
    costsEmptyBody: S(
      'سطور الكلفة تُكتب مع كل تشغيل مدفوع. لا شيء بعد في هذه النافذة.',
      'A cost row is written with every paid run. Nothing yet in this window.',
    ),
    noEpisode: S('غير منسوب لحلقة', 'Not episode-attributed'),
    // ── Backups (06 §9) ─────────────────────────────────────────────────────
    backupsSubtitle: S(
      'النسخ الاحتياطية وتجارب الاستعادة وسُلّم الاستبقاء.',
      'Backup runs, restore drills, and the retention ladder.',
    ),
    backupsNoEndpoint: S(
      'حالة النسخ الاحتياطي المعروضة أدناه هي كل ما يرويه المخزن اليوم: حقل واحد في ملخّص التشغيل. سجلّ النسخ وتجارب الاستعادة وسُلّم الاستبقاء تحتاج خدمة لم تُبنَ بعد — ولن نعرض جدولًا مصنوعًا بدلها.',
      "The backup state below is all the store tells us today: a single field on the operations summary. The run list, the restore drills and the retention ladder need an endpoint that isn't built yet — and we won't render a fabricated table in its place.",
    ),
    backupsLastKnown: S('آخر حالة معروفة', 'Last known state'),
  },

  runs: {
    columns: {
      started: S('البداية', 'Started'),
      started_def: S('متى بدأ هذا التشغيل فعليًا.', 'When this run actually started.'),
      lane: S('المسار', 'Lane'),
      lane_def: S(
        'أي مسار عمل ينتمي إليه: العمل الجاري، أو مهمّة دائمة، أو حملة كمّية.',
        'Which stream of work this belongs to: routine line work, a standing job, or a bulk campaign.',
      ),
      family: S('الأسرة', 'Family'),
      family_def: S(
        'أسرة الفحص أو المولّد التي ينتمي إليها هذا التشغيل.',
        'The family of check or generator this run belongs to.',
      ),
    },
  },

  journal: {
    columns: {
      ts: S('الوقت', 'Time'),
      ts_def: S('متى كُتب هذا الحدث في السجل.', 'When this event was written to the journal.'),
      type: S('الحدث', 'Event'),
      type_def: S('ماذا جرى، بمفردات النظام الثابتة.', 'What happened, in the system’s fixed vocabulary.'),
      actor: S('الفاعل', 'Actor'),
      actor_def: S(
        'من فعلها: إنسان بالاسم، أو فحص بمعرّفه، أو مؤقّت.',
        'Who did it: a human by name, a pass by its ID, or a timer.',
      ),
      ep: S('الحلقة', 'Episode'),
      ep_def: S('الحلقة التي يخصّها الحدث، إن خصّ واحدة.', 'The episode this event concerns, if it concerns one.'),
      surface: S('السطح', 'Surface'),
      surface_def: S('من أين جاء الفعل: الويب، تلغرام، مؤقّت، أو الحافلة.', 'Where the action came from: web, Telegram, a timer, or the bus.'),
    },
  },

  health: {
    columns: {
      provider: S('الخدمة', 'Provider'),
      provider_def: S('اسم النموذج أو الخدمة أو العامل.', 'The name of the model, service or worker.'),
      kind: S('النوع', 'Kind'),
      kind_def: S('أهو نموذج، أم خدمة، أم عامل محلي.', 'Whether this is a model, a service, or a local worker.'),
      state: S('الحالة', 'State'),
      state_def: S(
        'قائم أو منقوص أو متوقف — بعد تثبيت يمنع الذبذبة بين الحالتين.',
        'Up, degraded, or down — after hysteresis that prevents flapping between states.',
      ),
      since: S('منذ', 'Since'),
      since_def: S('متى دخلت الخدمة حالتها الحالية.', 'When this provider entered its current state.'),
      quota: S('الحصة', 'Quota'),
      quota_def: S('المستهلك من الحصة المتاحة، حيث تُقاس.', 'How much of the available quota is used, where it is metered.'),
      queue: S('الطابور', 'Queue'),
      queue_def: S('عدد الأعمال المنتظرة عند هذه الخدمة الآن.', 'How many jobs are waiting at this provider right now.'),
    },
  },

  costs: {
    columns: {
      day: S('اليوم', 'Day'),
      day_def: S('اليوم التقويمي الذي سُجِّل فيه الصرف.', 'The calendar day the spend was recorded against.'),
      family: S('الأسرة', 'Family'),
      family_def: S('أسرة الفحوص التي صرفت المبلغ.', 'The family of passes that spent the money.'),
      worker: S('العامل', 'Worker'),
      worker_def: S('النموذج أو الآلة التي نُفِّذ عليها العمل.', 'The model or machine the work actually ran on.'),
      episode: S('الحلقة', 'Episode'),
      episode_def: S('الحلقة التي نُسب إليها الصرف، إن نُسب.', 'The episode the spend was attributed to, if any.'),
      amount: S('المبلغ', 'Amount'),
      amount_def: S('ما كلّفه هذا الصف، مترجَمًا من الرموز إلى مال.', 'What this row cost, translated from tokens into money.'),
    },
  },

  episodes: {
    subtitle: S('كل الحلقات، بمرحلتها وما هو عالق عليها.', 'Every episode, with its stage and what is open on it.'),
    filterStage: S('المرحلة', 'Stage'),
    filterRisk: S('درجة الحساسية', 'Risk grade'),
    groupedByStage: S('مجموعة بحسب المرحلة', 'Grouped by stage'),
    boardSubtitle: S('اللوحة نفسها البيانات، مرتَّبة بأعمدة المراحل.', 'The board is the same data, laid out in stage columns.'),
    boardColumnEmpty: S('لا شيء هنا', 'Nothing here'),
    viewList: S('جدول', 'Table'),
    viewBoard: S('لوحة', 'Board'),
    openDecisions: S(
      '{count, plural, zero{لا قرارات مفتوحة} one{قرار مفتوح} two{قراران مفتوحان} few{# قرارات مفتوحة} many{# قرارًا مفتوحًا} other{# قرار مفتوح}}',
      '{count, plural, =0{No open decisions} one{1 open decision} other{# open decisions}}',
    ),
    columns: {
      number: S('الرقم', 'No.'),
      number_def: S('رقم الحلقة في تسلسل البثّ.', "The episode's number in broadcast order."),
      open: S('المفتوح', 'Open'),
      open_def: S(
        'ما ينتظر حسمًا على هذه الحلقة: قرارات ومواتع وتحفّظات.',
        'What awaits resolution on this episode: decisions, blocks and warnings.',
      ),
    },
  },

  activity: {
    title: S('النشاط', 'Activity'),
    subtitle: S('ما جرى بينما كنت بعيدًا، مقروءًا.', 'What happened while you were away, in plain words.'),
    filterType: S('النوع', 'Type'),
    emptyTitle: S('لا نشاط في هذه النافذة', 'No activity in this window'),
    emptyBody: S(
      'النشاط إسقاط مقروء للسجل الدائم. كل ما يجري يصل هنا؛ لا شيء وصل بعد.',
      'Activity is a readable projection of the permanent journal. Everything that happens arrives here; nothing has yet.',
    ),
    byActor: S('بواسطة {actor}', 'by {actor}'),
    openObject: S('افتح', 'Open'),
    viewRaw: S('السجل الخام', 'Raw journal'),
  },

  search: {
    subtitle: S('ابحث عن الأشياء بالاسم أو المعرّف.', 'Find objects by name or ID.'),
    placeholder: S('اسم أو معرّف…', 'A name or an ID…'),
    submit: S('ابحث', 'Search'),
    emptyTitle: S('اكتب لتبدأ', 'Type to begin'),
    emptyBody: S(
      'يبحث هذا الإصدار في أسماء الأشياء ومعرّفاتها: الحلقات والمستندات والادّعاءات والكيانات.',
      'This version searches object names and IDs: episodes, documents, claims and entities.',
    ),
    noHitsTitle: S('لا نتائج لـ «{query}»', 'No results for “{query}”'),
    noHitsBody: S(
      'الأشياء تصبح قابلة للبحث فور دخولها الأرشيف. جرّب معرّفًا كاملًا، أو جزءًا من الاسم.',
      'Objects become searchable the moment they enter the archive. Try a full ID, or part of a name.',
    ),
    hitCount: S(
      '{count, plural, zero{لا نتائج} one{نتيجة واحدة} two{نتيجتان} few{# نتائج} many{# نتيجةً} other{# نتيجة}}',
      '{count, plural, one{1 result} other{# results}}',
    ),
    deeperNotBuilt: S(
      'البحث في المحتوى نفسه — لا في الأسماء فقط — يصل مع المكتبة.',
      'Searching inside the content itself — not just names — lands with the Library.',
    ),
  },

  setup: {
    title: S('الإعداد الأول', 'First-run setup'),
    subtitle: S('الخطوات التي تجعل Deewan جاهزًا للعمل.', 'The steps that make Deewan ready to work.'),
    progress: S('{done} من {total}', '{done} of {total}'),
    owner: S('المسؤول', 'Owner'),
    stateDone: S('تمّ', 'Done'),
    statePending: S('لم يبدأ', 'Not started'),
    stateBlocked: S('متعذّر', 'Blocked'),
    connectYoutube: S('اربط قناة يوتيوب', 'Connect YouTube'),
    connectYoutubeBody: S(
      'الربط يفتح التعليقات والإحصاءات. بدونه يعمل كل شيء عدا لوحات الجمهور.',
      'Connecting opens comments and stats. Without it everything works except the audience panels.',
    ),
    dropArchive: S('أنزِل الأرشيف', 'Drop the archive'),
    dropArchiveBody: S(
      'أنزل حزم المصادر والنصوص القديمة بأي أسماء وأي ترتيب؛ Deewan يطابقها.',
      'Drop the old source packets and scripts, any filenames, any order. Deewan matches them.',
    ),
    confirmPairings: S('أكّد المطابقات', 'Confirm pairings'),
    confirmPairingsBody: S(
      'راجع ما طابقه Deewan بين المستندات والحلقات، وأكّد أو صحّح.',
      'Review what Deewan matched between documents and episodes, then confirm or correct it.',
    ),
    avoidanceRegister: S('سجل التجنّب موجود', 'Avoidance register exists'),
    avoidanceRegisterBody: S(
      'شرط صارم: لا حلقة تُقفل قبل وجود سجل تجنّب محرَّر بيد إنسان.',
      'A hard requirement: no episode locks before a human-authored avoidance register exists.',
    ),
    sttReview: S('راجع ثقة التفريغ', 'Review transcript trust'),
    sttReviewBody: S(
      'اقرأ عيّنة من التفريغ الآلي واحكم على درجة الثقة قبل الاعتماد عليه.',
      'Read a sample of the machine transcript and judge its trust level before relying on it.',
    ),
    ghostRun: S('شغّل حلقة تجريبية', 'Run a ghost episode'),
    ghostRunBody: S(
      'حلقة كاملة من الطرف إلى الطرف بلا نشر — تُظهر أين يتعثّر الخط قبل أن يتعثّر أمام الجمهور.',
      'A full episode end to end without publishing — it shows where the line stumbles before the audience sees it stumble.',
    ),
    goLiveReview: S('مراجعة الانطلاق', 'Go-live review'),
    goLiveReviewBody: S(
      'المراجعة الأخيرة قبل تشغيل النظام على حلقة حقيقية.',
      'The last review before the system runs on a real episode.',
    ),
    notWiredTitle: S('حالة الخطوات غير موصولة بعد', 'Step states are not wired yet'),
    notWiredBody: S(
      'القائمة أدناه هي الخطوات الصحيحة وروابطها الصحيحة، لكن حالة كل خطوة تحتاج خدمة إعداد لم تُبنَ بعد. لا تُقرأ العلامات كحقيقة.',
      "The list below is the right steps with the right links, but each step's state needs a setup endpoint that isn't built yet. Don't read the marks as fact.",
    ),
  },

  a11y: {
    stageRailProgress: S('المرحلة {current} من {total}: {stage}', 'Stage {current} of {total}: {stage}'),
    definitionFor: S('تعريف: {label}', 'Definition: {label}'),
    liveRunStrip: S('التشغيلات الجارية', 'Runs in progress'),
  },
}

/* ------------------------------------------------------------------ *
 * Merge
 * ------------------------------------------------------------------ */

/** Split the paired tree into one tree per language. */
function project(node, lang) {
  if (node && typeof node === 'object' && 'ar' in node && 'en' in node) return node[lang]
  const out = {}
  for (const [k, v] of Object.entries(node)) out[k] = project(v, lang)
  return out
}

/** Deep merge, additions only — an existing authored value is never overwritten. */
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
  const kept = mergeInto(table, project(WP1, lang))
  writeFileSync(file, `${JSON.stringify(table, null, 2)}\n`, 'utf8')
  console.log(`✓ ${lang}.json updated${kept.length ? ` (kept ${kept.length} existing: ${kept.slice(0, 5).join(', ')}…)` : ''}`)
}
