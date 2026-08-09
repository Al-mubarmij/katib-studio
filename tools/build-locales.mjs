#!/usr/bin/env node
/**
 * Generate app/src/locales/generated/{vocab,decisions,events}.{ar,en}.json from contracts/.
 *
 * contracts/vocabulary.json, contracts/decision-types.json and contracts/event-map.json are
 * the single source of truth for every enum label / event phrase the UI renders (spec 02 §3,
 * 09, 12 §7, 12 §9, 13 §3, 14 §5). Components must never hand-copy an ar/en pair out of the
 * contracts — they call `t('vocab...')` / `t('decisions...')` / `t('events...')` and this
 * script is what keeps those keys in sync with the contracts.
 *
 * Hand-authored chrome strings (nav, actions, empty states, errors, page copy…) live in
 * app/src/locales/{ar,en}.json instead (spec 13's tables) and are never touched here.
 *
 * `--check` fails (exit 1, no writes) if the committed generated files are stale — same
 * pattern as tools/build-tokens.mjs.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const vocabPath = resolve(here, '../contracts/vocabulary.json')
const decisionsPath = resolve(here, '../contracts/decision-types.json')
const eventMapPath = resolve(here, '../contracts/event-map.json')
const outDir = resolve(here, '../app/src/locales/generated')

const vocabulary = JSON.parse(readFileSync(vocabPath, 'utf8'))
const decisionTypes = JSON.parse(readFileSync(decisionsPath, 'utf8'))
const eventMap = JSON.parse(readFileSync(eventMapPath, 'utf8'))

/** Set `obj.a.b.c = value`, creating intermediate objects. Path segments never contain `.`. */
function setPath(obj, path, value) {
  if (value === undefined || value === null || value === '') {
    throw new Error(`refusing to generate an empty/missing string at "${path}" — fix the contract, don't paper over it here.`)
  }
  const parts = path.split('.')
  let node = obj
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]
    if (typeof node[key] !== 'object' || node[key] === null) node[key] = {}
    node = node[key]
  }
  node[parts[parts.length - 1]] = value
}

// --- vocab.*.json ------------------------------------------------------------------
//
// Key shape rule: a family whose values carry exactly one bilingual field (`en`/`ar`)
// generates a bare leaf `vocab.<family>.<id>`. A family whose values carry more than one
// bilingual field (gateStation: short + question; origin: label + sentence) generates a
// nested object instead — never a bare leaf shadowed by children, which JSON can't express.

const SIMPLE_LABEL_FAMILIES = [
  'severity',
  'runState',
  'confidenceBand',
  'evidenceState',
  'contestedHandling',
  'sourceGrade',
  'supportRelation',
  'claimStatus',
  'claimType',
  'volatility',
  'stage',
  'gateState',
  'checkpoint',
  'tier',
  'health',
  'providerState',
  'systemState',
  'role',
  'docRole',
  'passFamilyCategory',
  'bibleAsset',
  'calibrationFlag',
  'commentStatus',
  // WP4 — the writing room (spec 08).
  'beatKind',
  'orderKind',
  'jokeMechanism',
  'annotationKind',
  'treatmentState',
  'briefSection',
  'researchKind',
  'packComponent',
  'packState',
  'honestyVerdict',
  'fetchState',
  'retroState',
  'shapeFamily',
  // WP5 — the Library and the registries (spec 07, 09 §4, 11).
  'libraryCollection',
  'datePrecision',
  'registryKind',
  'registryState',
  'audienceSignal',
  'entityKind',
  'sensitivity',
  'curationState',
  'passageUse',
  'whyCut',
  'floorState',
  'divergenceKind',
  'mergePairState',
  'relationState',
  'askScope',
  'exportFormat',
  'captureState',
  'mirrorState',
  'motifFreshness',
  'measureKind',
  // WP6 — the outside world: audience and planning (spec 10).
  'minerLane',
  'confusionType',
  'reactionPole',
  'predictionOutcome',
  'analyticsState',
  'commentFlag',
  'tasteMark',
  'videoFlag',
  'changePointKind',
  'packagingKind',
  'requestStatus',
  'declineReason',
  'canonState',
  'canonFlagReason',
  'canonTier',
  'creditState',
  'performanceDimension',
  'effectDirection',
  'candidateState',
  'candidateType',
  'horizon',
  'pegState',
  'riskGrade',
  'miniBriefSection',
  'coverageClass',
  'feedState',
  'signalState',
  'pipelineSource',
  // WP7 — the Bible and Settings (spec 11, 04 §8–§9).
  'editClass',
  'proposalState',
  'proposalKind',
  'fingerprintLayer',
  'lexiconSection',
  'avoidanceClass',
  'avoidanceState',
  'personaKind',
  'ruleState',
  'dnaDimension',
  'bundleState',
  'ritualCadence',
  'ritualState',
  'configFile',
  'configFieldKind',
  'cascadeClass',
  'connectionKind',
  'connectionState',
  'notifyChannel',
]

