import { describe, expect, it } from 'vitest'
import { hasOtherCapitals, inTheCapitalsOf } from './capitals'

describe('other capitals', () => {
  it('are any but the first letter\'s', () => {
    expect(hasOtherCapitals('89 Riyals a Month, All In', '89 riyals a month, all in')).toBe(true)
    expect(hasOtherCapitals('Free shipping', 'free shipping')).toBe(false)
    expect(hasOtherCapitals('FREE SHIPPING', 'free shipping')).toBe(true)
    expect(hasOtherCapitals('شحن مجاني', 'شحن مجاني')).toBe(false)
  })
  it.each([
    ['89 Riyals a Month, All In', '89 riyals a month, all in', '109 riyals a month, all in', '109 Riyals a Month, All In'],
    ['FREE SHIPPING', 'free shipping', 'free delivery', 'FREE DELIVERY'],
    ['Free shipping', 'free shipping', 'delivery for free', 'Delivery for free'],
    ['Free Shipping', 'free shipping', 'delivery at no cost', 'Delivery at No Cost'],
    ['Wednesday', 'wednesday', 'thursday', 'Thursday'],
    ['the Starter Box', 'the Starter Box', 'the First Box', 'the First Box'],
    ['WEDNESDAY', 'Wednesday', 'Thursday', 'THURSDAY'],
    ['الأربعاء', 'الأربعاء', 'الخميس', 'الخميس'],
  ])('%s for %s, %s becomes %s', (found, typed, to, becomes) => expect(inTheCapitalsOf(found, typed, to)).toBe(becomes))
})
