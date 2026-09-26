/**
 * The scene marker (HOOK, COLD OPEN, «المقدمة») beside a heading, worked out from the
 * section's role and its title as the page is drawn, on every page.
 *
 * It earns its place only when the writer's title says something other than the role's
 * word (`ProseCanvas`'s `marker`), so it has to follow the title as it is typed: a heading
 * retitled on the page shows its role's word from the letter that makes it different. It
 * used to ride only in the heading's `marker` attribute, set when the page was built or
 * patched from outside; typing on the page is its own echo and patches nothing, so a
 * heading the writer renamed there never showed the word (found walking an Arabic project,
 * 2026-09-26, and the same in English). A shared document's manuscript is the server's,
 * and a marker is display, never part of the stored text (S-5's seed), so a shared page
 * never had the attribute at all (S-6a).
 *
 * So a decoration names each heading's word (ProseMirror's own way to hand a node view what
 * the document does not hold), and the heading's node view (`headingLine.ts`, ADR 0242)
 * draws the schema's own `toDOM` with it: the same button in the same place, and
 * `chrome.ts`'s press on `.pc-marker` works unchanged. A heading with a role always gets a
 * decoration, empty when it shows no word, so an attribute set earlier never outlives the
 * title it was worked out from.
 */
import { Plugin } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { attrString } from './schema'

type MarkerFor = (section: { role?: string; title: string }) => string

/** Names each heading's marker in a decoration, from the section's role and title. */
export function headingMarkersPlugin(marker: () => MarkerFor): Plugin {
  // One answer per role and title, while the rule is the same one: a keystroke redraws
  // the decorations, and most headings have not changed.
  let rule: MarkerFor | null = null
  let answers = new Map<string, string>()
  return new Plugin({
    props: {
      decorations(state) {
        const markerFor = marker()
        // A new rule, or a map grown with every title typed along the way: start over.
        if (markerFor !== rule || answers.size > 512) {
          rule = markerFor
          answers = new Map()
        }
        const found: Decoration[] = []
        state.doc.forEach((section, offset) => {
          if (section.type.name !== 'section') return
          const heading = section.firstChild
          if (!heading || heading.type.name !== 'heading') return
          const role = attrString(section, 'role')
          if (!role) return
          const title = heading.textContent
          const key = `${role}\u0000${title}`
          let label = answers.get(key)
          if (label === undefined) {
            label = markerFor({ role, title })
            answers.set(key, label)
          }
          found.push(Decoration.node(offset + 1, offset + 1 + heading.nodeSize, {}, { marker: label }))
        })
        return DecorationSet.create(state.doc, found)
      },
    },
  })
}