const vocabAr = { vocab: {} }
const vocabEn = { vocab: {} }

for (const familyId of SIMPLE_LABEL_FAMILIES) {
  const family = vocabulary.families[familyId]
  if (!family) {
    throw new Error(`vocabulary.json has no family "${familyId}" — SIMPLE_LABEL_FAMILIES is out of date.`)
  }
  for (const value of family.values) {
    setPath(vocabAr.vocab, `${familyId}.${value.id}`, value.ar)
    setPath(vocabEn.vocab, `${familyId}.${value.id}`, value.en)
  }
}

// gateStation: two fields per id — short name + plain-language question (spec 02 §3.4).
for (const value of vocabulary.families.gateStation.values) {
  setPath(vocabAr.vocab, `gateStation.${value.id}.short`, value.short_ar)
  setPath(vocabAr.vocab, `gateStation.${value.id}.question`, value.question_ar)
  setPath(vocabEn.vocab, `gateStation.${value.id}.short`, value.short_en)
  setPath(vocabEn.vocab, `gateStation.${value.id}.question`, value.question_en)
}

// origin: two fields per id — a bare label (`vocab.origin.ai`) plus the full origin
// sentence as a flat SIBLING key literally named `<id>.sentence` (spec 13 §5). i18next's
// resolver tries the longest literal match before splitting further, so a dotted property
// name like `"ai.sentence"` living next to `"ai"` in the same object resolves correctly via
// a normal `t('vocab.origin.ai.sentence')` call — confirmed against the installed i18next.
// This lets `vocab.origin.ai` stay a plain string, which a bare-leaf/nested-object split
// (e.g. `.label`/`.sentence`) cannot: JSON can't make one key both a string and a parent.
for (const value of vocabulary.families.origin.values) {
  vocabAr.vocab.origin ??= {}
  vocabEn.vocab.origin ??= {}
  vocabAr.vocab.origin[value.id] = value.ar
  vocabAr.vocab.origin[`${value.id}.sentence`] = value.sentence_ar
  vocabEn.vocab.origin[value.id] = value.en
  vocabEn.vocab.origin[`${value.id}.sentence`] = value.sentence_en
}

// tosFactor: two fields per id — the factor's name (`vocab.tosFactor.D`) plus the
// one-sentence note that says what the row actually measures (spec 10 §8.2). Same flat
// SIBLING shape as `origin` above, and for the same reason: the factor table renders the
// bare name in its header column and the note underneath, so `vocab.tosFactor.D` must stay
// a plain string while `vocab.tosFactor.D.note` also resolves.
for (const value of vocabulary.families.tosFactor.values) {
  vocabAr.vocab.tosFactor ??= {}
  vocabEn.vocab.tosFactor ??= {}
  vocabAr.vocab.tosFactor[value.id] = value.ar
  vocabAr.vocab.tosFactor[`${value.id}.note`] = value.note_ar
  vocabEn.vocab.tosFactor[value.id] = value.en
  vocabEn.vocab.tosFactor[`${value.id}.note`] = value.note_en
}

// Fail loudly if vocabulary.json grows a family this script doesn't know how to render —
// never silently skip a family (that would ship untranslated raw ids to the UI).
const HANDLED_VOCAB_FAMILIES = new Set([...SIMPLE_LABEL_FAMILIES, 'gateStation', 'origin', 'tosFactor'])
for (const familyId of Object.keys(vocabulary.families)) {
  if (!HANDLED_VOCAB_FAMILIES.has(familyId)) {
    throw new Error(`vocabulary.json family "${familyId}" is not handled by build-locales.mjs — extend the generator.`)
  }
}

// --- decisions.*.json --------------------------------------------------------------
//
// Covers decision-types.json's `families`, every `types[]` entry (label + options +
// preconditions + scope + auditReportNotice), the cross-cutting `redStatementByStation`
// texts (flattened to `decisions.redStatement.<STATION>`), and `unknownTypeFallback`.
// `ceremonies` is deliberately NOT generated: its `description` field is English-only
// build documentation, not bilingual user copy — see confirm.* in the hand-authored
// tables for the actual ceremony strings shown to users.

