#!/usr/bin/env node
/**
 * What the app and the site may name outside katibstudio.com, checked against the
 * privacy page (blindspots 2026-10-09, finding 5).
 *
 * The app loaded a font from Google on every start while the privacy page said Google
 * takes no part. Nothing checked what the public pages promise against what a built
 * page can reach, so the promise went false with every test green. This guard reads
 * every file a browser runs or parses (html, js, css, the manifest, `_headers`) and
 * fails on a host that is not one of three kinds:
 *
 *   OURS        katibstudio.com and its subdomains.
 *   DISCLOSED   a company the privacy page names, with the words it uses. The words
 *               must still be on the page, so the promise and the build move together.
 *   NOT_FETCHED a host that is only written down: an XML namespace, a link inside a
 *               library's error message, a licence banner, a link a visitor follows.
 *               Each carries where it is from, read in the built files on 2026-10-09,
 *               and `only` keeps a host to the kind of file it was found in.
 *
 * A new host fails here until it is put in one of the lists, which is the moment to
 * read the privacy page.
 *
 *   node tools/check-outside-origins.mjs <built folder> [...]   the gate, after a build
 *   node tools/check-outside-origins.mjs --source               what a build starts from
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PRIVACY_PAGE = 'apps/web/src/pages/en/privacy.astro'

const OURS = 'katibstudio.com'

/** Hosts a built page may reach, and the words on the privacy page that say so. */
const DISCLOSED = [
  // Cloudflare adds its Web Analytics script to the site's pages at the edge; the site's
  // own Content-Security-Policy has to name the host for it to run.
  { host: 'static.cloudflareinsights.com', words: 'Cloudflare Web Analytics' },
  { host: 'cloudflareinsights.com', words: 'Cloudflare Web Analytics' },
  // A face in a shared project shows the Google sign-in's profile picture, loaded from Google's
  // picture host by the browser of each person in the project (S-16, ADR 0236).
  { host: 'lh3.googleusercontent.com', words: 'their browser loads it from Google' },
]

/** Hosts that are written in a built file and never requested by it. */
const NOT_FETCHED = [
  { host: 'www.w3.org', why: 'XML namespaces for SVG, MathML and XHTML' },
  { host: 'schemas.openxmlformats.org', why: 'XML namespaces inside a Word file (docx)' },
  { host: 'schemas.microsoft.com', why: 'XML namespaces inside a Word file (docx)' },
  { host: 'purl.org', why: 'Dublin Core XML namespaces inside a Word file (docx)' },
  { host: 'schema.org', why: 'the vocabulary name in the site’s structured data' },
  { host: 'react.dev', why: 'the link React writes into an error message' },
  { host: 'prosemirror.net', why: 'the link ProseMirror writes into an error message' },
  { host: 'bit.ly', why: 'the link Workbox writes into a console warning' },
  { host: 'rolldown.rs', why: 'the link the bundler writes into an error message' },
  { host: 'answers.microsoft.com', why: 'the link docx writes into an error message' },
  { host: 'stuk.github.io', why: 'the link JSZip writes into an error message' },
  { host: 'tailwindcss.com', why: 'Tailwind’s licence banner in the stylesheet' },
  { host: 'github.com', why: 'licence banners of libraries inside docx' },
  { host: 'raw.github.com', why: 'JSZip’s licence banner' },
  { host: 'stuartk.com', why: 'JSZip’s licence banner' },
  { host: 'feross.org', why: 'licence banners of libraries inside docx' },
  { host: 'mths.be', why: 'a licence banner of a library inside docx' },
  { host: 'podlove.org', why: 'the XML namespace of Podlove’s chapters, inside a file of an episode’s folder', only: /\.js$/ },
  { host: 'www.sitemaps.org', why: 'the XML namespace of the site’s sitemap', only: /sitemap-[a-z0-9]+\.xml$/ },
  { host: 'www.google.com', why: 'XML namespaces the sitemap generator writes', only: /sitemap-[a-z0-9]+\.xml$/ },
  { host: 'x.com', why: 'the studio’s own account: a footer link a visitor follows, and structured data; in the app, the box Open in X opens in a tab of its own', only: /\.(html|js)$/ },
  { host: 'www.instagram.com', why: 'the studio’s own account: a footer link, and structured data', only: /\.html$/ },
  { host: 'www.linkedin.com', why: 'the studio’s own account: a footer link, and structured data', only: /\.html$/ },
  { host: 'www.facebook.com', why: 'the studio’s own account: a footer link, and structured data', only: /\.html$/ },
]

