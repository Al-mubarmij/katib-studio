#!/usr/bin/env node
/**
 * THE HOOK that runs the measured checks where the work happens (ADR 0253).
 *
 * `.claude/settings.json` calls this after a Write or an Edit and after a Bash command, with
 * the hook's JSON on stdin. It prints what it found as a note the session reads, and nothing
 * when it found nothing. It never blocks: it always exits 0, it stops by itself after six
 * seconds, and when Jev cannot be asked the rules in code still run and the note says
 * "not answered".
 *
 * What runs where, each from its measurement (`tools/studio-jev.questions.json`):
 *   - a write to a file that holds words a writer or a visitor reads: every new string is read
 *     for the signs of AI writing, by the rule in code and by Jev (graded pre-screen: it
 *     flags a string to re-read and never clears one);
 *   - a write to the owner's queue (`docs/studio/open-questions/A-*.md`): every new sentence is
 *     read for jargon, by the rule and by Jev;
 *   - a `git commit` that landed: the subject against the house form, the changed files against
 *     the share Worker's own (deploy it first), the new LOG.md rows against that file's form.
 *     All three are rules in code; Jev measured no better and is not asked;
 *   - a test run that failed: how many of the failures are timeouts, to re-run alone before
 *     they are read as real. A rule in code.
 */
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { RULES, askSet, status } from './studio-jev.mjs'

const BUDGET_MS = 6000
const MAX_STRINGS = 16

const COPY_FILE = /(^|\/)(apps\/(studio|web)\/src|packages\/(packs|ui)\/src)\/.+\.(ts|tsx|html|astro|json)$/
const TEST_FILE = /\.(test|spec)\.[a-z]+$|\/e2e\//
const OWNER_QUEUE = /(^|\/)docs\/studio\/open-questions\/A-[^/]+\.md$/

