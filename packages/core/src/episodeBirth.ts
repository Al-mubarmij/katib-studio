/**
 * Katib core: HOW AN EPISODE STARTS (ADR 0238 P-1d; `reference/patterns/an-episode-template.md`,
 * `reference/patterns/an-episode-idea.md`).
 *
 * A new episode is a document of its Format, with what every episode has written on it: the
 * template's parts in the template's order, and the Format's own parts where "The episode"
 * stands among them. `derivedDocument.ts` cannot place them: it follows the new document's
 * Format, and a show puts its break where its template has it.
 *
 *   · Each part taken from the template keeps its birth record (ADR 0149), so the studio can say
 *     later that the template's words changed. A part added to the template after an episode
 *     started is that show's next episode's, and is not put on this one.
 *   · A part with a job the Format does not have (what the guest is told) stays in the template.
 *   · What is about the words goes with them, as in a copy of a document: the marks, the pauses,
 *     the breaths, and the links to sources with the materials they point at. What people said
 *     about them stays: the comments, the promises, the motifs.
 *   · An idea gives the episode its title and its first part its notes. The idea is not changed,
 *     and the episode says which it was started from (`StudioDocument.fromIdea`).
 *
 * Pure: every id and time is given. Fetched with a podcast, never at the start.
 */
import type { MaterialItem, Section, SectionLink, StudioDocument } from './document'
import type { SourceVersionStamp } from './derivedDocument'
import { seasonOf } from './episodes'
import type { Format } from './types'

/** The part of a template that holds the place of the episode's own. */
export const EPISODE_PLACE = 'episode'

export interface StartEpisodeOptions {
  /** The new document as its Format makes it, in the project's language (`createDocument`). */
  made: StudioDocument
  format: Format
  /** What every episode of the show has; none where the show has no template. */
  template?: StudioDocument
  /** The template's newest saved version, when it has one. */
  templateVersion?: SourceVersionStamp
  /** The idea it is started from, and the document that idea is in. */
  idea?: { document: StudioDocument; sectionId: string }
  /** The show's episodes, for the season the new one is in. */
  episodes: readonly Pick<StudioDocument, 'season'>[]
  now: string
  mintId: () => string
}

type Carried = Pick<StudioDocument, 'materials' | 'passageLinks' | 'links' | 'heldBeats' | 'breathMarks'>

/** Some parts of a document copied under new ids, with what is about their words. */
function copyParts(doc: StudioDocument, parts: readonly Section[], mintId: () => string): Carried & { sections: Section[] } {
  // A Short's mark and a kept read are the document's own; the rest of a part is its words.
  const sections = parts.map(({ reel: _reel, read: _read, ...section }) => ({ ...structuredClone(section), id: mintId() }))
  const moved = new Map(parts.map(({ id }, at) => [id, sections[at]!.id]))
  const mine = <T extends { sectionId: string }>(rows: readonly T[] | undefined): T[] =>
    (rows ?? []).flatMap((row) => (moved.has(row.sectionId) ? [{ ...structuredClone(row), id: mintId(), sectionId: moved.get(row.sectionId)! }] : []))
  // Only the materials these words point at come with them.
  const materials = new Map<string, MaterialItem>()
  const materialFor = (id: string): string => {
    const known = materials.get(id)
    if (known) return known.id
    const found = (doc.materials ?? []).find((material) => material.id === id)
    if (!found) return id
    const copy = { ...structuredClone(found), id: mintId() }
    materials.set(id, copy)
    return copy.id
  }
  const passageLinks = (doc.passageLinks ?? []).flatMap((link) =>
    mine([link.manuscript]).map((manuscript) => ({
      ...structuredClone(link),
      id: mintId(),
      material: { ...link.material, id: mintId(), materialId: materialFor(link.material.materialId) },
      manuscript,
    })),
  )
  const links = mine(doc.links).map((link) => ({ ...link, materialId: materialFor(link.materialId) }))
  return { sections, passageLinks, links, heldBeats: mine(doc.heldBeats), breathMarks: mine(doc.breathMarks), materials: [...materials.values()] }
}

