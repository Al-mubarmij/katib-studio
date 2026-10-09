#!/usr/bin/env node
/**
 * JEV FOR THE HARNESS — narrow questions about short text, answered with a probability (ADR 0253).
 *
 * Jev is TypeSafe's `jev-1.13.0`, a classifier and not a writer: it takes a text and typed
 * questions and returns, for each, the probability that the statement is true. A call takes
 * about 0.3 to 0.4 s and costs USD 0.042 per million input tokens. The research is
 * `docs/studio/research/jev-for-the-harness.md`; the client's shape is the one the owner's
 * other project measured (`~/Downloads/tandem/tandem/jev.py`).
 *
 * What this file promises its callers, the same promises as that client:
 *   - It never throws and never blocks. No key, no network, an error status or no answer inside
 *     the time limit all come back as `{ ok: false, reason }`, printed as "not answered".
 *     "Not answered" is never "no": the caller carries on as it did before Jev.
 *   - A probability inside the unsure band is "unsure", and the session decides itself.
 *   - The key is read at run time from `TYPESAFE_API_KEY`, else from the tandem project's `.env`
 *     (`KATIB_JEV_ENV` names another file). It is never printed, never written, never in a URL.
 *   - Questions, thresholds and grades live in `tools/studio-jev.questions.json`; every number
 *     there comes from `tools/studio-jev-bench.mjs` over the labelled sets in
 *     `tools/studio-jev-data/`.
 *
 * Usage:
 *   pnpm run studio:jev --list                          the sets and their grades
 *   pnpm run studio:jev <set> [file ...]                one text per file, or stdin
 *   pnpm run studio:jev <set> --lines [file ...]        one text per non-empty line
 *   pnpm run studio:jev <set> --json                    the answers as JSON
 *   KATIB_JEV=off                                       every call comes back "not answered"
 *
 * Exit code: 0 always for an asked question, whatever the answer; 1 only for a wrong command.
 */
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const CONFIG_FILE = join(HERE, 'studio-jev.questions.json')
const DEFAULT_ENV = join(homedir(), 'Downloads', 'tandem', '.env')

let cached = null
export function config() {
  if (!cached) {
    try {
      cached = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'))
    } catch {
      cached = { client: {}, sets: {} }
    }
  }
  return cached
}

/** The key, from the environment or the tandem `.env`. Returned to the caller only; never logged. */
function key() {
  if (process.env.TYPESAFE_API_KEY) return process.env.TYPESAFE_API_KEY
  const file = process.env.KATIB_JEV_ENV || DEFAULT_ENV
  try {
    const line = readFileSync(file, 'utf8')
      .split('\n')
      .find((l) => /^\s*(export\s+)?TYPESAFE_API_KEY\s*=/.test(l))
    if (!line) return ''
    return line
      .slice(line.indexOf('=') + 1)
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2')
  } catch {
    return ''
  }
}

/** Whether Jev can be asked, and if not why. Never the key. */
export function status() {
  if ((process.env.KATIB_JEV || '').toLowerCase() === 'off' || config().client.enabled === false) {
    return { available: false, reason: 'switched off' }
  }
  if (!key()) return { available: false, reason: 'no key' }
  return { available: true }
}

export function unsureBand() {
  const [lo, hi] = config().client.unsure_band || [0.3, 0.7]
  return lo <= hi ? [lo, hi] : [hi, lo]
}

/** "yes" above the band, "no" below it, "unsure" inside it (both ends), null when not answered. */
export function verdict(p, band = unsureBand()) {
  if (p === null || p === undefined || Number.isNaN(p)) return null
  const [lo, hi] = band
  return p >= lo && p <= hi ? 'unsure' : p > hi ? 'yes' : 'no'
}

/**
 * Ask every question in `questions` ({ key: { instructions } }) about one `state` (a string, or
 * an object of short named texts). One HTTP call per 20 questions. Never throws.
 * Returns { ok, reason, ms, inputTokens, p: { key: probability } }.
 */
