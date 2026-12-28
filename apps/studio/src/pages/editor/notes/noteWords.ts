/** The Notebook's own words, for its list, its menus and the search of all the writing (ADR 0262). */

/** What a page of it is until it is something else. */
export const NOTE = 'Note'
/** What a note with nothing in it is called, as Apple Notes calls one. */
export const NEW_NOTE = 'New note'
/** The list of what went out. */
export const PUBLISHED = 'Published'
/** The list's menu, and View's. */
export const SELECT = 'Select notes'
export const OPEN_OLD = 'Open an old note'
export const NO_OTHER = 'There is no other note yet.'
export const howMany = (count: number) => (count === 1 ? '1 note' : `${count} notes`)
