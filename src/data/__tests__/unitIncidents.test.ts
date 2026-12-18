import { describe, expect, it } from 'vitest'
import { properties } from '../demoData'
import { lakeviewUnitIncidents } from '../unitIncidents'

describe('apartment-level operational incident mapping', () => {
  it('maps every synthetic incident to an existing Lakeview apartment', () => {
    const lakeview = properties.find((property) => property.slug === 'lakeview-residences')!
    const apartmentIds = new Set(lakeview.apartments.map((apartment) => apartment.unit))
    for (const incident of lakeviewUnitIncidents) expect(apartmentIds.has(incident.unit)).toBe(true)
  })

  it('keeps the evidence score limited to the three correlated shared-stack units', () => {
    expect(lakeviewUnitIncidents.filter((incident) => incident.contributesToFaultScore).map((incident) => incident.unit)).toEqual(['B-204', 'B-304', 'B-404'])
    expect(lakeviewUnitIncidents.filter((incident) => !incident.contributesToFaultScore)).toHaveLength(2)
  })

  it('provides an actionable next step for every apartment ticket', () => {
    for (const incident of lakeviewUnitIncidents) expect(incident.action.length).toBeGreaterThan(25)
  })
})