export async function ask(state, questions, { timeoutMs } = {}) {
  const st = status()
  if (!st.available) return { ok: false, reason: st.reason, ms: 0, inputTokens: 0, p: {} }
  const c = config().client
  const base = (process.env.TYPESAFE_BASE_URL || c.base_url || 'https://api.typesafe.ai').replace(/\/+$/, '')
  const per = Math.max(1, c.max_questions_per_call || 20)
  const limit = timeoutMs ?? c.timeout_ms ?? 2000
  const keys = Object.keys(questions)
  const out = { ok: true, reason: '', ms: 0, inputTokens: 0, p: {} }
  const started = Date.now()
  for (let i = 0; i < keys.length; i += per) {
    const wire = {}
    for (const k of keys.slice(i, i + per)) wire[k] = { type: 'noul', instructions: questions[k].instructions }
    try {
      const response = await fetch(`${base}/v1/systemone`, {
        method: 'POST',
        headers: { authorization: `Bearer ${key()}`, 'content-type': 'application/json' },
        body: JSON.stringify({ state, model: c.model || 'jev-1.13.0', questions: wire }),
        signal: AbortSignal.timeout(limit),
      })
      if (!response.ok) {
        out.ok = false
        out.reason ||= `Jev answered ${response.status}`
        continue
      }
      const data = await response.json()
      out.inputTokens += Number(data?.usage?.input_tokens) || 0
      for (const k of Object.keys(wire)) {
        const value = data?.answers?.[k]?.noul
        if (typeof value === 'number') out.p[k] = Math.min(1, Math.max(0, value))
        else {
          out.ok = false
          out.reason ||= 'some questions were not answered'
        }
      }
    } catch (error) {
      out.ok = false
      out.reason ||= error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'no answer in time' : 'not reachable'
    }
  }
  out.ms = Date.now() - started
  return out
}

/** The same questions about many texts, `concurrency` at a time, in the order given. Never throws. */
export async function askEach(states, questions, options = {}) {
  const n = Math.max(1, options.concurrency || config().client.concurrency || 8)
  const results = new Array(states.length)
  let next = 0
  const worker = async () => {
    while (next < states.length) {
      const i = next++
      results[i] = await ask(states[i], questions, options)
    }
  }
  await Promise.all(Array.from({ length: Math.min(n, states.length) }, worker))
  return results
}

/**
 * The rules in code. A set graded `code` is answered by its rule alone and Jev is not asked:
 * the measurement found the rule as good or better, and a rule is free, instant and offline.
 * A set graded otherwise may name a rule too; its hit is printed beside Jev's answer.
 * Each returns null for no hit, or a few words saying what it found.
 */
