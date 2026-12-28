/**
 * STAND-UP'S RECORDS (ADR 0262): one project holds a comic's jokes for as long as she tells them. Jokes is
 * one page with a section to a joke, written as it is said.
 *
 * WHAT IT DECLARES, and why a comic wants it: the Teleprompter, where she says the jokes aloud and her own
 * read of each is kept; the Outline, to go down a hundred of them; Takes of a whole joke, for one written
 * again from the top; Materials, for what a joke came from.
 *
 * WHAT IT DOES NOT, each for a reason: no roles, since nobody asks a comic which half is the set-up; no
 * brief, no packaging and no hand-off, since the work ends on a stage; no Promises, Held beats, Motifs or
 * story structure, which are a script's; no Keywords, since she looks for a joke by a word in it; and no
 * check of how it is written, since a joke repeats itself and starts with "So" on purpose.
 *
 * Fetched with a project of it and never at the start (`lateTypes.ts`).
 */
import type { Format } from '@katib/core'
import { ON_EVERY_FORMAT } from './formats'
import type { TypeData } from './lateTypes'
import type { ProjectType } from './projectTypes'
import { STAND_UP_HELP } from './standUpHelp'

export const JOKES_FORMAT: Format = {
  id: 'format.jokes',
  label: 'Jokes',
  word: 'page',
  part: { one: 'Joke', count: ['joke', 'jokes'] },
  family: 'stand-up',
  lengthUnit: 'run-min',
  editorSurface: 'teleprompter',
  structureTemplate: [],
  starts: [{ title: '' }],
  timelineLanes: ['takes'],
  previewLenses: ['preview.teleprompter', 'preview.outline'],
  shipPresets: ['export.docx', 'export.pdf', 'export.plaintext'],
  repurposeTargets: [],
  checkIds: ON_EVERY_FORMAT,
  methodTags: [],
}

export const STAND_UP_PROJECT_TYPE: ProjectType = {
  id: 'project.stand-up',
  partsId: 'jokes',
  label: 'Stand-up',
  blurb: 'Your jokes, with every way you have told them.',
  documents: [{ title: 'Jokes', formatId: JOKES_FORMAT.id, landing: true }],
  singleDocumentFormatIds: [JOKES_FORMAT.id],
  standaloneFormatIds: [JOKES_FORMAT.id],
  rootNodes: [{ id: 'jokes', label: 'Jokes', formatIds: [JOKES_FORMAT.id], page: 'parts' }, 'documents', 'materials'],
  deliverableSetIds: [],
  handsOff: false,
}

export const TYPE_DATA: TypeData = {
  type: STAND_UP_PROJECT_TYPE,
  formats: [JOKES_FORMAT],
  help: [STAND_UP_HELP],
}