const decisionsAr = { decisions: {} }
const decisionsEn = { decisions: {} }

for (const family of decisionTypes.families) {
  setPath(decisionsAr.decisions, `families.${family.id}`, family.ar)
  setPath(decisionsEn.decisions, `families.${family.id}`, family.en)
}

for (const type of decisionTypes.types) {
  setPath(decisionsAr.decisions, `types.${type.id}.label`, type.ar)
  setPath(decisionsEn.decisions, `types.${type.id}.label`, type.en)

  for (const option of type.options ?? []) {
    setPath(decisionsAr.decisions, `types.${type.id}.options.${option.id}`, option.ar)
    setPath(decisionsEn.decisions, `types.${type.id}.options.${option.id}`, option.en)
  }

  for (const precondition of type.preconditions ?? []) {
    setPath(decisionsAr.decisions, `types.${type.id}.preconditions.${precondition.id}`, precondition.ar)
    setPath(decisionsEn.decisions, `types.${type.id}.preconditions.${precondition.id}`, precondition.en)
  }

  if (type.scope && type.scopeAr) {
    setPath(decisionsEn.decisions, `types.${type.id}.scope`, type.scope)
    setPath(decisionsAr.decisions, `types.${type.id}.scope`, type.scopeAr)
  }

  if (type.auditReportNotice) {
    setPath(decisionsAr.decisions, `types.${type.id}.auditReportNotice`, type.auditReportNotice.ar)
    setPath(decisionsEn.decisions, `types.${type.id}.auditReportNotice`, type.auditReportNotice.en)
  }

  if (type.redStatementByStation) {
    for (const [station, text] of Object.entries(type.redStatementByStation)) {
      setPath(decisionsAr.decisions, `redStatement.${station}`, text.ar)
      setPath(decisionsEn.decisions, `redStatement.${station}`, text.en)
    }
  }
}

setPath(decisionsAr.decisions, 'unknownType', decisionTypes.unknownTypeFallback.ar)
setPath(decisionsEn.decisions, 'unknownType', decisionTypes.unknownTypeFallback.en)

// --- events.*.json -------------------------------------------------------------------
//
// Every journal event type is `<domain>.<subtype>` (e.g. "run.finished") and every entry
// carries an en/ar pair — these are the phrases the SSE-driven live region announces (spec
// 12 §7). The domain.subtype shape happens to match i18next's own key nesting exactly, so
// `events.run.finished` resolves as a normal nested lookup, no flat-sibling trick needed.

const eventsAr = { events: {} }
const eventsEn = { events: {} }

for (const event of eventMap.events) {
  if ((event.type.match(/\./g) ?? []).length !== 1) {
    throw new Error(`event-map.json type "${event.type}" isn't a single "<domain>.<subtype>" pair — build-locales.mjs assumes exactly one dot.`)
  }
  setPath(eventsAr.events, event.type, event.ar)
  setPath(eventsEn.events, event.type, event.en)
}

// --- write / --check -----------------------------------------------------------------

const outputs = {
  'vocab.ar.json': vocabAr,
  'vocab.en.json': vocabEn,
  'decisions.ar.json': decisionsAr,
  'decisions.en.json': decisionsEn,
  'events.ar.json': eventsAr,
  'events.en.json': eventsEn,
}

function countKeys(obj) {
  let n = 0
  for (const value of Object.values(obj)) {
    n += value !== null && typeof value === 'object' && !Array.isArray(value) ? countKeys(value) : 1
  }
  return n
}

const checking = process.argv.includes('--check')

if (!checking && !existsSync(outDir)) mkdirSync(outDir, { recursive: true })

let stale = false
let totalKeys = 0
for (const [name, data] of Object.entries(outputs)) {
  const json = `${JSON.stringify(data, null, 2)}\n`
  const outPath = resolve(outDir, name)
  totalKeys += countKeys(data)
  if (checking) {
    if (!existsSync(outPath) || readFileSync(outPath, 'utf8') !== json) {
      console.error(`✗ ${name} is stale — run \`node tools/build-locales.mjs\` and commit the result.`)
      stale = true
    }
  } else {
    writeFileSync(outPath, json)
    console.log(`✓ wrote ${outPath} (${countKeys(data)} keys)`)
  }
}

if (checking) {
  if (stale) process.exit(1)
  console.log(`✓ generated locale files are in sync with contracts/ (${totalKeys} keys total)`)
}
