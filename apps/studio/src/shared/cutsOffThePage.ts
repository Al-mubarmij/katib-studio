/** The Cuts of a document without those standing on its page again. Removing a section keeps its Cut
 *  at once and leaves the page at the next save (ADR 0011), so a page opened without that save has
 *  both. The words on the page are the ones that count: a section is in one place, and a project
 *  file refuses one that is in two. */
export const cutsOffThePage = <C extends { section: { id: string } }>(document: { sections: readonly { id: string }[] }, cuts: readonly C[]): C[] => {
  const onThePage = new Set(document.sections.map(({ id }) => id))
  return cuts.filter((cut) => !onThePage.has(cut.section.id))
}
