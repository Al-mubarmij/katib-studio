import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'
import { TUTORIALS } from '@katib/packs'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { buildMenus, commandLabel, resolveCommands, type CommandContext } from './commands'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * THE VOCABULARY GUARD — one word, one thing.
 *
 * ── WHY IT IS A TABLE AND NOT A WORD ────────────────────────────────────────────
 *
 * This began in N3 (ADR 0030) as the SHORT-language guard, and it was written for one
 * word: `reel`. It did its job perfectly and it could never have done any other, because
 * the word was baked into a constant. So when N9 added a Format called **Thread** while
 * the Inspector already had a per-section lane feature called **Threads**, nothing
 * stopped it — the guard was not looking, and could not have been asked to.
 *
 * That is the root, and this is the fix: the reserved words are DATA. Each row names the
 * word, the ONE meaning it is allowed to carry, and where that meaning legitimately
 * lives. Reserving another word is adding a row. A second meaning for a word already in
 * the table fails the build, with the first meaning quoted back at whoever wrote it.
 *
 * ── HOW IT LOOKS, AND WHY IT IS NOT A GREP ─────────────────────────────────────
 *
 * A grep cannot tell a writer-facing sentence from `section.reel`, `edit.toggleReel` or
 * `ed-thread-input`, all of which are ids that MUST NOT change — every document on disk
 * carries `reel` and `threads`, and both renames are label-only. So the sources are
 * PARSED, and only the nodes a writer can actually read are examined:
 *
 *   · string literals and template literals (menu labels, aria-labels, empty states)
 *   · JSX text (the words between the tags)
 *
 * Identifiers, property names, import paths and comments are left alone, because none of
 * them reaches a writer.
 *
 * ── THE TWO SHAPES A ROW CAN TAKE ──────────────────────────────────────────────
 *
 * A word can be reserved in two different ways, and the difference is the point.
 *
 *  · **`reel` has NO writer-facing meaning at all.** The writer's word is "Short"; `reel`
 *    survives only as a stored id. So its row declares literals and class names, and any
 *    other appearance is a defect.
 *  · **`thread` HAS one, and it is the Format** — a series of connected social posts
 *    (ADR 0038). Banning the word outright would be wrong, because the studio genuinely
 *    ships a Format called Thread. What the row does instead is say WHERE that meaning
 *    lives: the pack that declares the Format, and the Help pages that describe formats
 *    to a writer. Everywhere else — above all the editor's own chrome, where both
 *    meanings would otherwise meet on one screen — the word is refused.
 *
 * The honest limit of the second shape: it trusts the packs and Help not to reintroduce
 * the other meaning. That is a much smaller surface than the whole studio, and it is the
 * surface where the Format's real name has to be writable.
 *
 * ── AND ONE WORD WHOSE RULE IS ITS GRAMMAR ─────────────────────────────────────
 *
 * `youtube` is the third case, added when the project type was relabelled "YouTube video"
 * (ADR 0049). Its rule is not only WHERE the word may appear but HOW: the platform name
 * is licensed as an ADJECTIVE on a medium and refused as a bare noun, which is Google's
 * own published trademark rule and, per the corpus survey, what every tool that ships a
 * platform-named template actually does. So the ban carries a lookahead rather than a
 * home list alone — and it has to, because the type label is read wherever a project's
 * kind is shown (the New project window's rows, a project's row in the library), which no
 * home regex ever could list.
 *
 * The registry is checked separately, because a command label is COMPUTED — a function
 * of the context — so no amount of source scanning would see the string a writer reads
 * in the Edit menu.
 *
 * ── ONE WORD CHECKED AND DELIBERATELY NOT RESERVED ─────────────────────────────
 *
 * **`term`**, checked 2026-09-04 when Names and terms was built (ADR 0186). It is a
 * writer-facing field label in exactly one place — the Pronunciation list's own column
 * (ADR 0073) — and the new feature never uses it as a field label at all: its fields are
 * "Word or name" and "What it is", and the word appears only inside the class name
 * "Names and terms", on a project root view that never shares a screen with that column.
 * A row here would have had to license both meanings, which reserves nothing. Recorded
 * so the check is not re-run from scratch, and so a future surface that wants a bare
 * "Term" label reads this paragraph first.
 */

interface ReservedWord {
  /** The word itself, for the failure message. */
  word: string
  /** The ONE thing it means to a writer — quoted back when a second meaning appears. */
  means: string
  /** Matched against writer-facing text. */
  banned: RegExp
  /**
   * WHOLE literals that legitimately are the word — every one an id a rename keeps: the
   * registry's stable command and lens identities, a timeline lane, a section field, and
   * the archive-field path a `.ktb` validation error names (which must match the STORED
   * field, not the writer's word for it).
   */
  literals: Set<string>
  /**
   * CLASS NAMES that carry the word, checked token by token so a `className` holding
   * three classes does not need every combination listed.
   */
  classes: Set<string>
  /**
   * Paths (repo-relative) where this word's ONE meaning may be written out in full. Empty
   * means the word has no writer-facing meaning anywhere.
   */
  homes: RegExp[]
}