const words = (s) => (s.match(/[\p{L}’']{2,}/gu) || []).length

/** The prose in a piece of source: quoted strings and the text lines of markup, code left out. */
export function proseIn(source) {
  const found = new Set()
  const quoted = /'((?:[^'\\\n]|\\.){20,500})'|"((?:[^"\\\n]|\\.){20,500})"|`((?:[^`\\]|\\.){20,500})`/g
  for (const m of source.matchAll(quoted)) {
    const s = (m[1] ?? m[2] ?? m[3]).replace(/\\(['"`])/g, '$1').replace(/\s+/g, ' ').trim()
    if (words(s) >= 4 && !/=>|\$\{|^\.{0,2}\/|^[\w-]+(\.[\w-]+)+$|className|^[a-z-]+( [a-z-]+){0,8}$/.test(s) && / /.test(s)) found.add(s)
  }
  for (const line of source.split('\n')) {
    const s = line.trim()
    if (/^[\p{Lu}\p{Script=Arabic}][^{}<>=;()]{25,}$/u.test(s) && words(s) >= 5 && !/^(import|export|const|let|return|if|for|while)\b/.test(s)) found.add(s)
  }
  return [...found]
}

/** Sentences of a Markdown passage, long enough to judge. */
export function sentencesIn(markdown) {
  return markdown
    .split(/(?<=[.!?:;])\s+|\n+/)
    .map((s) => s.replace(/^[#>*\-\d. ]+/, '').trim())
    .filter((s) => words(s) >= 6 && s.length <= 400)
}

function newText(input) {
  if (typeof input.content === 'string') return { added: input.content, before: '' }
  if (Array.isArray(input.edits)) return { added: input.edits.map((e) => e.new_string || '').join('\n'), before: input.edits.map((e) => e.old_string || '').join('\n') }
  return { added: input.new_string || '', before: input.old_string || '' }
}

/** Ask one set about each text; the flagged ones, each with what flagged it. */
async function flaggedBy(name, texts) {
  const out = []
  let unanswered = ''
  await Promise.all(
    texts.map(async (text) => {
      const o = await askSet(name, text)
      if (!o.answered && o.reason) unanswered = o.reason
      if (!o.flagged) return
      const why = [o.rule?.hit, ...o.answers.filter((a) => a.verdict === 'yes').map((a) => `${a.says} ${a.p.toFixed(2)}`)].filter(Boolean)
      out.push(`- "${text.length > 220 ? `${text.slice(0, 220)}…` : text}" (${why.join(' · ')})`)
    }),
  )
  return { out, unanswered }
}

async function afterWrite(input) {
  const file = String(input.tool_input?.file_path || '')
  const { added, before } = newText(input.tool_input || {})
  if (!added) return ''
  if (COPY_FILE.test(file) && !TEST_FILE.test(file)) {
    const old = new Set(proseIn(before))
    const strings = proseIn(added)
      .filter((s) => !old.has(s))
      .sort((a, b) => b.length - a.length)
      .slice(0, MAX_STRINGS)
    if (strings.length === 0) return ''
    const { out, unanswered } = await flaggedBy('aiwriting', strings)
    const tail = unanswered ? `\njev aiwriting: not answered (${unanswered}); the rule in code ran alone.` : ''
    if (out.length === 0) return tail.trim()
    return `Signs of AI writing in ${out.length} of ${strings.length} new strings (docs/studio/reference/ai-writing-signs.md). Re-read each: say the one thing, once, plainly.\n${out.join('\n')}${tail}`
  }
  if (OWNER_QUEUE.test(file)) {
    const old = new Set(sentencesIn(before))
    const sentences = sentencesIn(added)
      .filter((s) => !old.has(s))
      .slice(0, MAX_STRINGS)
    if (sentences.length === 0) return ''
    const { out, unanswered } = await flaggedBy('jargon', sentences)
    const tail = unanswered ? `\njev jargon: not answered (${unanswered}); the rule in code ran alone.` : ''
    if (out.length === 0) return tail.trim()
    return `Jargon in ${out.length} of ${sentences.length} new sentences written for the owner. Say what the owner will see and do, in everyday words.\n${out.join('\n')}${tail}`
  }
  return ''
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000 })

function afterCommit(input) {
  const said = `${input.tool_response?.stdout || ''}\n${input.tool_response?.stderr || ''}`
  // git prints "[branch 1a2b3c4] subject" when a commit lands; anything else changed nothing.
  if (!/^\[[^\]\n]+ [0-9a-f]{7,}\]/m.test(said)) return ''
  const cwd = input.cwd || process.cwd()
  const notes = []
  const subject = git(cwd, 'log', '-1', '--format=%s').trim()
  if (!RULES.form(subject)) notes.push(`The subject is not in the house form, type(scope): description (CLAUDE.md): "${subject}"`)
  const share = RULES.share(git(cwd, 'show', '--name-only', '--format=', 'HEAD'))
  if (share) notes.push(`This commit changes the share Worker (${share}). Deploy it before the app: cd apps/share && npx wrangler deploy, then the smoke check (CLAUDE.md, Deploy).`)
  const rows = git(cwd, 'show', '-U0', '--format=', 'HEAD', '--', 'docs/studio/LOG.md')
    .split('\n')
    .filter((l) => /^\+\|/.test(l))
    .map((l) => l.slice(1))
  for (const row of rows) if (!RULES.logline(row)) notes.push(`A new LOG.md row is not in the file's form (six cells, a date, a kind from its header): "${row.slice(0, 120)}…"`)
  return notes.join('\n')
}

function afterTests(input) {
  const said = `${input.tool_response?.stdout || ''}\n${input.tool_response?.stderr || ''}`
  // vitest prints each failure once as a block that starts " FAIL  file > test"; the block
  // ends at the next one or at the run's summary.
  const blocks = said
    .split(/\n(?=\s*FAIL\s)/)
    .filter((b) => /^\s*FAIL\s/.test(b))
    .map((b) => b.split(/\n\s*Test Files\s/)[0])
  if (blocks.length === 0) return ''
  const timeouts = blocks.filter((b) => RULES.flake(b))
  if (timeouts.length === 0) return ''
  const names = timeouts.map((b) => b.split('\n')[0].replace(/^\s*FAIL\s+/, '').slice(0, 110))
  return `${timeouts.length} of ${blocks.length} failures are timeouts. The suite times out under load (CLAUDE.md): re-run these alone before reading them as real.\n${[...new Set(names)].slice(0, 8).map((n) => `- ${n}`).join('\n')}`
}

async function main() {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  const input = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
  let note = ''
  if (/^(Write|Edit|MultiEdit)$/.test(input.tool_name || '')) note = await afterWrite(input)
  else if (input.tool_name === 'Bash') {
    const command = String(input.tool_input?.command || '')
    if (/\bgit\b[^|;&]*\bcommit\b/.test(command)) note = afterCommit(input)
    else note = afterTests(input)
  }
  if (note) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: note } }))
}

// Never block: any failure, and any run past the budget, ends quietly with exit 0.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--status')) {
    const s = status()
    process.stdout.write(s.available ? 'Jev can be asked.\n' : `Jev cannot be asked: ${s.reason}.\n`)
    process.exit(0)
  }
  setTimeout(() => process.exit(0), BUDGET_MS).unref()
  main().then(
    () => process.exit(0),
    () => process.exit(0),
  )
}
