# Keeping records live between people: objects by id, last writer wins per property

Checked 2026-09-23 by the main session for T1-6 (ADR 0235); one source, read first-hand.

**Provenance:** Claude Opus 5.5 · main session · 2026-09-23

**Source:** Evan Wallace, "How Figma's multiplayer technology works", Figma blog, 2019, https://www.figma.com/blog/how-figmas-multiplayer-technology-works/

**Index summary:** Figma keeps a live design in step between people with a two-level map, objects by id and properties by name, a server that orders every change, and the last value to reach the server winning per property. Text is the exception it does not cover. This is the model for everything in a Katib project that is not the manuscript: comments, materials, links, takes, cuts, versions, and the rest are records with ids.

## What the source says

1. **The data.** A Figma file is a tree of objects, held as "a two-level map: `Map<ObjectID, Map<Property, Value>>`". Every object has an id; every property has a value.
2. **Conflicts.** Last writer wins at the level of one property: "the document will just end up with the last value that was sent to the server." Two people changing different properties of one object both keep their change.
3. **The server orders.** The server is the authority on order. It keeps "the latest value that any client has sent for a given property on a given object", and refuses a change that would make a cycle in the tree.
4. **A client's own change waits for nobody.** A client shows its own change at once. Until the server confirms it, the client throws away incoming changes to the same property, so the screen does not flicker back.
5. **Creating and deleting.** Objects are created and removed by explicit actions; writing a property to an unknown id does not bring an object into being. Each client puts its own id into the ids it makes, so ids never clash and no server has to hand them out.
6. **Order among siblings.** A child's place among its siblings is a fraction between 0 and 1 ("fractional indexing"); a new child between two others takes a value between theirs. The parent and the position are one property, changed together.
7. **Joining and reconnecting.** A client starts by downloading a copy of the file. After time offline it downloads a fresh copy, applies its own offline edits on top, and carries on.
8. **Why not operational transforms.** "OTs were overkill for what we wanted to achieve", hard to implement correctly and a "combinatorial explosion of possible states".
9. **Text inside an object** is not covered by the post. Under its rule two people typing in one text property at once would leave one version, not a merge. Katib's manuscript already syncs as ProseMirror steps (ADR 0235 §4), so this gap does not reach it.

## What it means for Katib, as evidence only

The fit is plain: Katib's records beside the text are arrays of objects with ids on the document (comments, materials, links, translations) or in their own stores (takes, cuts, versions, saved lines), and the co-writing session already has one authority, the writer's tab. The decision on how T1 uses this is ADR 0235 §4.
