/**
 * A SURFACE THAT CHANGES THE PROJECT ASKS WHAT THE PERSON'S ROLE KEEPS THEM FROM (ADR 0236 §1.8;
 * `shared/projectLimit.ts`). Read from the source, so the next surface cannot be written without it:
 *
 *  · every file of the editor and the phone that takes a change from `useStudio()` asks for the limit;
 *  · every field, select, tick box and slider drawn there by hand takes its handlers from it, or
 *    stands below as the reader's own;
 *  · every part opened to all (`<OpenToAll>`) stands below, with why.
 *
 * What this cannot see: a button that calls an edit its parent handed it, in a file that asks for
 * nothing else, and whether a file that asks for the limit used it on every control.
 * `e2e/roles.spec.ts` and `e2e/phone-roles.spec.ts` press every control for those.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { PROJECT_ABILITIES } from '@katib/core/sharedProject/roles'

const SRC = join(process.cwd(), 'src')
const FILES = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) => /^pages\/(editor|phone)\/.*\.tsx?$/.test(file) && !/\.test\./.test(file))
const source = (file: string) => readFileSync(join(SRC, file), 'utf8')
const withoutComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

/** What `useStudio()` hands out that changes the open project, by the first word of its name. */
const CHANGES =
  /^(add|apply|capture|choose|confirm|delete|describe|detach|drop|edit|forget|import|insert|join|keep|label|link|lock|mark|move|name|new|park|promote|pull|reattach|remove|rename|reopen|reorder|resolve|restore|save|set|split|toggle|unlink|unmark|use)(?=[A-Z])/