const SHARE_WORKER = /^apps\/share\/(src\/(?!.*\.test\.ts$)(?!testSupport\/)|migrations\/|wrangler\.jsonc$)/
export const RULES = {
  /** The signs a pattern can see: the long dash, and a contrast built on "not" (signs 12 and 19). */
  aiwriting(text) {
    if (/—/.test(text)) return 'a long dash'
    if (/, not |\bnot just\b|\bnever a\b|\bis not a\b|\bnot the\b|ليست? مجرد/.test(text)) return 'a contrast built on "not"'
    return null
  },
  /** vitest's own words for a test, a hook or a wait that ran out of time. */
  flake(text) {
    const hits = text.match(/\b(Test|Hook) timed out in \d+ms|Timed out in wait\w*/gi)
    return hits ? `${hits.length} timeout${hits.length === 1 ? '' : 's'}` : null
  },
  /** type(scope): description, the form of CLAUDE.md's commit rule. */
  form(text) {
    const subject = text.trim().split('\n')[0]
    return /^(feat|fix|docs|records|research|chore|test|revert|refactor)\((studio|web|share|core|records|repo)\): \S/.test(subject) ? 'type(scope): description' : null
  },
  /** A changed file the share Worker is built from. Tests are not. */
  share(text) {
    const files = text
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => SHARE_WORKER.test(f))
    return files.length ? files.slice(0, 3).join(', ') + (files.length > 3 ? ` and ${files.length - 3} more` : '') : null
  },
  /** What a pattern can see of jargon: code in backticks, record numbers, file names, unit ids. */
  jargon(text) {
    return /`|ADR \d|§|\.(ts|tsx|js|mjs|md)\b|\b[A-Z]{1,2}\d?-\d/.test(text) ? 'code names or record numbers' : null
  },
  /** A LOG.md row: six cells, a date, and a kind from the file's own header. */
  logline(text) {
    const cells = text
      .trim()
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim())
    const ok = cells.length === 6 && /^\d{4}-\d{2}-\d{2}$/.test(cells[0]) && /^(landed|deviated|absorbed|fixed|records|refused|ruled)$/.test(cells[2])
    return ok ? 'six cells, a date, a kind' : null
  },
}

/** One named set: { use, about, rule, max_chars, keep, questions }. */
export function set(name) {
  return config().sets?.[name] ?? null
}

/** Keep the part of a long text a set asks about: Jev is worse on text that is mostly beside the question. */
export function trimFor(spec, text) {
  const max = spec.max_chars || 6000
  if (typeof text !== 'string' || text.length <= max) return text
  return spec.keep === 'tail' ? text.slice(-max) : text.slice(0, max)
}

/** yes at or above the question's own threshold, no under the band, unsure between. */
function word(p, threshold) {
  if (p === null) return null
  return p >= threshold ? 'yes' : p < unsureBand()[0] ? 'no' : 'unsure'
}

/**
 * Ask a named set about one text (a string, or an object of short named texts).
 * Returns { use, answered, reason, ms, rule, answers: [{ key, says, p, verdict }], flagged }.
 * `flagged` is true when the rule hit or a question reached its threshold; it is what a hook
 * acts on. A set graded `code` never calls Jev.
 */
export async function askSet(name, text, options = {}) {
  const spec = set(name)
  if (!spec) return { use: null, answered: false, reason: `no set '${name}'`, ms: 0, rule: null, answers: [], flagged: false }
  const flat = typeof text === 'string' ? text : Object.values(text).join('\n')
  const rule = spec.rule && RULES[spec.rule] ? { name: spec.rule, hit: RULES[spec.rule](flat) } : null
  if (spec.use === 'code' || !spec.questions) {
    return { use: spec.use, answered: true, reason: '', ms: 0, rule, answers: [], flagged: Boolean(rule?.hit) }
  }
  const result = await ask(trimFor(spec, text), spec.questions, options)
  const answers = Object.entries(spec.questions).map(([k, q]) => {
    const p = result.p[k] ?? null
    return { key: k, says: q.says || k, p, verdict: word(p, q.threshold ?? 0.5) }
  })
  const flagged = Boolean(rule?.hit) || answers.some((a) => a.verdict === 'yes')
  return { use: spec.use, answered: result.ok, reason: result.reason, ms: result.ms, rule, answers, flagged }
}

/** One line per text, the form the CLI and every hook print. */
export function line(name, label, outcome) {
  const parts = []
  if (outcome.rule) parts.push(outcome.rule.hit ? `rule: ${outcome.rule.hit}` : 'rule: no')
  for (const a of outcome.answers) parts.push(a.p === null ? `${a.says}: not answered (${outcome.reason})` : `${a.says}: ${a.verdict} ${a.p.toFixed(2)}`)
  if (outcome.answers.length) parts.push(`${outcome.ms} ms`)
  if (!parts.length) parts.push(`not answered (${outcome.reason})`)
  return `jev ${name}: ${parts.join(' · ')}${label ? ` · ${label}` : ''}`
}

async function readStdin() {
  if (process.stdin.isTTY) return ''
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8')
}

async function main(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith('--')))
  const rest = argv.filter((a) => !a.startsWith('--'))
  const sets = config().sets || {}
  if (flags.has('--list') || rest.length === 0) {
    for (const [name, spec] of Object.entries(sets)) {
      process.stdout.write(`${name.padEnd(16)} ${String(spec.use).padEnd(15)} ${spec.about}\n`)
    }
    const st = status()
    process.stdout.write(st.available ? 'Jev can be asked.\n' : `Jev cannot be asked: ${st.reason}.\n`)
    return 0
  }
  const [name, ...files] = rest
  if (!sets[name]) {
    process.stderr.write(`No set '${name}'. The sets: ${Object.keys(sets).join(', ')}\n`)
    return 1
  }
  if (!sets[name].questions && !sets[name].rule) {
    process.stderr.write(`The set '${name}' is not asked here: ${sets[name].about}\n`)
    return 1
  }
  const texts = []
  if (files.length === 0) texts.push({ label: '', text: await readStdin() })
  for (const file of files) {
    const path = resolve(process.cwd(), file)
    if (!existsSync(path)) {
      process.stderr.write(`No file ${file}\n`)
      return 1
    }
    texts.push({ label: file, text: readFileSync(path, 'utf8') })
  }
  const units = flags.has('--lines')
    ? texts.flatMap(({ text }) => text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => ({ label: l.slice(0, 70), text: l })))
    : texts.filter(({ text }) => text.trim())
  // A text that is one JSON object is asked as named parts, the form the claims set takes:
  // {"claim": "...", "proof": "..."}.
  const parts = (text) => {
    try {
      const value = JSON.parse(text)
      return value && typeof value === 'object' && !Array.isArray(value) ? value : text
    } catch {
      return text
    }
  }
  const outcomes = new Array(units.length)
  let next = 0
  const worker = async () => {
    while (next < units.length) {
      const i = next++
      outcomes[i] = { label: units[i].label, ...(await askSet(name, parts(units[i].text))) }
    }
  }
  await Promise.all(Array.from({ length: Math.min(8, units.length) }, worker))
  if (flags.has('--json')) process.stdout.write(`${JSON.stringify({ set: name, use: sets[name].use, outcomes }, null, 2)}\n`)
  else for (const o of outcomes) process.stdout.write(`${line(name, o.label, o)}\n`)
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    () => process.exit(0),
  )
}
