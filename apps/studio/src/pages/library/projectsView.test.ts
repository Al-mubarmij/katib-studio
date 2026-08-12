import { describe, expect, it } from 'vitest'
import { createProject, withDefaultProject } from '@katib/core'
import { projectCountLabel, showsProjectChrome } from './projectsView'

const NOW = '2026-08-12T00:00:00.000Z'

describe('showsProjectChrome (the zero-state rule)', () => {
  it('shows NOTHING project-shaped for a library that has never made one', () => {
    // A store that has never been written to still reads as exactly one project.
    expect(showsProjectChrome(withDefaultProject([], NOW))).toBe(false)
  })

  it('still shows nothing when the writer has only RENAMED the default project', () => {
    const renamed = createProject({ id: 'default', now: NOW, title: 'Longform' })
    expect(showsProjectChrome(withDefaultProject([renamed], NOW))).toBe(false)
  })

  it('turns the chrome on from the second project onwards', () => {
    const series = createProject({ id: 'series', now: NOW, title: 'Series' })
    expect(showsProjectChrome(withDefaultProject([series], NOW))).toBe(true)
  })

  it('turns it back off when the last extra project is deleted', () => {
    expect(showsProjectChrome(withDefaultProject([], NOW))).toBe(false)
  })
})

describe('projectCountLabel', () => {
  it('counts in plain words', () => {
    expect(projectCountLabel(3, 3)).toBe('3 documents')
    expect(projectCountLabel(1, 1)).toBe('1 document')
    expect(projectCountLabel(0, 0)).toBe('No documents')
  })

  it('never claims a project is empty just because a filter hid everything', () => {
    expect(projectCountLabel(0, 5)).toBe('0 of 5 documents')
    expect(projectCountLabel(2, 5)).toBe('2 of 5 documents')
  })
})