/** Changes by name, but to the reader's own device or account. */
const THE_READERS_OWN = new Set(['keepOnAccount', 'setAccountMover', 'setProjectsOnThisDevice', 'moveToAccount', 'linkProjectToServer', 'importProject', 'importBackCatalogue', 'chooseBackupFolder', 'nameProject'])
const provider = source('features/session/StudioProvider.tsx')
const value = provider.slice(provider.indexOf('export interface StudioValue {'), provider.indexOf('const StudioContext ='))
const changes = [...value.matchAll(/^ {2}([a-zA-Z]+)\??: ?\(/gm)].map((match) => match[1]!).filter((name) => CHANGES.test(name) && !THE_READERS_OWN.has(name))

const ASKS = /\buseWrites\(|\buseProjectWrites\(|\bwritesUnder\(|\broleLimit\(|\bcommentChangeLimit\(|\bcommentLimit\(/

/** Files that take a change and draw no control for it: who greys it instead. */
const GREYED_BY_ITS_CALLER: Record<string, string> = {
  'pages/editor/find/cuts.ts': 'what is done with a cut that was found; FindFacts.tsx and PhoneFind.tsx draw the button',
  'pages/editor/motifUses.ts': 'the hooks behind a motif’s fields; motifsGroup.tsx and phoneMotifs.tsx draw them',
  'pages/editor/until/UntilWindow.tsx': 'the window Change until… opens, greyed by its command and its button',
  'pages/editor/podcast/show.ts': 'the season’s acts; the table, the facts and the phone’s screens draw them',
  'pages/editor/podcast/useRun.ts': 'the run of show’s acts; the table and the phone’s sheet draw them',
  'pages/editor/RuntimeTarget.tsx': 'two boxes for a number, which take the limit themselves (`shared/NumberField.tsx`)',
  'pages/phone/phoneSourceNeeds.tsx': 'the phone’s own field and rows, which take the limit themselves',
}

/** Controls drawn by hand that a role never limits: the reader's own view, or a window a greyed act opens. */
const THE_READERS_FIELDS: Record<string, string> = {
  'pages/editor/jokes/AddJokes.tsx': 'the joke to find',
  'pages/editor/sets/SetSidebar.tsx': 'the joke to find',
  'pages/editor/CopyRules.tsx': 'what to copy, in a window its greyed button opens',
  'pages/editor/CutsTab.tsx': 'the search over the cuts',
  'pages/editor/DocumentNameField.tsx': 'a name field, opened by a rename its caller greys',
  'pages/editor/FindReplaceBar.tsx': 'the words to find',
  'pages/editor/FindingsPanel.tsx': 'which sections to find',
  'pages/editor/MentionField.tsx': 'a comment, whose limit is the comment’s (`commentLimits.ts`)',
  'pages/editor/NameCurrentVersionWindow.tsx': 'a window its greyed command opens',
  'pages/editor/OutlineView.tsx': 'the outline’s filter',
  'pages/editor/PreviewLens.tsx': 'the preview’s place, frame and language',
  'pages/editor/ProjectBar.tsx': 'the project’s name, opened by `edits.twice`',
  'pages/editor/TeleprompterLens.tsx': 'the prompter’s type',
  'pages/editor/VersionHistoryPanel.tsx': 'the list’s filters, and the names its greyed rows open',
  'pages/editor/answers/RequestChangeWindow.tsx': 'a comment, whose limit is the comment’s, in a window its greyed button opens',
  'pages/editor/ads/SheetBack.tsx': 'which columns of a sheet to read, before its greyed button takes them',
  'pages/editor/answers/SendPages.tsx': 'the pages and pictures this person sends',
  'pages/editor/catchUp/AskFields.tsx': 'a comment, whose limit is the comment’s',
  'pages/editor/comments/CommentCard.tsx': 'a comment, whose limit is the comment’s',
  'pages/editor/calendar/DeskCalendar.tsx': 'which platform and idea to see, and a day’s note, opened by its greyed button and row',
  'pages/editor/calendar/CreatorChoices.tsx': 'the creator a page this person sends is for',
  'pages/editor/calendar/RepliesChoices.tsx': 'the replies on a page this person sends',
  'pages/editor/calendar/SheetChoices.tsx': 'the accounts on a page this person sends',
  'pages/editor/count/ListPage.tsx': 'the lines to look for, opened by its greyed button',
  'pages/editor/writeFromIt/WriteFromIt.tsx': 'what to make, in a window its greyed button opens',
  'pages/editor/calendar/DayField.tsx': 'the date picker Move to… opens, from its greyed row',
  'pages/editor/brief/PrepSheetView.tsx': 'which names and keywords to look for in what was said',
  'pages/editor/deliverables/DeliverablesView.tsx': 'which language’s captions to read',
  'pages/editor/deliverables/DubbingScriptView.tsx': 'which language’s script to read',
  'pages/editor/materials/MaterialReader.tsx': 'a material’s name, opened by its greyed row and `edits.twice`',
  'pages/editor/materials/ColumnValues.tsx': 'which rows of a table to see',
  'pages/editor/materials/PhoneTable.tsx': 'which rows of a table to see',
  'pages/editor/materials/RecordingPlayer.tsx': 'where a recording is, and its speed',
  'pages/editor/materials/TablePage.tsx': 'which of a workbook’s sheets to see',
  'pages/editor/find/FindView.tsx': 'the words to find, and where to look',
  'pages/editor/until/UntilWindow.tsx': 'words and their last day, in a window its greyed command opens',
  'pages/editor/notes/NotebookSidebar.tsx': 'the words to search for',
  'pages/editor/folders/ChooseWindow.tsx': 'where a page goes, in a window its greyed row opens',
  'pages/editor/folders/NameWindow.tsx': 'a name, in a window its greyed row opens',
  'pages/editor/folders/findPage.tsx': 'the names to look for',
  'pages/editor/oldLines/Lines.tsx': 'the words to search for',
  'pages/editor/facts/FactFacts.tsx': 'a change asked for, which is a comment’s, opened by its greyed button',
  'pages/editor/facts/FactsChoices.tsx': 'the facts this person sends',
  'pages/editor/podcast/ChapterWindows.tsx': 'the list and the times of two windows their greyed buttons open',
  'pages/editor/podcast/EpisodesView.tsx': 'which season and stage to see',
  'pages/editor/publish/Handing.tsx': 'whom the folder this person downloads is for, and since which one to compare',
  'pages/editor/publish/PublishView.tsx': 'what goes in the folder this person downloads',
  'pages/editor/publish/SendPageWindow.tsx': 'the page this person sends',
  'pages/editor/readAloud/ReadAloudBar.tsx': 'the voice and its speed',
  'pages/editor/terms/TermPage.tsx': 'how much of each place to show',
  'pages/phone/commentsSheet.tsx': 'a comment, whose limit is the comment’s',
  'pages/phone/fullScreens.tsx': 'the preview’s place',
  'pages/phone/phoneReadAloud.tsx': 'the voice’s speed',
}

/** Where the phone's own fields and rows are opened to every role. */
const OPEN_TO_ALL: Record<string, string> = {
  'pages/editor/catchUp/AskFields.tsx': 'a comment, whose limit is the comment’s',
  'pages/editor/deliverables/PhoneDeliverables.tsx': 'the language to read in, and the address the page goes out from',
  'pages/editor/publish/PublishView.tsx': 'what goes in the folder this person downloads',
  'pages/editor/readAloud/ReadAloudBar.tsx': 'the voice and its speed',
  'pages/editor/terms/PhoneTermPlaces.tsx': 'how much of each place to show',
  'pages/phone/fullScreens.tsx': 'the prompter’s type and the preview’s settings',
  'pages/phone/historyAndCuts.tsx': 'named versions only',
  'pages/phone/reviewSheet.tsx': 'which findings and sections to show',
}

/** What changes the project's own record: somebody with some of its pages is greyed there too (C9-12). */
const THE_PROJECTS = /\b(changeProject|setJobConstraint|editProjectTerms|editProjectBrief|editMaterial|addMaterial|removeMaterial|addMaterialSource|editMaterialSource|removeMaterialSource|moveMaterialSource)\b/

/** Files that change it and ask nothing themselves: who greys it for them, or why it is never before them. */
const NOT_ON_SOME_PAGES: Record<string, string> = {
  'pages/editor/EditorPage.tsx': 'hands them on, under `projectsLimit` or to the project’s own views, which it limits whole',
  'pages/editor/ads/useAds.ts': 'what came back of an ad, whose rows are not drawn for them (`useSomePages`), and Ads, which they do not have',
  'pages/editor/answers/bringHome.ts': 'what a sent page brings back, which only somebody on the whole project is told',
  'pages/editor/brief/mustSay.ts': 'the Brief, which is never sent to them',
  'pages/editor/brief/owing.ts': 'a number no fact says, which is never named to them: they are not sent what the others keep beside a fact',
  'pages/editor/calendar/monthActs.ts': 'the calendar, a view of the project, limited whole; on a page its rows change the page',
  'pages/editor/facts/factActs.ts': 'the Facts view, limited whole, and Keep as a fact, greyed by its command',
  'pages/editor/facts/useFacts.ts': 'the Facts view, limited whole',
  'pages/editor/facts/changePageOrFact.ts': 'a fact’s comments, in the Facts view, limited whole',
  'pages/editor/folders/arrange.ts': 'the order of the pages, which is fixed for them, and folders, greyed by their commands',
  'pages/editor/notes/noteToPart.ts': 'a note put in a project, which makes a page',
  'pages/editor/otherLanguage/other.ts': 'what `PairRows.tsx` greys',
  'pages/editor/pictures/putPicture.ts': 'a picture put on a page, which the page keeps for them (`projectMaterials.ts`)',
  'pages/editor/rulesToCopy.ts': 'what `CopyRules.tsx` greys',
}

/** The hand-drawn fields of a file that take nothing from the limit. */
function ownFields(file: string): number[] {
  const tree = ts.createSourceFile(file, source(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const lines: number[] = []
  const visit = (node: ts.Node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ['input', 'textarea', 'select', 'SentenceField'].includes(node.tagName.getText())) {
      const limited = node.attributes.properties.some((property) => ts.isJsxSpreadAttribute(property) && /\b(edits|writes|ours)\b/.test(property.getText()))
      if (!limited) lines.push(tree.getLineAndCharacterOfPosition(node.getStart()).line + 1)
    }
    ts.forEachChild(node, visit)
  }
  visit(tree)
  return lines
}

describe('a role’s limit reaches every surface', () => {
  it('knows the changes a surface can make', () => {
    expect(changes.length).toBeGreaterThan(100)
    expect(changes).toEqual(expect.arrayContaining(['applyDocumentOperation', 'editPackaging', 'setStatus', 'removeShotRow', 'editProjectBrief']))
  })

  it('every file that takes a change asks for the limit', () => {
    const forgot = FILES.filter((file) => {
      const text = withoutComments(source(file))
      const taken = [...text.matchAll(/\{([^{}]*)\} = useStudio\(\)|useStudio\(\)\.(\w+)/g)].map((match) => match[1] ?? match[2]!).join(' ')
      return !ASKS.test(text) && changes.some((name) => new RegExp(`\\b${name}\\b`).test(taken))
    })
    expect(forgot.filter((file) => !(file in GREYED_BY_ITS_CALLER))).toEqual([])
    // A line with nothing left to excuse is taken out.
    expect(Object.keys(GREYED_BY_ITS_CALLER).filter((file) => !forgot.includes(file))).toEqual([])
  })

  it('every file that changes the project’s own record greys it for somebody with some pages', () => {
    const changing = FILES.filter((file) => /useStudio|Studio\b/.test(source(file)) && THE_PROJECTS.test(withoutComments(source(file))))
    expect(changing.filter((file) => !/\b(useProjectWrites|useMaterialLimit)\(/.test(source(file)) && !(file in NOT_ON_SOME_PAGES))).toEqual([])
    expect(Object.keys(NOT_ON_SOME_PAGES).filter((file) => !changing.includes(file))).toEqual([])
  })

  it('every field drawn by hand takes the limit, or is the reader’s own', () => {
    const own = FILES.filter((file) => file.endsWith('.tsx') && ownFields(file).length > 0)
    expect(own.filter((file) => !(file in THE_READERS_FIELDS)).map((file) => `${file}:${ownFields(file).join(',')}`)).toEqual([])
    expect(Object.keys(THE_READERS_FIELDS).filter((file) => !own.includes(file))).toEqual([])
  })

  it('every part open to all says why', () => {
    const open = FILES.filter((file) => /<OpenToAll>/.test(source(file)))
    expect(open.sort()).toEqual(Object.keys(OPEN_TO_ALL).sort())
  })
})

/** A type's rows reach the menus untyped (`TypeParts.commands`), and a right no role has greys the row in every shared project. */
it('asks, in a row of a type, for a right some role has', () => {
  const asked = FILES.flatMap((file) => [...withoutComments(source(file)).matchAll(/\bneeds: '([^']+)'/g)].map((match) => ({ file, right: match[1]! })))
  expect(asked.length).toBeGreaterThan(5)
  expect(asked.filter(({ right }) => !(PROJECT_ABILITIES as readonly string[]).includes(right))).toEqual([])
})
