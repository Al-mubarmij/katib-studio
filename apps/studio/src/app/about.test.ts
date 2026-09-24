/**
 * ABOUT, AS THE REGISTRY SEES IT (ADR 0152 part d).
 *
 * The standard About surface's one menu row, checked against the one command list the
 * way `helpAndPreferences.test.ts` checks its three. The contract it pins is the
 * platform convention the corpus entry records (research/in-app-identity-placement.md):
 * About lives on the Help menu, closes it after a separator, opens a window without an
 * ellipsis (the menu-ordering corpus: About opens a window and correctly takes none),
 * claims no key, and works before a project exists — the About panel is the app's own
 * surface, not a document's.
 */
import { describe, expect, it } from 'vitest'
import {
  buildMenus,
  commandEnabled,
  commandLabel,
  resolveCommands,
  type CommandContext,
} from './commands'

function context(overrides: Partial<CommandContext> = {}): CommandContext {
  const noop = () => {}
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
    projectTypes: [{ id: 'project.long-video', label: 'YouTube video' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'A project',
    exportEntries: [],
    editor: null,
    newProjectOfType: noop,
    addDocument: noop,
    save: noop,
    deleteDocument: noop,
    close: noop,
    exportProject: noop,
    backupNow: noop,
    importProject: noop,
    openBackCatalogueImport: noop,
    showDeletedDocuments: noop,
    exportFile: noop,
    addSection: noop,
    removeSection: noop,
    addTake: noop,
    toggleReel: noop,
    promoteShort: noop,
    shortPromotion: null,
    saveLine: noop,
    openPromises: [],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: noop,
    openHelp: noop,
    openTutorial: noop,
    openAbout: noop,
    accountsShown: false,
    openShare: noop,
    ...overrides,
  }
}

const find = (ctx: CommandContext, id: string) =>
  resolveCommands(ctx).find((command) => command.id === id)

describe('About is reachable (ADR 0152 part d)', () => {
  it('is a Help-menu row named without an ellipsis, and claims no key', () => {
    const ctx = context()
    const command = find(ctx, 'help.about')
    expect(command).toBeDefined()
    expect(command?.menu).toEqual(['Help'])
    // About opens a window and correctly takes no ellipsis (the menu-ordering
    // corpus's Microsoft-guide finding).
    expect(commandLabel(command!, ctx)).toBe('About Katib Studio')
    expect(command?.shortcut).toBeUndefined()
  })

  it('closes the Help menu, in its own separator group — the platform position', () => {
    const ctx = context()
    const help = buildMenus(ctx).find((menu) => menu.label === 'Help')
    expect(help).toBeDefined()
    const last = help!.items[help!.items.length - 1]
    expect(last?.kind).toBe('action')
    expect(last && 'id' in last ? last.id : null).toBe('help.about')
    // Nothing shares the group, so a separator is drawn above it.
    const sharing = resolveCommands(ctx).filter((other) => other.group === 'about')
    expect(sharing).toHaveLength(1)
  })

  it('works in the LIBRARY as well as the editor — the panel is the app’s, not a document’s', () => {
    const library = context({ view: 'library', editor: null, hasDocument: false })
    expect(commandEnabled(find(library, 'help.about')!, library)).toBe(true)
    expect(commandEnabled(find(context(), 'help.about')!, context())).toBe(true)
  })

  it('runs the shell’s openAbout and nothing else', () => {
    let opened = 0
    const ctx = context({ openAbout: () => (opened += 1) })
    find(ctx, 'help.about')?.run(ctx)
    expect(opened).toBe(1)
  })
})
