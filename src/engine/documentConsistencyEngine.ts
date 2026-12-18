import type { DemoDocument, Property } from '../data/types'

export interface ExtractedFact {
  field: string
  value: string | number
  measurementType?: 'carpet' | 'built-up' | 'super-built-up' | 'land-extent' | 'undivided-share'
  documentId: string
  page: number
}

export interface FactComparison {
  field: string
  values: Array<{ value: string | number; documentId: string; page: number }>
  status: 'MATCH' | 'MISMATCH' | 'INSUFFICIENT INFORMATION'
  explanation: string
}

export function normaliseIdentifier(value: string): string {
  return value.toUpperCase().replace(/\s+/g, '').replace(/[–—]/g, '-')
}

/** Compare only facts representing the same field and, for areas, the same measurement type. */
export function compareExtractedFacts(facts: ExtractedFact[]): FactComparison[] {
  const groups = new Map<string, ExtractedFact[]>()
  for (const fact of facts) {
    const key = `${fact.field.toLowerCase()}::${fact.measurementType ?? 'not-applicable'}`
    groups.set(key, [...(groups.get(key) ?? []), fact])
  }
  return [...groups.entries()].filter(([,items]) => items.length > 1).map(([key,items]) => {
    const values = items.map(item => String(item.value).trim())
    const identifierLike = /survey|subdivision|document|reference|unit|flat/.test(key)
    const normalised = values.map(value => identifierLike ? normaliseIdentifier(value) : value.toLowerCase())
    const matched = normalised.every(value => value === normalised[0])
    return {
      field: items[0].field,
      values: items.map(item => ({ value: item.value, documentId: item.documentId, page: item.page })),
      status: matched ? 'MATCH' : 'MISMATCH',
      explanation: matched ? 'The compared values agree within the supplied evidence.' : 'The supplied records contain different values. Verify whether a documented relationship or correction explains the difference.',
    }
  })
}

export function findMissingReferencedDocuments(references: string[], documents: DemoDocument[]) {
  const available = new Set(documents.filter(d => d.status !== 'Missing').map(d => d.reference))
  return references.filter(reference => !available.has(reference))
}

export function getDocumentPacketSummary(property: Property) {
  const available = property.documents.filter(d => d.status === 'Available').length
  const review = property.documents.filter(d => d.status === 'Review required').length
  const missing = property.documents.filter(d => d.status === 'Missing').length
  return { total: property.documents.length, available, review, missing, findings: property.findings.length }
}
