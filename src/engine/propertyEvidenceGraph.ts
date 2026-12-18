import type { Property } from '../data/types'

export interface EvidenceNode { id: string; label: string; kind: 'property'|'document'|'finding'|'apartment' }
export interface EvidenceEdge { from: string; to: string; relation: 'ASSERTS'|'SUPPORTS'|'CONTRADICTS'|'OBSERVED_AT' }

export function buildPropertyEvidenceGraph(property: Property): { nodes: EvidenceNode[]; edges: EvidenceEdge[] } {
  const nodes: EvidenceNode[] = [{ id: property.id, label: property.name, kind: 'property' }]
  const edges: EvidenceEdge[] = []
  for (const document of property.documents) {
    nodes.push({ id: document.id, label: document.title, kind: 'document' })
    edges.push({ from: property.id, to: document.id, relation: 'ASSERTS' })
  }
  for (const finding of property.findings) {
    nodes.push({ id: finding.id, label: finding.title, kind: 'finding' })
    for (const sourceId of finding.sourceDocuments) {
      edges.push({ from: sourceId, to: finding.id, relation: finding.status === 'MISMATCH' ? 'CONTRADICTS' : 'SUPPORTS' })
    }
  }
  const distinctStacks = [...new Set(property.apartments.map(a => a.stack))]
  for (const stack of distinctStacks) {
    const id = `${property.id}-${stack}`
    nodes.push({ id, label: stack, kind: 'apartment' })
    edges.push({ from: property.id, to: id, relation: 'OBSERVED_AT' })
  }
  return { nodes, edges }
}
