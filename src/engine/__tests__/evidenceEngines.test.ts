import { describe, expect, it } from 'vitest'
import { compareExtractedFacts, normaliseIdentifier } from '../documentConsistencyEngine'
import { assessEvidenceDrift } from '../evidenceDriftEngine'

describe('document consistency engine', () => {
  it('normalises harmless whitespace in survey identifiers', () => {
    expect(normaliseIdentifier(' 42 / 3 A ')).toBe('42/3A')
  })
  it('flags differing values for the same fact and measurement type', () => {
    const result = compareExtractedFacts([
      { field: 'Survey number', value: '42/3', documentId: 'sale', page: 2 },
      { field: 'Survey number', value: '42/3A', documentId: 'land', page: 1 },
    ])
    expect(result[0].status).toBe('MISMATCH')
  })
  it('does not compare different area measurement types', () => {
    const result = compareExtractedFacts([
      { field: 'Area', value: 720, measurementType: 'carpet', documentId: 'sale', page: 1 },
      { field: 'Area', value: 875, measurementType: 'built-up', documentId: 'plan', page: 1 },
    ])
    expect(result).toHaveLength(0)
  })
})

describe('evidence drift engine', () => {
  it('detects a changed condition at the same location', () => {
    const result = assessEvidenceDrift(
      { id: 'old', date: '2026-10-01', location: 'B-304 north wall', condition: 'No dampness', source: 'Inspection 1' },
      { id: 'new', date: '2026-11-01', location: 'B-304 north wall', condition: 'Moisture visible', source: 'Inspection 2' },
    )
    expect(result.driftDetected).toBe(true)
  })
})
