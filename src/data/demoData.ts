import type { Apartment, DemoDocument, EvidenceEvent, Finding, Property, WorkOrder } from './types'

const makeApartments = (prefix: string, floors: number, count: number, stack: string): Apartment[] => {
  const list: Apartment[] = []
  for (let floor = 1; floor <= floors; floor++) {
    for (let unit = 1; unit <= count; unit++) {
      const number = `${floor}0${unit}`
      list.push({
        id: `${prefix}-${number}`,
        floor,
        unit: `${prefix}-${number}`,
        owner: ['Arjun Dev', 'Mira Kumar', 'Kavya Raman', 'Rohan Iyer'][((floor * count + unit) - 1) % 4],
        tenant: ['Aarav Nair', 'Diya Shah', 'Ishaan Rao', 'Ananya Bose'][((floor * count + unit) - 1) % 4],
        rent: 22000 + floor * 1000 + unit * 500,
        stack,
      })
    }
  }
  return list
}

const docs = (propertyId: string, slug: string, labels: Array<[string,string,string,string,string]>) : DemoDocument[] => labels.map(([id,title,category,reference,status]) => ({
  id: `${propertyId}-${id}`,
  propertyId,
  title,
  category,
  reference,
  status: status as DemoDocument['status'],
  filename: status === 'Missing' ? undefined : id + '.pdf',
  pages: status === 'Missing' ? undefined : 2,
  description: `${title} — fictional demonstration document. Not an official record.`,
  path: status === 'Missing' ? undefined : `/demo-properties/${slug}/documents/${id}.pdf`,
}))

const asterId = 'PROP-DEMO-001'
const meridianId = 'PROP-DEMO-002'
const lakeviewId = 'PROP-DEMO-003'

