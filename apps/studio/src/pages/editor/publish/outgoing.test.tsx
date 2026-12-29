/** Numerals and Dates in Hand off (ADR 0257 VD-19): what they offer, what they set, and who may. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { outgoingOf, type Project } from '@katib/core'
import { listDeliverablesProfiles } from '@katib/packs'
import { LIMIT_REASON_ID } from '@/shared/projectLimit'
import { ArchiveName, OutgoingSelect, useOutgoing } from './outgoing'

const PROFILE = listDeliverablesProfiles()[0]!
const WHY = 'You can view this project but not change it.'
const project = (metadata: Record<string, unknown> = {}) => ({ id: 'p', title: 'P', metadata }) as unknown as Project
type Change = (change: (project: Project) => Project) => void

function Both({ of, onChange, limit }: { of: Project; onChange: Change; limit: string | null }) {
  const { settings, language } = useOutgoing({ project: of, onChangeProject: onChange, deliverablesProfile: PROFILE, scriptVariety: '' }, 'ar')
  return (
    <div data-calendar={language.calendar ?? 'none'}>
      {settings.map((setting) => (
        <OutgoingSelect key={setting.field} setting={setting} limit={limit} />
      ))}
    </div>
  )
}

let root: Root | null = null
let host: HTMLElement
function draw(of: Project, limit: string | null = null) {
  const onChange = vi.fn<Change>()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root!.render(<Both of={of} onChange={onChange} limit={limit} />))
  const [numerals, dates] = [...host.querySelectorAll('select')]
  return { onChange, numerals: numerals!, dates: dates! }
}
afterEach(() => {
  act(() => root?.unmount())
  host.remove()
})
it.each(['2026-12-24.zip', '2026-12-24 2005.zip'])('writes %s from the left, after an Arabic title too, and changes no letter', (date) => {
  host = document.createElement('div')
  root = createRoot(host)
  const name = `ثلاثة موانئ 1956 — ${date}`
  act(() => root!.render(<ArchiveName name={name} />))
  expect(host.textContent).toBe(name)
  expect(host.querySelector('[dir="ltr"]')?.textContent).toBe(date)
})

const press = (on: HTMLElement, event: Event): boolean => {
  let went = true
  act(() => void (went = on.dispatchEvent(event)))
  return went
}
const pick = (select: HTMLSelectElement, value: string) => {
  select.value = value
  press(select, new Event('change', { bubbles: true }))
}

describe('Numerals and Dates', () => {
  it('stand on what the project says, and set it on the project', () => {
    const { onChange, numerals, dates } = draw(project({ calendar: 'hijri' }))
    expect([...host.querySelectorAll('label .w-label')].map((label) => label.textContent)).toEqual(['Numerals', 'Dates'])
    expect(numerals.selectedOptions[0]!.textContent).toBe('As typed')
    expect(dates.selectedOptions[0]!.textContent).toBe('Hijri')
    expect(host.querySelector('[data-calendar="hijri"]')).not.toBeNull()
    pick(numerals, 'context')
    expect(onChange.mock.calls[0]![0](project({ calendar: 'hijri' })).metadata).toEqual({ calendar: 'hijri', numerals: 'context' })
    pick(dates, '')
    expect(onChange.mock.calls[1]![0](project({ calendar: 'hijri' })).metadata).toEqual({})
  })

  it('stand greyed with the reason for someone who may not change the project, and change nothing', () => {
    const { onChange, numerals } = draw(project(), WHY)
    expect(numerals.getAttribute('aria-disabled')).toBe('true')
    expect(numerals.getAttribute('aria-describedby')).toBe(LIMIT_REASON_ID)
    expect(press(numerals, new MouseEvent('mousedown', { bubbles: true, cancelable: true }))).toBe(false)
    const key = (name: string) => press(numerals, new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
    expect(key('ArrowDown')).toBe(false)
    expect(key('Tab')).toBe(true)
    pick(numerals, 'context')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('offer only what the project’s record keeps, and the first keeps nothing', () => {
    draw(project())
    for (const { scriptNumerals, calendars } of listDeliverablesProfiles())
      for (const [field, options] of [['numerals', scriptNumerals], ['calendar', calendars]] as const) {
        expect(options[0]!.id).toBe('')
        for (const { id } of options.slice(1)) expect(outgoingOf({ metadata: { [field]: id } })[field]).toBe(id)
      }
  })
})
