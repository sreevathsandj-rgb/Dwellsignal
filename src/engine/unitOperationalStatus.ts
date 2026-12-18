import type { EvidenceEvent, Property, Apartment, WorkOrder } from '../data/types'

export type UnitOperationalStatus = 'normal' | 'monitoring' | 'maintenance' | 'anomaly' | 'no-data'

export const unitStatusMeta: Record<UnitOperationalStatus, { label: string; description: string; color: string }> = {
  normal: {
    label: 'Normal operation',
    description: 'The demo work order is resolved and the simulated meter has returned to its baseline. This is a demo state, not an independent physical verification.',
    color: '#249b78',
  },
  monitoring: {
    label: 'Sensor monitoring',
    description: 'Building-level telemetry is available. No apartment-specific anomaly is currently seeded for this unit.',
    color: '#438fc4',
  },
  maintenance: {
    label: 'Maintenance required',
    description: 'A related work order is still open or awaiting tenant verification.',
    color: '#d49b36',
  },
  anomaly: {
    label: 'Active anomaly',
    description: 'This apartment is one of the three units correlated with the simulated shared-stack flow anomaly.',
    color: '#d6534e',
  },
  'no-data': {
    label: 'No sensor data',
    description: 'No sensor telemetry is seeded for this property or apartment. This does not mean the apartment is operating normally.',
    color: '#8b98a5',
  },
}

const affectedLakeviewUnits = new Set(['B-204', 'B-304', 'B-404'])

export function getUnitOperationalStatus(
  property: Property,
  apartment: Apartment,
  events: EvidenceEvent[],
  workOrders: WorkOrder[],
  anomalyActive: boolean,
): UnitOperationalStatus {
  const hasBuildingTelemetry = Boolean(property.waterTelemetry) || events.some((event) => event.propertyId === property.id && event.type === 'Sensor')
  const isAffectedUnit = property.slug === 'lakeview-residences' && affectedLakeviewUnits.has(apartment.unit)
  const relatedOrders = workOrders.filter((order) =>
    order.propertyId === property.id && order.location.toLowerCase().includes(apartment.unit.toLowerCase()),
  )
  const activeOrder = relatedOrders.find((order) => order.status !== 'Resolved')
  const resolvedOrder = relatedOrders.find((order) => order.status === 'Resolved')

  if (isAffectedUnit && anomalyActive) return 'anomaly'
  if (activeOrder) return 'maintenance'
  if (isAffectedUnit && resolvedOrder && !anomalyActive) return 'normal'
  if (hasBuildingTelemetry) return 'monitoring'
  return 'no-data'
}