/** Files a browser runs or parses. Licence texts and fonts are data, never read for links. */
const READ = /\.(html|js|mjs|css|json|webmanifest|svg|xml)$|(^|\/)_headers$/

const HOST = /(?:(?:https?|wss?):)?\/\/([a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,})/gi

/** Every host a text names by address. */
export function hostsNamed(text) {
  const hosts = new Set()
  for (const match of text.matchAll(HOST)) hosts.add(match[1].toLowerCase())
  return [...hosts]
}

const isOurs = (host) => host === OURS || host.endsWith(`.${OURS}`)
const known = new Map([...DISCLOSED, ...NOT_FETCHED].map((row) => [row.host, row]))

function filesUnder(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...filesUnder(path))
    else if (READ.test(path)) out.push(path)
  }
  return out
}

/** What the privacy page says to a reader: the page under its front matter, tags out. */
function privacyWords() {
  const page = readFileSync(resolve(ROOT, PRIVACY_PAGE), 'utf8')
  const body = page.slice(page.indexOf('---', 3) + 3)
  return body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
}

function check(files) {
  const problems = []
  const strangers = new Map()
  const met = new Set()
  for (const file of files) {
    for (const host of hostsNamed(readFileSync(file, 'utf8'))) {
      if (isOurs(host)) continue
      met.add(host)
      const row = known.get(host)
      if (row && (!row.only || row.only.test(file))) continue
      strangers.set(host, [...(strangers.get(host) ?? []), relative(ROOT, file)])
    }
  }
  for (const [host, where] of strangers) {
    problems.push(
      `${host} is named in ${where.slice(0, 3).join(', ')}${where.length > 3 ? ` and ${where.length - 3} more` : ''}. ` +
        `If a page fetches from it, the privacy page must say so first (${PRIVACY_PAGE}) and the host joins DISCLOSED; ` +
        `if it is only written down, it joins NOT_FETCHED with where it is from.`,
    )
  }
  const words = privacyWords()
  for (const row of DISCLOSED) {
    if (met.has(row.host) && !words.includes(row.words)) {
      problems.push(`${row.host} is reached, and the privacy page no longer says "${row.words}".`)
    }
  }
  return problems
}

const args = process.argv.slice(2)
let files
if (args[0] === '--source') {
  // What a build starts from and copies through: the pages' shells, their headers, and
  // the configuration that writes the service worker.
  files = [
    'apps/studio/index.html',
    'apps/studio/vite.config.ts',
    'apps/studio/public/_headers',
    'apps/web/src/layouts/Base.astro',
    'apps/web/public/_headers',
  ].map((path) => resolve(ROOT, path))
} else {
  if (args.length === 0) {
    console.error('usage: check-outside-origins.mjs <built folder> [...] | --source')
    process.exit(2)
  }
  files = []
  for (const dir of args) {
    const path = resolve(process.cwd(), dir)
    if (!existsSync(path)) {
      console.error(`outside origins: ${dir} is not built`)
      process.exit(2)
    }
    files.push(...filesUnder(path))
  }
}

const problems = check(files)
if (problems.length > 0) {
  console.error(`outside origins: ${problems.length} problem(s)\n` + problems.map((line) => `  - ${line}`).join('\n'))
  process.exit(1)
}
console.log(`outside origins: ${files.length} files name no host the privacy page does not`)
