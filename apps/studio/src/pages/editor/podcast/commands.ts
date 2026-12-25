/**
 * The podcast's rows in the menus and the palette (ADR 0238): New episode and New idea with
 * File's other new things, and Start episode where a script has "Make this a Short document",
 * while an idea is the part the writer is in. A phone's create button takes `type.new.`, and an
 * idea's own menu there `type.section.`. Insert's rows for a part are `insertParts.ts`'s.
 *
 * Precedent: `reference/patterns/an-episode-template.md`, `reference/patterns/an-episode-idea.md`.
 */
import type { TypeParts } from '../typeParts'
import { insertParts } from './insertParts'
import { episodeOfIdea, EPISODE_FORMATS, isIdeas, newEpisode, newIdea } from './startEpisode'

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
  return [
    ...insertParts(acts, studio),
    ...EPISODE_FORMATS.map(({ id, label }) => ({
      id: `type.new.${id}`,
      needs: 'edit',
      label,
      menu: ['File', 'New episode'],
      group: 'new',
      run: () => void newEpisode(studio(), acts.goToSection, id),
    })),
    { id: 'type.new.idea', needs: 'edit', label: 'New idea', menu: ['File'], group: 'new', run: () => void newIdea(studio(), acts.goToSection) },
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