const RESERVED: ReservedWord[] = [
  {
    word: 'reel',
    means: 'the kind of post Instagram calls so, in a Campaign alone (ADR 0258); a short cut from a video is a "Short" (ADR 0030)',
    banned: /\breels?\b/i,
    literals: new Set(['edit.toggleReel', 'view.lens.reels', 'reels', 'reel', '.reel', 'instagram-reel']),
    classes: new Set([
      'ed-reel-chip', 'ed-reel-val', 'ed-reel-toggle', 'ed-reels',
      'ed-reels-head', 'ed-reels-readout', 'ed-reels-clip', 'ed-reels-heading',
      'ed-reels-title', 'ed-reels-clock', 'ed-reels-position', 'ed-reels-open',
      'ed-reels-body', 'ed-reels-none',
    ]),
    homes: [
      // The kinds of post, the Campaign's page of Help, and its tutorial's own reel.
      /^packages\/packs\/src\/(posts|postingSheet|campaignHelp|tutorialCampaign\/\w+)\.ts$/,
    ],
  },
  {
    word: 'thread',
    means: 'the Thread FORMAT — a series of connected social posts (ADR 0038)',
    banned: /\bthreads?\b/i,
    // The per-section lane that used to own this word is now "Keywords" (ADR 0039); every
    // id below is what that label-only rename deliberately left alone.
    literals: new Set([
      'format.thread',
      'threads',
      'thread',
      // The archive-field path a `.ktb` validation error names: it must match the STORED
      // field, not the writer's word for it.
      '.threads',
      // The head of the datalist id template in the Inspector's keyword field.
      'ed-threads-',
      // A craft beat's stored id. Its writer-facing NAME moved to "The second line";
      // the id stays, because `doc.beatSheet` holds these and a beat a writer has
      // already ticked must keep its identity.
      'second-thread',
    ]),
    classes: new Set([
      'ed-threads', 'ed-thread', 'ed-thread-label', 'ed-thread-remove', 'ed-thread-add',
      'ed-thread-input', 'ed-thread-plus',
    ]),
    homes: [
      // The Format's own record: its label, and the conventions on its slots.
      /^packages\/packs\//,
      // The pages that describe the formats to a writer.
      /^apps\/studio\/src\/pages\/help\//,
    ],
  },
  {
    word: 'pile',
    means: 'the examples a count asks its question of (ADR 0261)',
    banned: /\bpiles?\b/i,
    literals: new Set(['piles', 'pile']),
    classes: new Set(['count-pile', 'count-side__pile']),
    // Find in project names the places a count writes in.
    homes: [/^packages\/packs\/src\/count\.ts$/, /^apps\/studio\/src\/pages\/editor\/count\//, /^apps\/studio\/src\/pages\/editor\/find\/placeRows\.ts$/],
  },
  {
    word: 'youtube',
    means:
      'the PLATFORM — bare "YouTube" is the publishing DESTINATION the Packaging node ' +
      'reads its limits from (packagingProfiles.ts, ADR 0024). Everywhere else the name ' +
      'is an adjective on a medium, as in the "YouTube video" project type (ADR 0049)',
    /**
     * Bare "YouTube" only. `(?!\s+video)` is the licensed adjective form passing through:
     * it is what lets the project type's label survive the registry check below, where a
     * command label is COMPUTED and no home list applies.
     *
     * Two honest limits, stated rather than papered over. It cannot see CAPITALISATION —
     * every row's ban is case-insensitive by design, so "Youtube" reads as correct here;
     * and it does not know "YT", which would cost more false positives than it is worth.
     * The exact spelling is recorded in `means` above and in the corpus entry
     * `docs/studio/research/platform-names-and-trademarks.md`.
     */
    banned: /\byoutube\b(?!\s+video)/i,
    // The stored packaging-profile id. Never renamed: it is what a project's TYPE names,
    // and what an archive on disk carries.
    literals: new Set(['packaging.youtube']),
    classes: new Set([]),
    homes: [
      // The destination's own record — its label, its limits, and every `limitSource`
      // that quotes YouTube's Help by name.
      /^packages\/packs\//,
      // The pages that explain Packaging and the project types to a writer.
      /^apps\/studio\/src\/pages\/help\//,
    ],
  },
  {
    word: 'exposure',
    means:
      "the Shelf's footage-coverage Timeline lane — a 1-D bar over the video's own " +
      'estimated runtime, showing which passages have footage marked and where the ' +
      'gaps are (P7 Feature B, ADR 0095)',
    // Deliberately NOT "coverage": that word is already the Findings check for empty and
    // short sections (`findCoverage`), and it named the sections-linked-to-a-source lens
    // until the Outline took that in (ADR 0250) — a genuinely different fact. "Exposure" is the corpus's own settled name
    // (`research/coverage-and-exposure-views.md`) and, checked here, collides with
    // nothing else shipped.
    banned: /\bexposures?\b/i,
    // The stored `TimelineLane` id, wherever it is written as a plain string: the union
    // member (`packages/core/src/types.ts`), the Format's own declaration
    // (`packages/packs/src/formats.ts`), and the lane registry's own key.
    literals: new Set(['exposure']),
    classes: new Set(['ed-exposure-bar', 'ed-exposure-segment', 'ed-exposure-caption']),
    homes: [
      // The lane's own title, written out once for a reader (`timelineCards.ts`), and the two
      // files that draw the lane: the desk's Shelf and a phone's Review writing (P2D).
      /^apps\/studio\/src\/pages\/editor\/timelineCards\.ts$/,
      /^apps\/studio\/src\/pages\/editor\/TimelineLanes\.tsx$/,
      /^apps\/studio\/src\/pages\/phone\/reviewSheet\.tsx$/,
    ],
  },
  {
    word: 'emphasis',
    means:
      'the DELIVERY mark for a word or phrase the reader should stress aloud on a ' +
      'spoken script (ADR 0091, delivery-marks family piece 1 of 3) — always said as ' +
      '"Emphasis mark", never the bare word, which stays a Help-search synonym for the ' +
      'bold/italic/underline/strikethrough/highlight/colour FORMATTING page',
    // The real collision this row exists for (P7 grounding, 2026-08-23): `helpContent.ts`
    // already lists bare "emphasis" as a search keyword for the formatting-marks page —
    // a DIFFERENT meaning (a synonym for "styled text" in general) from the new mark's
    // own name. The `(?!\s+mark)` lookahead is the SAME technique the `youtube` row uses
    // for "YouTube video": the bare noun is refused everywhere except its one keyword
    // home, and the qualified form — "Emphasis mark" — passes through unbanned anywhere,
    // because that is the writer-facing label itself (`commandFacts.ts`) and command
    // labels get NO home exception at all (see the registry check below).
    banned: /\bemphasis\b(?!\s+mark)/i,
    // The stored `TextMarkKind`/command-id literals a rename would have to keep: the
    // union member and array entry (`packages/core/src/textMarks.ts`), the ProseMirror
    // mark name (`schema.ts`), and the Edit-menu/context-menu command id.
    literals: new Set(['emphasis', 'edit.mark.emphasis']),
    classes: new Set(['w-mark-emphasis', 'pc-format-btn--emphasis']),
    homes: [
      // The one place the bare word survives: the FORMATTING page's own pre-existing
      // search keyword, and the same page's new paragraph about the mark itself.
      /^apps\/studio\/src\/pages\/help\/helpContent\.ts$/,
    ],
  },
  {
    word: 'backup',
    means:
      'the AUTOMATIC safety copy the studio writes on its own, with each explicit ' +
      'Save, to a folder the writer chose (ADR 0115) — distinct from Save itself ' +
      '(the durable checkpoint, ADR 0011) and from "Download a copy (.ktb)…" ' +
      '(the manual, on-demand export a writer runs by hand)',
    // A plain descriptive word, not a capitalised product noun (the spec's own open
    // decision, resolved this pass: "backup" stays lowercase and informal, matching
    // how the pane's PRE-EXISTING crash-net prose already used it before this
    // feature existed). No row existed for it before this unit (confirmed by a
    // direct grep) — the studio's OWN crash-recovery net already says "crash
    // backup" everywhere (`PreferencesWindow.tsx`'s "The studio backs up in
    // between", `helpContent.ts`'s "a crash backup is kept in the background"),
    // and that is a DIFFERENT thing from this new automatic-folder feature — so the
    // bare word is refused everywhere except the files that explain or implement
    // either sense, exactly the `emphasis` row's own shape one entry up.
    banned: /\bbackups?\b/i,
    // `crashBackup.ts`'s own localStorage key prefix — a stored id, predating this
    // row and this feature, never read by a writer.
    literals: new Set<string>(['katib.backup.']),
    classes: new Set<string>(),
    homes: [
      // The engine and its own state (the connection status, the chooser, the
      // reminder notice, the `file.backupNow` command and its menu group).
      /^apps\/studio\/src\/features\/session\/StudioProvider\.tsx$/,
      /^apps\/studio\/src\/shared\/persistence\/backupFolderStore\.ts$/,
      /^apps\/studio\/src\/app\/commands\.ts$/,
      // The Preferences ▸ Backups pane — both senses (the crash net's own
      // pre-existing prose, and this unit's new live facts) are explained here; on a
      // phone, the same pane's facts (ADR 0247 P1E).
      /^apps\/studio\/src\/pages\/preferences\/(Phone)?PreferencesWindow\.tsx$/,
      /^apps\/studio\/src\/pages\/preferences\/backupFacts\.ts$/,
      // The Saving/history/backups Help page — same dual-sense reason.
      /^apps\/studio\/src\/pages\/help\/helpContent\.ts$/,
    ],
  },
  {
    word: 'teaser',
    means:
      'the TEASER POST deliverable — the photo and caption a creator posts to announce ' +
      'an episode before it airs (ADR 0144), always said as "Teaser post"',
    // Checked before the row was written: `grep -rni teaser apps/studio/src packages/*/src`
    // found ZERO occurrences at HEAD, so this word arrives free of any second sense.
    banned: /\bteasers?\b/i,
    // The stored node id, and the two undo-coalescing keys that name the field being
    // typed into. Never renamed: a document's Deliverables tree names the first, and
    // the other two only ever reach the undo stack.
    literals: new Set([
      'deliverable.teaser',
      'deliverables:teaser:picture',
      'deliverables:teaser:caption',
      // The kind of text it is, and the stored field it is read at, for Find in project.
      'teaser',
      // The archive-field path a `.ktb` validation error names — it must match the
      // STORED field, not the writer's word for it (the `thread` row's `.threads`).
      '.teaser',
      // The packet's own artifact id (ADR 0144 addendum, §A19) — never read by a
      // writer, exactly like the deliverable node id above it.
      'publish.deliverables.teaser',
    ]),
    // `dl-teaser` alone trips the ban and is licensed here. Its BEM children
    // (`dl-teaser__premiere`) never do: an underscore is a word character, so `\b`
    // never closes after "teaser" — stated because the difference is not obvious.
    classes: new Set(['dl-teaser']),
    homes: [
      // The node's own record — its label and its blurb.
      /^packages\/packs\//,
      // The page that explains the deliverable to a writer.
      /^apps\/studio\/src\/pages\/help\//,
      // Find in project says that a place stands in it, by its name.
      /^apps\/studio\/src\/pages\/editor\/find\/placeRows\.ts$/,
    ],
  },
  {
    word: 'premiere',
    means:
      'the DESTINATION\'s scheduled-start moment — when the video goes live and its ' +
      'page starts counting down (ADR 0144), always said as "Premiere time", never the ' +
      'bare noun. The film-editing application is a DIFFERENT thing and is written by ' +
      'its full product name, "Premiere Pro", which this row lets through',
    /**
     * The real collision this row exists for, found by grep before the field was
     * designed: `helpContent.ts` already said "Premiere's marker colours" — Adobe's
     * editing app, a genuinely different meaning from a scheduled premiere. Rather
     * than license two senses, that one sentence now names the product in full
     * ("Premiere Pro"), and the `(?!\s+pro)` lookahead is what lets it through —
     * exactly the technique the `youtube` row uses for the licensed "YouTube video"
     * adjective form, and the `emphasis` row for "Emphasis mark".
     */
    banned: /\bpremieres?\b(?!\s+pro)/i,
    // The stored packaging field and the ids built from it — the undo-coalescing key
    // and the two `aria-*` targets, none of which a writer ever reads. The bare
    // `'premiere'` is the phone screen's own `Screen` union discriminant (ADR 0247
    // P3C) — a `kind` value and a React `key`/`htmlFor` pair, read by no one; its
    // field's two ids are the phone's own, one component of one screen (ADR 0046).
    literals: new Set([
      'premiereAt',
      'packaging:premiereAt',
      'pk-premiere-label',
      'pk-premiere-source',
      'premiere',
      'pk-phone-premiere',
      'pk-phone-premiere-note',
    ]),
    classes: new Set(['pk-premiere']),
    homes: [
      // The destination's own record: the field's label, what it is, and the Help
      // sentence it is quoted from.
      /^packages\/packs\//,
      // The pages that explain the field and the teaser to a writer.
      /^apps\/studio\/src\/pages\/help\//,
      // The teaser packet file itself (ADR 0144 addendum, §A19) reads the premiere
      // moment back, in the same "Premiere time" words the teaser page already
      // reads it back in.
      /^packages\/core\/src\/publishChrome\.ts$/,
    ],
  },
  {
    word: 'campaign',
    means:
      'the CAMPAIGN — the project type: one message, and every asset cut from it, handed ' +
      'over as one copy deck (ADR 0158). The second production kind the studio ships, and ' +
      'the first that is not a video',
    /**
     * The Thread shape: the word HAS one writer-facing meaning and the studio genuinely
     * ships it, so the row says WHERE that meaning may be written rather than banning the
     * word outright. Checked before the row was written — parsing every writer-facing
     * string and JSX text node in `apps/studio/src` and `packages` for `/\bcampaigns?\b/i`
     * found the word ONLY in the packs that declare the type and in the Help page that
     * explains the project types. It arrives free of any second sense.
     *
     * The one to watch: an advertising "campaign" is also a marketing SCHEDULE — a run of
     * dated sends. The studio means neither a schedule nor a calendar; it means the WORK,
     * the writing and the assets cut from it. If a scheduling feature ever arrives it
     * needs its own word, and this row is what will stop it taking this one.
     */
    banned: /\bcampaigns?\b/i,
    // The stored ids outside the packs that carry the word: the artifact ids of the deck's
    // options file (ADR 0194) and of `calendar.csv` (ADR 0258). They name the campaign's own
    // recipe, a rename would have to keep them, and no writer ever reads them.
    // The Campaign's tutorial is a command by its type's name, as the video's is.
    literals: new Set<string>(['help.tutorial.campaign', 'publish.campaign.options', 'publish.campaign.calendar', 'publish.campaign.slides-html', 'publish.campaign.slides-docx', 'publish.campaign.films-html', 'publish.campaign.films-docx', 'publish.campaign.posts-html', 'publish.campaign.replies-html', 'publish.campaign.replies-csv', 'publish.campaign.creator-html', 'publish.campaign.creator-docx']),
    classes: new Set<string>(),
    homes: [
      // The type's, the brief's and the recipe's own records — labels, blurbs and hints.
      /^packages\/packs\//,
      // The page that explains the project types to a writer.
      /^apps\/studio\/src\/pages\/help\//,
    ],
  },
  {
    word: 'sequence',
    means:
      'the SEQUENCE — the order a job\'s emails are meant to be read in, how far apart ' +
      'they go, and why each one is there (ADR 0205). A plan the writer hands over: it ' +
      'sends nothing, and shows the day an email has (ADR 0259)',
    /**
     * The `campaign` row above set this one up. It warned that an advertising campaign
     * is also a marketing SCHEDULE, that the studio means neither a schedule nor a
     * calendar, and that "if a scheduling feature ever arrives it needs its own word".
     * This is that word, and it arrives carrying the same refusal: roadmap M13 calls the
     * feature a "send calendar", and what shipped is deliberately not called one,
     * because there is nothing dated and nothing sent (ADR 0205).
     *
     * Checked before the row was written: parsing every writer-facing string and JSX
     * text node in `apps/studio/src` and `packages` for `/\bsequences?\b/i` found the
     * word only in the three files below, all added by the unit that coined it. It
     * arrives free of any second sense.
     */
    banned: /\bsequences?\b/i,
    // Ids and keys, none of which a writer ever reads: the root-node and view id, the
    // profile's own id, and the undo-coalescing key the provider stamps an edit with.
    literals: new Set(['sequence', 'sequence.email', 'sequence:']),
    classes: new Set<string>(),
    homes: [
      // What a Campaign sends, in Help (ADR 0259 point 11).
      /^packages\/packs\/src\/campaignHelp\.ts$/,
      // The node's own name in the tree, and the view's own title and empty line.
      /^apps\/studio\/src\/pages\/editor\/projectTreeModel\.ts$/,
      /^apps\/studio\/src\/pages\/editor\/ProjectNodeView\.tsx$/,
      /^apps\/studio\/src\/pages\/editor\/sequence\//,
    ],
  },
  {
    word: 'message',
    means:
      'the MESSAGE — the Format a campaign is written in, and the one document every ' +
      'asset in that campaign is cut from (ADR 0158)',
    /**
     * The same shape, and the reason it needs saying out loud: `message` is one of the
     * most common identifiers in this codebase — `err.message`, a check's `message`, a
     * notice's `message`. NONE of those reaches a writer, and the guard PARSES rather
     * than greps, so none of them is examined (see the header). What the parse DID find
     * across `apps/studio/src` and `packages` is thirteen writer-facing strings, every
     * one of them in the packs: the Format's own label, the type's blurb, the recipe's
     * note, and the `key-message` brief-field id the video type has carried since ADR
     * 0026. All are licensed by the first home below.
     *
     * The collision this row exists to prevent is the near one, not a far one: the brief
     * already asks for the single-minded proposition, and if its field were ever
     * RELABELLED from "The one idea" to "Key message" the writer would meet two Messages
     * on one screen — the brief's and the Format's. That is the Thread/Threads failure
     * (see the header) waiting to happen again, and this row is what refuses it.
     */
    banned: /\bmessages?\b/i,
    literals: new Set<string>(),
    classes: new Set<string>(),
    homes: [
      // The Format's own record, the type's blurb, the recipe's note, the brief field id.
      /^packages\/packs\//,
      // The page that explains the formats and the project types to a writer.
      /^apps\/studio\/src\/pages\/help\//,
      // "1 message", what a phone message is charged as, said only beside its count (ADR 0259 point 11).
      /^apps\/studio\/src\/pages\/editor\/sent\/message\.ts$/,
      // The phone messages of a folder that goes out, each a row of one sheet (ADR 0259 point 9).
      /^packages\/core\/src\/folderWords\.ts$/,
      /^apps\/studio\/src\/pages\/editor\/publish\/jobFiles\.ts$/,
    ],
  },
  {
    word: 'copy deck',
    means:
      'the COPY DECK — what a Campaign hands over: every piece of copy for the campaign ' +
      'in one folder, ready to approve and to build from (ADR 0158). The trade\'s own ' +
      'word for the ARTIFACT. It is not the project type — that is the Campaign — and ' +
      'the distinction is deliberate: a deck is the thing you hand someone, a campaign ' +
      'is the work that produces it',
    /**
     * The two-word phrase only. Bare "copy" is NOT reserved and must not be: the studio
     * already says "Download a copy", "a copy of the whole project", "copy to clipboard",
     * and every one of those is the ordinary English word doing ordinary work. Checked
     * before this row was written — `grep -rniE 'copy deck'` over both source trees found
     * ZERO occurrences at HEAD, so the phrase arrives free of any second sense.
     */
    banned: /\bcopy\s+decks?\b/i,
    // The folder name is hyphenated (`01-copy-deck`) and never matches a ban that
    // requires whitespace, so no literal is listed: one here would claim a collision
    // that cannot happen.
    literals: new Set<string>(),
    classes: new Set<string>(),
    homes: [
      // The recipe's own record — its label, its folder label, its blurb.
      /^packages\/packs\//,
      // The page that explains the project types to a writer.
      /^apps\/studio\/src\/pages\/help\//,
    ],
  },
  {
    word: 'beat',
    means:
      'the HELD BEAT — writer-declared measured silence tied to a Section (ADR 0017) ' +
      '— always said as "Held Beat"/"Held Beats", never the bare word. The studio\'s ' +
      'OLDER sense, a dramatic story-beat (the 15-beat sheet, a role label like ' +
      '"Payoff beat"), predates this row and is a genuinely different thing — the same ' +
      'dual-sense shape the "backup" row above takes, not a second meaning for the same one',
    /**
     * Found by the row 49 build (canvas badge, `.pc-held-beat`): the bare word was never
     * reserved, so nothing stopped a THIRD sense arriving beside Craft's `doc.beatSheet`
     * beats and the new Held Beat once the canvas started saying "Held Beat" out loud.
     * The lookbehind is the mirror image of the `emphasis`/`premiere` rows' lookahead —
     * here the qualifier ("Held") comes BEFORE the word, not after, so "Held Beat(s)"
     * passes everywhere unrestricted and only the bare noun is checked against a home.
     * `[ -]` covers both the writer-facing space ("Held Beat") and the stored-id hyphen
     * ("held-beats", "held-beat-integrity") with one alternation, fixed-width either way.
     */
    banned: /(?<!held[ -])\bbeats?\b/i,
    // Stored ids and an internal state tag a rename would have to keep: the craft
    // template's own id (`craft.ts`, compared again in `CraftTab.tsx`) and the Held
    // Beats card's own removal-focus discriminant (`{ kind: 'beat' }`, never shown to a
    // writer). The Format's timeline-lane id and the `.ktb` validation field name both
    // start with "held-"/"held beat" already, so the lookbehind above clears them
    // without a literal.
    literals: new Set(['beat-sheet', 'beat']),
    // The craft beat sheet's own pre-existing classes (`CraftTab.tsx`) — untouched by
    // this row, and technical rather than writer-facing.
    classes: new Set([
      'ed-craft-beat', 'ed-craft-beats', 'ed-craft-beat-label', 'ed-craft-beat-box',
      'ed-craft-beat-body', 'ed-craft-beat-name', 'ed-craft-beat-at', 'ed-craft-beat-note',
    ]),
    homes: [
      // The craft beat sheet's own record: the ids and the ops in `craft.ts`, and the
      // names, notes and positions a writer reads in `craftCatalogue.ts` — one sheet in
      // two modules so the words travel with the drawer (ADR 0187 §9).
      /^packages\/core\/src\/craft\.ts$/,
      /^packages\/core\/src\/craftCatalogue\.ts$/,
      // The Format's own role labels/hints that use the older sense ("Payoff beat") and the
      // shot-list deliverable's own blurb ("a section can have as many rows as it has
      // beats").
      /^packages\/packs\//,
      // The page that explains both senses to a writer.
      /^apps\/studio\/src\/pages\/help\/helpContent\.ts$/,
    ],
  },
]

/**
 * Is this literal technical rather than something a writer reads?
 *
 * Whole-literal ids first, then the token rule: a `className` is technical when every one
 * of its words that trips the ban is a known class. That is deliberately strict — "Mark
 * for reel" tokenises to a bare `reel`, which is NOT a class, so it fails, while
 * `"w-value ed-insp-val ed-reel-val"` passes on its one offending token.
 */
function isTechnical(reserved: ReservedWord, value: string): boolean {
  const trimmed = value.trim()
  if (reserved.literals.has(trimmed)) return true
  const offending = trimmed.split(/\s+/).filter((word) => reserved.banned.test(word))
  return offending.length > 0 && offending.every((word) => reserved.classes.has(word))
}

/** Is this file one of the places this word's single meaning may be written in full? */
function isHome(reserved: ReservedWord, relativePath: string): boolean {
  const posix = relativePath.split('\\').join('/')
  return reserved.homes.some((home) => home.test(posix))
}

/** The trees whose writer-facing words this guard covers. */
const ROOTS = ['apps/studio/src', 'packages/core/src', 'packages/packs/src', 'packages/ui/src']

function repoRoot(): string {
  // Vitest runs with `apps/studio` as its root; the repo is two levels up.
  return resolve(process.cwd(), '../..')
}

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full))
      continue
    }
    if (!/\.tsx?$/.test(entry)) continue
    // A test's own words are not writer-facing, and this file names the banned word
    // on purpose.
    if (/\.(test|spec)\.tsx?$/.test(entry)) continue
    // X's list of domains and its published cases (ADR 0258): somebody else's data, which nobody reads.
    if (entry === 'xCountDomains.ts' || entry === 'xCount.published.ts') continue
    out.push(full)
  }
  return out
}

