/**
 * THE NOTEBOOK'S RECORDS (ADR 0262): the place above the projects that everybody has, and the note
 * written in it. A note is words and nothing else, so its Format asks for no part, no role and no name:
 * its first line is its name.
 *
 * WHAT THE PLACE DOES NOT DECLARE, each for a reason: no brief, no packaging and no hand-off, since
 * nothing here is a job until its writer says so, and then it moves to a project that has them.
 *
 * Fetched when the Notebook is opened and never at the start (`lateTypes.ts`).
 */
import { HOME_TYPE_ID, NOTE_FORMAT_ID, type Format } from '@katib/core'
import { ON_EVERY_FORMAT } from './formats'
import type { TypeData } from './lateTypes'
import { NOTEBOOK_HELP } from './notebookHelp'
import type { ProjectType } from './projectTypes'

export const NOTE_FORMAT: Format = {
  id: NOTE_FORMAT_ID,
  label: 'Note',
  word: 'note',
  family: 'note',
  drawnBy: 'note',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [],
  starts: [{ title: '' }],
  timelineLanes: ['threads', 'takes'],
  previewLenses: [],
  shipPresets: ['export.docx', 'export.pdf', 'export.plaintext'],
  repurposeTargets: [],
  checkIds: ON_EVERY_FORMAT,
  methodTags: [],
}

export const HOME_TYPE: ProjectType = {
  id: HOME_TYPE_ID,
  label: 'Notebook',
  blurb: 'Everything you write with nothing chosen.',
  partsId: 'notebook',
  draws: 'post',
  hidden: true,
  documents: [{ title: '', formatId: NOTE_FORMAT.id, landing: true }],
  rootNodes: ['documents', 'materials', 'terms', 'keywords'],
  deliverableSetIds: [],
  craftProfileId: 'craft.story-structure',
}

export const TYPE_DATA: TypeData = {
  type: HOME_TYPE,
  formats: [NOTE_FORMAT],
  help: [NOTEBOOK_HELP],
}
