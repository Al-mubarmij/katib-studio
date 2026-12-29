/**
 * WHAT A PERSON'S ROLE KEEPS THEM FROM, ON EVERY CONTROL OF A PROJECT'S SURFACES (ADR 0236 §1.8).
 * A control a role cannot use stays where it is, greyed, and says why: on hover and on the
 * keyboard's focus with a mouse, on a press with a finger. It is never hidden, and a press on it
 * never fails with no word.
 *
 * The page gives the reason once (`ProjectLimit`, from `features/sharing/roleLimits.ts`, which owns
 * the sentence); no surface has one of its own. A control that changes the project takes its props
 * from `useWrites()`, and on a phone the shared field, switch, stepper and choice rows take the
 * limit by themselves (`shared/phone/controls.tsx`). What is the reader's own, a filter, a view or
 * the prompter's type, stands inside `<OpenToAll>` there, or never asks. HTML's `<fieldset disabled>`
 * and React Spectrum's `Provider isDisabled` and `isReadOnly` hand a limit down the same way.
 *
 * With no limit (an editor, the owner, a project of the writer's own) every helper answers with the
 * control's own handler and nothing else, so nothing on their page differs. A limited text field is
 * `readOnly`: its words can still be selected and copied. The reason itself is shown and read by
 * `limitReasons.tsx`, fetched only where there is one.
 *
 * `app/projectLimitCensus.test.ts` reads the source for a surface that changes the project and never
 * asks here; `e2e/roles.spec.ts` presses every control as a viewer.
 */
import { createContext, createElement, useContext, useMemo, type ChangeEvent, type MouseEvent, type ReactNode } from 'react'
import { sayDimmedReason } from './dimmedReason'

/** Why the person may not change the project that is open, or null when they may. */
export const ProjectLimit = createContext<string | null>(null)

/** Why somebody with some of the project's pages may not change what it keeps for all of them, or, asked of a
 *  command and a material, that one (`PagesLimit`; C9-12). Null for everybody else. */
export const PagesOnly = createContext<((command?: string, materialId?: string) => string | null) | null>(null)

/** The element that holds the sentence, which every limited control is described by. */
export const LIMIT_REASON_ID = 'project-limit'

/** A press on a limited control stops at it: the row it stands in does not take it for its own. */
const HELD = { onClick: (event: { stopPropagation: () => void }) => event.stopPropagation() }
/** What a limited control wears. */
const LIMITED = { 'aria-disabled': true, 'aria-describedby': LIMIT_REASON_ID, 'data-limited': '' } as const
const NOTHING = () => {}
/** The keys that open a select or pick in it. */
const PICKS = /^(.|Enter|F4|Arrow\w+|Home|End|Page\w+)$/
/** A limited select keeps its list shut; every other key does what it does. */
const SHUT = {
  onMouseDown: (event: { preventDefault: () => void; currentTarget: HTMLElement }) => {
    event.preventDefault()
    event.currentTarget.focus()
  },
  onKeyDown: (event: { key: string; metaKey: boolean; ctrlKey: boolean; preventDefault: () => void }) => {
    if (PICKS.test(event.key) && !event.metaKey && !event.ctrlKey) event.preventDefault()
  },
}

/** A menu's row as far as a limit changes it (`MenuBar.tsx`'s own type stands above `shared/`). */
interface Row {
  disabled?: boolean
  disabledReason?: string
  run: () => void
}

export function writesUnder(limit: string | null) {
  const free = limit === null
  return {
    limit,
    /** The marks alone, for a control whose handlers the caller guards itself. */
    marks: free ? {} : LIMITED,
    /** The label round a box that is not drawn itself. */
    around: free ? {} : { 'data-limited': '' },
    /** What describes a control that has a description of its own, set after its props. */
    described: (id: string | undefined) => (free ? id : [id, LIMIT_REASON_ID].filter(Boolean).join(' ')),
    /** A button; `off` is the control's own reason to be off, which a limit comes before. */
    press: (run: (event: MouseEvent<HTMLButtonElement>) => void, off?: boolean) => (free ? { onClick: run, ...(off === undefined ? {} : { disabled: off }) } : { ...LIMITED, ...HELD }),
    /** A text field, one line or several. */
    type: (run: (event: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => void) => (free ? { onChange: run } : { ...LIMITED, readOnly: true, onChange: NOTHING }),
    /** A select. */
    choose: (run: (event: ChangeEvent<HTMLSelectElement>) => void) => (free ? { onChange: run } : { ...LIMITED, ...SHUT, onChange: NOTHING }),
    /** A tick box or a radio: controlled, so a refused press leaves it as it was. */
    tick: (run: (event: ChangeEvent<HTMLInputElement>) => void, off?: boolean) => (free ? { onChange: run, ...(off === undefined ? {} : { disabled: off }) } : { ...LIMITED, onChange: NOTHING }),
    /** A file field, whose own dialog a limit keeps shut. */
    pick: (off: boolean) => (free ? { disabled: off } : { ...LIMITED, onClick: (event: { preventDefault: () => void }) => event.preventDefault() }),
    /** What a form's Return, a drop or a key would do, or nothing. */
    act: <A extends unknown[]>(run: (...args: A) => void): ((...args: A) => void) => (free ? run : NOTHING),
    /** A name edited by pressing it twice, which is words on the page and not a control to grey. */
    twice: (run: () => void) => ({ onDoubleClick: free ? run : () => sayDimmedReason(limit) }),
    /** A menu's row. */
    row: <const R extends Row>(row: R): R => (free ? row : { ...row, disabled: true, disabledReason: limit, run: NOTHING }),
  }
}

export const useWrites = () => {
  const limit = useContext(ProjectLimit)
  return useMemo(() => writesUnder(limit), [limit])
}

/** The same for a control that changes what the project keeps for all its pages, on whichever page it stands:
 *  a material, who the messages are from, which page is this one in the other language. */
export const useProjectWrites = () => {
  const limit = useContext(ProjectLimit)
  const pagesOnly = useContext(PagesOnly)
  return writesUnder(limit ?? pagesOnly?.() ?? null)
}

/** Is this somebody with some of the pages? Then what the project keeps of a page is not on this device, and a
 *  surface does not draw it as if there were none. */
export const useSomePages = () => useContext(PagesOnly) !== null

/** The reader's own settings on a project's surface: open to every role. */
export const OpenToAll = ({ children }: { children: ReactNode }) => createElement(ProjectLimit.Provider, { value: null }, children)