export const properties: Property[] = [
  {
    id: asterId, slug: 'aster-grove-residences', name: 'Aster Grove Residences', locality: 'Thoraipakkam',
    address: 'Thoraipakkam, Chennai, Tamil Nadu (fictional demonstration address)', type: 'Courtyard residential community', structure: 'courtyard', typology: 'Courtyard cluster',
    formDescription: 'A low-rise U-shaped residential ensemble that wraps a planted shared court, with connected wings and a visible communal garden.',
    floors: 5, unitsPerFloor: 4, units: 20, block: 'A', status: 'Reference case', scenario: 'reference',
    summary: 'A reference property with an internally consistent synthetic evidence packet and routine operational history.',
    survey: '18/2A · synthetic', area: 'Carpet 780 sq. ft. · Built-up 910 sq. ft. · UDS 420 sq. ft.',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
    waterTelemetry: { baselineFlowLpm: 2.2, currentFlowLpm: 2.1, afterHoursMinutes: 0, meterImbalancePercent: 3, monitoredStack: 'A-STACK', coverage: 'Building inlet meter', note: 'Stable reference profile; no unit-specific water fault is seeded.' },
    apartments: makeApartments('A',5,4,'A-STACK'),
    documents: docs(asterId,'aster-grove',[
      ['sale-deed-extract','Sale Deed Extract','Ownership','DEMO-SD-AG-2024-018','Available'],
      ['parent-deed-extract','Parent Deed Extract','Ownership','DEMO-PD-AG-2018-006','Available'],
      ['encumbrance-summary','Encumbrance Certificate Summary','Encumbrance','DEMO-EC-AG-2026-001','Available'],
      ['land-record-extract','Land Record Extract','Land record','DEMO-LR-AG-2026-011','Available'],
      ['approved-plan-summary','Approved Plan Summary','Approval','DEMO-AP-AG-2020-004','Available'],
      ['inspection-report','Property Inspection Report','Inspection','DEMO-IN-AG-2026-021','Available'],
    ]),
    findings: [
      {id:'AG-F-01',propertyId:asterId,title:'Supplied property identifiers align',status:'MATCH',severity:'Low',description:'The synthetic survey reference and property schedule are internally aligned across the supplied sample records.',sourceDocuments:[`${asterId}-sale-deed-extract`,`${asterId}-land-record-extract`],action:'Retain source documents and obtain independent verification before a real transaction.'},
      {id:'AG-F-02',propertyId:asterId,title:'Sample ownership references present',status:'MATCH',severity:'Low',description:'The supplied demonstration packet includes the parent-document reference used by the sample sale deed.',sourceDocuments:[`${asterId}-sale-deed-extract`,`${asterId}-parent-deed-extract`],action:'Have the complete original registered instruments reviewed by a qualified advocate.'},
    ],
  },
  {
    id: meridianId, slug: 'meridian-heights', name: 'Meridian Heights', locality: 'Perungudi',
    address: 'Perungudi, Chennai, Tamil Nadu (fictional demonstration address)', type: 'Mixed-use podium + twin towers', structure: 'twin-tower', typology: 'Twin-tower podium',
    formDescription: 'Two slender residential towers rise from a shared mixed-use podium, linked by a glazed skybridge and separated by a central light court.',
    floors: 6, unitsPerFloor: 4, units: 24, block: 'A', status: 'Review required', scenario: 'documents',
    summary: 'A document due-diligence scenario containing survey-reference and evidence-completeness findings.',
    survey: '42/3 vs 42/3A · synthetic', area: 'Carpet 720 sq. ft. · Built-up 875 sq. ft. · UDS 365 sq. ft.',
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85',
    waterTelemetry: { baselineFlowLpm: 2.4, currentFlowLpm: 2.6, afterHoursMinutes: 8, meterImbalancePercent: 5, monitoredStack: 'A-STACK', coverage: 'Building inlet meter', note: 'Small sample variation; no correlated unit complaints or active fault are seeded.' },
    apartments: makeApartments('A',6,4,'A-STACK'),
    documents: docs(meridianId,'meridian-heights',[
      ['sale-deed-extract','Sale Deed Extract','Ownership','DEMO-SD-MH-2024-032','Available'],
      ['parent-deed-extract','Parent Deed Extract','Ownership','DEMO-PD-MH-2019-009','Available'],
      ['link-deed','Referenced Link Deed','Ownership','DEMO-LD-MH-2021-014','Missing'],
      ['encumbrance-summary','Encumbrance Certificate Summary','Encumbrance','DEMO-EC-MH-2026-003','Available'],
      ['land-record-extract','Land Record Extract','Land record','DEMO-LR-MH-2026-017','Available'],
      ['approved-plan-summary','Approved Plan Summary','Approval','DEMO-AP-MH-2020-008','Review required'],
      ['inspection-report','Property Inspection Report','Inspection','DEMO-IN-MH-2026-028','Available'],
    ]),
    findings: [
      {id:'MH-F-01',propertyId:meridianId,title:'Survey / subdivision identifier requires correlation',status:'MISMATCH',severity:'High',description:'The supplied sale deed extract references 42/3 while the land-record extract references 42/3A. A documented subdivision relationship may exist; the discrepancy requires official record correlation.',sourceDocuments:[`${meridianId}-sale-deed-extract`,`${meridianId}-land-record-extract`],action:'Obtain relevant subdivision records and have the relationship checked by a qualified surveyor and property advocate.'},
      {id:'MH-F-02',propertyId:meridianId,title:'Referenced link deed not supplied',status:'MISSING EVIDENCE',severity:'High',description:'The sale deed extract references DEMO-LD-MH-2021-014, but that document is absent from the supplied demonstration packet.',sourceDocuments:[`${meridianId}-sale-deed-extract`],action:'Obtain the referenced registered instrument and have the ownership chronology reviewed.'},
      {id:'MH-F-03',propertyId:meridianId,title:'Approval and completion evidence incomplete',status:'REQUIRES PROFESSIONAL REVIEW',severity:'Medium',description:'The sample packet includes an approved-plan summary but does not include separate building-permit or completion/occupancy evidence.',sourceDocuments:[`${meridianId}-approved-plan-summary`],action:'Confirm which approvals and completion records apply to this property and verify them with the competent authority.'},
      {id:'MH-F-04',propertyId:meridianId,title:'EC search coverage requires updating',status:'STALE EVIDENCE',severity:'Medium',description:'The synthetic EC summary ends on 31-10-2026. A refreshed search is required for a later assessment date.',sourceDocuments:[`${meridianId}-encumbrance-summary`],action:'Obtain an updated EC from the appropriate official source and have entries reviewed.'},
    ],
  },
  {
    id: lakeviewId, slug: 'lakeview-residences', name: 'Lakeview Residences', locality: 'Pallikaranai',
    address: 'Pallikaranai, Chennai, Tamil Nadu (fictional demonstration address)', type: 'Terraced courtyard residences', structure: 'terraced', typology: 'Stepped terrace block',
    formDescription: 'A stepped residential mass with recessed upper floors, deep shaded balconies and planted communal terraces that reduce the apparent bulk.',
    floors: 5, unitsPerFloor: 4, units: 20, block: 'B', status: 'Operational alert', scenario: 'operations',
    summary: 'An operational intelligence case where three apartments share a vertical stack with a simulated water-flow anomaly.',
    survey: '76/5B · synthetic', area: 'Carpet 745 sq. ft. · Built-up 895 sq. ft. · UDS 390 sq. ft.',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85',
    waterTelemetry: { baselineFlowLpm: 2.0, currentFlowLpm: 3.7, afterHoursMinutes: 60, meterImbalancePercent: 22, monitoredStack: 'B-STACK-1', coverage: 'Main meter + correlated tenant reports', note: 'Simulated shared-stack anomaly involving B-204, B-304 and B-404.' },
    apartments: makeApartments('B',5,4,'B-STACK-1'),
    documents: docs(lakeviewId,'lakeview-residences',[
      ['sale-deed-extract','Sale Deed Extract','Ownership','DEMO-SD-LR-2023-044','Available'],
      ['parent-deed-extract','Parent Deed Extract','Ownership','DEMO-PD-LR-2017-013','Available'],
      ['encumbrance-summary','Encumbrance Certificate Summary','Encumbrance','DEMO-EC-LR-2026-006','Available'],
      ['land-record-extract','Land Record Extract','Land record','DEMO-LR-LR-2026-022','Available'],
      ['approved-plan-summary','Approved Plan Summary','Approval','DEMO-AP-LR-2020-015','Available'],
      ['inspection-report','Property Inspection Report','Inspection','DEMO-IN-LR-2026-035','Available'],
    ]),
    findings: [
      {id:'LR-F-01',propertyId:lakeviewId,title:'Later dampness observation changes prior condition record',status:'STALE EVIDENCE',severity:'High',description:'The initial inspection records no visible dampness. A later simulated observation records wall moisture near B-304. The earlier condition assessment is outdated for that location; cause remains unverified.',sourceDocuments:[`${lakeviewId}-inspection-report`],action:'Arrange a qualified plumbing/building inspection and record the outcome.'},
      {id:'LR-F-02',propertyId:lakeviewId,title:'Shared water-flow anomaly correlates with tenant reports',status:'REQUIRES PROFESSIONAL REVIEW',severity:'High',description:'Simulated meter readings and three related tenant complaints occur along a common vertical stack. The engine suggests a shared-infrastructure fault for inspection.',sourceDocuments:[`${lakeviewId}-inspection-report`],action:'Inspect the common pipeline and verify readings using calibrated physical meters.'},
    ],
  },
]

