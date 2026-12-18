import { describe, expect, it } from 'vitest'
import { analyseFault } from '../faultEngine'

describe('analyseFault', () => {
  it('returns normal for baseline readings without correlated complaints', () => {
    const result = analyseFault({ baselineFlow: 2, currentFlow: 2, afterHoursMinutes: 0, affectedApartments: 0, meterImbalanceRatio: 0 })
    expect(result.total).toBe(0)
    expect(result.category).toBe('Normal')
    expect(result.excessLitresPerDay).toBe(0)
  })

  it('identifies the seeded shared-pipeline demonstration pattern', () => {
    const result = analyseFault({ baselineFlow: 2, currentFlow: 3.7, afterHoursMinutes: 60, affectedApartments: 3, meterImbalanceRatio: 0.22 })
    expect(result.total).toBeGreaterThanOrEqual(75)
    expect(result.classification).toBe('Probable shared-infrastructure fault')
    expect(result.excessLitresPerDay).toBe(2448)
  })

  it('keeps the score bounded for invalid or extreme input values', () => {
    const result = analyseFault({ baselineFlow: 0, currentFlow: 10000, afterHoursMinutes: 99999, affectedApartments: 999, meterImbalanceRatio: 999 })
    expect(result.total).toBeLessThanOrEqual(100)
    expect(result.total).toBeGreaterThanOrEqual(0)
  })
})