/** Lists of two copies as one, and no key for an empty one. */
function gathered(copies: readonly Carried[]): Carried {
  const out: Carried = {}
  const gather = <K extends keyof Carried>(key: K) => {
    const all = copies.flatMap((copy) => (copy[key] ?? []) as NonNullable<Carried[K]>[number][])
    if (all.length > 0) out[key] = all as Carried[K]
  }
  gather('materials')
  gather('passageLinks')
  gather('links')
  gather('heldBeats')
  gather('breathMarks')
  return out
}

export function startEpisode({ made, format, template, templateVersion, idea, episodes, now, mintId }: StartEpisodeOptions): StudioDocument {
  const slotOf = ({ role }: Pick<Section, 'role'>) => format.structureTemplate.find((slot) => slot.role === role)
  // The episode's own parts are the ones its Format has as many of as the writer needs. They are
  // the writer's to name, so none starts with the name of its job.
  const own = made.sections
    .filter((section) => slotOf(section)?.max === undefined)
    .map((section) => (section.title === slotOf(section)?.label ? { ...section, title: '' } : section))

  const from = idea?.document.sections.find(({ id }) => id === idea.sectionId)
  const ideaCopy = idea && from ? copyParts(idea.document, [from], mintId) : null
  const first = own[0]
  if (ideaCopy && first) {
    const { role: _role, ...notes } = ideaCopy.sections[0]!
    own[0] = { ...notes, ...(first.role === undefined ? {} : { role: first.role }), title: first.title }
  }

  const taken = (template?.sections ?? []).filter((section) => section.role === undefined || (section.role !== EPISODE_PLACE && slotOf(section)))
  const templateCopy = template ? copyParts(template, taken, mintId) : null
  const links: Record<string, SectionLink> = {}
  let sections: Section[]
  if (template && templateCopy) {
    const copied = new Map(taken.map((section, at) => [section.id, templateCopy.sections[at]!]))
    for (const [id, section] of copied) links[section.id] = { sourceSectionId: id, sourceTitle: section.title, sourceText: section.body, linkedAt: now }
    // A template whose "The episode" is gone has the episode before its outro, or at its end.
    const place = template.sections.findIndex(({ role }) => role === EPISODE_PLACE)
    const outro = template.sections.findIndex(({ role }) => role === 'outro')
    const at = place !== -1 ? place : outro !== -1 ? outro : template.sections.length
    const part = (section: Section) => copied.get(section.id) ?? []
    sections = [...template.sections.slice(0, at).flatMap(part), ...own, ...template.sections.slice(at).flatMap(part)]
  } else {
    const kept = made.sections.filter((section) => slotOf(section)?.max === undefined)
    sections = made.sections.map((section) => own[kept.indexOf(section)] ?? section)
  }

  const season = Math.max(1, ...episodes.map(seasonOf))
  return {
    ...made,
    ...gathered([ideaCopy, templateCopy].filter((copy) => copy !== null)),
    title: from?.title.trim() || made.title,
    sections,
    ...(season > 1 ? { season } : {}),
    ...(template?.target ? { target: { ...template.target } } : {}),
    ...(from ? { fromIdea: from.id } : {}),
    ...(Object.keys(links).length > 0 ? { sectionLinks: links } : {}),
    ...(template
      ? {
          ancestry: {
            kind: 'derived',
            sourceDocumentId: template.id,
            sourceTitle: template.title,
            ...(templateVersion
              ? { sourceVersionId: templateVersion.id, sourceVersionLabel: templateVersion.label, sourceVersionSavedAt: templateVersion.createdAt }
              : {}),
            derivedAt: now,
          } as const,
        }
      : {}),
  }
}
