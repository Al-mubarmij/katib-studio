/**
 * The podcast's rows in the menus and the palette (ADR 0238): New episode, New idea and New guest with
 * File's other new things, and Start episode where a script has "Make this a Short document",
 * while an idea is the part the writer is in. A phone's create button takes `type.new.`, and an
 * idea's own menu there `type.section.`. Insert's rows for a part are `insertParts.ts`'s. Run of
 * show stands in View after the Outline, and in a phone's More.
 *
 * Questions beside the episode and Guest beside the episode open and close the pane that shows
 * them, and Add to Questions lists
 * the show's themes: on a phone the two are on the page's More, the last on Insert.
 *
 * Precedent: `reference/patterns/an-episode-template.md`, `reference/patterns/an-episode-idea.md`,
 * `reference/patterns/a-question-bank.md`, `reference/patterns/a-guests-sheet.md`,
 * `reference/patterns/a-run-of-show.md`.
 */
import type { Format } from '@katib/core'
import { asksIn, asksQuestions } from '@katib/core/askedQuestions'
import { hasRunOfShow } from '@katib/core/cutOrder'
import { formatFor } from '@katib/packs'
import { currentWindowClass } from '@/shared/useCompactShell'
import type { TypeParts } from '../typeParts'
import { guestOfPane, guestPane, guestsOn, newGuest, showGuests } from './guest'
import { insertParts } from './insertParts'
import { keepHere, QUESTIONS, questionsPage } from './questions'
import { episodeOfIdea, EPISODE_FORMATS, isIdeas, newEpisode, newIdea } from './startEpisode'

/** The lens's id (`podcastParts.ts`), and why a page of the show that is not an episode has none. */
export const RUN_OF_SHOW = 'run-of-show'
export const whyNoRun = (format: Format | null) => (hasRunOfShow(format) ? null : 'This format has no run of show.')

/** What these rows read of the registry's context (`app/commands.ts`). */
interface Context {
  formatId: string | null
  editor: { selectedSection: { id: string } | null } | null
}

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const ideaIn = (c: Context) => (isIdeas(c.formatId) ? (c.editor?.selectedSection?.id ?? null) : null)
  const made = (c: Context) => {
    const idea = ideaIn(c)
    return idea === null ? undefined : episodeOfIdea(studio(), idea)
  }
  const asks = (c: Context) => c.formatId !== null && asksQuestions(formatFor(c.formatId))
  const inTopic = (c: Context) => {
    const section = studio().activeDocument?.sections.find(({ id }) => id === c.editor?.selectedSection?.id)
    return section !== undefined && c.formatId !== null && asksIn(section, formatFor(c.formatId))
  }
  const page = () => questionsPage(studio())
  const themes = (acts.parts[page()?.id ?? ''] ?? []).filter(({ empty }) => !empty)
  const why = () => whyNoRun(studio().activeFormat)
  const guests = () => {
    const { activeDocument } = studio()
    return activeDocument ? guestsOn(activeDocument, showGuests(studio())) : []
  }
  return [
    ...insertParts(acts, studio),
    {
      id: `type.lens.${RUN_OF_SHOW}`,
      label: 'Run of show',
      menu: ['View'],
      group: 'lenses',
      enabled: () => why() === null,
      whyDisabled: () => why() ?? '',
      checked: () => acts.lens === RUN_OF_SHOW,
      run: () => acts.showLens(acts.lens === RUN_OF_SHOW ? null : RUN_OF_SHOW),
    },
    {
      id: 'type.document.questions',
      label: () => (currentWindowClass() === 'compact' ? 'Questions' : 'Questions beside the episode'),
      menu: ['View'],
      after: 'view.materialsBeside',
      visible: asks,
      checked: () => acts.pane === QUESTIONS,
      run: () => acts.showPane(acts.pane === QUESTIONS ? null : QUESTIONS),
    },
    {
      id: 'type.document.guest',
      label: () => (currentWindowClass() === 'compact' ? 'Guest' : 'Guest beside the episode'),
      menu: ['View'],
      after: 'type.document.questions',
      visible: (c: Context) => c.formatId !== null && formatFor(c.formatId).stages !== undefined,
      enabled: () => guests().length > 0,
      whyDisabled: () => 'Choose a guest for this episode first.',
      checked: () => guestOfPane(acts.pane) !== null,
      run: () => acts.showPane(guestOfPane(acts.pane) === null ? guestPane(guests()[0]!.id) : null),
    },
    ...[...themes, null].map((theme) => ({
      id: `type.keep.${theme?.id ?? 'new'}`,
      needs: 'edit',
      label: theme ? theme.title.trim() || 'Untitled theme' : 'New theme',
      menu: ['Edit', 'Add to Questions'],
      group: 'memory',
      visible: asks,
      enabled: (c: Context) => page() !== undefined && inTopic(c),
      whyDisabled: () => (page() ? 'Put the cursor in a question first.' : 'This show has no Questions page.'),
      run: () => void keepHere(studio(), acts, theme),
    })),
    ...EPISODE_FORMATS.map(({ id, label }) => ({
      id: `type.new.${id}`,
      needs: 'edit',
      label,
      menu: ['File', 'New episode'],
      group: 'new',
      run: () => void newEpisode(studio(), acts.goToSection, id),
    })),
    { id: 'type.new.idea', needs: 'edit', label: 'New idea', menu: ['File'], group: 'new', run: () => void newIdea(studio(), acts.goToSection) },
    { id: 'type.new.guest', needs: 'edit', label: 'New guest', menu: ['File'], group: 'new', run: () => void newGuest(studio(), acts) },
    ...EPISODE_FORMATS.map(({ id, label }) => ({
      id: `type.section.${id}`,
      needs: 'edit',
      label,
      menu: ['Markers', 'Start episode'],
      group: 'shorts',
      visible: (c: Context) => isIdeas(c.formatId) && !made(c),
      enabled: (c: Context) => ideaIn(c) !== null,
      whyDisabled: () => 'Put the cursor in a section first.',
      run: (c: Context) => void newEpisode(studio(), acts.goToSection, id, ideaIn(c) ?? undefined),
    })),
    {
      id: 'type.section.episode',
      label: (c: Context) => `Open “${made(c)?.title.trim() || 'Untitled'}”`,
      menu: ['Markers'],
      group: 'shorts',
      visible: (c: Context) => made(c) !== undefined,
      run: (c: Context) => {
        const episode = made(c)
        if (episode) void studio().openDocument(episode.id)
      },
    },
  ]
}
