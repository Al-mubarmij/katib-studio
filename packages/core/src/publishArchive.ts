/**
 * Katib core — the folder a hand-off writes: every document's files put in their places, the first
 * page, and the archive (ADR 0027). What goes in it and the report before it are `publish.ts`. This
 * loads when “Make the folder” is pressed (ADR 0129), so it has a path of its own and the package's
 * index names only its types.
 */
import { type LengthCap } from './types'
import { formatSeconds } from './runtime'
import { DEFAULT_PUBLISH_CHROME, DEFAULT_PUBLISH_LANGUAGE, formatChromeTemplate, inCalendar, localizeDigits, type PublishChrome, type PublishLanguage } from './publishChrome'
import { type ProductionPacket } from './deliverables'
import { escapeHtml } from './export'
import { CHANGES_STYLE, changesHtml } from './changesPage'
import type { OutUntil } from './handOver'
import type { PageChange } from './outChanges'
import { momentIn, outWordsFor } from './folderWords'
import { autoDirAttrs } from './deliveredWords'
import { aboutLine, sheetWords } from './sheetPage'
import { ZIP_MIME, type ZipEntry, zipArchive } from './zip'
// The studio's own already-shipped Arabic-script detector (COMIC-010's own reasoning
// in `research/rtl-and-localization.md`: one detector, not two) — reused here to check
// an `Intl`-rendered Arabic month name actually came out in Arabic script, rather than
// trusting a new regex (ADR 0104).
import { arabicScriptShare } from './searchNormalization'
import { englishLocale } from './englishLocale'
import { type PublishFile, type PublishScope, type PublishItem, type PublishRecipe, localizedFolderSegment, localizedLeaf, publishEntryFilename, publishDocumentFolderNames, publishArchiveFilename, handedNames } from './publish'

/* ---- the index page -------------------------------------------------------------- */

/** One document's half of the folder, as the index page needs to see it. */
export interface PublishIndexPart {
  /** The document this half was made from, named so nobody has to guess. */
  documentTitle: string
  /**
   * True for the JOB's own material — the brief (ADR 0037 §1). It heads its own block
   * under the project's name, and it is deliberately NOT counted as a document: "Made
   * from 3 documents" over a job of two is the walkthrough's own finding.
   */
  job?: boolean
  /** Its own folder inside the archive, or `''` when the job handed off one document. */
  folder: string
  /** The items that were actually built for it, in archive order. */
  items: readonly PublishItem[]
  /** The engine's own output manifest — filename and SHA-256, straight through. */
  manifest: readonly { id: string; filename: string; digest: string }[]
  /**
   * This document's own estimated runtime in seconds, for the index's runtime line
   * (C-083, ADR 0105). Present only for a SPOKEN document; absent for a silently-read
   * Format and for the job block, which have no runtime.
   */
  runtimeSeconds?: number
}

/**
 * THE VERSION PANEL a deck's index page prints (ADR 0198) — the saved version this
 * folder was handed off at, what the writer said changed in it, and the plain counts
 * derived from the comparison with the version before.
 *
 * Everything here is a fact the studio actually holds. The copy deck's own convention
 * writes "V1 (of 3)" where the total is the versions PLANNED
 * (`research/copywriting-deliverables-and-tools.md` §1); the studio cannot know a plan,
 * so `total` is the versions SAVED and the panel says so in the writer's own terms
 * rather than claiming a number it does not have (ADR 0004).
 */
export interface PublishVersionPanel {
  /**
   * The version's own name, as the writer named it in History — ABSENT for a version
   * they never named, whose stored `label` is its own ISO `createdAt` and would print
   * a machine timestamp at the head of the sentence with the same moment, humanised,
   * three words later. `versionPanelFrom` drops it; the renderer then uses the
   * chrome's `unnamedTemplate`, which says the same thing without a name.
   */
  label?: string
  number: number
  total: number
  savedAt: string // ISO
  /** The writer's own account of what changed. Empty prints no line. */
  note: string
  /** What changed against the version before it. Absent when this is the first save. */
  since?: {
    number: number
    addedSections: number
    removedSections: number
    changedSections: number
    wordsBefore: number
    wordsAfter: number
  }
  /** Whether the writing moved on after that version was saved. */
  unsaved: boolean
}

