import { describe, expect, it } from 'vitest'
import { properties, initialEvents, initialWorkOrders } from '../../data/demoData'
import { getUnitOperationalStatus } from '../unitOperationalStatus'
import type { WorkOrder } from '../../data/types'

const lakeview = properties.find((item) => item.slug === 'lakeview-residences')!
const aster = properties.find((item) => item.slug === 'aster-grove-residences')!
const affected = lakeview.apartments.find((item) => item.unit === 'B-304')!
const unaffected = lakeview.apartments.find((item) => item.unit === 'B-301')!

describe('apartment operational status', () => {
  it('shows monitoring when a building has a seeded inlet meter profile', () => {
    const unit = aster.apartments[0]
    expect(getUnitOperationalStatus(aster, unit, initialEvents, initialWorkOrders, false)).toBe('monitoring')
  })

  it('does not treat genuinely missing telemetry as a normal operating state', () => {
    const unit = aster.apartments[0]
    const propertyWithoutTelemetry = { ...aster, waterTelemetry: undefined }
    expect(getUnitOperationalStatus(propertyWithoutTelemetry, unit, [], [], false)).toBe('no-data')
  })

  it('marks the three seeded Lakeview apartments as active anomalies', () => {
    expect(getUnitOperationalStatus(lakeview, affected, initialEvents, initialWorkOrders, true)).toBe('anomaly')
  })

  it('shows building-level monitoring for units without a seeded unit-specific alert', () => {
    expect(getUnitOperationalStatus(lakeview, unaffected, initialEvents, initialWorkOrders, true)).toBe('monitoring')
  })

  it('shows maintenance while a related work order is unresolved', () => {
    const order: WorkOrder = {
      id: 'WO-TEST', propertyId: lakeview.id, title: 'Inspect shared stack',
      location: 'B-204 / B-304 / B-404', priority: 'High', status: 'Awaiting tenant verification',
      description: 'Test work order',
    }
    expect(getUnitOperationalStatus(lakeview, affected, initialEvents, [order], false)).toBe('maintenance')
  })

  it('shows normal only after the related work order is resolved and telemetry is at baseline', () => {
    const order: WorkOrder = {
      id: 'WO-TEST', propertyId: lakeview.id, title: 'Inspect shared stack',
      location: 'B-204 / B-304 / B-404', priority: 'High', status: 'Resolved',
      description: 'Test work order',
    }
    expect(getUnitOperationalStatus(lakeview, affected, initialEvents, [order], false)).toBe('normal')
  })
})