export const initialEvents: EvidenceEvent[] = [
  {id:'EV-001',propertyId:asterId,date:'2026-10-02',title:'Demonstration document pack created',description:'Synthetic sample documents added to the Aster Grove reference property.',type:'Document',status:'Recorded'},
  {id:'EV-002',propertyId:meridianId,date:'2026-10-04',title:'Survey identifier discrepancy identified',description:'Sale deed and land-record extracts contain different survey identifiers.',type:'Document',status:'Review required'},
  {id:'EV-003',propertyId:meridianId,date:'2026-10-05',title:'Missing link deed referenced',description:'A supplied deed refers to a transfer instrument that is not present in the packet.',type:'Document',status:'Review required'},
  {id:'EV-004',propertyId:lakeviewId,date:'2026-10-01',title:'Initial inspection recorded',description:'No visible dampness recorded near B-304 in the initial simulated inspection.',type:'Inspection',status:'Recorded'},
  {id:'EV-005',propertyId:lakeviewId,date:'2026-11-15',title:'New dampness observation',description:'A later simulated inspection records moisture near B-304. Earlier condition assessment is outdated for this area.',type:'Inspection',status:'Review required'},
  {id:'EV-006',propertyId:lakeviewId,date:'2026-11-18',title:'Water telemetry anomaly',description:'Simulated main flow rises above the baseline and correlates with three tenant reports.',type:'Sensor',status:'Review required'},
]

export const initialWorkOrders: WorkOrder[] = [
  {id:'WO-AG-001',propertyId:asterId,title:'Routine common-area inspection',location:'Block A · Common areas',priority:'Low',status:'Resolved',description:'Routine fictional demonstration inspection.'},
  {id:'WO-MH-001',propertyId:meridianId,title:'Verify seepage observation',location:'Block A · Common corridor',priority:'Medium',status:'Open',description:'Follow-up inspection of a simulated seepage mark.'},
]

export const defaultPropertyId = lakeviewId
