import { describe, expect, it } from 'vitest'
import { properties } from '../demoData'

describe('seeded building water telemetry', () => {
  it('provides a main-inlet water profile for every demo property', () => {
    expect(properties).toHaveLength(3)
    for (const property of properties) {
      expect(property.waterTelemetry).toBeDefined()
      expect(property.waterTelemetry!.baselineFlowLpm).toBeGreaterThan(0)
      expect(property.waterTelemetry!.currentFlowLpm).toBeGreaterThan(0)
      expect(property.waterTelemetry!.monitoredStack.length).toBeGreaterThan(0)
    }
  })

  it('keeps the Lakeview sample consistent with the seeded anomaly estimate', () => {
    const lakeview = properties.find((property) => property.slug === 'lakeview-residences')!
    const water = lakeview.waterTelemetry!
    const projectedExcess = Math.round((water.currentFlowLpm - water.baselineFlowLpm) * 60 * 24)
    expect(water.baselineFlowLpm).toBe(2.0)
    expect(water.currentFlowLpm).toBe(3.7)
    expect(projectedExcess).toBe(2448)
  })
})
