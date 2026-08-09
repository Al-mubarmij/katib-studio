#!/usr/bin/env node
/**
 * Contract invariants as an automated gate (spec 16 §4: "test these, not just
 * implement them").
 *
 * Each check below maps to a numbered invariant. Failing one fails the build.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'
import { join, extname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const failures = []
const notes = []

const walk = (dir, exts, out = []) => {
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', '.venv', '__pycache__', 'out', '.results', '.report', 'baselines'].includes(name)) continue
    if (name.startsWith('.')) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, exts, out)
    else if (exts.includes(extname(p))) out.push(p)
  }
  return out
}

const fail = (invariant, file, line, msg) =>
  failures.push({ invariant, where: `${relative(ROOT, file)}${line ? `:${line}` : ''}`, msg })

const appFiles = walk(join(ROOT, 'app/src'), ['.ts', '.tsx'])
const apiFiles = walk(join(ROOT, 'api/deewan_api'), ['.py'])

/* ------------------------------------------------------------------ *
 * Invariant 1 — One write door.
 * Only /api/decisions, /api/artifacts and /api/actions/* mutate. The client must
 * not POST anywhere else, and no router outside busclient/ may write to the store.
 * ------------------------------------------------------------------ */
{
  // `/bootstrap` joins the auth handshake as a pre-session exception: on an
  // empty store there is no user, so first-run setup cannot be a decision any
  // more than login can. The endpoint itself is single-shot (409 once an
  // account exists), so this is not a second write door — it is the door's
  // hinge being installed. (M0)
  //
  // `/backups` joins for the same reason (audit #8; routers/backups.py):
  // creating or verifying a backup has no decision verb, no subject, and
  // nothing for a cooldown or a second key to gate — the router's own
  // docstring calls them "write-adjacent actions" gated on a session, same
  // bar as everything else here. Restore is deliberately NOT allowed: it has
  // no endpoint, so widening this pattern to cover it would do nothing except
  // invite one later without the same scrutiny.
  const ALLOWED_PATH = /^\/(decisions|artifacts|actions\/|auth\/(login|logout)|bootstrap$|backups(\/|$))/
  // lib/api.ts is the single client chokepoint: it owns the only generic POST helper.
  // Everything else must go through the three exported door functions.
  const CHOKEPOINT = join(ROOT, 'app/src/lib/api.ts')

  /**
   * Upload STAGING is not the write door, and this is the check that keeps that
   * a fact rather than a claim.
   *
   * Parking bytes in a holding area mutates nothing in the spine: no read-model
   * row, no journal event, no artifact, no decision. Abandon a staged upload and
   * the corpus is byte-for-byte what it was. The mutation happens once, later,
   * at POST /api/actions/batch-create — which IS the door and DOES resolve to a
   * decision record.
   *
   * So staging gets its own helper (`apiStage`), restricted to /uploads paths,
   * and the API side is checked below: the staging router must never write to
   * the catalog or the bus. Widening this list means proving the same thing
   * again for whatever is added.
   */
  const STAGING_PATH = /^\/uploads(\/|$)/
  const STAGING_HELPER = /apiStage(?:Bytes)?<[^>]*>?\(\s*[`'"]([^`'"$]*)/g

  for (const file of appFiles) {
    const text = readFileSync(file, 'utf8')
    const lines = text.split('\n')

    if (file !== CHOKEPOINT) {
      lines.forEach((line, i) => {
        if (/method:\s*['"]POST['"]/.test(line)) {
          // A direct POST outside the chokepoint is only tolerable for the auth
          // handshake, which cannot itself be a decision.
          const window = lines.slice(Math.max(0, i - 8), i + 8).join(' ')
          if (!/\/api\/auth\/(login|logout)/.test(window)) {
            fail(1, file, i + 1, 'direct POST outside lib/api.ts — use submitDecision/submitArtifact/submitAction')
          }
        }
      })
      continue
    }

    // Inside the chokepoint, every literal path handed to the write helper must be
    // a door path. Template literals are resolved to their static prefix.
    const callRe = /apiWrite<[^>]*>?\(\s*[`'"]([^`'"$]*)/g
    let m
    while ((m = callRe.exec(text)) !== null) {
      const path = m[1]
      if (!ALLOWED_PATH.test(path)) {
        const line = text.slice(0, m.index).split('\n').length
        fail(1, file, line, `write to "${path}" — outside the door (/decisions, /artifacts, /actions/*)`)
      }
    }

    // The staging helper is confined to /uploads. Sending anything else through
    // it would be routing a real mutation around the door.
    STAGING_HELPER.lastIndex = 0
    while ((m = STAGING_HELPER.exec(text)) !== null) {
      const path = m[1]
      if (!STAGING_PATH.test(path)) {
        const line = text.slice(0, m.index).split('\n').length
        fail(1, file, line, `apiStage("${path}") — the staging helper is only for /uploads; use the door`)
      }
    }
  }

  for (const file of apiFiles) {
    if (file.includes('busclient')) continue
    const text = readFileSync(file, 'utf8')
    const lines = text.split('\n')
    lines.forEach((line, i) => {
      if (/\b(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM)\b/i.test(line) && !/^\s*#/.test(line)) {
        fail(1, file, i + 1, 'SQL write outside busclient/ — the read store is read-only')
      }
    })
  }

  // The staging router is the one place bytes land outside the door, so it is
  // held to the claim that justifies it: it may call busclient (which owns the
  // holding area) but must not itself touch a table.
  const stagingRouter = join(ROOT, 'api/deewan_api/routers/uploads.py')
  if (existsSync(stagingRouter)) {
    readFileSync(stagingRouter, 'utf8')
      .split('\n')
      .forEach((line, i) => {
        if (/\b(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)\b/i.test(line)) {
          fail(1, stagingRouter, i + 1, 'the staging router touches a table — staging must not mutate the spine')
        }
      })
  }

  notes.push(`invariant 1: scanned ${appFiles.length} client files, ${apiFiles.length} api files`)
}

/* ------------------------------------------------------------------ *
 * Invariant 2 — No CLI residue.
 * "no user-facing input validates against ID grammar except search (which also
 * accepts plain words)."
 * ------------------------------------------------------------------ */
{
  // ID grammar from spec 02 §2: awk-e###, awk-clm-#####, ent-<slug>, snap-<hash8>…
  const ID_PATTERN_IN_VALIDATION = /(pattern=|\.regex\(|new RegExp\().{0,40}(awk-|ent-|snap-|GATE-|job-|dec-|ytv-|ytc-)/
  for (const file of appFiles) {
    const lines = readFileSync(file, 'utf8').split('\n')
    lines.forEach((line, i) => {
      if (ID_PATTERN_IN_VALIDATION.test(line)) {
        const isSearch = /search|omnisearch|palette/i.test(file)
        if (!isSearch) {
          fail(2, file, i + 1, 'input validated against ID grammar — no flow may require typing an ID')
        }
      }
    })
  }
}

/* ------------------------------------------------------------------ *
 * Invariant 10 — Design restraint. Tokens only; no raw hex in components.
 * ------------------------------------------------------------------ */
{
  const TOKEN_FILES = ['warraq.json', 'warraq.css', 'vocabulary.gen.ts', 'fonts.css']
  for (const file of appFiles) {
    if (TOKEN_FILES.some((t) => file.endsWith(t))) continue
    const lines = readFileSync(file, 'utf8').split('\n')
    lines.forEach((line, i) => {
      if (/#[0-9a-fA-F]{6}\b/.test(line) && !line.includes('//') && !line.trimStart().startsWith('*')) {
        fail(10, file, i + 1, 'raw hex colour in a component — use a Warraq token')
      }
    })
  }

  // Banned styling (12 §0).
  const BANNED = [
    [/backdrop-blur|backdrop-filter/, 'glassmorphism is banned (12 §0)'],
    [/bg-gradient-to|linear-gradient\(.*(purple|violet|fuchsia)/i, 'gradient AI styling is banned (12 §0)'],
    [/confetti/i, 'engagement confetti is banned (12 §0)'],
  ]
  for (const file of [...appFiles, ...walk(join(ROOT, 'app/src/styles'), ['.css']), ...walk(join(ROOT, 'stories'), ['.tsx'])]) {
    const lines = readFileSync(file, 'utf8').split('\n')
    lines.forEach((line, i) => {
      for (const [re, msg] of BANNED) if (re.test(line)) fail(10, file, i + 1, msg)
    })
  }
}

/* ------------------------------------------------------------------ *
 * Invariant 4 — One enum module per family, shared from contracts/.
 * No component may hand-write a status union.
 * ------------------------------------------------------------------ */
{
  const vocab = JSON.parse(readFileSync(join(ROOT, 'contracts/vocabulary.json'), 'utf8'))
  const families = Object.keys(vocab.families)
  for (const file of appFiles) {
    if (file.endsWith('vocabulary.gen.ts')) continue
    const text = readFileSync(file, 'utf8')
    for (const family of families) {
      const ids = vocab.families[family].values.map((v) => v.id)
      if (ids.length < 3) continue
      // A local union re-declaring three or more of a family's members is a fork.
      const quoted = ids.filter((id) => text.includes(`'${id}'`) || text.includes(`"${id}"`))
      const unionRe = new RegExp(`type\\s+\\w+\\s*=\\s*['"]${ids[0]}['"]\\s*\\|`)
      if (quoted.length >= 3 && unionRe.test(text)) {
        fail(4, file, null, `re-declares the "${family}" vocabulary locally — import it from vocabulary.gen.ts`)
      }
    }
  }
}

/* ------------------------------------------------------------------ *
 * Invariant 9 — deleted-upstream comments are unquotable BY CONSTRUCTION.
 * ------------------------------------------------------------------ */
{
  const vocab = JSON.parse(readFileSync(join(ROOT, 'contracts/vocabulary.json'), 'utf8'))
  const unquotable = vocab.families.commentStatus.values.filter((v) => !v.quotable).map((v) => v.id)
  if (!unquotable.includes('deleted-upstream')) {
    fail(9, join(ROOT, 'contracts/vocabulary.json'), null, 'deleted-upstream must be non-quotable')
  }
  // There must be no author-profile route (16 §4.9).
  const routerPath = join(ROOT, 'app/src/routes/router.tsx')
  if (existsSync(routerPath)) {
    const router = readFileSync(routerPath, 'utf8')
    if (/\/(authors?|users?)\/:/i.test(router)) {
      fail(9, routerPath, null, 'author-profile route present — there are no author pages')
    }
  }
}

/* ------------------------------------------------------------------ *
 * Report
 * ------------------------------------------------------------------ */
if (failures.length) {
  console.error(`\n✗ ${failures.length} invariant violation(s) — spec 16 §4\n`)
  for (const f of failures) {
    console.error(`  [invariant ${f.invariant}] ${f.where}`)
    console.error(`    ${f.msg}\n`)
  }
  process.exit(1)
}

for (const n of notes) console.log(`  ${n}`)
console.log('✓ invariants: all contract §4 checks pass')
