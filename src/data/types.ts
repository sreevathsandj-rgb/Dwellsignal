export type PropertyStatus = 'Reference case' | 'Review required' | 'Operational alert'
export type PropertyStructure = 'courtyard' | 'twin-tower' | 'terraced'
export type DocumentStatus = 'Available' | 'Review required' | 'Missing'
export type EvidenceStatus = 'MATCH' | 'MISMATCH' | 'MISSING EVIDENCE' | 'STALE EVIDENCE' | 'REQUIRES PROFESSIONAL REVIEW' | 'INSUFFICIENT INFORMATION'

export interface DemoDocument {
  id: string
  propertyId: string
  title: string
  category: string
  filename?: string
  reference: string
  status: DocumentStatus
  pages?: number
  description: string
  path?: string
}

export interface Finding {
  id: string
  propertyId: string
  title: string
  status: EvidenceStatus
  severity: 'Low' | 'Medium' | 'High'
  description: string
  sourceDocuments: string[]
  action: string
}

export interface Apartment {
  id: string
  floor: number
  unit: string
  owner: string
  tenant: string
  rent: number
  stack: string
}

export interface WaterTelemetryProfile {
  baselineFlowLpm: number
  currentFlowLpm: number
  afterHoursMinutes: number
  meterImbalancePercent: number
  monitoredStack: string
  coverage: string
  note: string
}

export interface Property {
  id: string
  slug: string
  name: string
  locality: string
  address: string
  type: string
  structure: PropertyStructure
  typology: string
  formDescription: string
  floors: number
  unitsPerFloor: number
  units: number
  block: string
  status: PropertyStatus
  summary: string
  scenario: 'reference' | 'documents' | 'operations'
  survey: string
  area: string
  image: string
  waterTelemetry?: WaterTelemetryProfile
  apartments: Apartment[]
  documents: DemoDocument[]
  findings: Finding[]
}

export interface EvidenceEvent {
  id: string
  propertyId: string
  date: string
  title: string
  description: string
  type: 'Document' | 'Inspection' | 'Sensor' | 'Maintenance' | 'Tenant'
  status: 'Recorded' | 'Review required' | 'Resolved'
}

export interface WorkOrder {
  id: string
  propertyId: string
  title: string
  location: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  status: 'Open' | 'In progress' | 'Awaiting tenant verification' | 'Resolved'
  description: string
}
