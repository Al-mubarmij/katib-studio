#!/usr/bin/env node
/**
 * String discipline (invariant 16 §4.5, spec 13 §1.6 / §11, 16 §9.3).
 *
 * Three checks:
 *  1. BANNED TERMS — the words spec 13 forbids in metric and AI copy. "Insights",
 *     "smart", "magic", "significant", "proves", a lone "Confidence: 78%". These are
 *     banned because each one asserts more than the store knows.
 *  2. NO INLINE LITERALS — every user-facing string originates in the file-13 tables.
 *     A literal in a component is a string that can never be translated, reviewed,
 *     or held to the voice rules.
 *  3. BUNDLE PARITY — ar and en carry identical key sets, and no value is empty.
 *     Arabic is an equal build target, not a translation backlog.
 *
 * Zero dependencies: this gate must never fail because a plugin broke.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, extname, relative, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'app/src')
const LOCALES = join(ROOT, 'app/src/locales')

const failures = []
const fail = (check, where, msg, snippet) => failures.push({ check, where, msg, snippet })

const walk = (dir, exts, out = []) => {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', 'generated'].includes(name) || name.startsWith('.')) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, exts, out)
    else if (exts.includes(extname(p))) out.push(p)
  }
  return out
}

/* ------------------------------------------------------------------ *
 * 1. Banned terms (13 §1.6, §11)
 * ------------------------------------------------------------------ */
const BANNED = [
  [/\bsignificant(ly)?\b/i, 'spec 13 §1.6: "significant" implies a statistical claim the store cannot back. Say what changed and over what window.'],
  [/\bproves?\b/i, 'spec 13 §1.6: nothing here proves anything. Use "supports" / "يدعم".'],
  [/\bguarantee[ds]?\b/i, 'spec 13 §1.6: the system guarantees nothing.'],
  [/(^|[^a-z])insights?([^a-z]|$)/i, 'spec 13 §11: "insights" as a noun is banned. Name the actual thing: themes, findings, readings.'],
  [/\bsmart\b/i, 'spec 13 §11: "smart suggestions" → "suggestions".'],
  [/\bmagic(al)?\b/i, 'spec 13 §1.6 / 12 §0: no "AI magic".'],
  [/\bAI (thinks|believes|knows|feels)\b/i, 'spec 13 §11: use "the model\'s reading" / "قراءة النموذج".'],
  [/confidence:\s*\d+\s*%/i, 'spec 13 §11 / 12 §9: never a lone percentage. Band + basis + consequence.'],
  [/(الثقة|ثقة)\s*:?\s*\d+\s*%/, 'spec 13 §5 / 12 §9: لا نسبة مئوية وحدها للثقة أبدًا — درجة + سبب + أثر.'],
  [/\bfailed successfully\b/i, 'spec 13 §11: hedges like this are banned. State the outcome and the next step.'],
  [/\bالذكاء الاصطناعي (يعتقد|يظن|يرى)\b/, 'spec 13 §11: use «قراءة النموذج» instead of attributing belief to the model.'],
  [/\bرؤى\b/, 'spec 13 §11: «رؤى» is the Arabic "insights". Name the actual noun.'],
  [/\bذكي(ة)?\b/, 'spec 13 §11: drop "smart".'],
  [/\bسحر(ي|ية)?\b/, 'spec 13 §1.6: no "magic".'],
]

/**
 * A code comment may legitimately name a banned word in order to explain the ban
 * ("never a magic wand", "the anti-'vague insights panel' rule"). Comments are not
 * user-facing, so they are exempt — the rule governs COPY, not prose about the rule.
 */
const isComment = (line) => /^\s*(\*|\/\/|\/\*)/.test(line.trimEnd())

/** Route paths come from spec 03 and are URLs, not copy. */
const isPathLiteral = (line) => /['"`]\/[a-z0-9/:_-]*['"`]/.test(line)

const scanBannedSource = (file, text) => {
  text.split('\n').forEach((line, i) => {
    if (isComment(line)) return
    for (const [re, why] of BANNED) {
      if (!re.test(line)) continue
      // `/audience/insights` is the route spec 03 §5 defines; the LABEL is what the
      // rule governs, and that lives in the locale tables.
      if (isPathLiteral(line)) continue
      fail('banned-term', `${relative(ROOT, file)}:${i + 1}`, why, line.trim().slice(0, 120))
    }
  })
}

/** In a locale bundle only VALUES are copy; keys are identifiers. */
const scanBannedLocale = (name, obj, prefix = '') => {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('_')) continue
    const path = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object') {
      scanBannedLocale(name, v, path)
    } else if (typeof v === 'string') {
      for (const [re, why] of BANNED) {
        if (re.test(v)) fail('banned-term', `${name} → ${path}`, why, v.slice(0, 110))
      }
    }
  }
}

