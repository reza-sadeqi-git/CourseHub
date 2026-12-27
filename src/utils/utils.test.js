import { describe, expect, it } from 'vitest'
import { getAuthDestination } from './authRedirect.js'
import { effectivePrice } from './pricing.js'
import { hasReserved } from './reservations.js'

describe('effectivePrice', () => {
  it('uses a valid discount only', () => {
    expect(effectivePrice({ price: 100, discountPrice: 80 })).toBe(80)
    expect(effectivePrice({ price: 100, discountPrice: 120 })).toBe(100)
    expect(effectivePrice({ price: -1 })).toBeNull()
  })
})

describe('getAuthDestination', () => {
  it('rejects external and looping paths', () => {
    expect(getAuthDestination({ returnTo: '//evil.com' }).to).toBe('/')
    expect(getAuthDestination({ returnTo: '/login' }).to).toBe('/')
    expect(getAuthDestination({ returnTo: '/profile' }).to).toBe('/profile')
  })
})

describe('hasReserved', () => {
  it('counts successful payments only', () => {
    const list = [{ userId: 'u', courseId: 'c', paymentStatus: 'failed' }]
    expect(hasReserved(list, 'u', 'c')).toBe(false)
    expect(hasReserved([{ ...list[0], paymentStatus: 'success' }], 'u', 'c')).toBe(true)
  })
})
