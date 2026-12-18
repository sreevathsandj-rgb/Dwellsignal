import type { Property, WorkOrder } from '../data/types'

export interface PriorityBreakdown {
  highFindings: number
  mediumFindings: number
  lowFindings: number
  missingDocuments: number
  reviewDocuments: number
  activeAnomaly: number
  openCriticalOrders: number
}

export interface PortfolioPriority {
  score: number
  tier: 'Immediate review' | 'Priority review' | 'Scheduled review' | 'Monitor'
  breakdown: PriorityBreakdown
  nextAction: string
}

/**
 * Transparent triage heuristic for ordering a human review queue.
 * It is deliberately NOT a probability, valuation, legal opinion or safety rating.
 */
export function calculatePortfolioPriority(
  property: Property,
  anomalyActive: boolean,
  workOrders: WorkOrder[],
): PortfolioPriority {
  const breakdown: PriorityBreakdown = {
    highFindings: property.findings.filter((finding) => finding.severity === 'High' && finding.status !== 'MATCH').length,
    mediumFindings: property.findings.filter((finding) => finding.severity === 'Medium' && finding.status !== 'MATCH').length,
    lowFindings: property.findings.filter((finding) => finding.severity === 'Low' && finding.status !== 'MATCH').length,
    missingDocuments: property.documents.filter((document) => document.status === 'Missing').length,
    reviewDocuments: property.documents.filter((document) => document.status === 'Review required').length,
    activeAnomaly: anomalyActive ? 1 : 0,
    openCriticalOrders: workOrders.filter((order) => order.propertyId === property.id && order.status !== 'Resolved' && (order.priority === 'Critical' || order.priority === 'High')).length,
  }
  const raw = breakdown.highFindings * 18
    + breakdown.mediumFindings * 10
    + breakdown.lowFindings * 3
    + breakdown.missingDocuments * 5
    + breakdown.reviewDocuments * 2
    + breakdown.activeAnomaly * 20
    + breakdown.openCriticalOrders * 8
  const score = Math.min(100, raw)
  const tier = score >= 60 ? 'Immediate review' : score >= 35 ? 'Priority review' : score >= 15 ? 'Scheduled review' : 'Monitor'
  const firstHigh = property.findings.find((finding) => finding.severity === 'High' && finding.status !== 'MATCH')
  const firstMedium = property.findings.find((finding) => finding.severity === 'Medium' && finding.status !== 'MATCH')
  const nextAction = anomalyActive && property.waterTelemetry
    ? 'Inspect the shared water infrastructure and verify the meter with a calibrated instrument.'
    : firstHigh?.action ?? firstMedium?.action ?? 'Retain the supplied evidence and schedule the next routine review.'
  return { score, tier, breakdown, nextAction }
}