export interface PublishIndexOptions {
  recipe: PublishRecipe
  /** The project's real name, exactly as the writer wrote it. */
  projectTitle: string
  generatedAt: string
  /** One per document handed off, in the project's own order. Never empty. */
  parts: readonly PublishIndexPart[]
  /** The packet's own delivery language (ADR 0101). Absent means English, unchanged. */
  language?: PublishLanguage
  /** The chrome catalog resolved for `language`. Absent means the English default. */
  chrome?: PublishChrome
  /**
   * The published cap on the field each packaging file holds, by artifact id (ADR
   * 0174) — pack DATA the caller resolves from the destination profile, passed in like
   * `chrome` rather than looked up here, because core imports no pack.
   *
   * It is here because a hand-off is read by somebody who is about to paste these
   * words into the destination, and until now the packet said what each file WAS and
   * never what it had to fit. Absent leaves every row exactly as it was.
   */
  caps?: Readonly<Record<string, LengthCap>>
  handing?: PublishHanding
  /** The items there is something in: one with nothing written was not held back. */
  available?: ReadonlySet<string>
}

/** Whom it goes to, and what changed since they were last given it (ADR 0259 point 9). */
export interface PublishHanding {
  who: string
  /** Null the first time. */
  changes: { since: string; pages: readonly PageChange[] } | null
  approvedOf: (page: string) => string | null
  titleOf: (page: string, typed: string) => string
  labelIn: (page: string, label: string) => string
  untilIn: (until: OutUntil) => string
}

/**
 * MSA Gregorian month names, short/long alike (Arabic has no separate abbreviated
 * month form the way "Aug" shortens "August" — `Intl`'s `month: 'long'` and `'short'`
 * render identically). Index 0 is January, matching `Date.prototype.getMonth()`. Used
 * only as `arabicMonthName`'s fallback, when the runtime's own `Intl` data cannot
 * produce Arabic-script output (ADR 0104) — verified locally against this repo's own
 * Node build that the primary `Intl` path already works (`research/rtl-and-localization.md`),
 * so this map exists for a runtime with thinner ICU data, not for here.
 *
 * **Not checked by a native Arabic speaker.** Same flag as the rest of `PUBLISH_CHROME_AR`
 * (ADR 0101): confirm before a real Arabic delivery relies on it.
 */
const ARABIC_GREGORIAN_MONTHS: readonly string[] = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
]

/**
 * The Arabic Gregorian month name for `date` (ADR 0104, closing ADR 0101 "what
 * remains" #5). `Intl`-first: `calendar: 'gregory'` is pinned EXPLICITLY, because an
 * Arabic `Intl` locale can default to the Hijri (Islamic) calendar on some platforms —
 * a video production team expects Gregorian dates, and a silent Hijri date would be a
 * far worse surprise than an unlocalized month name ever was.
 *
 * The `Intl` result is checked with the studio's own already-shipped Arabic-script
 * detector (`arabicScriptShare`) rather than trusted blindly, because some Node ICU
 * builds fall back to Latin for locales they lack data for — this packet must never
 * ship a half-Latin date sentence. `viaIntl` is used only when it actually contains
 * Arabic-script letters; `ARABIC_GREGORIAN_MONTHS` stands in otherwise.
 */
function arabicMonthName(date: Date): string {
  const viaIntl = date.toLocaleString('ar', { calendar: 'gregory', month: 'long' })
  return arabicScriptShare(viaIntl) > 0 ? viaIntl : (ARABIC_GREGORIAN_MONTHS[date.getMonth()] ?? viaIntl)
}

/**
 * `generatedAt`, formatted for a human to read on the index page — not the raw
 * `new Date().toISOString()` string the studio stamps everywhere internally
 * (C-083.13). The same in-house pattern the rest of the app already reads dates with
 * (`InspectorTab.tsx`'s `formatDate`), reused rather than reinvented, so this is
 * DISPLAY ONLY: `publishArchive`'s own `zipArchive(entries, options.generatedAt)` call
 * keeps receiving the raw ISO string unchanged — the ZIP's internal timestamp is a
 * different, unrelated clock from what a human reads in this one sentence.
 *
 * `language` picks the numeral family (ADR 0101, LEX-015): Arabic-Indic digits for an
 * Arabic packet, otherwise unchanged. For Arabic, the month name is ALSO localized now
 * (ADR 0104): `toLocaleString`'s locale-driven month name and `toNumerals`'s digit-only
 * map are still two separate mechanisms — this just calls both, instead of only one,
 * so the sentence is not left half-translated. The English/default path is byte-for-byte
 * unchanged from before ADR 0104.
 */