interface Offence {
  file: string
  line: number
  text: string
  word: string
}

/** Every string, template and JSX-text node in one file — the words, and nothing else. */
function writerFacingStrings(file: string, relativePath: string): Offence[] {
  const text = readFileSync(file, 'utf8')
  // The script kind must follow the EXTENSION. Parsing a `.ts` file as TSX reads its
  // generic arrow functions as JSX tags, and everything after the first one is
  // mis-parsed into one enormous "string" — which is exactly how this guard first
  // reported chunks of `ktb.ts`'s source as writer-facing words.
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const found: Offence[] = []

  const record = (node: ts.Node, value: string): void => {
    for (const reserved of RESERVED) {
      if (!reserved.banned.test(value)) continue
      if (isTechnical(reserved, value)) continue
      // The word's meaning has a home, and this is it — the Format's own record, or the
      // page that explains formats to a writer.
      if (isHome(reserved, relativePath)) continue
      const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
      found.push({ file, line: line + 1, text: value.trim(), word: reserved.word })
    }
  }

  const walk = (node: ts.Node): void => {
    // An import path is a module name, never a sentence.
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      record(node, node.text)
    } else if (ts.isTemplateExpression(node)) {
      // Only the literal chunks — the ${...} holes are values, not words.
      record(node, node.head.text)
      for (const span of node.templateSpans) record(span, span.literal.text)
    } else if (ts.isJsxText(node)) {
      record(node, node.text)
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

describe('one word, one thing (ADR 0030; ADR 0039)', () => {
  it('no writer-facing string carries a reserved word outside its one meaning', () => {
    const root = repoRoot()
    const offences: Offence[] = []
    for (const relativeRoot of ROOTS) {
      for (const file of sourceFiles(join(root, relativeRoot))) {
        offences.push(...writerFacingStrings(file, relative(root, file)))
      }
    }
    // The failure names the file, the line, the exact words AND the meaning the word is
    // already spoken for — so whoever tripped it reads the collision rather than
    // re-deriving it.
    const meaning = new Map(RESERVED.map((r) => [r.word, r.means]))
    expect(
      offences.map(
        (o) =>
          `${relative(root, o.file)}:${o.line} — ${JSON.stringify(o.text)} · "${o.word}" already means ${meaning.get(o.word)}`,
      ),
    ).toEqual([])
  })

  it('reserves every word exactly once, so the table cannot itself hold a collision', () => {
    // The guard that guards the guard: two rows claiming one word would make the failure
    // message a coin toss, and would mean the table had the very defect it exists to stop.
    const words = RESERVED.map((r) => r.word)
    expect(words).toEqual([...new Set(words)])
    for (const reserved of RESERVED) expect(reserved.means.length).toBeGreaterThan(0)
  })

  it('would actually catch a writer-facing "Reel" anywhere but on Instagram\'s own kind', () => {
    // A guard nobody has seen fail is a guard nobody knows works. This proves the two
    // halves of the rule at once: the sentence is caught, and the id beside it is not.
    const reel = RESERVED.find((r) => r.word === 'reel')!
    expect(reel.banned.test('Mark for reel')).toBe(true)
    expect(reel.banned.test('Reels')).toBe(true)
    expect(reel.banned.test('Nothing marked for reels yet')).toBe(true)
    expect(reel.banned.test('Mark as a Short')).toBe(false)
    // Identifiers survive `\b` on their own, which is why the allowlist is short.
    expect(reel.banned.test('toggleReel')).toBe(false)
    expect(reel.banned.test('reelSections')).toBe(false)
    // These do NOT survive it, which is exactly why they are named in the allowlist.
    expect(reel.banned.test('ed-reel-chip')).toBe(true)
    expect(isTechnical(reel, 'w-value ed-insp-val ed-reel-val')).toBe(true)
    expect(isTechnical(reel, 'view.lens.reels')).toBe(true)
    expect(isTechnical(reel, 'Mark for reel')).toBe(false)
    expect(isTechnical(reel, 'ed-reel-chip nothing marked for reels yet')).toBe(false)
    // Its one meaning is Instagram's kind of post, which a Campaign has and a video never does.
    expect(isHome(reel, 'packages/packs/src/posts.ts')).toBe(true)
    for (const elsewhere of ['packages/packs/src/formats.ts', 'packages/packs/src/projectTypes.ts', 'packages/packs/src/campaignFormats.ts', 'apps/studio/src/pages/help/helpContent.ts', 'apps/studio/src/pages/editor/calendar/CalendarView.tsx']) expect(isHome(reel, elsewhere), elsewhere).toBe(false)
  })

  it('would catch the lane word coming back, while letting the FORMAT keep its name', () => {
    // This is the collision N9 shipped and ADR 0039 closed: the Inspector's per-section
    // lane said "Threads" while the new Format was called "Thread".
    const thread = RESERVED.find((r) => r.word === 'thread')!
    expect(thread.banned.test('+ thread')).toBe(true)
    expect(thread.banned.test('No thread tags yet.')).toBe(true)
    expect(thread.banned.test('Add a thread to Hook')).toBe(true)
    // The ids the label-only rename kept.
    expect(isTechnical(thread, 'ed-thread-input')).toBe(true)
    expect(isTechnical(thread, 'format.thread')).toBe(true)
    // And the Format's own name, in the two places its meaning lives — and nowhere else.
    expect(isHome(thread, 'packages/packs/src/formats.ts')).toBe(true)
    expect(isHome(thread, 'apps/studio/src/pages/help/helpContent.ts')).toBe(true)
    expect(isHome(thread, 'apps/studio/src/pages/editor/InspectorTab.tsx')).toBe(false)
    expect(isHome(thread, 'apps/studio/src/pages/editor/TimelineLanes.tsx')).toBe(false)
  })

  it('lets "YouTube video" through as the type label while refusing the bare platform', () => {
    // The rename that added this row (ADR 0049): the project type is "YouTube video", and
    // bare "YouTube" stays the Packaging destination's own name. Both halves proved here,
    // because a row whose ban were slightly wrong would either block the new label
    // everywhere or reserve nothing at all.
    const youtube = RESERVED.find((r) => r.word === 'youtube')!
    // The licensed adjective form — the project type's label, and any sentence using it.
    expect(youtube.banned.test('YouTube video')).toBe(false)
    expect(youtube.banned.test('A YouTube video project holds exactly one Script')).toBe(false)
    expect(youtube.banned.test('New project: YouTube video')).toBe(false)
    // The bare noun — refused outside the destination's own record.
    expect(youtube.banned.test('YouTube')).toBe(true)
    expect(youtube.banned.test('Published to YouTube')).toBe(true)
    expect(youtube.banned.test('YouTube’s limit is 100')).toBe(true)
    // A sentence that uses the adjective AND the bare noun is still caught on the bare one.
    expect(youtube.banned.test('Your YouTube video, ready for YouTube')).toBe(true)
    // The stored id a rename keeps.
    expect(isTechnical(youtube, 'packaging.youtube')).toBe(true)
    // Where the bare name belongs, and where it does not.
    expect(isHome(youtube, 'packages/packs/src/packagingProfiles.ts')).toBe(true)
    expect(isHome(youtube, 'apps/studio/src/pages/help/helpContent.ts')).toBe(true)
    expect(isHome(youtube, 'apps/studio/src/pages/editor/packaging/CharacterCount.tsx')).toBe(false)
  })

  it('keeps the two announcement words apart from the film editor and from each other', () => {
    // ADR 0144's two new words. The interesting half is `premiere`, because a real
    // second meaning was already shipped: `helpContent.ts` said "Premiere's marker
    // colours", meaning Adobe's editing application. That sentence now names the
    // product in full, and the row licenses only that full form.
    const premiere = RESERVED.find((r) => r.word === 'premiere')!
    expect(premiere.banned.test('Premiere time')).toBe(true)
    expect(premiere.banned.test('When the premiere starts')).toBe(true)
    expect(premiere.banned.test('Premieres this Friday')).toBe(true)
    // The application, by its full product name — the one licensed form.
    expect(premiere.banned.test('the way Premiere Pro’s marker colours do')).toBe(false)
    expect(premiere.banned.test('Premiere Pro')).toBe(false)
    // The stored field and the ids built from it.
    expect(isTechnical(premiere, 'premiereAt')).toBe(true)
    expect(isTechnical(premiere, 'packaging:premiereAt')).toBe(true)
    expect(isTechnical(premiere, 'ed-input ed-input--well pk-premiere')).toBe(true)
    expect(isTechnical(premiere, 'When the premiere starts')).toBe(false)
    // The destination's own record, and the page that explains it. Nowhere else.
    expect(isHome(premiere, 'packages/packs/src/packagingProfiles.ts')).toBe(true)
    expect(isHome(premiere, 'apps/studio/src/pages/help/helpContent.ts')).toBe(true)
    expect(isHome(premiere, 'apps/studio/src/pages/editor/packaging/PackagingView.tsx')).toBe(false)

    const teaser = RESERVED.find((r) => r.word === 'teaser')!
    expect(teaser.banned.test('Teaser post')).toBe(true)
    expect(teaser.banned.test('Write the teaser')).toBe(true)
    expect(teaser.banned.test('teasers')).toBe(true)
    expect(isTechnical(teaser, 'deliverable.teaser')).toBe(true)
    expect(isTechnical(teaser, 'dl-teaser')).toBe(true)
    // And the BEM child never trips the ban in the first place — `\b` cannot close
    // before an underscore — so it needs no row of its own.
    expect(teaser.banned.test('w-note dl-teaser__premiere')).toBe(false)
    expect(isHome(teaser, 'packages/packs/src/deliverableSpecs.ts')).toBe(true)
    expect(isHome(teaser, 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx')).toBe(
      false,
    )
  })
})

/* ---- the registry, whose labels are computed rather than written ------------- */

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Why Chernobyl Exploded',
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [{ id: 'format.long-video', label: 'Video script' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Why Chernobyl Exploded',
    exportEntries: [],
    editor: null,
    openNewProjectWindow: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    backupNow: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    showDeletedDocuments: () => {},
    exportFile: () => {},
    addSection: () => {},
    removeSection: () => {},
    addTake: () => {},
    toggleReel: () => {},
    promoteShort: () => {},
    shortPromotion: null,
    saveLine: () => {},
    openPromises: [],
    markPromiseSetup: () => {},
    markPromisePayoff: () => {},
  keepPromiseFromElsewhere: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
    accountsShown: false,
    openShare: () => {},
    ...overrides,
  }
}

/** A selected section, so the dynamic mark label resolves to real words. */
function withSection(marked: boolean, title: string): CommandContext {
  return ctx({
    editor: {
      selectedSection: { id: 's1', title, reel: marked },
      // View ▸ Marks reads this without optional chaining, and the menu is built here.
      marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
      shotListLabel: 'Shot list',
      // …and so does `view.back`, whose label IS its destination sentence (F6, C-045).
      // It belongs in this fixture for its own sake as well: that sentence carries the
      // open document's TITLE, which is writer-supplied, so it is one of the few labels
      // that could put a reserved word in front of a reader by accident.
      back: { label: 'Script', accessibleName: 'Back to “Script”', go: () => {} },
    } as unknown as EditorCommandBridge,
  })
}

describe('the command registry speaks the same word', () => {
  it('no command label or menu path carries a reserved word, in any of its states', () => {
    const contexts = [
      ctx(),
      withSection(false, ''),
      withSection(false, 'The 2 a.m. test'),
      withSection(true, ''),
      withSection(true, 'The 2 a.m. test'),
    ]
    const said: string[] = []
    for (const context of contexts) {
      for (const command of resolveCommands(context)) {
        said.push(commandLabel(command, context), ...command.menu)
      }
      // The menus too, including every flyout's rows (File ▸ Export, File ▸ Add
      // document ▸ Add document from Script) — the labels a writer actually reads,
      // after grouping and separators. Walked at EVERY depth, not just one level in —
      // a submenu's own row can now be a further submenu (ADR 0135's 2026-08-27
      // addendum nests "Add document from Script ▸" inside "Add document ▸"), and a
      // reserved word could just as easily hide two levels down as one.
      const walkMenuItems = (items: MenuBarItem[]): void => {
        for (const item of items) {
          if (item.kind === 'separator') continue
          said.push(item.label)
          if (item.kind === 'submenu') walkMenuItems(item.items)
        }
      }
      for (const menu of buildMenus(context)) {
        said.push(menu.label)
        walkMenuItems(menu.items)
      }
    }
    // Every reserved word, against every label a writer can read — the registry is
    // checked apart from the sources because a label is COMPUTED from the context, so no
    // amount of parsing would see the string that reaches the menu.
    //
    // A command label is never an id or a class name, so the technical allowlists do not
    // apply here; a reserved word appearing in one is always the writer reading it. A
    // tutorial's command says the name of its project type, which is the word's one meaning.
    const offences = said.filter((phrase) => !TUTORIALS.some(({ label }) => label === phrase)).flatMap((phrase) =>
      RESERVED.filter((reserved) => reserved.banned.test(phrase)).map(
        (reserved) => `${JSON.stringify(phrase)} · "${reserved.word}" means ${reserved.means}`,
      ),
    )
    expect([...new Set(offences)]).toEqual([])
  })

  it('the mark command names the act in the writer’s word, both ways', () => {
    const label = (context: CommandContext): string => {
      const command = resolveCommands(context).find((c) => c.id === 'edit.toggleReel')
      expect(command).toBeDefined()
      return commandLabel(command!, context)
    }
    expect(label(ctx())).toBe('Mark as a Short')
    expect(label(withSection(false, ''))).toBe('Mark as a Short')
    expect(label(withSection(false, 'The 2 a.m. test'))).toBe('Mark "The 2 a.m. test" as a Short')
    expect(label(withSection(true, ''))).toBe('Remove Short mark')
    expect(label(withSection(true, 'The 2 a.m. test'))).toBe(
      'Remove Short mark from "The 2 a.m. test"',
    )
  })
})