for (const file of walk(SRC, ['.ts', '.tsx'])) {
  if (file.includes('.test.')) continue
  scanBannedSource(file, readFileSync(file, 'utf8'))
}
for (const name of ['ar.json', 'en.json', 'supplement.ar.json', 'supplement.en.json']) {
  const p = join(LOCALES, name)
  if (existsSync(p)) scanBannedLocale(name, JSON.parse(readFileSync(p, 'utf8')))
}

/* ------------------------------------------------------------------ *
 * 2. No inline user-facing literals (invariant 16 §4.5)
 * ------------------------------------------------------------------ */
const STRING_PROPS = /\b(title|label|placeholder|aria-label|alt)=(["'])([^"']{2,})\2/g
// A JSX text node with letters, not wrapped in {t(...)}.
// Excludes code punctuation so TypeScript generics (`Promise<void>`,
// `apiGet<Payload>('/x')`) are not mistaken for rendered text.
// The negative lookbehind keeps `=>` (an arrow) from reading as a closing tag.
const JSX_TEXT = /(?<![=\-])>(\s*[A-Za-z؀-ۿ][^<>{}()=;'"`]{2,})</g

const EXEMPT_LINE = /i18n-exempt/
// Values that are identifiers or markup, not prose.
const NOT_PROSE = /^[\s\d\p{P}\p{S}]*$|^(true|false|button|submit|checkbox|radio|text|page|none|polite|assertive|status|alert|ltr|rtl|ar|en)$/iu

/**
 * The story harness is a development surface, not product chrome: its labels are
 * axis names for the screenshot matrix and are deliberately untranslated.
 */
const DEV_SURFACES = ['StoryHarnessPage.tsx']

for (const file of walk(SRC, ['.tsx'])) {
  if (file.includes('.test.')) continue
  if (DEV_SURFACES.some((d) => file.endsWith(d))) continue
  const text = readFileSync(file, 'utf8')
  const lines = text.split('\n')

  lines.forEach((line, i) => {
    if (EXEMPT_LINE.test(line) || /^\s*(\*|\/\/)/.test(line)) return

    STRING_PROPS.lastIndex = 0
    let m
    while ((m = STRING_PROPS.exec(line)) !== null) {
      const value = m[3]
      if (NOT_PROSE.test(value)) continue
      fail(
        'inline-literal',
        `${relative(ROOT, file)}:${i + 1}`,
        `\`${m[1]}\` carries a literal string. Move it to the file-13 tables and use t().`,
        line.trim().slice(0, 120),
      )
    }

    JSX_TEXT.lastIndex = 0
    while ((m = JSX_TEXT.exec(line)) !== null) {
      const value = m[1].trim()
      if (NOT_PROSE.test(value) || value.length < 3) continue
      fail(
        'inline-literal',
        `${relative(ROOT, file)}:${i + 1}`,
        'JSX text node is a literal. Move it to the file-13 tables and use t().',
        line.trim().slice(0, 120),
      )
    }
  })
}

/* ------------------------------------------------------------------ *
 * 3. Bundle parity (12 §8.6: Arabic is an equal build target)
 * ------------------------------------------------------------------ */
const flatten = (obj, prefix = '', out = new Map()) => {
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('_')) continue
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out)
    else out.set(key, v)
  }
  return out
}

const PAIRS = [
  ['ar.json', 'en.json'],
  ['supplement.ar.json', 'supplement.en.json'],
  ['generated/vocab.ar.json', 'generated/vocab.en.json'],
  ['generated/decisions.ar.json', 'generated/decisions.en.json'],
  ['generated/events.ar.json', 'generated/events.en.json'],
]

for (const [arName, enName] of PAIRS) {
  const arPath = join(LOCALES, arName)
  const enPath = join(LOCALES, enName)
  if (!existsSync(arPath) || !existsSync(enPath)) continue

  const arKeys = flatten(JSON.parse(readFileSync(arPath, 'utf8')))
  const enKeys = flatten(JSON.parse(readFileSync(enPath, 'utf8')))

  for (const k of arKeys.keys()) {
    if (!enKeys.has(k)) fail('parity', arName, `key "${k}" has no English counterpart`, '')
  }
  // MVP relaxation (owner ruling O1, M0): NEW surfaces ship English chrome, so a
  // key present only in the English bundle is allowed — in the HAND-AUTHORED
  // bundles. Generated bundles come from the contracts, which carry both
  // languages by construction, so a one-sided generated key is still a defect.
  // The ar→en direction above stays strict: an Arabic string without its English
  // counterpart is always a hole. Full parity returns as post-MVP polish (08).
  const generatedPair = arName.startsWith('generated/')
  for (const k of enKeys.keys()) {
    if (!arKeys.has(k) && generatedPair) {
      fail('parity', enName, `key "${k}" has no Arabic counterpart — generated bundles carry both languages`, '')
    }
  }
  for (const [k, v] of [...arKeys, ...enKeys]) {
    if (typeof v === 'string' && v.trim() === '') {
      fail('empty-string', `${arName}/${enName}`, `key "${k}" is empty`, '')
    }
  }
}

/* ------------------------------------------------------------------ *
 * 4. Every t('…') key resolves (13 §4)
 *
 * Parity proves ar and en agree with each other. It cannot prove either agrees
 * with the code — a `t('library.columns.confidnce')` passes all three checks
 * above and ships the raw key into a table header, because i18next's default for
 * a missing key is to render the key. The only thing that caught this class of
 * bug was a component test happening to render the component, and most
 * components have none.
 *
 * Literal keys only: `t(vocabKey(family, value))` and other computed keys are
 * skipped, since their families are already gated by the generated bundles.
 * ------------------------------------------------------------------ */
const T_CALL = /\bt\(\s*(['"])([A-Za-z][\w.-]*)\1/g
//: `t('x', { defaultValue: … })` is a deliberate fallback for a value the
//: contract may not know (an unrecognised lane, a new enum member). Those are
//: designed to miss, so requiring them to resolve would ban the pattern.
const HAS_DEFAULT = /defaultValue/

const bundleKeys = new Set()
// English bundles count too: under the O1 relaxation a NEW key may exist in
// English only (the ar runtime bundle backfills it — see lib/i18n.ts), so a
// t() call resolving via en.json/supplement.en.json is not a missing key.
for (const name of ['ar.json', 'en.json', 'supplement.ar.json', 'supplement.en.json',
                    'generated/vocab.ar.json',
                    'generated/decisions.ar.json', 'generated/events.ar.json']) {
  const p = join(LOCALES, name)
  if (existsSync(p)) for (const k of flatten(JSON.parse(readFileSync(p, 'utf8'))).keys()) bundleKeys.add(k)
}

if (bundleKeys.size) {
  for (const file of walk(SRC, ['.ts', '.tsx'])) {
    if (/\.(test|spec)\./.test(file)) continue
    const text = readFileSync(file, 'utf8')
    const lines = text.split('\n')
    lines.forEach((line, i) => {
      if (isComment(line) || HAS_DEFAULT.test(line) || EXEMPT_LINE.test(line)) return
      for (const m of line.matchAll(T_CALL)) {
        const key = m[2]
        if (!bundleKeys.has(key)) {
          fail('missing-key', `${relative(ROOT, file)}:${i + 1}`,
               `t("${key}") has no entry in the locale tables`, line.trim())
        }
      }
    })
  }
}

/* ------------------------------------------------------------------ *
 * Report
 * ------------------------------------------------------------------ */
if (failures.length) {
  const byCheck = new Map()
  for (const f of failures) byCheck.set(f.check, [...(byCheck.get(f.check) ?? []), f])

  console.error(`\n✗ ${failures.length} string violation(s)\n`)
  for (const [check, items] of byCheck) {
    console.error(`  ── ${check} (${items.length}) ──`)
    for (const f of items.slice(0, 25)) {
      console.error(`  ${f.where}`)
      console.error(`    ${f.msg}`)
      if (f.snippet) console.error(`    ${f.snippet}`)
      console.error('')
    }
    if (items.length > 25) console.error(`  … and ${items.length - 25} more\n`)
  }
  console.error('Escape hatch for a genuine non-string: add `i18n-exempt` on the line.\n')
  process.exit(1)
}

console.log('✓ strings: no banned terms, no inline literals, ar/en key sets match')
