import { describe, expect, it } from 'vitest'
import { officeTitle } from './offices'

describe('officeTitle', () => {
  it('calls Jakarta the head office and Bali the representative office', () => {
    expect(officeTitle({ city: 'Jakarta' })).toBe('Kantor Pusat Jakarta')
    expect(officeTitle({ city: ' bali ' })).toBe('Kantor Perwakilan Bali')
  })

  it('keeps other cities as plain offices', () => {
    expect(officeTitle({ city: 'Medan' })).toBe('Kantor Medan')
    expect(officeTitle({ city: '  Surabaya ' })).toBe('Kantor Surabaya')
  })

  it('falls back to "Kantor" without a city', () => {
    expect(officeTitle({ city: '' })).toBe('Kantor')
  })
})