function publishGeneratedAtDisplay(generatedAt: string, language: PublishLanguage): string {
  const date = new Date(generatedAt)
  if (Number.isNaN(date.getTime())) return generatedAt
  return inCalendar(gregorianAt(date, language), date, language, true)
}

function gregorianAt(date: Date, language: PublishLanguage): string {
  // Beside a Hijri day, which has its year, this one has its own too.
  const year = language.calendar ? ('numeric' as const) : undefined
  if (language.code === 'ar') {
    // One `Intl` call for the whole sentence, in the Arabic locale, rather than
    // hand-splicing an Arabic month into an English-locale string — `hour`/`minute`
    // then read in Arabic too (e.g. "م" for "مساءً" instead of "PM"), which is a
    // natural consequence of using the correct locale, not a separate fix.
    const display = date.toLocaleString('ar', {
      calendar: 'gregory',
      year,
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
    // Same Arabic-script check as `arabicMonthName` — if the whole-sentence Intl call
    // did not actually render Arabic (thin ICU data), fall back to a sentence built
    // from the verified-safe month map plus an English-locale day/hour/minute, so the
    // month is still correct even in that degraded case.
    const safe =
      arabicScriptShare(display) > 0
        ? display
        : `${arabicMonthName(date)} ${date.toLocaleString('en', { day: 'numeric', hour: 'numeric', minute: '2-digit' })}`
    return localizeDigits(safe, language)
  }
  const display = date.toLocaleString(englishLocale(), {
    year,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
  return localizeDigits(display, language)
}

/**
 * `start.html` — the one file a recipient is asked to open first.
 *
 * It is deliberately BOTH things a packaging standard usually splits in two: the
 * human-readable entry file (RO-Crate's preview, a bag's `bag-info`) and the
 * checksum manifest (BagIt's `manifest-sha256.txt`). Splitting them would mean a
 * second file that the person opening the folder cannot read and will not check.
 * The digests stand at its foot, where whoever checks a file looks for them, and not beside each file, where
 * whoever opens the folder reads.
 *
 * It also says what is NOT in the folder. A recipient who cannot see the writer's
 * comments should be told that they exist and were kept back, rather than being left
 * to wonder whether the writer simply never made any.
 */
export function publishIndexHtml(options: PublishIndexOptions): string {
  const language = options.language ?? DEFAULT_PUBLISH_LANGUAGE
  const chrome = options.chrome ?? DEFAULT_PUBLISH_CHROME
  const rtl = language.dir === 'rtl'
  const documentParts = options.parts.filter((part) => part.job !== true)
  const many = documentParts.length > 1
  const checks: { path: string; digest: string }[] = []
  const sections = options.parts
    .map((part) => {
      const digests = new Map(part.manifest.map((entry) => [entry.id, entry]))
      const folders = options.recipe.folders
        .map((folder) => {
          const items = part.items.filter((item) => item.folder === folder.name)
          if (items.length === 0) return ''
          const rows = items
            .flatMap((item) =>
              item.files
                .filter((file) => digests.has(file.artifactId))
                .map((file) => {
                  const entry = digests.get(file.artifactId)
                  // The MANIFEST's filename, not the recipe's: what the recipient is told to
                  // run `shasum` on has to be the name they can actually see (ADR 0030).
                  const leaf = entry?.filename ?? file.filename
                  // A file that sits one level inside the folder heading above (ADR 0086)
                  // says so here, so the path beside the checksum is the REAL path — never
                  // just the leaf name with no way to tell it apart from a sibling.
                  // The subfolder segment is decorated the SAME way `publishArchive`
                  // decorates it for the ZIP path (ADR 0107, `localizedFolderSegment`) —
                  // the leaf itself needs no separate decoration here: `entry.filename`
                  // above already carries whatever `publishArchive` wrote to disk.
                  const shown = file.subfolder
                    ? `${localizedFolderSegment(file.subfolder, file.subfolderArabicName, rtl)}/${leaf}`
                    : leaf
                  // Per-FILE note first, the item's own note as the fallback (ADR
                  // 0099) — the same RO-Crate/BagIt reasoning `PublishFile.note`'s own
                  // doc comment states: a group note repeated identically against six
                  // unrelated leaf names is not a description of any one of them.
                  const described = file.note ?? item.note
                  // …and what it has to fit, where the destination publishes a cap for
                  // it (ADR 0208). Every cap the field declares, so a description says
                  // both its character and its byte limit — the pair that diverges in
                  // Arabic. The number is localized like every other digit in the page.
                  const fileCap = options.caps?.[file.artifactId]
                  const capLine = fileCap
                    ? [fileCap, ...(fileCap.alsoCapped ?? [])]
                        .map((cap) =>
                          formatChromeTemplate(chrome.index.capTemplate, {
                            max: localizeDigits(cap.max.toLocaleString('en-US'), language),
                            unit: chrome.index.capUnitWords[!cap.countedIn || cap.countedIn === 'x' ? 'graphemes' : cap.countedIn],
                          }),
                        )
                        .join(' ')
                    : ''
                  const path = [part.folder, folder.name && localizedFolderSegment(folder.name, folder.arabicName, rtl), shown].filter(Boolean).join('/')
                  checks.push({ path, digest: entry?.digest ?? '' })
                  const cells = [
                    `<td class="file"><a href="${escapeHtml(path.split('/').map(encodeURIComponent).join('/'))}"><code>${escapeHtml(shown)}</code></a></td>`,
                    `<td>${escapeHtml(capLine ? `${described} ${capLine}` : described)}</td>`,
                  ]
                  return `<tr>${cells.join('')}</tr>`
                }),
            )
            .join('\n')
          if (!rows) return ''
          // Decorated with the SAME helper and the SAME `folder.arabicName` field
          // `publishArchive` reads for the ZIP's own top-level path segment (ADR
          // 0107) — the load-bearing invariant: this heading and the archive it
          // describes cannot name the folder two different ways.
          const localizedFolderName = localizedFolderSegment(folder.name, folder.arabicName, rtl)
          const path = part.folder ? `${part.folder}/${localizedFolderName}` : localizedFolderName
          const headerCells = [
            `<th scope="col">${escapeHtml(chrome.index.fileHeader)}</th>`,
            `<th scope="col">${escapeHtml(chrome.index.whatItIsHeader)}</th>`,
          ]
          return [
            // What stands beside this page has no folder to name.
            ...(folder.name === '' ? [] : [`<h${many ? 3 : 2}><code>${escapeHtml(path)}/</code></h${many ? 3 : 2}>`, `<p class="note">${escapeHtml(folder.label)}</p>`]),
            `<table><thead><tr>${headerCells.join('')}</tr></thead><tbody>`,
            rows,
            '</tbody></table>',
          ].join('\n')
        })
        .filter((block) => block.length > 0)
        .join('\n')
      if (!folders) return ''
      // A one-document job gets no heading of its own: the folder is the document, and
      // a heading naming it would be the only thing on the page saying so twice. The
      // JOB's own block always gets one, because it is the thing that is not a document.
      // The runtime line (C-083, ADR 0105): a spoken document states its own estimated
      // runtime, computed by the caller from the SAME speaking clock the chapters file
      // uses (so the two can never disagree, ADR 0042) and rendered here through the
      // localizable chrome template. A non-spoken document and the job block carry none.
      const runtimeLine =
        part.runtimeSeconds !== undefined
          ? `<p class="note">${escapeHtml(
              formatChromeTemplate(chrome.index.runtimeTemplate, {
                runtime: localizeDigits(formatSeconds(part.runtimeSeconds), language),
              }),
            )}</p>\n`
          : ''
      return (many || part.job === true) && !options.recipe.oneFolder
        ? `<h2${autoDirAttrs(part.documentTitle, language)}>${escapeHtml(part.documentTitle)}</h2>\n${runtimeLine}${folders}`
        : `${runtimeLine}${folders}`
    })
    .filter((block) => block.length > 0)
    .join('\n')

  const { handing } = options

  // What was held back is a fact about the JOB, so an item counts as included only
  // when at least one document actually carried it.
  const includedIds = new Set(options.parts.flatMap((part) => part.items.map((item) => item.id)))
  // Whoever is sent it reads this: by name, what goes out and was not ticked, which they might look for. The
  // writer's own material, and what is never in a folder, are the studio's to say (`PublishView.tsx`).
  const held = options.recipe.items
    .filter((item) => item.nature === 'out' && !includedIds.has(item.id) && (options.available?.has(item.id) ?? true))
    .map(({ label }) => escapeHtml(label))

  return [
    '<!doctype html>',
    `<html lang="${language.code}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(options.projectTitle)}${chrome.index.titleSuffix}</title>`,
    '<style>',
    'body{font:16px/1.6 system-ui,sans-serif;margin:2rem auto;max-width:60rem;padding:0 1rem;color:#1a1a1a;background:#fff}',
    'h1{font-size:1.6rem;margin:0 0 .25rem}',
    'h2{font-size:1.05rem;margin:2rem 0 .25rem}',
    'p.note{color:#555;margin:0 0 1rem}',
    'table{border-collapse:collapse;width:100%;margin-bottom:.5rem}',
    'th,td{border:1px solid #d0d0d0;padding:.45rem .6rem;text-align:start;vertical-align:top}',
    'th{background:#f4f4f4;font-size:.85rem}',
    'td.file{white-space:nowrap}',
    'code{unicode-bidi:isolate}',
    'a{color:#9a3a22}',
    'details code{font-size:.75rem;word-break:break-all}',
    'tbody th{background:none;font-weight:400;font-size:1rem}',
    ...CHANGES_STYLE,
    '@media(max-width:40rem){td.file{white-space:normal;overflow-wrap:anywhere;min-width:8.5rem}.changes table,.changes tbody,.changes tr,.changes th,.changes td{display:block;border:0;padding:.2rem 0}.changes thead{position:absolute;clip-path:inset(50%)}.changes tr{border-top:1px solid #d0d0d0;padding-block:.5rem}.changes td:empty{display:none}.changes td::before{content:attr(data-head);display:block;color:#555;font-size:.8rem}}',
    'ul{margin:0 0 1rem;padding-inline-start:1.2rem}',
    'footer{margin-top:2.5rem;color:#666;font-size:.85rem;border-top:1px solid #e2e2e2;padding-top:1rem}',
    '</style>',
    '</head>',
    '<body>',
    `<h1${autoDirAttrs(options.projectTitle, language)}>${escapeHtml(options.projectTitle)}</h1>`,
    ...(handing
      ? [`<p class="note" dir="auto">${escapeHtml(aboutLine([...(handing.who ? [outWordsFor(language).for(handing.who)] : []), momentIn(options.generatedAt, language)], language.dir))}</p>`]
      : []),
    ...(handing?.changes
      ? ['<div class="changes">', ...changesHtml(handing.changes.pages, { ...handing, language, since: handing.changes.since, linked: includedIds.has('pages') }), '</div>', `<h2>${escapeHtml(outWordsFor(language).inFolder)}</h2>`]
      : [`<p class="note">${escapeHtml(options.recipe.blurb)}</p>`]),
    // `{names}` carries the writer's own `<bdi>`-wrapped document titles, which must
    // stay UNESCAPED markup — so it is filled in AFTER `escapeHtml` runs over the
    // template's own chrome text, never before (escaping the finished HTML would turn
    // every `<bdi>` into visible text).
    options.recipe.oneFolder ? '' : `<p class="note">${escapeHtml(
      formatChromeTemplate(
        documentParts.length === 1
          ? chrome.index.madeFromOneTemplate
          : (documentParts.length > 10 && chrome.index.madeFromElevenTemplate) || chrome.index.madeFromManyTemplate,
        {
          count: localizeDigits(String(documentParts.length), language),
          date: publishGeneratedAtDisplay(options.generatedAt, language),
        },
      ),
    ).replace(
      '{names}',
      documentParts.map((part) => sheetWords(part.documentTitle, language)).join(', '),
    )}</p>`,
    // The folder-order line. Until the owner's second read (ADR 0027 addendum, round
    // two) this paragraph also explained the file- and folder-naming scheme, on Harvard
    // HMS's and SciLifeLab's README guidance — the owner ruled that an explanation
    // nobody asked for: the listing shows the names. Only the order remains.
    options.recipe.oneFolder ? '' : `<p class="note">${escapeHtml(options.recipe.folderOrder ?? chrome.index.namingRule)}</p>`,
    sections,
    held.length > 0 ? `<h2>${escapeHtml(chrome.index.notInFolderHeading)}</h2>` : '',
    held.length > 0
      ? `<p>${held.join(language.dir === 'rtl' ? '، ' : ', ')}</p>`
      : '',
    // `chrome.index.footer` is trusted markup, exactly like the naming-rule paragraph
    // above was before ADR 0101 — it carries its own `<code>` tags for the shasum/
    // Get-FileHash commands, so it is spliced in directly rather than run through
    // `escapeHtml` (which would double-escape the `&lt;file&gt;` placeholder inside it).
    `<footer><details><summary>${escapeHtml(outWordsFor(language).checks)}</summary><p>${chrome.index.footer}</p><ul>${checks.map(({ path, digest }) => `<li><code>${escapeHtml(path)}</code><br><code>${escapeHtml(digest)}</code></li>`).join('')}</ul></details></footer>`,
    '</body>',
    '</html>',
    '',
  ]
    .filter((line) => line.length > 0)
    .join('\n')
}

/* ---- the archive ------------------------------------------------------------------ */

/** One document's contribution to the folder: its assembled packet and its items. */
export interface PublishPart {
  /** The document this packet was made from, exactly as the writer named it. */
  documentTitle: string
  packet: ProductionPacket
  /** The items that were built for it, so each artifact knows its folder. */
  items: readonly PublishItem[]
  /**
   * This document's own estimated runtime in seconds (C-083, ADR 0105), computed by the
   * caller from the SAME speaking clock the chapters file uses so the two cannot
   * disagree (ADR 0042). Present only for a SPOKEN document; absent otherwise.
   */
  runtimeSeconds?: number
}

export interface PublishArchiveOptions {
  recipe: PublishRecipe
  /**
   * One per document the writer chose to hand off, in the project's own order
   * (ADR 0037 §3 — the chosen scope). One part is the whole of ADR 0027's behaviour,
   * unchanged down to the byte; several give each document its own folder.
   */
  parts: readonly PublishPart[]
  projectTitle: string
  /** A title as the first page shows it, where its numbers go out another way than typed
   *  (ADR 0257 VD-19). The folders and files keep the typed one. */
  shownTitle?: (title: string) => string
  generatedAt: string
  /**
   * The same SHA-256 the packet was assembled with — used here for a DIFFERENT digest,
   * and the difference matters.
   *
   * The engine's output manifest hashes each artifact's RECORD (its id, filename, mime
   * and content, canonicalised as JSON). That is the right thing for the engine: it is
   * what makes two packets comparable. It is the wrong thing to print on a page that
   * tells a recipient they can check a file, because `shasum -a 256 teleprompter.txt`
   * will not produce it — and a checksum nobody can reproduce is decoration.
   *
   * So the index page shows the digest of the FILE'S OWN BYTES, which is exactly what
   * `shasum`, `sha256sum` and `Get-FileHash` return. Verified against `shasum` during
   * the walkthrough that found this.
   */
  sha256(content: string | Uint8Array): string | Promise<string>
  /**
   * The packet's own delivery language (ADR 0101), for `start.html` alone —
   * the artifacts themselves are already built with whatever language `PublishContext`
   * carried when they were serialized. Absent means English, unchanged.
   */
  language?: PublishLanguage
  /** The chrome catalog resolved for `language`. Absent means the English default. */
  chrome?: PublishChrome
  /**
   * The published cap on each packaging file's field, by artifact id (ADR 0208).
   * Forwarded verbatim to the index page, which is the only thing that reads it.
   */
  caps?: Readonly<Record<string, LengthCap>>
  handing?: PublishHanding
  available?: ReadonlySet<string>
  /** It went out before on the same day, so the folder's name has the hour too. */
  again?: boolean
}

export interface PublishedArchive {
  filename: string
  mime: string
  bytes: Uint8Array
  /** The paths inside the archive, in order — what the view reports afterwards. */
  paths: readonly string[]
}

/**
 * Fold the assembled packets into the archive the writer downloads.
 *
 * Every artifact's folder comes from the recipe item that declared it; an artifact
 * nobody declared is not placed at all, which cannot happen while `buildPublishRegistry`
 * is what built the registry, and is refused rather than dropped at the root if it
 * ever does.
 *
 * WITH ONE PART this is `{project}-{date}/01-script/…` with the project's slug leading
 * every leaf name — ADR 0027's shape, dated at the root since ADR 0086. WITH SEVERAL,
 * each document takes a folder of its own and its own slug joins the leaf name after
 * the project's — because two documents in one job produce two files called
 * `{project}-shot-list.csv`, and a file that gets forwarded on its own has to say
 * which of them it is (R8's reason, applied one level down).
 */
export async function publishArchive(options: PublishArchiveOptions): Promise<PublishedArchive> {
  // The packet's own delivery language (ADR 0101) decides whether entry names are
  // BILINGUAL (ADR 0107) — absent means English, exactly as every packet shipped
  // before either ADR existed.
  const language = options.language ?? DEFAULT_PUBLISH_LANGUAGE
  const rtl = language.dir === 'rtl'
  // TWO names, on purpose (ADR 0086). `slug` is the project's own words alone — it
  // leads every LEAF filename, exactly as it always did, so a file forwarded on its
  // own still says which project it came from without repeating a date on every single
  // name. `root` is the ARCHIVE'S OWN top folder, and it alone carries today's date —
  // Netflix's own IMF naming guidance puts `[Version]_[Date]` in the folder a human
  // browses, not on every file inside it (`research/handoff-packet-naming-
  // conventions.md`) — so two hand-offs of the same project produce two folders a
  // recipient can tell apart by name alone. Both now carry `rtl`: an RTL delivery's
  // title survives Arabic-preserved (ADR 0107); an LTR delivery keeps the exact ASCII
  // slug it always produced.
  const { shownTitle = (title: string) => title } = options
  const { slug, root } = handedNames(options.recipe, options.projectTitle, options.generatedAt, rtl, options.again)
  const many = options.parts.length > 1
  const documentFolders = publishDocumentFolderNames(
    options.parts.map((part) => part.documentTitle),
  )
  const entries: ZipEntry[] = []
  const indexParts: PublishIndexPart[] = []

  // The top-level folder's own Arabic term (ADR 0107), keyed by the SAME `PublishFolder
  // .name` machinery key `folderOf` below reads — one lookup shared by every part and
  // every artifact, built once because `options.recipe.folders` does not vary per part.
  const folderArabicNameOf = new Map(options.recipe.folders.map((folder) => [folder.name, folder.arabicName]))

  // Job-scoped items are the whole job's, so they are written ONCE and only from the
  // first chosen document (ADR 0037). The brief is the only one today.
  const writtenJobArtifacts = new Set<string>()
  // In one folder the first page lists the files of one kind together, each by the page it is of.
  const flatFiles = new Map<string, PublishFile[]>()
  const jobItems: PublishItem[] = []
  const jobManifest: { id: string; filename: string; digest: string }[] = []

  for (const [index, part] of options.parts.entries()) {
    const documentFolder = many ? (documentFolders[index] ?? `document-${index + 1}`) : ''
    const ownName = documentFolders[index]!
    const prefix = documentFolder ? `${slug}-${documentFolder}` : slug
    const folderOf = new Map<string, string>()
    const subfolderOf = new Map<string, string | undefined>()
    const scopeOf = new Map<string, PublishScope>()
    // The FILE's own Arabic term(s) (ADR 0107) — for its leaf name and, separately, for
    // its subfolder (a plain string on `PublishFile`, not a `PublishFolder` object, so
    // it cannot carry `arabicName` itself and needs this sibling lookup instead).
    const fileArabicNameOf = new Map<string, string | undefined>()
    const subfolderArabicNameOf = new Map<string, string | undefined>()
    for (const item of part.items) {
      for (const file of item.files) {
        folderOf.set(file.artifactId, item.folder)
        subfolderOf.set(file.artifactId, file.subfolder)
        scopeOf.set(file.artifactId, item.scope ?? 'document')
        fileArabicNameOf.set(file.artifactId, file.arabicName)
        subfolderArabicNameOf.set(file.artifactId, file.subfolderArabicName)
      }
    }
    const manifest: { id: string; filename: string; digest: string }[] = []
    for (const artifact of part.packet.artifacts) {
      const folder = folderOf.get(artifact.id)
      if (folder === undefined) {
        throw new Error(`Artifact “${artifact.id}” is in the packet but no recipe item claims it.`)
      }
      const job = scopeOf.get(artifact.id) === 'job'
      if (job && writtenJobArtifacts.has(artifact.id)) continue
      // The leaf name is decorated BEFORE the project's slug is joined on, exactly as
      // the English path always joined the slug onto the recipe's own plain leaf name
      // (ADR 0107) — the project's slug leads every name inside the archive either way,
      // so a file forwarded on its own still says which project it belongs to (ADR
      // 0030) — and which document inside it, once there is more than one (ADR 0037). A
      // job file carries the project's slug alone, because it is not any one document's.
      const localizedFilename = localizedLeaf(artifact.filename, fileArabicNameOf.get(artifact.id), rtl)
      // In one folder a file has a plain name: what stands at its root is read by name, by a person or a
      // program, and a page's own file is called what the page is.
      const flat = options.recipe.oneFolder === true || folder === ''
      const entryName = !flat ? publishEntryFilename(job ? slug : prefix, localizedFilename) : job || folder === '' ? artifact.filename : `${ownName}${/\.[^.]+$/.exec(artifact.filename)?.[0] ?? ''}`
      // A subfolder is DATA the recipe declared for this artifact (ADR 0086), one level
      // inside its own folder — `03-deliverables/shot-list/`, never a hardcoded list.
      const subfolder = subfolderOf.get(artifact.id)
      const localizedFolder = localizedFolderSegment(folder, folderArabicNameOf.get(folder), rtl)
      const localizedSubfolder = subfolder
        ? localizedFolderSegment(subfolder, subfolderArabicNameOf.get(artifact.id), rtl)
        : undefined
      const folderPath = localizedSubfolder ? `${localizedFolder}/${localizedSubfolder}` : localizedFolder
      const path = [root, ...(documentFolder && !job && !flat ? [documentFolder] : []), ...(folderPath ? [folderPath] : []), entryName].join('/')
      if (entries.some((entry) => entry.path === path)) throw new Error(`Two files would be “${path}”.`)
      entries.push({ path, content: artifact.content })
      const line = {
        id: artifact.id,
        // The name as it lands on disk, because this is what the recipient reads beside a
        // digest they are being told to check with `shasum`.
        filename: entryName,
        // Of the bytes as they land on disk.
        digest: await options.sha256(artifact.content),
      }
      if (job) {
        writtenJobArtifacts.add(artifact.id)
        jobManifest.push(line)
      } else if (options.recipe.oneFolder) {
        const id = `${artifact.id} ${index}`
        jobManifest.push({ ...line, id })
        const item = part.items.find(({ files }) => files.some((file) => file.artifactId === artifact.id))!
        flatFiles.set(item.id, [...(flatFiles.get(item.id) ?? []), { artifactId: id, filename: entryName, note: shownTitle(part.documentTitle) }])
        if (!jobItems.some((known) => known.id === item.id)) jobItems.push(item)
      } else {
        manifest.push(line)
      }
    }
    for (const item of part.items) {
      if (item.scope !== 'job') continue
      if (!jobItems.some((known) => known.id === item.id)) jobItems.push(item)
    }
    if (options.recipe.oneFolder) continue
    indexParts.push({
      documentTitle: shownTitle(part.documentTitle),
      folder: documentFolder,
      items: part.items.filter((item) => item.scope !== 'job'),
      manifest,
      runtimeSeconds: part.runtimeSeconds,
    })
  }

  // The job's own material goes at the front of the index, under the job's name, so a
  // recipient reads "here is the brief for all of it" once rather than twice.
  if (jobItems.length > 0) {
    indexParts.unshift({
      documentTitle: shownTitle(options.projectTitle),
      job: true,
      folder: '',
      items: options.recipe.oneFolder ? options.recipe.items.flatMap((item) => jobItems.filter(({ id }) => id === item.id).map((had) => ({ ...had, files: flatFiles.get(had.id) ?? had.files }))) : jobItems,
      manifest: jobManifest,
    })
  }

  // The index goes in last, because it reports the digests of everything above it. It
  // stays at the ROOT however many documents there are: it is the one file a recipient
  // is told to open first, and one job has one front door.
  entries.push({
    path: `${root}/start.html`,
    content: publishIndexHtml({
      recipe: options.recipe,
      projectTitle: shownTitle(options.projectTitle),
      generatedAt: options.generatedAt,
      parts: indexParts,
      language: options.language,
      chrome: options.chrome,
      caps: options.caps,
      handing: options.handing,
      available: options.available,
    }),
  })
  return {
    filename: publishArchiveFilename(options.projectTitle, options.generatedAt, options.again),
    mime: ZIP_MIME,
    bytes: zipArchive(entries, options.generatedAt),
    paths: entries.map((entry) => entry.path),
  }
}
